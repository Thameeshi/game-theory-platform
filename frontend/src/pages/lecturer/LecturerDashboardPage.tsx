import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckSquare,
  Download,
  MessageSquare,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

export function LecturerDashboardPage() {
  const { user, course } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api('/api/instructor/analytics')
      .then(setData)
      .catch(() => {});
  }, []);

  if (!data) return <div className="p-6 text-sm text-[#5D5A53]">Loading cohort analytics...</div>;

  const { pilotEvaluation, weeklyProgress, pendingGradingCount, classAvgGrade } = data;
  const survey = pilotEvaluation.survey || {};

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#2447B3] font-bold mb-1">
            Lecturer Teaching & Analytics Portal · {course?.meta.moduleCode || 'IM 2204'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Cohort Overview — {user?.fullName}
          </h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-0.5">
            Monitor weekly module engagement, SOLO grading queue, and ADDIE Pre-Test → Post-Test learning gains.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => navigate('/lecturer/grading')}
            className="btn-tactile px-4 py-2.5 bg-[#D94826] text-white text-xs sm:text-sm"
          >
            <CheckSquare className="w-4 h-4" />
            Grade Submissions ({pendingGradingCount} pending)
          </button>
          <a
            href="/api/instructor/gradebook.csv"
            className="btn-tactile px-4 py-2.5 bg-white dark:bg-[#201E1B] text-xs sm:text-sm"
          >
            <Download className="w-4 h-4 text-[#1D6B4F]" />
            Download CSV Gradebook
          </a>
        </div>
      </div>

      {/* 4 Lecturer KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          onClick={() => navigate('/lecturer/students')}
          className="editorial-card editorial-card-interactive p-5 text-left"
        >
          <div className="flex items-center justify-between font-mono text-xs text-[#5D5A53]">
            <span>ENROLLED STUDENTS</span>
            <Users className="w-4 h-4 text-[#2447B3]" />
          </div>
          <div className="font-display text-3xl font-bold mt-2">{pilotEvaluation.studentCount}</div>
          <div className="text-xs text-[#5D5A53] mt-1">Active B.Sc. IT & Management cohort</div>
        </button>

        <button
          onClick={() => navigate('/lecturer/grading')}
          className="editorial-card editorial-card-interactive p-5 text-left"
        >
          <div className="flex items-center justify-between font-mono text-xs text-[#5D5A53]">
            <span>GRADING QUEUE</span>
            <CheckSquare className="w-4 h-4 text-[#D94826]" />
          </div>
          <div className="font-display text-3xl font-bold text-[#D94826] mt-2">{pendingGradingCount}</div>
          <div className="text-xs text-[#5D5A53] mt-1">Journals, Wikis & Capstones awaiting SOLO review</div>
        </button>

        <button
          onClick={() => navigate('/lecturer/students')}
          className="editorial-card editorial-card-interactive p-5 text-left"
        >
          <div className="flex items-center justify-between font-mono text-xs text-[#5D5A53]">
            <span>COHORT MEAN GRADE</span>
            <BarChart3 className="w-4 h-4 text-[#1D6B4F]" />
          </div>
          <div className="font-display text-3xl font-bold text-[#1D6B4F] mt-2">{classAvgGrade}%</div>
          <div className="text-xs text-[#5D5A53] mt-1">Across 100% continuous assessment weights</div>
        </button>

        <button
          onClick={() => navigate('/lecturer/assessments')}
          className="editorial-card editorial-card-interactive p-5 text-left"
        >
          <div className="flex items-center justify-between font-mono text-xs text-[#5D5A53]">
            <span>PILOT LEARNING GAIN</span>
            <TrendingUp className="w-4 h-4 text-[#D18612]" />
          </div>
          <div className="font-display text-3xl font-bold text-[#2447B3] mt-2">
            {pilotEvaluation.avgGain !== null ? `+${pilotEvaluation.avgGain}%` : '—'}
          </div>
          <div className="text-xs text-[#5D5A53] mt-1">
            Pre-Test {pilotEvaluation.avgPreTest ?? '—'}% → Post-Test {pilotEvaluation.avgPostTest ?? '—'}%
          </div>
        </button>
      </div>

      {/* 12-Column Analytics Workspace */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Weekly Module Engagement Breakdown */}
        <section className="xl:col-span-7 editorial-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold">Weekly Module Participation (Weeks 1–8)</h2>
              <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A]">
                Students who have started vs completed all 5 experiential stages per module.
              </p>
            </div>
            <button
              onClick={() => navigate('/lecturer/modules')}
              className="text-xs font-bold text-[#2447B3] hover:underline inline-flex items-center gap-1"
            >
              Manage modules <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {(weeklyProgress || []).map((wp: any) => {
              const total = wp.totalStudents || 1;
              const activePct = Math.round((wp.activeStudents / total) * 100);
              const donePct = Math.round((wp.completedStudents / total) * 100);
              return (
                <div
                  key={wp.weekId}
                  className="p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold">
                      <span className="font-mono text-[#D94826] mr-1.5">W{wp.weekNum}</span>
                      {wp.title}
                    </span>
                    <span className="font-mono text-[#5D5A53]">
                      {wp.completedStudents}/{wp.totalStudents} completed ({wp.activeStudents} active)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#DED8CC] dark:bg-[#35312C] overflow-hidden flex">
                    <div style={{ width: `${donePct}%` }} className="h-full bg-[#1D6B4F]" title="Completed all 5 stages" />
                    <div
                      style={{ width: `${Math.max(0, activePct - donePct)}%` }}
                      className="h-full bg-[#D18612]"
                      title="In progress"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right 5 Cols: ADDIE Usability Survey & Quick Actions */}
        <div className="xl:col-span-5 space-y-5">
          <section className="editorial-card p-6 space-y-4">
            <div>
              <div className="font-mono text-xs uppercase font-bold text-[#1D6B4F]">ADDIE Evaluation Metrics</div>
              <h2 className="font-display text-xl font-bold mt-0.5">
                Student Experience Survey ({survey.count || 0} responses)
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                ['Engagement', survey.engagement],
                ['Usability', survey.usability],
                ['Enjoyment', survey.enjoyment],
                ['Mobile Ease', survey.mobileEase],
              ].map(([label, val]) => (
                <div
                  key={label as string}
                  className="p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C]"
                >
                  <div className="text-xs text-[#5D5A53]">{label}</div>
                  <div className="font-display text-2xl font-bold text-[#1D6B4F] mt-0.5">
                    {val ?? '—'} <span className="text-xs font-mono text-[#5D5A53]">/ 5.0</span>
                  </div>
                </div>
              ))}
            </div>

            {pilotEvaluation.surveyComments?.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="font-mono text-[11px] uppercase font-bold text-[#5D5A53]">Recent Learner Feedback</div>
                {pilotEvaluation.surveyComments.slice(0, 3).map((c: any, i: number) => (
                  <div key={i} className="p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] text-xs">
                    <span className="font-mono font-bold text-[#2447B3]">@{c.nickname}: </span>
                    <span>“{c.comment}”</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="editorial-card p-5 space-y-2.5">
            <div className="font-mono text-xs uppercase font-bold text-[#5D5A53]">Lecturer Shortcuts</div>
            {[
              { label: 'Publish / Schedule Weekly Live Drop-Ins', icon: BookOpen, to: '/lecturer/modules' },
              { label: 'Reply to Student Discussion Threads', icon: MessageSquare, to: '/lecturer/discussions' },
              { label: 'Inspect Individual Student Transcripts', icon: Users, to: '/lecturer/students' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.to}
                  onClick={() => navigate(item.to)}
                  className="w-full p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] hover:border-[#161614] flex items-center justify-between text-xs font-bold"
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="w-4 h-4 text-[#2447B3]" />
                    {item.label}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}
