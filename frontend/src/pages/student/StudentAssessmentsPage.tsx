import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardCheck, Clock, FileText, MessageSquareQuote } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

export function StudentAssessmentsPage() {
  const { course, progress } = useAuth();
  const navigate = useNavigate();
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
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#2447B3] font-bold mb-1">
            Continuous Evaluation · 100% Course Weighting
          </p>
          <h1 className="font-display text-3xl font-bold">Assessments, Quizzes & Submissions</h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1 max-w-2xl">
            Track your quiz attempts, timed mid-course test, SOLO-graded reflective journals, Week 5 group wiki report,
            and Week 8 final capstone case study—including written lecturer feedback.
          </p>
        </div>

        {progress && (
          <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] font-mono text-xs">
            Cumulative Weighted Score: <strong className="text-base text-[#1D6B4F] ml-1">{progress.grade.total}%</strong>
          </div>
        )}
      </div>

      {/* Assessment Policy Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {course.assessments
          .filter((a) => a.weight > 0)
          .map((a) => (
            <div key={a.id} className="editorial-card p-4 space-y-1">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#5D5A53]">{a.when}</span>
                <span className="font-bold text-[#D94826]">{a.weight}%</span>
              </div>
              <div className="font-display font-bold text-sm leading-snug">{a.name}</div>
              <p className="text-[11px] text-[#5D5A53] dark:text-[#ABA59A] leading-relaxed">{a.rule}</p>
            </div>
          ))}
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Auto-Graded Quizzes & Tests Table */}
        <section className="xl:col-span-7 editorial-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#2447B3]" />
            <div>
              <h2 className="font-display text-xl font-bold">Quizzes, Mid-Course Test & Diagnostics</h2>
              <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A]">
                Weekly quizzes permit 2 attempts (highest score counts); Mid-Course Test is single-attempt.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#DED8CC] dark:border-[#35312C] font-mono text-[11px] uppercase text-[#5D5A53]">
                  <th className="py-2.5 pr-3">Assessment</th>
                  <th className="py-2.5 pr-3">Type</th>
                  <th className="py-2.5 pr-3">Attempts</th>
                  <th className="py-2.5 pr-3">Best Score</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE0] dark:divide-[#2D2925]">
                {(portfolio?.quizzes || []).map((q: any) => {
                  const wk = weekNumFromId(q.weekId);
                  return (
                    <tr key={q.id}>
                      <td className="py-3 pr-3">
                        <div className="font-bold">{q.title}</div>
                        <div className="font-mono text-[11px] text-[#5D5A53] inline-flex items-center gap-1.5">
                          <span>Week {wk}</span> · <span>{q.questionCount} Qs</span> ·{' '}
                          <span className="inline-flex items-center gap-0.5">
                            <Clock className="w-3 h-3" /> {q.timeLimitMin}m
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                            q.graded ? 'bg-[#E6EEF9] text-[#2447B3]' : 'bg-[#EFEAE0] dark:bg-[#2A2723] text-[#5D5A53]'
                          }`}
                        >
                          {q.graded ? 'GRADED' : 'DIAGNOSTIC'}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs">
                        {q.attemptsUsed} / {q.maxAttempts}
                      </td>
                      <td className="py-3 pr-3 font-mono font-bold">
                        {q.bestPct !== null ? (
                          <span className="text-[#1D6B4F]">{q.bestPct}%</span>
                        ) : (
                          <span className="text-[#5D5A53]">Not taken</span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => navigate(`/student/modules/${wk}?stage=practice`)}
                          className="px-3 py-1.5 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] hover:border-[#161614] text-xs font-bold inline-flex items-center gap-1"
                        >
                          Open <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Written & Rubric-Graded Submissions */}
        <section className="xl:col-span-5 space-y-4">
          <div className="editorial-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#1D6B4F]" />
              <div>
                <h2 className="font-display text-xl font-bold">Written & Collaborative Submissions</h2>
                <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A]">
                  Evaluated by your lecturer using the SOLO Taxonomy rubric.
                </p>
              </div>
            </div>

            {[
              {
                title: 'Reflective Journal 1 (Week 3 · 7.5%)',
                sub: j1,
                to: '/student/modules/3?stage=reflect',
                meta: j1 ? `${j1.word_count} words submitted` : '150–200 word reflection due in Week 3',
              },
              {
                title: 'Group Strategy Report Wiki (Week 5 · 15%)',
                sub: wiki,
                to: '/student/modules/5?stage=discuss',
                meta: wiki ? `${wiki.group_name} · ${wiki.strategy_name}` : 'Shared tournament analysis due in Week 5',
              },
              {
                title: 'Reflective Journal 2 (Week 6 · 7.5%)',
                sub: j2,
                to: '/student/modules/6?stage=reflect',
                meta: j2 ? `${j2.word_count} words submitted` : '150–200 word credible-threat reflection due in Week 6',
              },
              {
                title: 'Final Capstone Case Study (Week 8 · 30%)',
                sub: capstone,
                to: '/student/modules/8?stage=practice',
                meta: capstone
                  ? `${capstone.title} (${capstone.word_count} words)`
                  : '700–800 word strategic recommendation due in Week 8',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold">{item.title}</div>
                    <div className="text-xs text-[#5D5A53] dark:text-[#ABA59A]">{item.meta}</div>
                  </div>
                  {item.sub ? (
                    item.sub.score !== null && item.sub.score !== undefined ? (
                      <span className="px-2.5 py-1 rounded-md bg-[#E4F2EC] text-[#1D6B4F] font-mono text-xs font-bold shrink-0">
                        {item.sub.score}% {item.sub.solo_level ? `· ${item.sub.solo_level}` : ''}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-md bg-[#FBF1DD] text-[#B46E09] font-mono text-xs font-bold shrink-0">
                        Submitted · Awaiting Grade
                      </span>
                    )
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-white dark:bg-[#201E1B] border border-[#DED8CC] font-mono text-[11px] text-[#5D5A53] shrink-0">
                      Not Submitted
                    </span>
                  )}
                </div>

                {item.sub?.feedback && (
                  <div className="p-2.5 rounded-lg bg-white dark:bg-[#201E1B] border border-[#1D6B4F]/30 text-xs flex items-start gap-2">
                    <MessageSquareQuote className="w-4 h-4 text-[#1D6B4F] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#1D6B4F]">Lecturer Feedback: </span>
                      <span>{item.sub.feedback}</span>
                    </div>
                  </div>
                )}

                <div className="pt-1 flex justify-end">
                  <button
                    onClick={() => navigate(item.to)}
                    className="text-xs font-bold text-[#2447B3] hover:underline inline-flex items-center gap-1"
                  >
                    {item.sub ? 'View / Update Submission' : 'Start Submission'} <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {portfolio?.peerReviews?.length > 0 && (
            <div className="editorial-card p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase font-bold text-[#1D6B4F]">
                <CheckCircle2 className="w-4 h-4" /> Peer Reviews on Your Capstone
              </div>
              {portfolio.peerReviews.map((pr: any) => (
                <div key={pr.id} className="p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] text-xs space-y-1">
                  <div className="font-mono font-bold text-[#2447B3]">Reviewer @{pr.reviewer_nickname}</div>
                  <p>{pr.comment}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
