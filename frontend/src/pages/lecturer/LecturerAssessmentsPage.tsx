import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { api } from '../../lib/api';

export function LecturerAssessmentsPage() {
  const [bank, setBank] = useState<any>(null);
  const [activeId, setActiveId] = useState<string>('pretest');

  useEffect(() => {
    api('/api/instructor/question-bank')
      .then((d) => {
        setBank(d);
        if (d.quizzes?.[0]) setActiveId(d.quizzes[0].id);
      })
      .catch(() => {});
  }, []);

  if (!bank) return <div className="p-6 text-sm text-[#5D5A53]">Loading assessment bank...</div>;

  const activeQuiz = bank.quizzes.find((q: any) => q.id === activeId) || bank.quizzes[0];

  return (
    <div className="space-y-7">
      <div>
        <p className="font-mono text-xs uppercase tracking-wider text-[#2447B3] font-bold mb-1">
          Assessment Quality & Item Bank
        </p>
        <h1 className="font-display text-3xl font-bold">
          Validated Question Bank ({bank.totalQuestions} Questions)
        </h1>
        <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1 max-w-2xl">
          Inspect all diagnostic, weekly, and mid-course multiple-choice items, answer keys, explanatory feedback, and
          live cohort accuracy metrics.
        </p>
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-4 space-y-2.5">
          {bank.quizzes.map((q: any) => {
            const active = q.id === activeId;
            return (
              <button
                key={q.id}
                onClick={() => setActiveId(q.id)}
                className={`w-full p-4 rounded-2xl border text-left transition-all ${
                  active
                    ? 'bg-[#161614] text-white border-[#161614] dark:bg-[#F4F1EA] dark:text-[#161614]'
                    : 'bg-white dark:bg-[#201E1B] border-[#DED8CC] dark:border-[#35312C] hover:border-[#161614]'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-xs mb-1">
                  <span className={active ? 'text-[#FBBF24] font-bold' : 'text-[#D94826] font-bold'}>
                    {q.weekId.toUpperCase()} · {q.questions.length} Qs
                  </span>
                  <span>{q.totalAttempts} attempts</span>
                </div>
                <div className="font-display font-bold text-sm">{q.title}</div>
                <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] opacity-80">
                  <span>{q.graded ? `Graded · Max ${q.maxAttempts}x` : 'Ungraded Pilot'}</span>
                  <span>Mean: {q.classAvgPct !== null ? `${q.classAvgPct}%` : '—'}</span>
                </div>
              </button>
            );
          })}
        </div>

        {activeQuiz && (
          <div className="xl:col-span-8 editorial-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DED8CC]">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-[#2447B3]" />
                <div>
                  <h2 className="font-display text-xl font-bold">{activeQuiz.title}</h2>
                  <div className="font-mono text-xs text-[#5D5A53]">
                    {activeQuiz.questions.length} items · {activeQuiz.timeLimitMin} min limit · Cohort mean:{' '}
                    {activeQuiz.classAvgPct !== null ? `${activeQuiz.classAvgPct}%` : 'No attempts yet'}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {activeQuiz.questions.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] space-y-2.5"
                >
                  <div className="text-sm font-bold">
                    <span className="font-mono text-[#D94826] mr-2">Q{idx + 1}.</span>
                    {item.q}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {item.opts.map((opt: string, oi: number) => {
                      const isAns = oi === item.ans;
                      return (
                        <div
                          key={oi}
                          className={`p-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                            isAns
                              ? 'bg-[#E4F2EC] border-[#1D6B4F] text-[#1D6B4F] font-bold'
                              : 'bg-white dark:bg-[#201E1B] border-[#DED8CC]'
                          }`}
                        >
                          <span>
                            <strong className="font-mono mr-1.5">{String.fromCharCode(65 + oi)}.</strong>
                            {opt}
                          </span>
                          {isAns && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                        </div>
                      );
                    })}
                  </div>
                  <div className="text-xs text-[#5D5A53] dark:text-[#C5BEB2] pt-1">
                    <strong className="text-[#2447B3]">Feedback Rationale: </strong>
                    {item.fb}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
