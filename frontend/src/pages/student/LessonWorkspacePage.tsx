import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  MessageSquareQuote,
  Play,
  Reply,
  Send,
  Square,
  Video,
  Volume2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';
import { GameRenderer } from '../../games/GameRenderer';
import { PracticeLabRenderer } from '../../labs/PracticeLabRenderer';
import { PayoffMatrix } from '../../components/PayoffMatrix';
import { QuizRunner } from '../../components/QuizRunner';

import type { WeekMaterial } from '../../types';

type StageKey = 'play' | 'reflect' | 'learn' | 'practice' | 'discuss';

const STAGES: { key: StageKey; num: number; label: string; sub: string }[] = [
  { key: 'play', num: 1, label: 'Play', sub: 'Short game' },
  { key: 'reflect', num: 2, label: 'Reflect', sub: 'Quick thoughts' },
  { key: 'learn', num: 3, label: 'Learn', sub: 'Notes & slides' },
  { key: 'practice', num: 4, label: 'Practice', sub: 'Lab & quiz' },
  { key: 'discuss', num: 5, label: 'Discuss', sub: 'Class chat' },
];

const ALL_CONCEPTS = [
  'Players, Strategies & Payoffs',
  'Dominant Strategies',
  'Pure Nash Equilibrium',
  'Focal Points & Coordination',
  'Mixed Strategies',
  'Prisoner’s Dilemma',
  'Repeated Games & Reputation',
  'Backward Induction',
  'Credible Threats',
  'Auctions & Standards',
];

