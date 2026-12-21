import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ExternalLink, Megaphone, Play, Video } from 'lucide-react';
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
  const latestAnn = announcements[0];

  return (
    <div className="space-y-8">
      {/* Calm Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {user?.fullName.split(' ')[0]}
          </h1>
          <p className="text-sm text-[#64625B] dark:text-[#A19D94] mt-1">
            {course.meta.moduleCode} · {course.meta.moduleName}
          </p>
        </div>

        <button
          onClick={() => navigate(`/student/modules/${nextWeek.num}`)}
          className="btn-tactile px-5 py-2.5 bg-[#D94826] hover:bg-[#C23D1E] text-white text-sm self-start sm:self-auto"
        >
          <Play className="w-4 h-4 fill-current" />
          Continue Week {nextWeek.num}
        </button>
      </div>

      {/* Single Clean Summary Strip (replaces 4 loud boxes) */}
      <div className="editorial-card p-5 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E2D8] dark:divide-[#2D2B27]">
        <button
          onClick={() => navigate('/student/modules')}
          className="pb-4 sm:pb-0 sm:pr-6 text-left group"
        >
          <div className="text-xs font-medium text-[#64625B] dark:text-[#A19D94]">Course progress</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-[#1D6B4F]">{pct}%</span>
            <span className="text-xs text-[#64625B]">
              {progress?.completion.done ?? 0}/{progress?.completion.total ?? 40} steps
            </span>
          </div>
          <div className="mt-2.5 h-1.5 rounded-full bg-[#F2EFE8] dark:bg-[#2D2B27] overflow-hidden">
            <div style={{ width: `${pct}%` }} className="h-full bg-[#1D6B4F] rounded-full" />
          </div>
        </button>

        <button
          onClick={() => navigate('/student/grades')}
          className="py-4 sm:py-0 sm:px-6 text-left"
        >
          <div className="text-xs font-medium text-[#64625B] dark:text-[#A19D94]">Current grade</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-[#2447B3]">{grade}%</span>
            <span className="text-xs text-[#64625B]">weighted total</span>
          </div>
          <div className="text-xs text-[#64625B] mt-2">View full gradebook →</div>
        </button>

        <button
          onClick={() => navigate('/student/grades')}
          className="pt-4 sm:pt-0 sm:pl-6 text-left"
        >
          <div className="text-xs font-medium text-[#64625B] dark:text-[#A19D94]">Badges unlocked</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-[#C98212]">
              {badgesEarned} / {course.badges.length}
            </span>
            <span className="text-xs text-[#64625B]">achievements</span>
          </div>
          <div className="text-xs text-[#64625B] mt-2">
            Pre-Test: {progress?.grade.diagnostic.prePct ?? '—'}%
          </div>
        </button>
      </div>

      {/* Main 2-Column Spacious Layout */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Primary Active Module Card */}
        {nextWeek && (
          <section className="lg:col-span-8 editorial-card p-6 sm:p-7 space-y-6">
            <div className="grid md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#D94826]">
                  <span>Up next · Week {nextWeek.num}</span>
                  <span className="text-[#D4CEC0]">•</span>
                  <span className="text-[#64625B] font-normal">{nextWeek.minutes} min</span>
                </div>

                <h2 className="font-display text-2xl font-bold leading-snug">{nextWeek.title}</h2>
                <p className="text-sm text-[#64625B] dark:text-[#A19D94] leading-relaxed">{nextWeek.aim}</p>

                <div className="flex flex-wrap gap-1.5">
                  {(['play', 'reflect', 'learn', 'practice', 'discuss'] as const).map((step, i) => {
                    const done = Boolean(progress?.completedStages[`${nextWeek.id}:${step}`]);
                    return (
                      <span
                        key={step}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium capitalize ${
                          done
                            ? 'bg-[#E4F2EC] text-[#1D6B4F]'
                            : 'bg-[#F2EFE8] dark:bg-[#252320] text-[#64625B] dark:text-[#A19D94]'
                        }`}
                      >
                        {done ? <Check className="w-3 h-3" /> : <span className="opacity-60">{i + 1}.</span>}
                        {step}
                      </span>
                    );
                  })}
                </div>

                <div className="pt-1 flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      sfx.click();
                      navigate(`/student/modules/${nextWeek.num}`);
                    }}
                    className="btn-tactile px-5 py-2.5 bg-[#18181B] dark:bg-[#F4F2EC] text-white dark:text-[#18181B] text-sm"
                  >
                    Open Lesson <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      sfx.click();
                      navigate(`/student/simulations/${nextWeek.game.slug}`);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#F2EFE8] dark:bg-[#252320] hover:bg-[#E6E2D8] text-sm font-medium transition-colors"
                  >
                    Play {nextWeek.game.title}
                  </button>
                </div>
              </div>

              <div className="md:col-span-5">
                <GameArtwork
                  slug={nextWeek.game.slug}
                  className="w-full h-44 rounded-xl border border-[#E6E2D8] dark:border-[#2D2B27]"
                />
              </div>
            </div>
          </section>
        )}

        {/* Calm Right Column: Latest Announcement + Live Drop-In */}
        <div className="lg:col-span-4 space-y-5">
          {latestAnn && (
            <section className="editorial-card p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C98212]">
                <Megaphone className="w-4 h-4" /> Latest Announcement
              </div>
              <div className="text-sm font-semibold">{latestAnn.title}</div>
              <p className="text-xs text-[#64625B] dark:text-[#A19D94] leading-relaxed line-clamp-4">
                {latestAnn.body}
              </p>
              <div className="text-[11px] text-[#64625B] pt-1">
                {latestAnn.author_name} · {latestAnn.created_at?.slice(0, 10)}
              </div>
            </section>
          )}

          {nextWeek && (
            <section className="editorial-card p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#2447B3]">
                <Video className="w-4 h-4" /> Weekly Live Drop-In
              </div>
              <div className="text-sm font-semibold">
                {nextWeek.dropinSchedule || 'Thursday · 7:00 PM – 8:00 PM IST'}
              </div>
              <p className="text-xs text-[#64625B] dark:text-[#A19D94] leading-relaxed">
                Optional live Q&A session; recordings and notes are posted inside the module.
              </p>
              {nextWeek.dropinUrl && (
                <a
                  href={nextWeek.dropinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2447B3] hover:underline pt-0.5"
                >
                  Join session <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Clean 8-Week Course Track */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">All Weekly Modules</h2>
          <button
            onClick={() => navigate('/student/modules')}
            className="text-xs font-semibold text-[#2447B3] hover:underline inline-flex items-center gap-1"
          >
            View syllabus <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {course.weeks.map((w) => {
            const done = doneCount(w.id);
            const complete = done === 5;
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
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className={complete ? 'font-semibold text-[#1D6B4F]' : 'font-semibold text-[#64625B]'}>
                      {complete ? `✓ Week ${w.num}` : `Week ${w.num}`}
                    </span>
                    <span className="text-[#64625B] tabular-nums">{done}/5</span>
                  </div>
                  <div className="font-display font-semibold text-sm leading-snug">{w.title}</div>
                </div>
                <div className="h-1.5 rounded-full bg-[#F2EFE8] dark:bg-[#252320] overflow-hidden">
                  <div
                    style={{ width: `${(done / 5) * 100}%` }}
                    className="h-full bg-[#1D6B4F] rounded-full"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
