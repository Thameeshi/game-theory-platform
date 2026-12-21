import React, { useEffect, useState } from 'react';
import { Award, Check, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

export function StudentGradesPage() {
  const { user, course, progress, notify } = useAuth();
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
    {
      name: 'Weekly Quizzes (Quizzes 1–6)',
      weight: 20,
      earned: grade.breakdown.quizzes.earned,
      detail: `Mean score: ${grade.breakdown.quizzes.avgPct}% (best of 2 attempts)`,
    },
    {
      name: 'Reflective Journals (Weeks 3 & 6)',
      weight: 15,
      earned: grade.breakdown.journals.earned,
      detail: `Journal 1: ${grade.breakdown.journals.j1 ?? 'Pending'}% · Journal 2: ${grade.breakdown.journals.j2 ?? 'Pending'}%`,
    },
    {
      name: 'Weekly Forum Participation (Weeks 1–8)',
      weight: 10,
      earned: grade.breakdown.forums.earned,
      detail: `${grade.breakdown.forums.posts} contributions & peer replies`,
    },
    {
      name: 'Mid-Course Test (Week 4)',
      weight: 10,
      earned: grade.breakdown.midtest.earned,
      detail: grade.breakdown.midtest.pct !== null ? `${grade.breakdown.midtest.pct}% (15 MCQs)` : 'Not attempted yet',
    },
    {
      name: 'Group Strategy Report Wiki (Week 5)',
      weight: 15,
      earned: grade.breakdown.wiki.earned,
      detail: grade.breakdown.wiki.score !== null ? `${grade.breakdown.wiki.score}% (Lecturer graded)` : 'Awaiting submission / grade',
    },
    {
      name: 'Final Capstone Case Study (Week 8)',
      weight: 30,
      earned: grade.breakdown.capstone.earned,
      detail: grade.breakdown.capstone.score !== null ? `${grade.breakdown.capstone.score}% (SOLO rubric)` : 'Awaiting submission / grade',
    },
  ];

  const submitSurvey = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/community/survey', { method: 'POST', body: JSON.stringify(survey) });
    setSurveyDone(true);
    sfx.success();
    notify('Course evaluation feedback saved. Thank you!');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase font-bold text-[#1D6B4F] mb-1">
            Official Academic Transcript · {course.meta.moduleCode}
          </p>
          <h1 className="font-display text-3xl font-bold">Grades, SOLO Rubric & Achievements</h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-0.5">
            Student: <strong>{user?.fullName}</strong> ({user?.indexNumber || user?.username})
          </p>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="editorial-card p-6">
          <div className="font-mono text-xs text-[#5D5A53]">WEIGHTED COURSE TOTAL</div>
          <div className="font-display text-4xl font-bold text-[#1D6B4F] mt-1">{grade.total}%</div>
          <div className="text-xs text-[#5D5A53] mt-1">Out of 100.0% continuous assessment</div>
        </div>
        <div className="editorial-card p-6">
          <div className="font-mono text-xs text-[#5D5A53]">MODULE STAGES COMPLETED</div>
          <div className="font-display text-4xl font-bold text-[#2447B3] mt-1">
            {completion.done} / {completion.total}
          </div>
          <div className="text-xs text-[#5D5A53] mt-1">{completion.pct}% across all 8 weekly lessons</div>
        </div>
        <div className="editorial-card p-6">
          <div className="font-mono text-xs text-[#5D5A53]">PILOT LEARNING GAIN (0% WEIGHT)</div>
          <div className="font-display text-3xl sm:text-4xl font-bold text-[#D18612] mt-1">
            {grade.diagnostic.prePct ?? '—'}% → {grade.diagnostic.postPct ?? '—'}%
          </div>
          <div className="text-xs text-[#5D5A53] mt-1">
            {grade.diagnostic.gain !== null ? `Net gain: +${grade.diagnostic.gain}%` : 'Complete Week 1 Pre & Week 8 Post tests'}
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* 100% Grade Breakdown */}
        <section className="xl:col-span-7 editorial-card p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">100% Assessment Weighting Breakdown</h2>
          <div className="space-y-3">
            {rows.map((r) => (
              <div
                key={r.name}
                className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold">{r.name}</span>
                  <span className="font-mono font-bold text-[#1D6B4F]">
                    {r.earned} / {r.weight}%
                  </span>
                </div>
                <div className="text-xs text-[#5D5A53] dark:text-[#ABA59A] mt-0.5">{r.detail}</div>
                <div className="mt-2.5 h-2 rounded-full bg-[#DED8CC] dark:bg-[#35312C] overflow-hidden">
                  <div style={{ width: `${Math.min(100, (r.earned / r.weight) * 100)}%` }} className="h-full bg-[#1D6B4F]" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SOLO Taxonomy Rubric Reference + Badges */}
        <div className="xl:col-span-5 space-y-6">
          <section className="editorial-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold">SOLO Marking Rubric (Journals & Capstone)</h2>
            <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A]">
              Used by lecturers to evaluate depth of strategic reasoning (Biggs & Collis, 1982).
            </p>
            <div className="space-y-2">
              {course.soloRubric.map((r) => (
                <div
                  key={r.level}
                  className="p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] text-xs"
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-[#2447B3]">{r.level}</span>
                    <span className="font-mono">{r.scorePct}% benchmark</span>
                  </div>
                  <p className="text-[#5D5A53] dark:text-[#ABA59A] mt-0.5">{r.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="editorial-card p-6 space-y-3.5">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#D18612]" />
              <h2 className="font-display text-xl font-bold">
                Course Badges ({earnedIds.size}/{course.badges.length})
              </h2>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {course.badges.map((b) => {
                const on = earnedIds.has(b.id);
                return (
                  <div
                    key={b.id}
                    className={`p-3 rounded-xl border text-center ${
                      on
                        ? 'bg-[#E4F2EC] border-[#1D6B4F]'
                        : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC] dark:border-[#35312C] opacity-55'
                    }`}
                  >
                    <div className="w-8 h-8 mx-auto rounded-lg bg-[#161614] text-white font-mono font-bold text-[11px] flex items-center justify-center">
                      {b.code}
                    </div>
                    <div className="font-bold text-xs mt-1.5 leading-tight">{b.title}</div>
                    <div className="text-[10px] text-[#5D5A53] mt-0.5 line-clamp-2">{b.criteria}</div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* End-of-Course Evaluation Survey */}
      <form onSubmit={submitSurvey} className="editorial-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold">Learner Experience & Accessibility Survey</h2>
            <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A]">
              Supports continuous ADDIE course quality evaluation across engagement, usability, enjoyment, and mobile ease.
            </p>
          </div>
          {surveyDone && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E4F2EC] text-xs font-bold text-[#1D6B4F]">
              <Check className="w-3.5 h-3.5" /> Response Recorded
            </span>
          )}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ['engagement', 'Engagement & Motivation'],
            ['usability', 'Navigation & Clarity'],
            ['enjoyment', 'Simulation Enjoyment'],
            ['mobileEase', 'Mobile & Low-Data Ease'],
          ].map(([key, label]) => (
            <div key={key} className="p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC]">
              <div className="flex justify-between text-xs font-bold mb-2">
                <span>{label}</span>
                <span className="font-mono text-[#D94826]">{(survey as any)[key]}/5</span>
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
          rows={2}
          value={survey.comment}
          onChange={(e) => setSurvey((s) => ({ ...s, comment: e.target.value }))}
          placeholder="Optional feedback on the weekly games, lectures, or learning experience..."
          className="w-full p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
        />
        <button type="submit" className="btn-tactile px-5 py-2.5 bg-[#2447B3] text-white text-xs sm:text-sm">
          <Send className="w-3.5 h-3.5" /> Save Survey Response
        </button>
      </form>
    </div>
  );
}
