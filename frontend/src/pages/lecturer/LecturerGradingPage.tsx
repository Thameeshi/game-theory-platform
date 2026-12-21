import React, { useEffect, useState } from 'react';
import { Check, Filter } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

export function LecturerGradingPage() {
  const { course, notify } = useAuth();
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'graded'>('pending');
  const [kindFilter, setKindFilter] = useState<'all' | 'journal' | 'wiki' | 'capstone'>('all');
  const [gradeDrafts, setGradeDrafts] = useState<
    Record<string, { score: number; soloLevel: string; feedback: string }>
  >({});

  const load = () => {
    api<{ submissions: any[] }>('/api/instructor/submissions')
      .then((d) => setSubmissions(d.submissions || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const submitGrade = async (sub: any) => {
    const key = `${sub.kind}-${sub.id}`;
    const draft = gradeDrafts[key] || {
      score: sub.score ?? 88,
      soloLevel: sub.solo_level || 'Relational',
      feedback: sub.feedback || '',
    };
    await api('/api/instructor/grade', {
      method: 'POST',
      body: JSON.stringify({ kind: sub.kind, id: sub.id, ...draft }),
    });
    sfx.success();
    notify(`Published ${draft.score}% grade & feedback for ${sub.full_name}`);
    load();
  };

  const filtered = submissions.filter((s) => {
    if (statusFilter === 'pending' && s.score !== null) return false;
    if (statusFilter === 'graded' && s.score === null) return false;
    if (kindFilter !== 'all' && s.kind !== kindFilter) return false;
    return true;
  });

  const pendingCount = submissions.filter((s) => s.score === null).length;

  return (
    <div className="space-y-7">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#2447B3] font-bold mb-1">
            SOLO Taxonomy Evaluation Studio
          </p>
          <h1 className="font-display text-3xl font-bold">Student Submissions & Rubric Grading</h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1 max-w-2xl">
            Evaluate Reflective Journals (15%), Group Strategy Wikis (15%), and Final Capstones (30%). Grades and
            feedback appear immediately in the student’s transcript.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 p-1 rounded-xl bg-[#EFEAE0] dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C]">
            {(
              [
                ['pending', `Pending (${pendingCount})`],
                ['graded', 'Graded'],
                ['all', `All (${submissions.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setStatusFilter(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  statusFilter === id
                    ? 'bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614]'
                    : 'text-[#5D5A53]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] text-xs">
            <Filter className="w-3.5 h-3.5 text-[#5D5A53]" />
            <select
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as any)}
              className="bg-transparent font-bold outline-none"
            >
              <option value="all">All Types</option>
              <option value="journal">Reflective Journals</option>
              <option value="wiki">Group Wiki Reports</option>
              <option value="capstone">Final Capstones</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="editorial-card p-8 text-center text-sm text-[#5D5A53]">
          No submissions match the selected filter. Switch to "All" or "Graded" above to review past evaluations.
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((sub) => {
            const key = `${sub.kind}-${sub.id}`;
            const draft = gradeDrafts[key] || {
              score: sub.score ?? 88,
              soloLevel: sub.solo_level || 'Relational',
              feedback: sub.feedback || '',
            };
            let concepts: string[] = [];
            if (sub.concepts_used) {
              try {
                concepts = JSON.parse(sub.concepts_used);
              } catch {
                concepts = [];
              }
            }

            return (
              <div key={key} className="editorial-card p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#DED8CC] dark:border-[#35312C]">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="px-2 py-0.5 rounded bg-[#E6EEF9] text-[#2447B3] font-bold uppercase">
                        {sub.kind}
                      </span>
                      <span className="font-bold text-[#D94826]">{sub.week_id.toUpperCase()}</span>
                      {sub.word_count > 0 && <span className="text-[#5D5A53]">· {sub.word_count} words</span>}
                      {sub.group_name && <span className="text-[#1D6B4F]">· {sub.group_name}</span>}
                    </div>
                    <h2 className="font-display text-xl font-bold mt-1">
                      {sub.full_name} <span className="font-mono text-sm text-[#5D5A53]">({sub.index_number})</span> —{' '}
                      {sub.ref_id}
                    </h2>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full font-mono text-xs font-bold ${
                      sub.score !== null ? 'bg-[#E4F2EC] text-[#1D6B4F]' : 'bg-[#FDECE6] text-[#D94826]'
                    }`}
                  >
                    {sub.score !== null ? `Graded: ${sub.score}% (${sub.solo_level || 'Rubric'})` : 'Pending Evaluation'}
                  </span>
                </div>

                {concepts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {concepts.map((c) => (
                      <span
                        key={c}
                        className="px-2.5 py-0.5 rounded-md bg-[#E4F2EC] text-[#1D6B4F] font-mono text-[11px] font-semibold"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}

                <div className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] text-sm leading-relaxed whitespace-pre-wrap">
                  {sub.content}
                </div>

                {/* Clickable SOLO Taxonomy Pills */}
                <div className="space-y-2">
                  <div className="text-xs font-mono uppercase font-bold text-[#5D5A53]">
                    1. Select SOLO Taxonomy Level
                  </div>
                  <div className="grid sm:grid-cols-5 gap-2">
                    {(course?.soloRubric || []).map((r) => {
                      const active = draft.soloLevel === r.level;
                      return (
                        <button
                          key={r.level}
                          type="button"
                          onClick={() =>
                            setGradeDrafts((d) => ({
                              ...d,
                              [key]: { ...draft, soloLevel: r.level, score: r.scorePct },
                            }))
                          }
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            active
                              ? 'bg-[#161614] text-white border-[#161614] dark:bg-[#F4F1EA] dark:text-[#161614]'
                              : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC] hover:border-[#161614]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span>{r.level}</span>
                            <span className="font-mono">{r.scorePct}%</span>
                          </div>
                          <p className="text-[10px] opacity-75 mt-1 line-clamp-2">{r.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Score & Written Feedback */}
                <div className="grid md:grid-cols-12 gap-3 items-end pt-1">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-mono uppercase font-bold text-[#5D5A53] mb-1">
                      Score (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={draft.score}
                      onChange={(e) =>
                        setGradeDrafts((d) => ({ ...d, [key]: { ...draft, score: Number(e.target.value) } }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] font-mono text-sm font-bold"
                    />
                  </div>
                  <div className="md:col-span-7">
                    <label className="block text-xs font-mono uppercase font-bold text-[#5D5A53] mb-1">
                      Constructive Lecturer Feedback
                    </label>
                    <input
                      value={draft.feedback}
                      onChange={(e) => setGradeDrafts((d) => ({ ...d, [key]: { ...draft, feedback: e.target.value } }))}
                      placeholder="Explain strengths and how to reach Extended Abstract transfer..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <button
                      onClick={() => submitGrade(sub)}
                      className="btn-tactile w-full py-2.5 bg-[#1D6B4F] text-white text-xs sm:text-sm"
                    >
                      <Check className="w-4 h-4" /> Publish Grade
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
