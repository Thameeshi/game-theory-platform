import React, { useEffect, useState } from 'react';
import { Check, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

export function StudentGradesPage() {
  const { course, progress, notify } = useAuth();
  const [tab, setTab] = useState<'gradebook' | 'badges' | 'survey'>('gradebook');
  const [survey, setSurvey] = useState({ engagement: 5, usability: 5, enjoyment: 5, mobileEase: 5, comment: '' });
  const [surveyDone, setSurveyDone] = useState(false);

  useEffect(() => {
    api<{ survey: any }>('/api/community/survey')
      .then((d) => {
        if (d.survey) {
          setSurvey({
            engagement: d.survey.engagement,
            usability: d.survey.usability,
            enjoyment: d.survey.enjoyment,
            mobileEase: d.survey.mobile_ease,
            comment: d.survey.comment || '',
          });
          setSurveyDone(true);
        }
      })
      .catch(() => {});
  }, []);

  if (!course || !progress) return null;

  const { grade, badges, completion } = progress;
  const earnedIds = new Set(badges.map((b) => b.badge_id));

  const rows = [
    { name: 'Weekly Quizzes (1–6)', weight: 20, earned: grade.breakdown.quizzes.earned, detail: `Mean ${grade.breakdown.quizzes.avgPct}%` },
    { name: 'Reflective Journals (1 & 2)', weight: 15, earned: grade.breakdown.journals.earned, detail: `J1: ${grade.breakdown.journals.j1 ?? '—'}% · J2: ${grade.breakdown.journals.j2 ?? '—'}%` },
    { name: 'Forum Participation', weight: 10, earned: grade.breakdown.forums.earned, detail: `${grade.breakdown.forums.posts} posts` },
    { name: 'Mid-Course Test (Week 4)', weight: 10, earned: grade.breakdown.midtest.earned, detail: grade.breakdown.midtest.pct !== null ? `${grade.breakdown.midtest.pct}%` : 'Pending' },
    { name: 'Group Strategy Wiki (Week 5)', weight: 15, earned: grade.breakdown.wiki.earned, detail: grade.breakdown.wiki.score !== null ? `${grade.breakdown.wiki.score}%` : 'Pending' },
    { name: 'Final Capstone Case Study (Week 8)', weight: 30, earned: grade.breakdown.capstone.earned, detail: grade.breakdown.capstone.score !== null ? `${grade.breakdown.capstone.score}%` : 'Pending' },
  ];

  const submitSurvey = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/community/survey', { method: 'POST', body: JSON.stringify(survey) });
    setSurveyDone(true);
    sfx.success();
    notify('Course feedback saved. Thank you!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Grades & Achievements</h1>
          <p className="text-sm text-[#64625B] dark:text-[#A19D94] mt-1">
            Continuous assessment transcript and course milestones.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27]">
          {(
            [
              ['gradebook', 'Gradebook'],
              ['badges', `Badges (${earnedIds.size}/${course.badges.length})`],
              ['survey', 'Course Feedback'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
                tab === id ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'gradebook' && (
        <div className="space-y-6">
          <div className="editorial-card p-5 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E2D8] dark:divide-[#2D2B27]">
            <div className="pb-4 sm:pb-0 sm:pr-6">
              <div className="text-xs text-[#64625B]">Weighted Total</div>
              <div className="font-display text-3xl font-bold text-[#1D6B4F] mt-1">{grade.total}%</div>
            </div>
            <div className="py-4 sm:py-0 sm:px-6">
              <div className="text-xs text-[#64625B]">Steps Completed</div>
              <div className="font-display text-3xl font-bold text-[#2447B3] mt-1">
                {completion.done} / {completion.total}
              </div>
            </div>
            <div className="pt-4 sm:pt-0 sm:pl-6">
              <div className="text-xs text-[#64625B]">Pre → Post Diagnostic</div>
              <div className="font-display text-3xl font-bold mt-1">
                {grade.diagnostic.prePct ?? '—'}% → {grade.diagnostic.postPct ?? '—'}%
              </div>
            </div>
          </div>

          <div className="editorial-card overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6E2D8] dark:border-[#2D2B27] bg-[#F8F6F1] dark:bg-[#22201D] text-xs font-semibold text-[#64625B]">
                  <th className="py-3.5 px-5">Assessment</th>
                  <th className="py-3.5 px-4">Status / Detail</th>
                  <th className="py-3.5 px-5 text-right">Earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4] dark:divide-[#2A2825]">
                {rows.map((r) => (
                  <tr key={r.name}>
                    <td className="py-4 px-5 font-semibold">{r.name}</td>
                    <td className="py-4 px-4 text-xs text-[#64625B]">{r.detail}</td>
                    <td className="py-4 px-5 text-right font-semibold tabular-nums text-[#1D6B4F]">
                      {r.earned} / {r.weight}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'badges' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {course.badges.map((b) => {
            const on = earnedIds.has(b.id);
            return (
              <div
                key={b.id}
                className={`editorial-card p-5 flex items-center gap-4 ${on ? 'border-[#1D6B4F]/40' : 'opacity-60'}`}
              >
                <div
                  className={`w-11 h-11 rounded-xl font-display font-bold text-sm flex items-center justify-center shrink-0 ${
                    on ? 'bg-[#1D6B4F] text-white' : 'bg-[#F2EFE8] dark:bg-[#252320] text-[#64625B]'
                  }`}
                >
                  {b.code}
                </div>
                <div>
                  <div className="font-semibold text-sm">{b.title}</div>
                  <div className="text-xs text-[#64625B] mt-0.5">{b.criteria}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'survey' && (
        <form onSubmit={submitSurvey} className="editorial-card p-6 max-w-3xl space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">Course Experience Survey</h2>
              <p className="text-xs text-[#64625B] mt-0.5">Help improve IM 2204 for future batches.</p>
            </div>
            {surveyDone && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D6B4F]">
                <Check className="w-4 h-4" /> Saved
              </span>
            )}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              ['engagement', 'Engagement'],
              ['usability', 'Ease of Use'],
              ['enjoyment', 'Simulation Enjoyment'],
              ['mobileEase', 'Mobile Accessibility'],
            ].map(([key, label]) => (
              <div key={key} className="p-4 rounded-xl bg-[#F8F6F1] dark:bg-[#252320]">
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span>{label}</span>
                  <span className="text-[#D94826] tabular-nums">{(survey as any)[key]} / 5</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={(survey as any)[key]}
                  onChange={(e) => setSurvey((s) => ({ ...s, [key]: Number(e.target.value) }))}
                  className="w-full accent-[#D94826]"
                />
              </div>
            ))}
          </div>
          <textarea
            rows={3}
            value={survey.comment}
            onChange={(e) => setSurvey((s) => ({ ...s, comment: e.target.value }))}
            placeholder="Share what worked well or what we can improve..."
            className="w-full p-3.5 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] text-sm outline-none focus:border-[#18181B]"
          />
          <button type="submit" className="btn-tactile px-5 py-2.5 bg-[#2447B3] text-white text-sm">
            <Send className="w-4 h-4" /> Submit Feedback
          </button>
        </form>
      )}
    </div>
  );
}
