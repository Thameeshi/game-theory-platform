import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

type ViewMode = 'preview' | 'play' | 'key';

export function LecturerAssessmentsPage() {
  const [tab, setTab] = useState<'quizzes' | 'export'>('quizzes');
  const [bank, setBank] = useState<any>(null);
  const [manifest, setManifest] = useState<any>(null);
  const [activeId, setActiveId] = useState<string>('pretest');
  const [mode, setMode] = useState<ViewMode>('preview');
  const [query, setQuery] = useState('');
  const [showKeyFeedback, setShowKeyFeedback] = useState(true);

  // Interactive test state (Preview + Step-by-Step Player)
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [stepIdx, setStepIdx] = useState(0);
  const [revealAll, setRevealAll] = useState(false);

  // Export tab state
  const [hostedOrigin, setHostedOrigin] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.origin : 'https://your-app.onrender.com'
  );
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    api('/api/instructor/question-bank')
      .then((d) => {
        setBank(d);
        if (d.quizzes?.[0]) setActiveId(d.quizzes[0].id);
      })
      .catch(() => {});
    api('/api/moodle/manifest')
      .then(setManifest)
      .catch(() => {});
  }, []);

  const selectQuiz = (id: string) => {
    setActiveId(id);
    setPicks({});
    setStepIdx(0);
    setRevealAll(false);
    setQuery('');
    sfx.click();
  };

  const resetTry = () => {
    setPicks({});
    setStepIdx(0);
    setRevealAll(false);
    sfx.click();
  };

  const chooseOption = (qIdx: number, optIdx: number, correctIdx: number) => {
    if (picks[qIdx] !== undefined) return;
    setPicks((prev) => ({ ...prev, [qIdx]: optIdx }));
    if (optIdx === correctIdx) sfx.success();
    else sfx.alert();
  };

  const copySnippet = (slug: string, title: string) => {
    const cleanBase = hostedOrigin.trim().replace(/\/$/, '');
    const snippet = `<iframe src="${cleanBase}/embed/game/${slug}" width="100%" height="680" style="border:1px solid #e6e2d8;border-radius:14px;" loading="lazy" title="${title}"></iframe>`;
    navigator.clipboard.writeText(snippet);
    setCopied(slug);
    sfx.click();
    setTimeout(() => setCopied(null), 2000);
  };

  if (!bank) return <div className="p-6 text-sm text-[#64625B]">Loading quizzes...</div>;

  const activeQuiz = bank.quizzes.find((q: any) => q.id === activeId) || bank.quizzes[0];
  const questions: any[] = activeQuiz?.questions || [];

  const filteredQuestions = questions
    .map((item, origIdx) => ({ item, origIdx }))
    .filter(({ item }) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return item.q.toLowerCase().includes(q) || item.opts.some((o: string) => o.toLowerCase().includes(q));
    });

  const answeredCount = Object.keys(picks).length;
  const correctCount = questions.reduce((acc, q, i) => acc + (picks[i] === q.ans ? 1 : 0), 0);
  const scorePct = answeredCount > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const avgColor = (v: number | null) =>
    v === null ? 'bg-[#E6E2D8]' : v >= 75 ? 'bg-[#1D6B4F]' : v >= 50 ? 'bg-[#D97706]' : 'bg-[#D94826]';

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">Quizzes</h1>
          <span className="px-2.5 py-1 rounded-full bg-[#E6EEF9] text-[#2447B3] text-xs font-bold tabular-nums">
            {bank.totalQuestions} questions
          </span>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] self-start sm:self-auto">
          <button
            onClick={() => setTab('quizzes')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
              tab === 'quizzes' ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
            }`}
          >
            Quizzes ({bank.quizzes.length})
          </button>
          <button
            onClick={() => setTab('export')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
              tab === 'export' ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
            }`}
          >
            Moodle Export
          </button>
        </div>
      </div>

      {tab === 'quizzes' && (
        <div className="grid xl:grid-cols-12 gap-5 items-start">
          {/* Left: Clean Visual Quiz List */}
          <aside className="xl:col-span-4 space-y-2.5">
            {bank.quizzes.map((q: any) => {
              const active = q.id === activeId;
              const avg = q.classAvgPct;
              return (
                <button
                  key={q.id}
                  onClick={() => selectQuiz(q.id)}
                  className={`w-full p-4 rounded-2xl border text-left space-y-2.5 transition-all ${
                    active
                      ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#F4F2EC] dark:text-[#18181B] shadow-md'
                      : 'editorial-card hover:border-[#C8C2B4]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className={active ? 'text-[#FDBA74] font-bold' : 'text-[#D94826] font-bold'}>
                      Week {q.weekId.replace('w', '')} · {q.questions.length} Qs
                    </span>
                    <span className={`tabular-nums ${active ? 'text-white/75 dark:text-[#18181B]/70' : 'text-[#64625B]'}`}>
                      {q.totalAttempts} tried
                    </span>
                  </div>
                  <div className="font-semibold text-sm leading-snug">{q.title}</div>
                  <div className="flex items-center gap-2.5">
                    <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${active ? 'bg-white/20 dark:bg-[#18181B]/15' : 'bg-[#EFECE4] dark:bg-[#2D2B27]'}`}>
                      <div
                        style={{ width: `${avg ?? 0}%` }}
                        className={`h-full rounded-full ${avgColor(avg)}`}
                      />
                    </div>
                    <span className={`text-[11px] font-bold tabular-nums w-10 text-right ${active ? 'opacity-90' : 'text-[#64625B]'}`}>
                      {avg !== null ? `${avg}%` : '—'}
                    </span>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Right: Interactive Quiz Workspace */}
          {activeQuiz && (
            <section className="xl:col-span-8 space-y-4">
              {/* Top Stats & Mode Bar */}
              <div className="editorial-card rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold">{activeQuiz.title}</h2>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs font-semibold">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F2EFE8] dark:bg-[#252320] text-[#4B4943] dark:text-[#C4C0B6] tabular-nums">
                        {questions.length} Qs
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F2EFE8] dark:bg-[#252320] text-[#4B4943] dark:text-[#C4C0B6] tabular-nums">
                        {activeQuiz.timeLimitMin} min
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E6EEF9] text-[#2447B3] tabular-nums">
                        {activeQuiz.graded ? `Graded · ${activeQuiz.maxAttempts} tries` : 'Practice'}
                      </span>
                      {activeQuiz.classAvgPct !== null && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E4F2EC] text-[#1D6B4F] tabular-nums">
                          Class Avg: {activeQuiz.classAvgPct}%
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Mode Switcher */}
                  <div className="inline-flex p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#252320] border border-[#E6E2D8] dark:border-[#2D2B27]">
                    {(
                      [
                        ['preview', 'Try Quiz'],
                        ['play', '1-by-1'],
                        ['key', 'Answers'],
                      ] as const
                    ).map(([m, label]) => (
                      <button
                        key={m}
                        onClick={() => {
                          setMode(m);
                          sfx.click();
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                          mode === m ? 'bg-white dark:bg-[#1C1B19] shadow-xs text-[#18181B] dark:text-white' : 'text-[#64625B]'
                        }`}
                      >
                        {m === 'play' && <Play className="w-3 h-3" />}
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Score & Quick Controls */}
                {mode !== 'key' ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6E2D8] dark:border-[#2D2B27]">
                    <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                      <div className="flex-1 h-2 rounded-full bg-[#EFECE4] dark:bg-[#2D2B27] overflow-hidden">
                        <div
                          style={{ width: `${Math.round((answeredCount / Math.max(1, questions.length)) * 100)}%` }}
                          className="h-full bg-[#D94826] rounded-full transition-all duration-300"
                        />
                      </div>
                      <span className="text-xs font-bold tabular-nums text-[#4B4943] dark:text-[#C4C0B6]">
                        {correctCount}/{questions.length} right
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {mode === 'preview' && (
                        <button
                          onClick={() => setRevealAll((v) => !v)}
                          className="px-3 py-1.5 rounded-lg bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          {revealAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          {revealAll ? 'Hide Answers' : 'Reveal All'}
                        </button>
                      )}
                      <button
                        onClick={resetTry}
                        className="px-3 py-1.5 rounded-lg bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Reset
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6E2D8] dark:border-[#2D2B27]">
                    <div className="relative flex-1 min-w-[180px] max-w-sm">
                      <Search className="w-4 h-4 text-[#64625B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search questions..."
                        className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] text-xs outline-none focus:border-[#18181B]"
                      />
                    </div>
                    <button
                      onClick={() => setShowKeyFeedback((v) => !v)}
                      className="px-3 py-1.5 rounded-lg bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] text-xs font-semibold"
                    >
                      {showKeyFeedback ? 'Hide Notes' : 'Show Notes'}
                    </button>
                  </div>
                )}
              </div>

              {/* MODE 1: Interactive Step-by-Step 1-by-1 Player */}
              {mode === 'play' && questions[stepIdx] && (
                <div className="editorial-card rounded-2xl p-6 sm:p-7 space-y-5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#64625B]">
                    <span className="text-[#D94826]">
                      Question {stepIdx + 1} of {questions.length}
                    </span>
                    <span className="tabular-nums">Score: {scorePct}%</span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                    {questions[stepIdx].q}
                  </h3>

                  <div className="grid gap-2.5">
                    {questions[stepIdx].opts.map((opt: string, oi: number) => {
                      const picked = picks[stepIdx];
                      const answered = picked !== undefined;
                      const isAns = oi === questions[stepIdx].ans;
                      const isPicked = picked === oi;

                      let cls = 'bg-[#F8F6F1] dark:bg-[#252320] border-[#E6E2D8] dark:border-[#2D2B27] hover:border-[#2447B3] hover:bg-[#F4F8FF]';
                      if (answered) {
                        if (isAns) cls = 'bg-[#E4F2EC] border-[#1D6B4F] text-[#14532D] font-semibold';
                        else if (isPicked) cls = 'bg-[#FDECE6] border-[#D94826] text-[#9A2E14] font-semibold';
                        else cls = 'bg-[#F8F6F1] dark:bg-[#252320] border-[#E6E2D8] opacity-60';
                      }

                      return (
                        <button
                          key={oi}
                          type="button"
                          onClick={() => chooseOption(stepIdx, oi, questions[stepIdx].ans)}
                          className={`w-full p-4 rounded-xl border-2 text-left text-sm flex items-center justify-between gap-3 transition-all ${cls}`}
                        >
                          <span className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-lg bg-white dark:bg-[#1C1B19] border border-current/15 font-bold text-xs flex items-center justify-center shrink-0">
                              {String.fromCharCode(65 + oi)}
                            </span>
                            <span>{opt}</span>
                          </span>
                          {answered && isAns && <CheckCircle2 className="w-5 h-5 text-[#1D6B4F] shrink-0" />}
                          {answered && isPicked && !isAns && <XCircle className="w-5 h-5 text-[#D94826] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {picks[stepIdx] !== undefined && (
                    <div
                      className={`p-4 rounded-xl text-sm leading-relaxed ${
                        picks[stepIdx] === questions[stepIdx].ans
                          ? 'bg-[#E4F2EC] text-[#14532D]'
                          : 'bg-[#FDECE6] text-[#9A2E14]'
                      }`}
                    >
                      <strong>{picks[stepIdx] === questions[stepIdx].ans ? 'Correct! ' : 'Not quite. '}</strong>
                      {questions[stepIdx].fb}
                    </div>
                  )}

                  {/* Quick Jump Dots & Prev/Next */}
                  <div className="pt-3 border-t border-[#E6E2D8] dark:border-[#2D2B27] flex flex-wrap items-center justify-between gap-3">
                    <button
                      disabled={stepIdx === 0}
                      onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                      className="px-4 py-2 rounded-xl bg-[#F2EFE8] dark:bg-[#252320] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Prev
                    </button>

                    <div className="flex flex-wrap gap-1.5 justify-center">
                      {questions.map((q, i) => {
                        const p = picks[i];
                        const bg =
                          i === stepIdx
                            ? 'bg-[#18181B] text-white'
                            : p === undefined
                            ? 'bg-[#EFECE4] text-[#64625B]'
                            : p === q.ans
                            ? 'bg-[#1D6B4F] text-white'
                            : 'bg-[#D94826] text-white';
                        return (
                          <button
                            key={i}
                            onClick={() => setStepIdx(i)}
                            className={`w-6 h-6 rounded-md text-[11px] font-bold tabular-nums transition-colors ${bg}`}
                          >
                            {i + 1}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      disabled={stepIdx === questions.length - 1}
                      onClick={() => setStepIdx((i) => Math.min(questions.length - 1, i + 1))}
                      className="px-4 py-2 rounded-xl bg-[#18181B] text-white dark:bg-[#F4F2EC] dark:text-[#18181B] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
                    >
                      Next <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* MODE 2 & 3: Interactive List (Try Quiz OR Answer Key) */}
              {mode !== 'play' && (
                <div className="space-y-3">
                  {filteredQuestions.map(({ item, origIdx }) => {
                    const picked = picks[origIdx];
                    const showCorrect = mode === 'key' || revealAll || picked !== undefined;
                    return (
                      <div key={origIdx} className="editorial-card rounded-2xl p-5 space-y-3">
                        <div className="text-sm sm:text-base font-bold leading-snug">
                          <span className="text-[#D94826] mr-2">Q{origIdx + 1}.</span>
                          {item.q}
                        </div>

                        <div className="grid sm:grid-cols-2 gap-2">
                          {item.opts.map((opt: string, oi: number) => {
                            const isAns = oi === item.ans;
                            const isPicked = picked === oi;

                            let cls = 'bg-[#F8F6F1] dark:bg-[#252320] border-[#E6E2D8] dark:border-[#2D2B27] hover:border-[#2447B3]';
                            if (showCorrect && isAns) {
                              cls = 'bg-[#E4F2EC] border-[#1D6B4F] text-[#14532D] font-semibold';
                            } else if (mode === 'preview' && isPicked && !isAns) {
                              cls = 'bg-[#FDECE6] border-[#D94826] text-[#9A2E14] font-semibold';
                            }

                            return (
                              <button
                                key={oi}
                                type="button"
                                disabled={mode === 'key' || revealAll}
                                onClick={() => chooseOption(origIdx, oi, item.ans)}
                                className={`p-3 rounded-xl border text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${cls} ${
                                  mode === 'key' ? 'cursor-default' : 'cursor-pointer'
                                }`}
                              >
                                <span>
                                  <strong className="mr-1.5">{String.fromCharCode(65 + oi)}.</strong>
                                  {opt}
                                </span>
                                {showCorrect && isAns && <CheckCircle2 className="w-4 h-4 text-[#1D6B4F] shrink-0" />}
                                {mode === 'preview' && isPicked && !isAns && (
                                  <XCircle className="w-4 h-4 text-[#D94826] shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {((mode === 'key' && showKeyFeedback) || (mode === 'preview' && (revealAll || picked !== undefined))) && (
                          <div className="text-xs text-[#4B4943] dark:text-[#C4C0B6] bg-[#F8F6F1] dark:bg-[#252320] px-3.5 py-2.5 rounded-xl">
                            <strong className="text-[#2447B3]">Why: </strong>
                            {item.fb}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* Clean Moodle Export Tab */}
      {tab === 'export' && (
        <div className="space-y-5">
          <div className="editorial-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold">MoodleCloud Export</h2>
              <p className="text-xs sm:text-sm text-[#64625B] mt-0.5">
                Download all {bank.totalQuestions} questions as XML or copy any game embed link.
              </p>
            </div>
            <a
              href="/api/moodle/question-bank.xml"
              download
              className="btn-tactile px-5 py-2.5 bg-[#D94826] hover:bg-[#C23D1E] text-white text-sm"
            >
              <Download className="w-4 h-4" /> Download XML
            </a>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <label className="text-xs font-semibold text-[#64625B] shrink-0">Site URL:</label>
            <input
              value={hostedOrigin}
              onChange={(e) => setHostedOrigin(e.target.value)}
              placeholder="https://equilibrium-lms.onrender.com"
              className="flex-1 max-w-md px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] text-xs outline-none"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {(manifest?.embeddableGames || []).map((g: any) => (
              <div key={g.slug} className="editorial-card rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#1D6B4F]">Week {g.week}</div>
                  <div className="font-semibold text-sm truncate">{g.title}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`/embed/game/${g.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8]"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => copySnippet(g.slug, g.title)}
                    className="px-3 py-2 rounded-lg bg-[#18181B] text-white dark:bg-[#F4F2EC] dark:text-[#18181B] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    {copied === g.slug ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied === g.slug ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
