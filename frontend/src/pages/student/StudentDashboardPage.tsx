import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Gamepad2,
  Megaphone,
  MessageSquareQuote,
  Play,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GameArtwork } from '../../components/GameArtwork';
import { MiniCalendar } from '../../components/MiniCalendar';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';
import type { WeekMaterial } from '../../types';

const STAGE_LABELS: Record<'play' | 'reflect' | 'learn' | 'practice' | 'discuss', string> = {
  play: 'Play game',
  reflect: 'Reflect',
  learn: 'Read notes',
  practice: 'Practice quiz',
  discuss: 'Class chat',
};

export function StudentDashboardPage() {
  const { user, course, progress } = useAuth();
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [materials, setMaterials] = useState<WeekMaterial[]>([]);
  const [assessments, setAssessments] = useState<any>(null);

  useEffect(() => {
    api<{ announcements: any[] }>('/api/community/announcements')
      .then((d) => setAnnouncements(d.announcements || []))
      .catch(() => {});
    api<{ materials: WeekMaterial[] }>('/api/course/materials')
      .then((d) => setMaterials(d.materials || []))
      .catch(() => {});
    api('/api/course/my-assessments')
      .then(setAssessments)
      .catch(() => {});
  }, []);

  if (!course) return null;

  const doneCount = (weekId: string) =>
    ['play', 'reflect', 'learn', 'practice', 'discuss'].filter((k) =>
      Boolean(progress?.completedStages[`${weekId}:${k}`])
    ).length;

  const nextWeek = course.weeks.find((w) => doneCount(w.id) < 5) || course.weeks[0];
  const nextStage =
    (['play', 'reflect', 'learn', 'practice', 'discuss'] as const).find(
      (k) => !progress?.completedStages[`${nextWeek.id}:${k}`]
    ) || 'play';

  const pct = progress?.completion.pct ?? 0;
  const grade = progress?.grade.total ?? 0;
  const latestAnn = announcements[0];
  const latestMat = materials[0];

  const allGraded = [
    ...(assessments?.journals || []).map((j: any) => ({
      title: j.journal_id === 'j1' ? 'Journal 1' : 'Journal 2',
      score: j.score,
      feedback: j.feedback,
      to: `/student/modules/${j.week_id.replace('w', '')}?stage=reflect`,
    })),
    assessments?.wiki
      ? {
          title: 'Group Report',
          score: assessments.wiki.score,
          feedback: assessments.wiki.feedback,
          to: '/student/modules/5?stage=discuss',
        }
      : null,
    assessments?.capstone
      ? {
          title: 'Final Project',
          score: assessments.capstone.score,
          feedback: assessments.capstone.feedback,
          to: '/student/modules/8?stage=practice',
        }
      : null,
  ].filter((x) => x && x.score !== null && x.score !== undefined);
  const latestGrade = allGraded[0];

  const nextQuiz = (assessments?.quizzes || []).find((q: any) => q.graded && q.attemptsUsed === 0);
  const hasJ1 = assessments?.journals?.some((j: any) => j.journal_id === 'j1');
  const hasJ2 = assessments?.journals?.some((j: any) => j.journal_id === 'j2');

  const tasks = [
    {
      title: `Week ${nextWeek.num}: ${STAGE_LABELS[nextStage]}`,
      sub: nextWeek.title,
      action: 'Start',
      to: `/student/modules/${nextWeek.num}?stage=${nextStage}`,
      icon: Gamepad2,
      tone: 'bg-[#FDECE6] text-[#D94826]',
    },
    !hasJ1
      ? {
          title: 'Reflective Journal 1',
          sub: 'Week 3 · 7.5%',
          action: 'Write',
          to: '/student/modules/3?stage=reflect',
          icon: ClipboardCheck,
          tone: 'bg-[#E6EEF9] text-[#2447B3]',
        }
      : !hasJ2
      ? {
          title: 'Reflective Journal 2',
          sub: 'Week 6 · 7.5%',
          action: 'Write',
          to: '/student/modules/6?stage=reflect',
          icon: ClipboardCheck,
          tone: 'bg-[#E6EEF9] text-[#2447B3]',
        }
      : {
          title: 'Final Project',
          sub: 'Week 8 · 30%',
          action: 'Open',
          to: '/student/modules/8?stage=practice',
          icon: FileText,
          tone: 'bg-[#FBF1DD] text-[#B46E09]',
        },
    nextQuiz
      ? {
          title: nextQuiz.title,
          sub: `${nextQuiz.questionCount} Qs · ${nextQuiz.timeLimitMin} min`,
          action: 'Take Quiz',
          to: `/student/modules/${nextQuiz.weekId.replace('w', '')}?stage=practice`,
          icon: CheckCircle2,
          tone: 'bg-[#E4F2EC] text-[#1D6B4F]',
        }
      : null,
  ].filter(Boolean) as {
    title: string;
    sub: string;
    action: string;
    to: string;
    icon: React.ComponentType<{ className?: string }>;
    tone: string;
  }[];

  return (
    <div className="space-y-6">
      {/* Compact Visual Hero Continue Banner */}
      <section className="rounded-2xl border border-[#E6E2D8] dark:border-[#2D2B27] bg-gradient-to-br from-[#FFF6EE] via-[#FFFFFF] to-[#EEF4FF] dark:from-[#241E1A] dark:via-[#1C1B19] dark:to-[#19202E] p-6 grid md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded-full bg-white/90 dark:bg-[#252320] border border-[#E6E2D8] text-[#D94826]">
              Week {nextWeek.num} · Up next
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#E4F2EC] text-[#1D6B4F]">{pct}% done</span>
            <span className="px-2.5 py-1 rounded-full bg-[#E6EEF9] text-[#2447B3]">{grade}% grade</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hi {user?.fullName.split(' ')[0]} — {nextWeek.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              onClick={() => {
                sfx.click();
                navigate(`/student/modules/${nextWeek.num}?stage=${nextStage}`);
              }}
              className="btn-tactile px-5 py-2.5 bg-[#D94826] hover:bg-[#C23D1E] text-white text-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              {STAGE_LABELS[nextStage]}
            </button>
            <button
              onClick={() => navigate('/student/modules')}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] hover:border-[#18181B] text-sm font-semibold inline-flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-[#1D6B4F]" />
              Course Progress <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="md:col-span-4 hidden md:block">
          <GameArtwork slug={nextWeek.game.slug} className="w-full h-32 rounded-xl border border-[#E6E2D8] bg-white" />
        </div>
      </section>

      {/* Essential Live Items (Left) + Mini Calendar (Right) */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-5">
          {/* 1. Real Tasks To Do */}
          <section className="editorial-card rounded-2xl p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">To Do</h2>
              <button
                onClick={() => navigate('/student/assessments')}
                className="text-xs font-semibold text-[#2447B3] hover:underline inline-flex items-center gap-1"
              >
                All tasks <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-[#EFECE4] dark:divide-[#2A2825]">
              {tasks.map((t, i) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.title}
                    onClick={() => {
                      sfx.click();
                      navigate(t.to);
                    }}
                    className="w-full py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 text-left hover:opacity-85 transition-opacity"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${t.tone}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm truncate">{t.title}</div>
                        <div className="text-xs text-[#64625B] truncate">{t.sub}</div>
                      </div>
                    </div>
                    <span
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 shrink-0 ${
                        i === 0 ? 'bg-[#D94826] text-white' : 'bg-[#F2EFE8] dark:bg-[#252320]'
                      }`}
                    >
                      {t.action} <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Live Updates from Your Lecturer */}
          <section className="editorial-card rounded-2xl p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">From Your Lecturer</h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D6B4F]">
                <span className="w-2 h-2 rounded-full bg-[#1D6B4F] animate-pulse" /> Live
              </span>
            </div>

            {latestAnn && (
              <div className="p-3.5 rounded-xl bg-[#FBF1DD]/70 dark:bg-[#2A2419] flex items-start gap-3 text-xs">
                <Megaphone className="w-4 h-4 text-[#B46E09] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="font-bold text-sm">{latestAnn.title}</div>
                  <p className="text-[#4B4943] dark:text-[#C4C0B6] mt-0.5">{latestAnn.body}</p>
                </div>
              </div>
            )}

            {latestMat && (
              <button
                onClick={() => navigate(`/student/modules/${latestMat.week_id.replace('w', '')}?stage=learn`)}
                className="w-full p-3.5 rounded-xl bg-[#E6EEF9]/70 dark:bg-[#1C2332] hover:bg-[#DCE8FB] flex items-center justify-between gap-3 text-left text-xs transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-[#2447B3] shrink-0" />
                  <span className="font-semibold text-sm truncate">
                    Week {latestMat.week_id.replace('w', '')} · {latestMat.title}
                  </span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#2447B3] shrink-0" />
              </button>
            )}

            {latestGrade && (
              <button
                onClick={() => navigate(latestGrade.to)}
                className="w-full p-3.5 rounded-xl bg-[#E4F2EC]/70 dark:bg-[#182921] hover:bg-[#D5ECE1] flex items-center justify-between gap-3 text-left text-xs transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <MessageSquareQuote className="w-4 h-4 text-[#1D6B4F] shrink-0" />
                  <span className="font-semibold text-sm truncate">
                    {latestGrade.title} graded: {latestGrade.score}%
                  </span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#1D6B4F] shrink-0" />
              </button>
            )}
          </section>
        </div>

        {/* Right Column: Interactive Mini Calendar */}
        <div className="xl:col-span-4">
          <MiniCalendar liveClassUrl={nextWeek.dropinUrl} pendingCount={tasks.length} role="student" />
        </div>
      </div>
    </div>
  );
}
