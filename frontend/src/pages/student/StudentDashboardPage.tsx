import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  ClipboardCheck,
  ExternalLink,
  Megaphone,
  Play,
  TrendingUp,
  Video,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GameArtwork } from '../../components/GameArtwork';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

export function StudentDashboardPage() {
  const { user, course, progress } = useAuth();
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    api<{ announcements: any[] }>('/api/community/announcements')
      .then((d) => setAnnouncements(d.announcements || []))
      .catch(() => {});
  }, []);

  if (!course) return null;

  const doneCount = (weekId: string) =>
    ['play', 'reflect', 'learn', 'practice', 'discuss'].filter(
      (k) => Boolean(progress?.completedStages[`${weekId}:${k}`])
    ).length;

  const nextWeek = course.weeks.find((w) => doneCount(w.id) < 5) || course.weeks[0];
  const pct = progress?.completion.pct ?? 0;
  const grade = progress?.grade.total ?? 0;
  const badgesEarned = progress?.badges.length ?? 0;
  const prePct = progress?.grade.diagnostic.prePct;
  const postPct = progress?.grade.diagnostic.postPct;

  const pendingTasks = [
    ...(prePct === null ? [{ label: 'Week 1 Diagnostic Pre-Test (Ungraded)', to: '/student/modules/1' }] : []),
    ...course.weeks
      .filter((w) => w.quizId && progress?.grade.breakdown.quizzes.perQuiz[w.quizId] === null)
      .slice(0, 2)
      .map((w) => ({ label: `Week ${w.num} Graded Quiz (${w.shortTag})`, to: `/student/modules/${w.num}` })),
    ...(progress?.grade.breakdown.journals.j1 === null
      ? [{ label: 'Week 3 Reflective Journal 1 (7.5%)', to: '/student/modules/3' }]
      : []),
    ...(progress?.grade.breakdown.midtest.pct === null
      ? [{ label: 'Week 4 Mid-Course Test (10%)', to: '/student/modules/4' }]
      : []),
    ...(progress?.grade.breakdown.wiki.score === null
      ? [{ label: 'Week 5 Group Strategy Wiki (15%)', to: '/student/modules/5' }]
      : []),
  ].slice(0, 4);

  return (
    <div className="space-y-7">
      {/* Top Student Header & Academic KPI Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs uppercase tracking-wider text-[#1D6B4F] font-bold mb-1">
            {course.meta.moduleCode} · {course.meta.credits || 'Level 2 Undergraduate Module'}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {user?.fullName}
          </h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-0.5">
            Index No: <span className="font-mono font-semibold">{user?.indexNumber || 'Student'}</span> · Leaderboard Alias:{' '}
            <span className="font-mono font-semibold text-[#1D6B4F]">@{user?.nickname}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => navigate(`/student/modules/${nextWeek.num}`)}
            className="btn-tactile px-4 py-2.5 bg-[#D94826] hover:bg-[#C23D1E] text-white text-xs sm:text-sm"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Resume Week {nextWeek.num}
          </button>
          <button
            onClick={() => navigate('/student/assessments')}
            className="btn-tactile px-4 py-2.5 bg-white dark:bg-[#201E1B] text-[#161614] dark:text-white text-xs sm:text-sm"
          >
            <ClipboardCheck className="w-4 h-4 text-[#2447B3]" />
            My Assessments
          </button>
        </div>
      </div>

      {/* 4 Balanced Full-Width Metric Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          onClick={() => navigate('/student/modules')}
          className="editorial-card editorial-card-interactive p-5 text-left"
        >
          <div className="flex items-center justify-between text-xs font-mono text-[#5D5A53] dark:text-[#ABA59A]">
            <span>MODULE PROGRESS</span>
            <BookOpen className="w-4 h-4 text-[#1D6B4F]" />
          </div>
          <div className="font-display text-3xl font-bold text-[#1D6B4F] mt-2">{pct}%</div>
          <div className="mt-2 h-1.5 rounded-full bg-[#EFEAE0] dark:bg-[#35312C] overflow-hidden">
            <div style={{ width: `${pct}%` }} className="h-full bg-[#1D6B4F]" />
          </div>
          <div className="text-xs text-[#5D5A53] dark:text-[#ABA59A] mt-1.5">
            {progress?.completion.done ?? 0} of {progress?.completion.total ?? 40} learning stages
          </div>
        </button>

        <button
          onClick={() => navigate('/student/grades')}
          className="editorial-card editorial-card-interactive p-5 text-left"
        >
          <div className="flex items-center justify-between text-xs font-mono text-[#5D5A53] dark:text-[#ABA59A]">
            <span>COURSE GRADE</span>
            <TrendingUp className="w-4 h-4 text-[#2447B3]" />
          </div>
          <div className="font-display text-3xl font-bold text-[#2447B3] mt-2">{grade}%</div>
          <div className="text-xs text-[#5D5A53] dark:text-[#ABA59A] mt-2">
            Continuous weighted total (out of 100%)
          </div>
        </button>

        <button
          onClick={() => navigate('/student/grades')}
          className="editorial-card editorial-card-interactive p-5 text-left"
        >
          <div className="flex items-center justify-between text-xs font-mono text-[#5D5A53] dark:text-[#ABA59A]">
            <span>ACHIEVEMENTS</span>
            <Award className="w-4 h-4 text-[#D18612]" />
          </div>
          <div className="font-display text-3xl font-bold text-[#D18612] mt-2">
            {badgesEarned} / {course.badges.length}
          </div>
          <div className="text-xs text-[#5D5A53] dark:text-[#ABA59A] mt-2">
            Mastery & simulation badges unlocked
          </div>
        </button>

        <button
          onClick={() => navigate('/student/assessments')}
          className="editorial-card editorial-card-interactive p-5 text-left"
        >
          <div className="flex items-center justify-between text-xs font-mono text-[#5D5A53] dark:text-[#ABA59A]">
            <span>DIAGNOSTIC BENCHMARK</span>
            <ClipboardCheck className="w-4 h-4 text-[#D94826]" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold mt-2">
            {prePct ?? '—'}% <span className="text-base font-normal text-[#5D5A53]">→</span> {postPct ?? '—'}%
          </div>
          <div className="text-xs text-[#5D5A53] dark:text-[#ABA59A] mt-2">
            Pre-Test vs Week 8 Post-Test score
          </div>
        </button>
      </div>

      {/* Main 12-Column LMS Workspace */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Active Module + 8-Week Grid */}
        <div className="xl:col-span-8 space-y-6">
          {nextWeek && (
            <section className="editorial-card p-6 border-2 border-[#161614] dark:border-[#49443C]">
              <div className="grid md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-7 space-y-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-[#FDECE6] text-[#9A2E14] font-mono text-xs font-bold">
                      CURRENT MODULE · WEEK {nextWeek.num}
                    </span>
                    <span className="text-xs font-mono text-[#5D5A53] dark:text-[#ABA59A]">
                      {nextWeek.minutes} min · 48h Async Window
                    </span>
                  </div>

                  <h2 className="font-display text-2xl font-bold leading-snug">{nextWeek.title}</h2>
                  <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] leading-relaxed">{nextWeek.aim}</p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(['play', 'reflect', 'learn', 'practice', 'discuss'] as const).map((step, i) => {
                      const done = Boolean(progress?.completedStages[`${nextWeek.id}:${step}`]);
                      return (
                        <span
                          key={step}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold capitalize border ${
                            done
                              ? 'bg-[#E4F2EC] border-[#1D6B4F] text-[#1D6B4F]'
                              : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC] dark:border-[#35312C] text-[#5D5A53] dark:text-[#ABA59A]'
                          }`}
                        >
                          {done ? <Check className="w-3 h-3" /> : <span className="font-mono text-[10px]">{i + 1}.</span>}
                          {step}
                        </span>
                      );
                    })}
                  </div>

                  <div className="pt-2 flex flex-wrap gap-2.5">
                    <button
                      onClick={() => {
                        sfx.click();
                        navigate(`/student/modules/${nextWeek.num}`);
                      }}
                      className="btn-tactile px-5 py-2.5 bg-[#161614] dark:bg-[#F4F1EA] text-white dark:text-[#161614] text-xs sm:text-sm"
                    >
                      Open Week {nextWeek.num} Lesson <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        sfx.click();
                        navigate(`/student/simulations/${nextWeek.game.slug}`);
                      }}
                      className="btn-tactile px-4 py-2.5 bg-white dark:bg-[#2A2723] text-xs sm:text-sm"
                    >
                      Simulation: {nextWeek.game.title}
                    </button>
                  </div>
                </div>

                <div className="md:col-span-5">
                  <button
                    onClick={() => navigate(`/student/modules/${nextWeek.num}`)}
                    className="w-full text-left group"
                  >
                    <GameArtwork
                      slug={nextWeek.game.slug}
                      className="w-full h-44 rounded-xl border border-[#161614] group-hover:-translate-y-0.5 transition-transform"
                    />
                    <div className="mt-2 flex items-center justify-between text-xs text-[#5D5A53] dark:text-[#ABA59A]">
                      <span className="font-semibold">Signature Game: {nextWeek.game.title}</span>
                      <span className="font-bold text-[#D94826]">Launch →</span>
                    </div>
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* 8-Week Syllabus Progress Matrix */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">8-Week Learning Path</h2>
              <button
                onClick={() => navigate('/student/modules')}
                className="text-xs font-bold text-[#2447B3] hover:underline inline-flex items-center gap-1"
              >
                View full syllabus & CLOs <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              {course.weeks.map((w) => {
                const done = doneCount(w.id);
                const isComplete = done === 5;
                return (
                  <button
                    key={w.id}
                    onClick={() => {
                      sfx.click();
                      navigate(`/student/modules/${w.num}`);
                    }}
                    className="editorial-card editorial-card-interactive p-4 text-left flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-md ${
                            isComplete
                              ? 'bg-[#E4F2EC] text-[#1D6B4F]'
                              : 'bg-[#EFEAE0] dark:bg-[#2A2723] text-[#161614] dark:text-[#F4F1EA]'
                          }`}
                        >
                          {isComplete ? `✓ Week ${w.num} Complete` : `Week ${w.num} · ${w.shortTag}`}
                        </span>
                        <span className="font-mono text-xs text-[#5D5A53] dark:text-[#ABA59A]">{done}/5 stages</span>
                      </div>
                      <div className="font-display font-bold text-base leading-snug">{w.title}</div>
                      <div className="text-xs text-[#5D5A53] dark:text-[#ABA59A] mt-1">
                        Simulation: <span className="font-semibold text-[#161614] dark:text-[#F4F1EA]">{w.game.title}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-5 gap-1">
                      {(['play', 'reflect', 'learn', 'practice', 'discuss'] as const).map((st) => (
                        <span
                          key={st}
                          className={`h-1.5 rounded-full ${
                            progress?.completedStages[`${w.id}:${st}`]
                              ? 'bg-[#1D6B4F]'
                              : 'bg-[#E6E0D4] dark:bg-[#35312C]'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right 4 Columns: Contextual Academic Sidebar Rail */}
        <div className="xl:col-span-4 space-y-5">
          {/* Lecturer Announcements */}
          <section className="editorial-card p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-bold text-[#B46E09]">
              <Megaphone className="w-4 h-4" /> Module Announcements
            </div>
            {announcements.length === 0 ? (
              <p className="text-xs text-[#5D5A53]">No announcements posted yet.</p>
            ) : (
              <div className="space-y-3">
                {announcements.slice(0, 3).map((a) => (
                  <div
                    key={a.id}
                    className="p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{a.title}</span>
                      {Boolean(a.pinned) && (
                        <span className="px-1.5 py-0.5 rounded bg-[#FBF1DD] text-[#B46E09] font-mono text-[10px] font-bold">
                          PINNED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5D5A53] dark:text-[#C5BEB2] leading-relaxed">{a.body}</p>
                    <div className="text-[10px] font-mono text-[#5D5A53] pt-1">
                      {a.author_name} · {a.created_at?.slice(0, 10)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Optional Weekly Live Drop-in Card */}
          {nextWeek && (
            <section className="editorial-card p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-bold text-[#2447B3]">
                <Video className="w-4 h-4" /> Optional Live Drop-In · Week {nextWeek.num}
              </div>
              <div className="text-sm font-bold">{nextWeek.dropinSchedule || 'Thursday · 7:00 PM – 8:00 PM IST'}</div>
              <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A] leading-relaxed">
                {nextWeek.recordingNote ||
                  'Live interactive clinic with the teaching team. Recordings and written summaries are posted within 24 hours for asynchronous study.'}
              </p>
              {nextWeek.dropinUrl && (
                <a
                  href={nextWeek.dropinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2447B3] hover:underline"
                >
                  Open Live Drop-In Room <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </section>
          )}

          {/* Pending Academic Deliverables */}
          <section className="editorial-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-bold text-[#D94826]">
                <Calendar className="w-4 h-4" /> Recommended Next Tasks
              </div>
              <button
                onClick={() => navigate('/student/assessments')}
                className="text-[11px] font-bold text-[#2447B3] hover:underline"
              >
                All tasks
              </button>
            </div>
            <div className="space-y-2">
              {pendingTasks.map((t) => (
                <button
                  key={t.label}
                  onClick={() => navigate(t.to)}
                  className="w-full p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] hover:border-[#161614] text-left flex items-center justify-between gap-2 text-xs font-semibold transition-colors"
                >
                  <span>{t.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#D94826]" />
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
