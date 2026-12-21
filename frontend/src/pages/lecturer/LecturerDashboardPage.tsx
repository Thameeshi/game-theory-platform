import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CheckSquare,
  MessageSquare,
  Send,
  Star,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { MiniCalendar } from '../../components/MiniCalendar';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

export function LecturerDashboardPage() {
  const { user, course, notify } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [annText, setAnnText] = useState('');
  const [posting, setPosting] = useState(false);

  const load = () => {
    api('/api/instructor/analytics')
      .then(setData)
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  if (!data) {
    return <div className="p-6 text-sm text-[#64625B]">Loading...</div>;
  }

  const {
    pilotEvaluation,
    pendingGradingCount,
    pendingItems = [],
    unansweredWeeks = [],
    publishedWeeksCount = 8,
    classAvgGrade,
  } = data;

  const survey = pilotEvaluation.survey || {};
  const ratingScores = [survey.engagement, survey.usability, survey.enjoyment, survey.mobileEase].filter(
    (v) => typeof v === 'number'
  );
  const avgRating = ratingScores.length
    ? (ratingScores.reduce((a: number, b: number) => a + b, 0) / ratingScores.length).toFixed(1)
    : '—';

  const firstLiveUrl = course?.weeks.find((w) => w.dropinUrl)?.dropinUrl;

  const postQuickUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = annText.trim();
    if (msg.length < 5) return;
    setPosting(true);
    try {
      await api('/api/instructor/announcements', {
        method: 'POST',
        body: JSON.stringify({
          title: msg.slice(0, 60),
          body: msg,
          pinned: true,
        }),
      });
      setAnnText('');
      sfx.success();
      notify('Update sent to all students!');
    } catch (err: any) {
      notify(err.message || 'Could not post update');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact Hero Header with Direct Redirects */}
      <section className="rounded-2xl border border-[#E6E2D8] dark:border-[#2D2B27] bg-gradient-to-br from-[#FFF6EE] via-[#FFFFFF] to-[#EEF4FF] dark:from-[#241E1A] dark:via-[#1C1B19] dark:to-[#19202E] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D6B4F]">
            <span className="w-2 h-2 rounded-full bg-[#1D6B4F] animate-pulse" />
            {course?.meta.moduleCode || 'IM 2204'} · {pilotEvaluation.studentCount} Students · {publishedWeeksCount}/8 Weeks Live
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hi, {user?.fullName || 'Lecturer'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => navigate('/lecturer/grading')}
            className="btn-tactile px-5 py-2.5 bg-[#D94826] hover:bg-[#C23D1E] text-white text-sm"
          >
            <CheckSquare className="w-4 h-4" />
            Grade Work{pendingGradingCount > 0 ? ` (${pendingGradingCount})` : ''}
          </button>
          <button
            onClick={() => navigate('/lecturer/students?tab=progress')}
            className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] hover:border-[#18181B] text-sm font-semibold inline-flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4 text-[#1D6B4F]" />
            Class Progress <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Main Layout: ONLY Essential Actionable Items (Left) + Mini Calendar (Right) */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-5">
          {/* 1. Waiting to Grade (Real Student Submissions) */}
          <section className="editorial-card rounded-2xl p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-[#D94826]" />
                Waiting to Grade
              </h2>
              <button
                onClick={() => navigate('/lecturer/grading')}
                className="text-xs font-semibold text-[#D94826] hover:underline inline-flex items-center gap-1"
              >
                Open all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {pendingItems.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#E4F2EC]/60 text-[#1D6B4F] text-sm font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> All caught up — nothing left to grade.
              </div>
            ) : (
              <div className="divide-y divide-[#EFECE4] dark:divide-[#2A2825]">
                {pendingItems.map((item: any) => (
                  <button
                    key={`${item.kind}-${item.id}`}
                    onClick={() => navigate('/lecturer/grading')}
                    className="w-full py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 text-left hover:opacity-80 transition-opacity"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">{item.displayTitle}</div>
                      <div className="text-xs text-[#64625B] mt-0.5">
                        {item.full_name} · Week {item.week_id.replace('w', '')}
                      </div>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-lg bg-[#FDECE6] text-[#D94826] text-xs font-bold inline-flex items-center gap-1 shrink-0">
                      Grade <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* 2. Student Chats Needing Reply */}
          <section className="editorial-card rounded-2xl p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#2447B3]" />
                Student Chats
              </h2>
              <button
                onClick={() => navigate('/lecturer/discussions')}
                className="text-xs font-semibold text-[#2447B3] hover:underline inline-flex items-center gap-1"
              >
                Open chat <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {unansweredWeeks.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#E6EEF9]/60 text-[#2447B3] text-sm font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Every discussion has your reply.
              </div>
            ) : (
              <div className="divide-y divide-[#EFECE4] dark:divide-[#2A2825]">
                {unansweredWeeks.map((w: any) => (
                  <button
                    key={w.weekId}
                    onClick={() => navigate('/lecturer/discussions')}
                    className="w-full py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 text-left hover:opacity-80 transition-opacity"
                  >
                    <div className="min-w-0 flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-lg bg-[#E6EEF9] text-[#2447B3] text-xs font-bold shrink-0">
                        W{w.weekNum}
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm truncate">{w.title}</div>
                        <div className="text-xs text-[#64625B]">
                          {w.studentPosts} student post{w.studentPosts > 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-lg bg-[#E6EEF9] text-[#2447B3] text-xs font-bold inline-flex items-center gap-1 shrink-0">
                      Reply <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* 3. Instant Quick Announcement Box */}
          <form onSubmit={postQuickUpdate} className="editorial-card rounded-2xl p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <input
              value={annText}
              onChange={(e) => setAnnText(e.target.value)}
              placeholder="Send a quick update to all students’ Home pages..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] dark:border-[#2D2B27] text-sm outline-none focus:border-[#18181B]"
            />
            <button
              type="submit"
              disabled={posting || annText.trim().length < 5}
              className="btn-tactile px-5 py-2.5 bg-[#18181B] dark:bg-[#F4F2EC] text-white dark:text-[#18181B] text-sm shrink-0"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>

        {/* Right Column: Mini Calendar + Tiny Key Metrics */}
        <div className="xl:col-span-4 space-y-5">
          <MiniCalendar liveClassUrl={firstLiveUrl} pendingCount={pendingGradingCount} role="instructor" />

          <div className="editorial-card rounded-2xl p-5 space-y-4">
            <div className="grid grid-cols-2 divide-x divide-[#E6E2D8] dark:divide-[#2D2B27]">
              <div className="pr-4">
                <div className="text-xs text-[#64625B]">Avg Grade</div>
                <div className="font-display text-2xl font-extrabold text-[#2447B3] mt-0.5">{classAvgGrade}%</div>
              </div>
              <div className="pl-4">
                <div className="text-xs text-[#64625B]">Rating</div>
                <div className="font-display text-2xl font-extrabold text-[#B46E09] mt-0.5 inline-flex items-center gap-1">
                  <Star className="w-4 h-4 fill-current" /> {avgRating}
                </div>
              </div>
            </div>
            <button
              onClick={() => navigate('/lecturer/students?tab=progress')}
              className="w-full py-2.5 rounded-xl bg-[#F2EFE8] dark:bg-[#252320] hover:bg-[#E6E2D8] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <BarChart3 className="w-4 h-4 text-[#1D6B4F]" />
              See Full Class Progress <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
