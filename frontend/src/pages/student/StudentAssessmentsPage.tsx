import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, MessageSquareQuote } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

export function StudentAssessmentsPage() {
  const { course, progress } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'quizzes' | 'written' | 'weights'>('quizzes');
  const [portfolio, setPortfolio] = useState<any>(null);

  useEffect(() => {
    api('/api/course/my-assessments')
      .then(setPortfolio)
      .catch(() => {});
  }, []);

  if (!course) return null;

  const weekNumFromId = (weekId: string) => Number(weekId.replace('w', '')) || 1;
  const j1 = portfolio?.journals?.find((j: any) => j.journal_id === 'j1');
  const j2 = portfolio?.journals?.find((j: any) => j.journal_id === 'j2');
  const wiki = portfolio?.wiki;
  const capstone = portfolio?.capstone;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Assessments</h1>
          <p className="text-sm text-[#64625B] dark:text-[#A19D94] mt-1">
            Quizzes, timed tests, reflective journals, group wiki, and capstone case study.
          </p>
        </div>

        {progress && (
          <div className="text-sm text-[#64625B]">
            Weighted Grade: <strong className="text-lg font-display text-[#1D6B4F] ml-1">{progress.grade.total}%</strong>
          </div>
        )}
      </div>

      {/* Clean Segmented Tabs (Zero Overcrowding!) */}
      <div className="inline-flex p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27]">
        {(
          [
            ['quizzes', 'Quizzes & Tests'],
            ['written', 'Written Submissions'],
            ['weights', 'Grading Policy (100%)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              tab === id
                ? 'bg-white dark:bg-[#2A2825] text-[#18181B] dark:text-white shadow-xs'
                : 'text-[#64625B] dark:text-[#A19D94] hover:text-[#18181B]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Auto-Graded Quizzes & Tests */}
      {tab === 'quizzes' && (
        <div className="editorial-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6E2D8] dark:border-[#2D2B27] bg-[#F8F6F1] dark:bg-[#22201D] text-xs font-semibold text-[#64625B]">
                  <th className="py-3.5 px-5">Assessment</th>
                  <th className="py-3.5 px-4">Week</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Attempts</th>
                  <th className="py-3.5 px-4">Best Score</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4] dark:divide-[#2A2825]">
                {(portfolio?.quizzes || []).map((q: any) => {
                  const wk = weekNumFromId(q.weekId);
                  return (
                    <tr key={q.id} className="hover:bg-[#FAF8F4] dark:hover:bg-[#22201D]/60">
                      <td className="py-4 px-5">
                        <div className="font-semibold">{q.title}</div>
                        <div className="text-xs text-[#64625B] inline-flex items-center gap-1.5 mt-0.5">
                          <span>{q.questionCount} questions</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {q.timeLimitMin} min
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs font-medium text-[#64625B]">Week {wk}</td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            q.graded ? 'bg-[#E6EEF9] text-[#2447B3]' : 'bg-[#F2EFE8] dark:bg-[#2A2825] text-[#64625B]'
                          }`}
                        >
                          {q.graded ? 'Graded' : 'Diagnostic'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-xs tabular-nums text-[#64625B]">
                        {q.attemptsUsed} / {q.maxAttempts}
                      </td>
                      <td className="py-4 px-4 text-sm font-semibold tabular-nums">
                        {q.bestPct !== null ? (
                          <span className="text-[#1D6B4F]">{q.bestPct}%</span>
                        ) : (
                          <span className="text-[#64625B] font-normal">—</span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          onClick={() => navigate(`/student/modules/${wk}?stage=practice`)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#F2EFE8] dark:bg-[#252320] hover:bg-[#18181B] hover:text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                        >
                          Open <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Written & Rubric-Graded Submissions */}
      {tab === 'written' && (
        <div className="grid md:grid-cols-2 gap-5">
          {[
            {
              title: 'Reflective Journal 1',
              meta: 'Week 3 · 7.5% weight · 150–200 words',
              sub: j1,
              to: '/student/modules/3?stage=reflect',
            },
            {
              title: 'Group Strategy Report Wiki',
              meta: 'Week 5 · 15% weight · Shared tournament report',
              sub: wiki,
              to: '/student/modules/5?stage=discuss',
            },
            {
              title: 'Reflective Journal 2',
              meta: 'Week 6 · 7.5% weight · 150–200 words',
              sub: j2,
              to: '/student/modules/6?stage=reflect',
            },
            {
              title: 'Final Capstone Case Study',
              meta: 'Week 8 · 30% weight · 700–800 words',
              sub: capstone,
              to: '/student/modules/8?stage=practice',
            },
          ].map((item) => (
            <div key={item.title} className="editorial-card p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold">{item.title}</h3>
                    <p className="text-xs text-[#64625B] mt-0.5">{item.meta}</p>
                  </div>
                  {item.sub ? (
                    item.sub.score !== null && item.sub.score !== undefined ? (
                      <span className="px-2.5 py-1 rounded-full bg-[#E4F2EC] text-[#1D6B4F] text-xs font-semibold shrink-0">
                        {item.sub.score}% {item.sub.solo_level ? `· ${item.sub.solo_level}` : ''}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-[#FBF1DD] text-[#B46E09] text-xs font-semibold shrink-0">
                        Submitted
                      </span>
                    )
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-[#F2EFE8] dark:bg-[#252320] text-[#64625B] text-xs font-medium shrink-0">
                      Not submitted
                    </span>
                  )}
                </div>

                {item.sub?.feedback && (
                  <div className="p-3 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] text-xs flex items-start gap-2">
                    <MessageSquareQuote className="w-4 h-4 text-[#1D6B4F] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-[#1D6B4F]">Lecturer feedback: </span>
                      <span>{item.sub.feedback}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E6E2D8] dark:border-[#2D2B27] flex justify-end">
                <button
                  onClick={() => navigate(item.to)}
                  className="text-xs font-semibold text-[#2447B3] hover:underline inline-flex items-center gap-1"
                >
                  {item.sub ? 'View or edit submission' : 'Start submission'} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Clean Weighting Policy Table */}
      {tab === 'weights' && (
        <div className="editorial-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6E2D8] dark:border-[#2D2B27] bg-[#F8F6F1] dark:bg-[#22201D] text-xs font-semibold text-[#64625B]">
                <th className="py-3.5 px-5">Component</th>
                <th className="py-3.5 px-4">Schedule</th>
                <th className="py-3.5 px-4">Rules & Rubric</th>
                <th className="py-3.5 px-5 text-right">Weight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4] dark:divide-[#2A2825]">
              {course.assessments.map((a) => (
                <tr key={a.id}>
                  <td className="py-3.5 px-5 font-semibold">{a.name}</td>
                  <td className="py-3.5 px-4 text-xs text-[#64625B]">{a.when}</td>
                  <td className="py-3.5 px-4 text-xs text-[#64625B]">{a.rule}</td>
                  <td className="py-3.5 px-5 text-right font-semibold tabular-nums text-[#1D6B4F]">{a.weight}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