export function LessonWorkspacePage({ previewMode = false }: { previewMode?: boolean }) {
  const { num } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { course, progress, refreshProgress, notify } = useAuth();
  const weekNum = Number(num || 1);
  const week = course?.weeks.find((w) => w.num === weekNum);

  const initialStage = (searchParams.get('stage') as StageKey) || 'play';
  const [stage, setStage] = useState<StageKey>(
    ['play', 'reflect', 'learn', 'practice', 'discuss'].includes(initialStage) ? initialStage : 'play'
  );
  const [useSecondaryGame, setUseSecondaryGame] = useState(false);

  // Multimedia Lecture Player state
  const [slideIdx, setSlideIdx] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  // Interactive Stage states
  const [journalText, setJournalText] = useState('');
  const [journalSaved, setJournalSaved] = useState<any>(null);
  const [pollData, setPollData] = useState<{ counts: Record<string, number>; myVote: number | null }>({
    counts: {},
    myVote: null,
  });
  const [posts, setPosts] = useState<any[]>([]);
  const [postBody, setPostBody] = useState('');
  const [replyTo, setReplyTo] = useState<any>(null);
  const [weekMaterials, setWeekMaterials] = useState<WeekMaterial[]>([]);

  const [wikiForm, setWikiForm] = useState({ groupName: 'Team 01', strategyName: '', body: '' });
  const [wikiSaved, setWikiSaved] = useState<any>(null);
  const [wikiGallery, setWikiGallery] = useState<any[]>([]);

  const [capForm, setCapForm] = useState({
    scenario: 'pricing',
    title: '',
    content: '',
    conceptsUsed: ['Pure Nash Equilibrium', 'Backward Induction', 'Mixed Strategies'] as string[],
  });
  const [capSaved, setCapSaved] = useState<any>(null);
  const [peerDrafts, setPeerDrafts] = useState<any[]>([]);
  const [reviewsReceived, setReviewsReceived] = useState<any[]>([]);
  const [peerReviewDrafts, setPeerReviewDrafts] = useState<
    Record<number, { clearGame: boolean; threeConcepts: boolean; modelLimits: boolean; comment: string }>
  >({});

  useEffect(() => {
    const qStage = searchParams.get('stage') as StageKey;
    setStage(['play', 'reflect', 'learn', 'practice', 'discuss'].includes(qStage) ? qStage : 'play');
    setUseSecondaryGame(false);
    setSlideIdx(0);
    setReplyTo(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }

    if (!week) return;

    api<{ posts: any[] }>(`/api/community/forums/${week.id}`)
      .then((d) => setPosts(d.posts || []))
      .catch(() => {});

    api<{ materials: WeekMaterial[] }>(`/api/course/materials?weekId=${week.id}`)
      .then((d) => setWeekMaterials(d.materials || []))
      .catch(() => {});

    if (week.poll) {
      api<{ counts: Record<string, number>; myVote: number | null }>(`/api/community/polls/${week.poll.id}`)
        .then(setPollData)
        .catch(() => {});
    }
    if (week.journal) {
      api<{ journals: any[] }>('/api/community/journals')
        .then((d) => {
          const found = d.journals.find((j) => j.journal_id === week.journal?.id);
          setJournalSaved(found || null);
          setJournalText(found?.content || '');
        })
        .catch(() => {});
    }
    if (week.wikiTask) {
      api<{ mine: any; gallery: any[] }>('/api/community/wiki')
        .then((d) => {
          setWikiGallery(d.gallery || []);
          setWikiSaved(d.mine || null);
          if (d.mine) {
            setWikiForm({
              groupName: d.mine.group_name,
              strategyName: d.mine.strategy_name,
              body: d.mine.body,
            });
          }
        })
        .catch(() => {});
    }
    if (week.capstone) {
      api<{ capstone: any; reviewsReceived: any[] }>('/api/community/capstone')
        .then((d) => {
          setCapSaved(d.capstone || null);
          setReviewsReceived(d.reviewsReceived || []);
          if (d.capstone) {
            let parsed: string[] = ['Pure Nash Equilibrium', 'Backward Induction', 'Mixed Strategies'];
            try {
              parsed = JSON.parse(d.capstone.concepts_used || '[]');
            } catch {
              // ignore
            }
            setCapForm({
              scenario: d.capstone.scenario,
              title: d.capstone.title,
              content: d.capstone.content,
              conceptsUsed: parsed,
            });
          }
        })
        .catch(() => {});

      api<{ peers: any[] }>('/api/community/capstones/peers')
        .then((d) => setPeerDrafts(d.peers || []))
        .catch(() => {});
    }
  }, [week?.id, searchParams]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!week) return <div className="p-8 text-sm">Module not found.</div>;

  const basePath = previewMode ? '/lecturer/preview' : '/student/modules';
  const backPath = previewMode ? '/lecturer/modules' : '/student/modules';

  const markStage = async (key: StageKey) => {
    if (previewMode) {
      notify(`Preview mode: Stage "${key}" verified.`);
      return;
    }
    try {
      await api('/api/course/progress/stage', {
        method: 'POST',
        body: JSON.stringify({ weekId: week.id, stageKey: key }),
      });
      sfx.success();
      await refreshProgress();
      notify(`Week ${week.num} · ${key} completed!`);
    } catch (e: any) {
      notify(e.message);
    }
  };

  const downloadNotes = () => {
    const lines = [
      `${course?.meta.moduleCode || 'IM 2204'} — ${course?.meta.moduleName || 'Strategic Thinking & Game Theory'}`,
      `WEEK ${week.num}: ${week.title.toUpperCase()}`,
      `Major Topic: ${week.majorTopic}`,
      `Lesson Aim: ${week.aim}`,
      `Learning Outcomes: CLOs ${week.clos.join(', ')} | Estimated Study Time: ${week.minutes} min`,
      '',
      '--- 1. SIGNATURE SIMULATION ---',
      `${week.game.title}: ${week.game.desc}`,
      ...(week.secondaryGame ? [`${week.secondaryGame.title}: ${week.secondaryGame.desc}`] : []),
      '',
      '--- 2. GUIDED REFLECTION QUESTIONS ---',
      ...week.reflectPrompts.map((p, i) => `${i + 1}. ${p}`),
      '',
      '--- 3. CORE THEORY & LECTURE NOTES ---',
      ...week.concepts.flatMap((c) => [
        `[${c.tag}] ${c.title}`,
        c.summary,
        ...(c.bullets || []).map((b) => `  • ${b}`),
        ...(c.matrix ? [`  Matrix Note: ${c.matrix.note}`] : []),
        '',
      ]),
      '--- 4. WEEKLY DISCUSSION PROMPT ---',
      week.forumPrompt,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `IM2204-Week-${week.num}-Study-Notes.txt`;
    a.click();
    URL.revokeObjectURL(url);
    sfx.click();
    notify(`Downloaded offline study notes for Week ${week.num}`);
  };

  const toggleNarration = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      notify('Browser voice synthesis is not supported on this device.');
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const currentSlide = week.concepts[slideIdx] || week.concepts[0];
    if (!currentSlide) return;
    const text = `${currentSlide.title}. ${currentSlide.summary}. ${(currentSlide.bullets || []).join(' ')}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.0;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  const submitJournal = async () => {
    if (!week.journal) return;
    try {
      const res = await api('/api/community/journals', {
        method: 'POST',
        body: JSON.stringify({ journalId: week.journal.id, weekId: week.id, content: journalText }),
      });
      setJournalSaved(res.journal);
      sfx.success();
      await refreshProgress();
      notify('Reflective journal saved!');
    } catch (e: any) {
      notify(e.message);
    }
  };

  const votePoll = async (optionIndex: number) => {
    if (!week.poll) return;
    const res = await api<{ counts: Record<string, number>; myVote: number }>(`/api/community/polls/${week.poll.id}`, {
      method: 'POST',
      body: JSON.stringify({ optionIndex }),
    });
    setPollData(res);
    sfx.click();
  };

  const submitForum = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api<{ post: any }>(`/api/community/forums/${week.id}`, {
        method: 'POST',
        body: JSON.stringify({ body: postBody, parentId: replyTo?.id || null }),
      });
      setPosts((p) => [...p, res.post]);
      setPostBody('');
      setReplyTo(null);
      sfx.success();
      await refreshProgress();
      notify('Discussion response posted!');
    } catch (err: any) {
      notify(err.message);
    }
  };

  const submitWiki = async () => {
    try {
      const res = await api<{ mine: any }>('/api/community/wiki', {
        method: 'POST',
        body: JSON.stringify(wikiForm),
      });
      setWikiSaved(res.mine);
      const d = await api<{ gallery: any[] }>('/api/community/wiki');
      setWikiGallery(d.gallery || []);
      sfx.success();
      await refreshProgress();
      notify('Group Strategy Report published to class wiki!');
    } catch (e: any) {
      notify(e.message);
    }
  };

  const submitCapstone = async () => {
    try {
      const res = await api<{ capstone: any }>('/api/community/capstone', {
        method: 'POST',
        body: JSON.stringify(capForm),
      });
      setCapSaved(res.capstone);
      sfx.success();
      await refreshProgress();
      notify('Final Capstone Case Study saved!');
    } catch (e: any) {
      notify(e.message);
    }
  };

  const submitPeerReview = async (capstoneId: number) => {
    const draft = peerReviewDrafts[capstoneId] || {
      clearGame: true,
      threeConcepts: true,
      modelLimits: true,
      comment: '',
    };
    try {
      await api(`/api/community/capstones/${capstoneId}/review`, {
        method: 'POST',
        body: JSON.stringify(draft),
      });
      sfx.success();
      const d = await api<{ peers: any[] }>('/api/community/capstones/peers');
      setPeerDrafts(d.peers || []);
      await refreshProgress();
      notify('Peer review submitted! Thank you.');
    } catch (e: any) {
      notify(e.message);
    }
  };

  const isDone = (k: StageKey) => Boolean(progress?.completedStages[`${week.id}:${k}`]);
  const wordCount = (txt: string) => txt.trim().split(/\s+/).filter(Boolean).length;
  const activeSlide = week.concepts[slideIdx] || week.concepts[0];
  const rootPosts = posts.filter((p) => !p.parent_id);
  const repliesFor = (parentId: number) => posts.filter((p) => p.parent_id === parentId);

  return (
    <div className="space-y-6">
      {/* Top Lesson Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#DED8CC] dark:border-[#35312C]">
        <div>
          <button
            onClick={() => navigate(backPath)}
            className="text-xs font-bold uppercase tracking-wider text-[#5D5A53] hover:text-[#161614] dark:hover:text-white inline-flex items-center gap-1.5 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {previewMode ? 'Back to Module Manager' : 'Back to All Modules'}
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded bg-[#FDECE6] text-[#9A2E14] font-mono text-xs font-bold">
              WEEK {week.num} OF 8
            </span>
            <span className="font-mono text-xs font-semibold text-[#5D5A53] dark:text-[#ABA59A]">
              {week.majorTopic}
            </span>
            {previewMode && (
              <span className="px-2.5 py-0.5 rounded bg-[#E6EEF9] text-[#2447B3] font-mono text-xs font-bold">
                LECTURER PREVIEW MODE
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">{week.title}</h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-0.5 max-w-3xl">{week.aim}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={downloadNotes}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] hover:border-[#161614] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#1D6B4F]" /> Offline Notes
          </button>
          {week.num > 1 && (
            <button
              onClick={() => navigate(`${basePath}/${week.num - 1}`)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] text-xs font-bold"
            >
              ← W{week.num - 1}
            </button>
          )}
          {week.num < 8 && (
            <button
              onClick={() => navigate(`${basePath}/${week.num + 1}`)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] text-xs font-bold"
            >
              W{week.num + 1} →
            </button>
          )}
        </div>
      </div>

      {/* Full-Width 12-Column Lesson Player */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Left 3 Columns: Structured 5-Stage Outline & Drop-In Metadata */}
        <aside className="xl:col-span-3 space-y-4">
          <div className="editorial-card p-3.5 space-y-1.5">
            <div className="px-2 py-1 text-[11px] font-mono uppercase tracking-wider font-bold text-[#5D5A53]">
              5-Stage Learning Cycle
            </div>
            {STAGES.map((st) => {
              const active = stage === st.key;
              const done = isDone(st.key);
              return (
                <button
                  key={st.key}
                  onClick={() => {
                    sfx.click();
                    setStage(st.key);
                  }}
                  className={`w-full p-3 rounded-xl text-left flex items-center justify-between gap-3 transition-all ${
                    active
                      ? 'bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614]'
                      : done
                      ? 'bg-[#E4F2EC]/75 text-[#1D6B4F] hover:bg-[#E4F2EC]'
                      : 'hover:bg-[#F6F3EC] dark:hover:bg-[#2A2723]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-[#D94826] text-white'
                          : done
                          ? 'bg-[#1D6B4F] text-white'
                          : 'bg-[#EFEAE0] dark:bg-[#2A2723] text-[#5D5A53]'
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : st.num}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold leading-tight">{st.label}</div>
                      <div
                        className={`text-[11px] truncate ${
                          active ? 'text-white/75 dark:text-[#161614]/70' : 'text-[#5D5A53] dark:text-[#ABA59A]'
                        }`}
                      >
                        {st.sub}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Module Specs & Live Drop-In */}
          <div className="editorial-card p-4 space-y-3 text-xs">
            <div className="font-mono uppercase font-bold text-[#5D5A53]">Module Details</div>
            <div className="flex justify-between py-1 border-b border-[#EFEAE0] dark:border-[#2D2925]">
              <span className="text-[#5D5A53]">Outcomes</span>
              <span className="font-mono font-bold">CLOs {week.clos.join(', ')}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#EFEAE0] dark:border-[#2D2925]">
              <span className="text-[#5D5A53]">Workload</span>
              <span className="font-mono font-bold">{week.minutes} mins</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[#5D5A53]">48h Window</span>
              <span className="font-mono font-bold uppercase text-[#1D6B4F]">{week.windowStatus || 'open'}</span>
            </div>
          </div>

          <div className="editorial-card p-4 space-y-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-mono uppercase font-bold text-[#2447B3]">
              <Video className="w-3.5 h-3.5" /> Optional Live Drop-In
            </div>
            <div className="font-bold">{week.dropinSchedule || 'Thursday · 7:00 PM IST'}</div>
            {week.recordingNote && (
              <p className="text-[#5D5A53] dark:text-[#ABA59A] leading-relaxed">{week.recordingNote}</p>
            )}
            {week.dropinUrl && (
              <a
                href={week.dropinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#2447B3] hover:underline"
              >
                Join Live Session <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </aside>

        {/* Right 9 Columns: Active Learning Stage Content */}
        <div className="xl:col-span-9 space-y-6">
          {/* STAGE 1: PLAY */}
          {stage === 'play' && (
            <div className="space-y-4">
              {week.secondaryGame && (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setUseSecondaryGame(false)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border ${
                      !useSecondaryGame
                        ? 'bg-[#161614] text-white border-[#161614]'
                        : 'bg-white dark:bg-[#201E1B] border-[#DED8CC]'
                    }`}
                  >
                    Simulation 1: {week.game.title}
                  </button>
                  <button
                    onClick={() => setUseSecondaryGame(true)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border ${
                      useSecondaryGame
                        ? 'bg-[#161614] text-white border-[#161614]'
                        : 'bg-white dark:bg-[#201E1B] border-[#DED8CC]'
                    }`}
                  >
                    Simulation 2: {week.secondaryGame.title}
                  </button>
                </div>
              )}

              <GameRenderer
                slug={useSecondaryGame && week.secondaryGame ? week.secondaryGame.slug : week.game.slug}
              />

              <div className="flex justify-end">
                <button
                  onClick={() => setStage('reflect')}
                  className="btn-tactile px-5 py-2.5 bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614] text-sm"
                >
                  Continue to Stage 2: Reflect <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 2: REFLECT */}
          {stage === 'reflect' && (
            <div className="grid lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 editorial-card p-6 space-y-4">
                <div className="font-mono text-xs uppercase font-bold text-[#D94826]">
                  Stage 2 · Reflective Observation (Kolb’s Cycle)
                </div>
                <h2 className="font-display text-2xl font-bold">Examine your strategic decisions</h2>
                <ul className="space-y-3">
                  {week.reflectPrompts.map((p, i) => (
                    <li
                      key={i}
                      className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] text-sm flex gap-3"
                    >
                      <span className="font-mono font-bold text-[#D94826]">0{i + 1}</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>

                {week.journal ? (
                  <div className="pt-4 border-t border-[#DED8CC] dark:border-[#35312C] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] uppercase font-bold text-[#1D6B4F]">
                          Graded Assessment · 7.5% Course Weight
                        </span>
                        <h3 className="font-display font-bold text-lg">{week.journal.title}</h3>
                      </div>
                      <span className="font-mono text-xs text-[#5D5A53]">
                        {wordCount(journalText)} words (target: 150–200)
                      </span>
                    </div>
                    <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A]">{week.journal.prompt}</p>
                    <textarea
                      value={journalText}
                      onChange={(e) => setJournalText(e.target.value)}
                      rows={6}
                      placeholder="Connect your simulation experience to formal game theory concepts and real IT/business decisions..."
                      className="w-full p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] focus:border-[#161614] outline-none text-sm"
                    />

                    {journalSaved?.feedback && (
                      <div className="p-3 rounded-xl bg-[#E4F2EC] border border-[#1D6B4F]/40 text-xs flex items-start gap-2">
                        <MessageSquareQuote className="w-4 h-4 text-[#1D6B4F] shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-[#1D6B4F]">
                            Lecturer Feedback ({journalSaved.solo_level || 'SOLO'} · {journalSaved.score}%):
                          </div>
                          <p className="text-[#161614] mt-0.5">{journalSaved.feedback}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        onClick={submitJournal}
                        className="btn-tactile px-5 py-2.5 bg-[#1D6B4F] text-white text-sm"
                      >
                        <Send className="w-4 h-4" /> Save Reflective Journal
                      </button>
                      {journalSaved?.score !== null && journalSaved?.score !== undefined && (
                        <span className="text-xs font-mono font-bold text-[#1D6B4F]">
                          Graded: {journalSaved.score}% ({journalSaved.solo_level || 'SOLO'})
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={async () => {
                      await markStage('reflect');
                      setStage('learn');
                    }}
                    className="btn-tactile px-5 py-2.5 bg-[#1D6B4F] text-white text-sm"
                  >
                    Mark Reflection Complete → Stage 3: Learn <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="lg:col-span-5 space-y-4">
                {week.poll && (
                  <div className="editorial-card p-6 space-y-3">
                    <div className="font-mono text-xs uppercase font-bold text-[#2447B3]">Cohort Pulse Poll</div>
                    <h3 className="font-display font-bold text-lg">{week.poll.title}</h3>
                    <div className="space-y-2">
                      {week.poll.options.map((opt, oi) => {
                        const votes = pollData.counts[oi] || 0;
                        const total = Object.values(pollData.counts).reduce((a, b) => a + b, 0) || 1;
                        const pct = Math.round((votes / total) * 100);
                        const picked = pollData.myVote === oi;
                        return (
                          <button
                            key={opt}
                            onClick={() => votePoll(oi)}
                            className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm transition-all ${
                              picked
                                ? 'bg-[#E6EEF9] border-[#2447B3] text-[#161614] font-bold'
                                : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC] dark:border-[#35312C] hover:border-[#161614]'
                            }`}
                          >
                            <div className="flex justify-between mb-1">
                              <span>{opt}</span>
                              <span className="font-mono text-xs">{pollData.myVote !== null ? `${pct}%` : ''}</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[#DED8CC] dark:bg-[#35312C] overflow-hidden">
                              <div
                                style={{ width: `${pollData.myVote !== null ? pct : 0}%` }}
                                className="h-full bg-[#2447B3]"
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STAGE 3: LEARN (Multimedia Concept Walkthrough + Illustrated Cards + Offline Notes) */}
          {stage === 'learn' && (
            <div className="space-y-6">
              {/* Interactive Multimedia Visual Lecture Player */}
              {activeSlide && (
                <div className="editorial-card overflow-hidden border-2 border-[#161614] dark:border-[#49443C]">
                  <div className="px-5 py-3.5 bg-[#161614] text-white flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 rounded bg-[#D94826] font-mono text-[11px] font-bold">
                        CONCEPT BRIEFING {slideIdx + 1}/{week.concepts.length}
                      </span>
                      <span className="text-xs font-mono opacity-80">Visual + Audio Narration + Low-Data Transcript</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={toggleNarration}
                        className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        {speaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
                        {speaking ? 'Stop Audio' : 'Narrate Slide'}
                      </button>
                      <button
                        onClick={() => setShowTranscript((v) => !v)}
                        className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        {showTranscript ? 'Hide Transcript' : 'Transcript'}
                      </button>
                    </div>
                  </div>

                  <div className="p-6 sm:p-7 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E6EEF9] text-[#2447B3] font-mono text-xs font-bold">
                        {activeSlide.tag}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {week.concepts.map((c, idx) => (
                          <button
                            key={c.title}
                            onClick={() => {
                              if (speaking && 'speechSynthesis' in window) {
                                window.speechSynthesis.cancel();
                                setSpeaking(false);
                              }
                              setSlideIdx(idx);
                            }}
                            className={`h-2 rounded-full transition-all ${
                              idx === slideIdx ? 'w-8 bg-[#D94826]' : 'w-2 bg-[#DED8CC] dark:bg-[#35312C]'
                            }`}
                            aria-label={`Slide ${idx + 1}`}
                          />
                        ))}
                      </div>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-bold">{activeSlide.title}</h2>
                    <p className="text-sm sm:text-base text-[#45423C] dark:text-[#D5CFC4] leading-relaxed">
                      {activeSlide.summary}
                    </p>

                    {activeSlide.bullets && (
                      <div className="grid sm:grid-cols-2 gap-3 pt-1">
                        {activeSlide.bullets.map((b, i) => (
                          <div
                            key={i}
                            className="p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] text-xs sm:text-sm leading-relaxed flex gap-2.5"
                          >
                            <span className="font-mono font-bold text-[#D94826]">0{i + 1}</span>
                            <span>{b}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeSlide.matrix && <PayoffMatrix matrix={activeSlide.matrix} />}

                    <div className="pt-3 border-t border-[#DED8CC] dark:border-[#35312C] flex items-center justify-between">
                      <button
                        disabled={slideIdx === 0}
                        onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                        className="px-3.5 py-1.5 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-xs font-bold disabled:opacity-40"
                      >
                        ← Previous Concept
                      </button>
                      <button
                        disabled={slideIdx === week.concepts.length - 1}
                        onClick={() => setSlideIdx((i) => Math.min(week.concepts.length - 1, i + 1))}
                        className="px-3.5 py-1.5 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-xs font-bold disabled:opacity-40"
                      >
                        Next Concept →
                      </button>
                    </div>
                  </div>

                  {showTranscript && (
                    <div className="px-6 py-4 bg-[#F6F3EC] dark:bg-[#24211D] border-t border-[#DED8CC] dark:border-[#35312C] space-y-2 text-xs">
                      <div className="font-mono uppercase font-bold text-[#5D5A53]">
                        Complete Week {week.num} Lecture Transcript
                      </div>
                      {week.concepts.map((c) => (
                        <p key={c.title} className="leading-relaxed">
                          <strong>{c.title}:</strong> {c.summary} {(c.bullets || []).join(' ')}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Shared Notes & Links added by the Lecturer for this exact week */}
              {weekMaterials.length > 0 && (
                <div className="editorial-card p-5 space-y-3 border border-[#C6D8F4] bg-[#F4F8FE] dark:bg-[#1B2230]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#2447B3]">
                      <FileText className="w-4 h-4" />
                      Shared by Your Lecturer (Week {week.num})
                    </div>
                    <span className="text-[11px] font-semibold text-[#1D6B4F] bg-[#E4F2EC] px-2.5 py-0.5 rounded-full">
                      Live from Dr. Aravinda Fernando
                    </span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {weekMaterials.map((m) => (
                      <div
                        key={m.id}
                        className="p-3.5 rounded-xl bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm">{m.title}</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#E6EEF9] text-[#2447B3] text-[10px] font-bold uppercase shrink-0">
                            {m.kind}
                          </span>
                        </div>
                        {m.description && (
                          <p className="text-xs text-[#64625B] dark:text-[#A19D94] leading-relaxed">{m.description}</p>
                        )}
                        {m.url && (
                          <a
                            href={m.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2447B3] hover:underline pt-0.5"
                          >
                            Open resource <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* All Concept Reference Cards Side-by-Side */}
              <div className="grid md:grid-cols-2 gap-5">
                {week.concepts.map((c) => (
                  <div key={c.title} className="editorial-card p-5 space-y-3">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E4F2EC] text-[#1D6B4F] font-mono text-xs font-bold">
                      {c.tag}
                    </span>
                    <h3 className="font-display text-xl font-bold">{c.title}</h3>
                    <p className="text-sm leading-relaxed">{c.summary}</p>
                    {c.bullets && (
                      <ul className="space-y-1.5">
                        {c.bullets.map((b, i) => (
                          <li key={i} className="text-xs sm:text-sm text-[#5D5A53] dark:text-[#C5BEB2] flex gap-2">
                            <span className="text-[#D94826] font-bold">•</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {c.matrix && <PayoffMatrix matrix={c.matrix} />}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={downloadNotes}
                  className="btn-tactile px-4 py-2.5 bg-white dark:bg-[#201E1B] text-xs sm:text-sm"
                >
                  <Download className="w-4 h-4 text-[#1D6B4F]" /> Download Printable Study Handout
                </button>
                <button
                  onClick={async () => {
                    await markStage('learn');
                    setStage('practice');
                  }}
                  className="btn-tactile px-6 py-2.5 bg-[#1D6B4F] text-white text-xs sm:text-sm"
                >
                  Complete Theory → Stage 4: Practice Lab & Quiz <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 4: PRACTICE */}
          {stage === 'practice' && (
            <div className="space-y-6">
              <PracticeLabRenderer slug={week.lab.slug} onFinish={() => markStage('practice')} />
              {week.diagnosticId && <QuizRunner quizId={week.diagnosticId} />}
              {week.recapQuizId && <QuizRunner quizId={week.recapQuizId} />}
              {week.quizId && <QuizRunner quizId={week.quizId} />}
              {week.midtestId && <QuizRunner quizId={week.midtestId} />}

              {week.capstone && (
                <div className="editorial-card p-6 space-y-4 border-2 border-[#1D6B4F]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#1D6B4F]">
                        WEEK 8 FINAL CAPSTONE · 30% COURSE GRADE
                      </span>
                      <h3 className="font-display text-2xl font-bold">{week.capstone.title}</h3>
                    </div>
                    <span className="font-mono text-xs text-[#5D5A53]">
                      {wordCount(capForm.content)} words (target: 700–800)
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <select
                      value={capForm.scenario}
                      onChange={(e) => setCapForm((f) => ({ ...f, scenario: e.target.value }))}
                      className="px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm font-semibold"
                    >
                      {week.capstone.scenarios.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <input
                      value={capForm.title}
                      onChange={(e) => setCapForm((f) => ({ ...f, title: e.target.value }))}
                      placeholder="Title of your strategic recommendation..."
                      className="px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
                    />
                  </div>

                  <div>
                    <div className="text-xs font-bold mb-1.5">Tag Course Concepts Applied (pick at least 3):</div>
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_CONCEPTS.map((concept) => {
                        const active = capForm.conceptsUsed.includes(concept);
                        return (
                          <button
                            key={concept}
                            type="button"
                            onClick={() =>
                              setCapForm((f) => ({
                                ...f,
                                conceptsUsed: active
                                  ? f.conceptsUsed.filter((x) => x !== concept)
                                  : [...f.conceptsUsed, concept],
                              }))
                            }
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                              active
                                ? 'bg-[#1D6B4F] text-white border-[#1D6B4F]'
                                : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC]'
                            }`}
                          >
                            {concept}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <textarea
                    rows={9}
                    value={capForm.content}
                    onChange={(e) => setCapForm((f) => ({ ...f, content: e.target.value }))}
                    placeholder="Formulate the strategic interaction (players, actions, payoffs, information), apply at least three game theory concepts, justify your recommendation, and explicitly note what the formal model leaves out..."
                    className="w-full p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm outline-none focus:border-[#161614]"
                  />

                  {capSaved?.feedback && (
                    <div className="p-3 rounded-xl bg-[#E4F2EC] border border-[#1D6B4F]/40 text-xs flex items-start gap-2">
                      <MessageSquareQuote className="w-4 h-4 text-[#1D6B4F] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-[#1D6B4F]">
                          Lecturer Assessment ({capSaved.solo_level || 'SOLO'} · {capSaved.score}%):
                        </div>
                        <p className="text-[#161614] mt-0.5">{capSaved.feedback}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      onClick={submitCapstone}
                      className="btn-tactile px-6 py-3 bg-[#1D6B4F] text-white text-sm"
                    >
                      Submit Capstone Case Study
                    </button>
                    {capSaved?.score !== null && capSaved?.score !== undefined && (
                      <span className="font-mono text-xs font-bold text-[#1D6B4F]">
                        Grade: {capSaved.score}% ({capSaved.solo_level || 'SOLO'})
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  onClick={() => setStage('discuss')}
                  className="btn-tactile px-5 py-2.5 bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614] text-sm"
                >
                  Continue to Stage 5: Discuss & Collaborate <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 5: DISCUSS & COLLABORATE */}
          {stage === 'discuss' && (
            <div className="grid lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 editorial-card p-6 space-y-4">
                <div className="font-mono text-xs uppercase font-bold text-[#D94826]">
                  Stage 5 · Weekly Academic Forum (10% Weight)
                </div>
                <p className="text-sm sm:text-base font-semibold leading-relaxed">{week.forumPrompt}</p>

                <form onSubmit={submitForum} className="space-y-3">
                  {replyTo && (
                    <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#E6EEF9] text-[#2447B3] text-xs font-semibold">
                      <span>Replying to {replyTo.full_name} (@{replyTo.nickname})</span>
                      <button type="button" onClick={() => setReplyTo(null)} className="underline">
                        Cancel
                      </button>
                    </div>
                  )}
                  <textarea
                    rows={3}
                    required
                    value={postBody}
                    onChange={(e) => setPostBody(e.target.value)}
                    placeholder={
                      replyTo
                        ? `Reply to ${replyTo.full_name}'s point...`
                        : 'Post your response and reply to two classmates...'
                    }
                    className="w-full p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] focus:border-[#161614] outline-none text-sm"
                  />
                  <button type="submit" className="btn-tactile px-5 py-2.5 bg-[#D94826] text-white text-xs sm:text-sm">
                    <Send className="w-3.5 h-3.5" /> {replyTo ? 'Send Peer Reply' : 'Post to Forum'}
                  </button>
                </form>

                <div className="space-y-3 pt-2">
                  {rootPosts.map((p) => {
                    const isStaff = p.role === 'instructor' || p.role === 'admin';
                    const children = repliesFor(p.id);
                    return (
                      <div
                        key={p.id}
                        className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] space-y-2.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{p.full_name}</span>
                            <span className="font-mono text-[#1D6B4F]">@{p.nickname}</span>
                            {isStaff && (
                              <span className="px-1.5 py-0.5 rounded bg-[#2447B3] text-white font-mono text-[10px] font-bold">
                                LECTURER
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[#5D5A53]">{p.created_at?.slice(0, 10)}</span>
                        </div>
                        <p className="text-sm leading-relaxed">{p.body}</p>
                        <button
                          type="button"
                          onClick={() => setReplyTo(p)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#2447B3] hover:underline"
                        >
                          <Reply className="w-3 h-3" /> Reply
                        </button>

                        {children.length > 0 && (
                          <div className="pl-3.5 border-l-2 border-[#DED8CC] dark:border-[#49443C] space-y-2 pt-1">
                            {children.map((ch) => (
                              <div
                                key={ch.id}
                                className="p-2.5 rounded-lg bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] text-xs space-y-1"
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold">{ch.full_name}</span>
                                    {(ch.role === 'instructor' || ch.role === 'admin') && (
                                      <span className="px-1.5 py-0.5 rounded bg-[#2447B3] text-white font-mono text-[9px] font-bold">
                                        LECTURER
                                      </span>
                                    )}
                                  </div>
                                  <span className="font-mono text-[10px] text-[#5D5A53]">
                                    {ch.created_at?.slice(0, 10)}
                                  </span>
                                </div>
                                <p>{ch.body}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right 5 Cols: Week 5 Group Strategy Wiki OR Week 8 Peer Capstone Review */}
              <div className="lg:col-span-5 space-y-4">
                {week.wikiTask && (
                  <div className="editorial-card p-6 space-y-3 border-2 border-[#2447B3]">
                    <div className="font-mono text-xs uppercase font-bold text-[#2447B3]">
                      {week.wikiTask.title} · 15% Grade
                    </div>
                    <p className="text-xs sm:text-sm text-[#5D5A53] dark:text-[#ABA59A]">{week.wikiTask.prompt}</p>
                    <input
                      value={wikiForm.groupName}
                      onChange={(e) => setWikiForm((f) => ({ ...f, groupName: e.target.value }))}
                      placeholder="Team / Group Name"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
                    />
                    <input
                      value={wikiForm.strategyName}
                      onChange={(e) => setWikiForm((f) => ({ ...f, strategyName: e.target.value }))}
                      placeholder="Tournament Rule Name"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
                    />
                    <textarea
                      rows={5}
                      value={wikiForm.body}
                      onChange={(e) => setWikiForm((f) => ({ ...f, body: e.target.value }))}
                      placeholder="Compare your tournament outcomes and explain why your strategy succeeded or failed..."
                      className="w-full p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
                    />

                    {wikiSaved?.feedback && (
                      <div className="p-2.5 rounded-lg bg-[#E4F2EC] border border-[#1D6B4F]/40 text-xs">
                        <strong className="text-[#1D6B4F]">Lecturer Feedback ({wikiSaved.score}%): </strong>
                        {wikiSaved.feedback}
                      </div>
                    )}

                    <button
                      onClick={submitWiki}
                      className="btn-tactile w-full py-2.5 bg-[#2447B3] text-white text-xs sm:text-sm"
                    >
                      Publish Group Wiki Report
                    </button>

                    {wikiGallery.length > 0 && (
                      <div className="pt-3 border-t border-[#DED8CC] space-y-2">
                        <div className="font-mono text-xs font-bold text-[#5D5A53]">SHARED CLASS WIKI PAGES</div>
                        {wikiGallery.map((g) => (
                          <div key={g.id} className="p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] text-xs">
                            <div className="font-bold text-[#1D6B4F]">
                              {g.strategy_name} · {g.group_name}
                            </div>
                            <p className="mt-1 line-clamp-3">{g.body}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {week.capstone && (
                  <div className="editorial-card p-5 space-y-4 border-2 border-[#1D6B4F]">
                    <div>
                      <div className="font-mono text-xs uppercase font-bold text-[#1D6B4F]">
                        Week 8 Collaborative Peer Review
                      </div>
                      <h3 className="font-display text-lg font-bold mt-0.5">Review a Classmate’s Capstone Draft</h3>
                      <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A]">
                        Evaluate a peer draft using the three-item rubric checklist below.
                      </p>
                    </div>

                    {peerDrafts.length === 0 ? (
                      <p className="text-xs text-[#5D5A53]">No peer capstone drafts submitted yet.</p>
                    ) : (
                      peerDrafts.slice(0, 2).map((pd) => {
                        const draft = peerReviewDrafts[pd.id] || {
                          clearGame: true,
                          threeConcepts: true,
                          modelLimits: true,
                          comment: pd.my_review || '',
                        };
                        return (
                          <div
                            key={pd.id}
                            className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] space-y-2.5 text-xs"
                          >
                            <div className="flex items-center justify-between font-mono">
                              <span className="font-bold text-[#2447B3]">@{pd.author_nickname}</span>
                              <span>{pd.word_count} words</span>
                            </div>
                            <div className="font-bold text-sm">{pd.title}</div>
                            <p className="text-[#5D5A53] dark:text-[#C5BEB2] line-clamp-5 leading-relaxed">
                              {pd.content}
                            </p>

                            <div className="space-y-1 pt-1">
                              {(
                                [
                                  ['clearGame', '1. Clearly defines players, strategies & payoffs'],
                                  ['threeConcepts', '2. Applies at least 3 course concepts accurately'],
                                  ['modelLimits', '3. Notes real-world model limitations honestly'],
                                ] as const
                              ).map(([k, label]) => (
                                <label key={k} className="flex items-center gap-2 cursor-pointer font-medium">
                                  <input
                                    type="checkbox"
                                    checked={draft[k]}
                                    onChange={(e) =>
                                      setPeerReviewDrafts((prev) => ({
                                        ...prev,
                                        [pd.id]: { ...draft, [k]: e.target.checked },
                                      }))
                                    }
                                    className="accent-[#1D6B4F]"
                                  />
                                  <span>{label}</span>
                                </label>
                              ))}
                            </div>

                            <textarea
                              rows={2}
                              value={draft.comment}
                              onChange={(e) =>
                                setPeerReviewDrafts((prev) => ({
                                  ...prev,
                                  [pd.id]: { ...draft, comment: e.target.value },
                                }))
                              }
                              placeholder="Constructive feedback for your classmate..."
                              className="w-full p-2.5 rounded-lg bg-white dark:bg-[#201E1B] border border-[#DED8CC] text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => submitPeerReview(pd.id)}
                              className="btn-tactile w-full py-2 bg-[#1D6B4F] text-white text-xs"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Submit Peer Review
                            </button>
                          </div>
                        );
                      })
                    )}

                    {reviewsReceived.length > 0 && (
                      <div className="pt-2 border-t border-[#DED8CC] space-y-2">
                        <div className="font-mono text-[11px] uppercase font-bold text-[#5D5A53]">
                          Peer Feedback Received on Your Draft
                        </div>
                        {reviewsReceived.map((r) => (
                          <div key={r.id} className="p-2.5 rounded-lg bg-white dark:bg-[#201E1B] text-xs">
                            <span className="font-mono font-bold text-[#1D6B4F]">@{r.reviewer_nickname}: </span>
                            {r.comment}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {!week.wikiTask && !week.capstone && (
                  <div className="editorial-card p-5 space-y-2 text-xs">
                    <div className="font-mono uppercase font-bold text-[#1D6B4F]">Participation Rubric</div>
                    <p className="text-[#5D5A53] dark:text-[#ABA59A] leading-relaxed">
                      Full weekly discussion credit requires one original strategic contribution grounded in Week{' '}
                      {week.num} concepts plus two thoughtful peer replies. Lecturers respond to active threads within
                      48 hours.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
