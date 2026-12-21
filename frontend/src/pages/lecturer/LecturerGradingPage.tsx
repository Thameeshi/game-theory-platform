import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

const LEVEL_STYLES: Record<string, { label: string; activeCls: string }> = {
  Prestructural: { label: 'Needs Work', activeCls: 'bg-[#DC2626] text-white border-[#DC2626]' },
  Unistructural: { label: 'Basic', activeCls: 'bg-[#D97706] text-white border-[#D97706]' },
  Multistructural: { label: 'Good', activeCls: 'bg-[#2447B3] text-white border-[#2447B3]' },
  Relational: { label: 'Strong', activeCls: 'bg-[#1D6B4F] text-white border-[#1D6B4F]' },
  'Extended Abstract': { label: 'Excellent', activeCls: 'bg-[#18181B] text-white border-[#18181B]' },
};

const AVATAR_TONES = [
  'bg-[#FDECE6] text-[#D94826]',
  'bg-[#E6EEF9] text-[#2447B3]',
  'bg-[#E4F2EC] text-[#1D6B4F]',
  'bg-[#FBF1DD] text-[#B46E09]',
];

function initials(name: string) {
  return (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

function friendlyType(kind: string) {
  if (kind === 'journal') return 'Journal';
  if (kind === 'wiki') return 'Report';
  return 'Project';
}

function friendlyTitle(sub: any) {
  if (sub.display_title) return sub.display_title;
  if (sub.ref_id === 'j1') return 'Reflective Journal 1';
  if (sub.ref_id === 'j2') return 'Reflective Journal 2';
  return sub.ref_id || 'Submission';
}

export function LecturerGradingPage() {
  const { course, notify } = useAuth();
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<'pending' | 'graded' | 'all'>('pending');
  const [kindFilter, setKindFilter] = useState<'all' | 'journal' | 'wiki' | 'capstone'>('all');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [gradeDrafts, setGradeDrafts] = useState<
    Record<string, { score: number; soloLevel: string; feedback: string }>
  >({});

  const load = (keepSelection = false) => {
    api<{ submissions: any[] }>('/api/instructor/submissions')
      .then((d) => {
        const list = d.submissions || [];
        setSubmissions(list);
        if (!keepSelection && list.length > 0) {
          const first = list.find((s) => s.score === null) || list[0];
          setSelectedKey(`${first.kind}-${first.id}`);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    load(false);
  }, []);

  const filtered = submissions.filter((s) => {
    if (statusFilter === 'pending' && s.score !== null) return false;
    if (statusFilter === 'graded' && s.score === null) return false;
    if (kindFilter !== 'all' && s.kind !== kindFilter) return false;
    return true;
  });

  const activeSub =
    filtered.find((s) => `${s.kind}-${s.id}` === selectedKey) || filtered[0] || null;
  const activeKey = activeSub ? `${activeSub.kind}-${activeSub.id}` : null;

  const activeDraft = activeSub
    ? gradeDrafts[activeKey!] || {
        score: activeSub.score ?? 88,
        soloLevel: activeSub.solo_level || 'Relational',
        feedback: activeSub.feedback || '',
      }
    : null;

  const submitGrade = async () => {
    if (!activeSub || !activeDraft || !activeKey) return;
    await api('/api/instructor/grade', {
      method: 'POST',
      body: JSON.stringify({ kind: activeSub.kind, id: activeSub.id, ...activeDraft }),
    });
    sfx.success();
    notify(`Sent ${activeDraft.score}% to ${activeSub.full_name.split(' ')[0]}`);

    const remaining = filtered.filter((s) => `${s.kind}-${s.id}` !== activeKey);
    setSelectedKey(remaining[0] ? `${remaining[0].kind}-${remaining[0].id}` : null);
    load(true);
  };

  const pendingCount = submissions.filter((s) => s.score === null).length;

  let concepts: string[] = [];
  if (activeSub?.concepts_used) {
    try {
      concepts = JSON.parse(activeSub.concepts_used);
    } catch {
      concepts = [];
    }
  }

  return (
    <div className="space-y-6">
      {/* Clean Minimal Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">Grade Work</h1>
          {pendingCount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#FDECE6] text-[#D94826] text-xs font-bold tabular-nums">
              {pendingCount} waiting
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27]">
            {(
              [
                ['pending', `To Grade (${pendingCount})`],
                ['graded', 'Done'],
                ['all', `All (${submissions.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => {
                  setStatusFilter(id);
                  setSelectedKey(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  statusFilter === id
                    ? 'bg-white dark:bg-[#2A2825] text-[#18181B] dark:text-white shadow-xs'
                    : 'text-[#64625B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] text-xs font-semibold outline-none"
          >
            <option value="all">All Types</option>
            <option value="journal">Journals</option>
            <option value="wiki">Reports</option>
            <option value="capstone">Projects</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="editorial-card rounded-2xl p-12 text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-[#E4F2EC] text-[#1D6B4F] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="font-display text-lg font-bold">
            {statusFilter === 'pending' ? 'All caught up' : 'No submissions here'}
          </div>
        </div>
      ) : (
        /* Clean Split-Pane Focus Desk */
        <div className="grid xl:grid-cols-12 gap-5 items-start">
          {/* Left Queue */}
          <aside className="xl:col-span-4 space-y-2.5">
            {filtered.map((sub, i) => {
              const key = `${sub.kind}-${sub.id}`;
              const isActive = key === activeKey;
              const tone = AVATAR_TONES[i % AVATAR_TONES.length];
              return (
                <button
                  key={key}
                  onClick={() => setSelectedKey(key)}
                  className={`w-full p-4 rounded-2xl border text-left flex items-center gap-3.5 transition-all ${
                    isActive
                      ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#F4F2EC] dark:text-[#18181B] shadow-md'
                      : 'editorial-card hover:border-[#C8C2B4]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-white/15 text-white dark:bg-[#18181B]/10 dark:text-[#18181B]' : tone
                    }`}
                  >
                    {initials(sub.full_name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm truncate">{sub.full_name}</div>
                    <div className={`text-xs truncate mt-0.5 ${isActive ? 'text-white/75 dark:text-[#18181B]/70' : 'text-[#64625B]'}`}>
                      {friendlyTitle(sub)} · W{sub.week_id.replace('w', '')}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 tabular-nums ${
                      sub.score !== null
                        ? isActive
                          ? 'bg-[#1D6B4F] text-white'
                          : 'bg-[#E4F2EC] text-[#1D6B4F]'
                        : isActive
                        ? 'bg-[#D94826] text-white'
                        : 'bg-[#FDECE6] text-[#D94826]'
                    }`}
                  >
                    {sub.score !== null ? `${sub.score}%` : 'New'}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Right Grading Desk */}
          {activeSub && activeDraft && (
            <section className="xl:col-span-8 editorial-card rounded-2xl p-6 space-y-5">
              {/* Student & Submission Title */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E6E2D8] dark:border-[#2D2B27]">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#E6EEF9] text-[#2447B3] font-bold text-sm flex items-center justify-center shrink-0">
                    {initials(activeSub.full_name)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-xl font-bold truncate">{friendlyTitle(activeSub)}</h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64625B] mt-0.5">
                      <span className="font-semibold text-[#18181B] dark:text-white">{activeSub.full_name}</span>
                      <span>·</span>
                      <span>{friendlyType(activeSub.kind)}</span>
                      <span>·</span>
                      <span>Week {activeSub.week_id.replace('w', '')}</span>
                      {activeSub.word_count > 0 && (
                        <>
                          <span>·</span>
                          <span>{activeSub.word_count} words</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {activeSub.score !== null && (
                  <span className="px-3 py-1 rounded-full bg-[#E4F2EC] text-[#1D6B4F] text-xs font-bold tabular-nums">
                    Saved: {activeSub.score}%
                  </span>
                )}
              </div>

              {/* Optional Concept Tags */}
              {concepts.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {concepts.map((c) => (
                    <span
                      key={c}
                      className="px-2.5 py-1 rounded-full bg-[#E4F2EC] text-[#1D6B4F] text-xs font-semibold"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}

              {/* Student Answer Reader */}
              <div className="p-5 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] dark:border-[#2D2B27] text-[15px] leading-[1.7] max-h-64 overflow-y-auto whitespace-pre-wrap text-[#27272A] dark:text-[#E4E1DA]">
                {activeSub.content}
              </div>

              {/* Simple 5-Button Quality Picker */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#64625B] uppercase tracking-wider">Score</div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(course?.soloRubric || []).map((r) => {
                    const active = activeDraft.soloLevel === r.level;
                    const meta = LEVEL_STYLES[r.level] || {
                      label: r.level,
                      activeCls: 'bg-[#18181B] text-white border-[#18181B]',
                    };
                    return (
                      <button
                        key={r.level}
                        type="button"
                        onClick={() =>
                          setGradeDrafts((d) => ({
                            ...d,
                            [activeKey!]: { ...activeDraft, soloLevel: r.level, score: r.scorePct },
                          }))
                        }
                        className={`py-3 px-2.5 rounded-xl border text-center transition-all ${
                          active
                            ? meta.activeCls + ' shadow-sm'
                            : 'bg-white dark:bg-[#1C1B19] border-[#E6E2D8] dark:border-[#2D2B27] hover:border-[#18181B]'
                        }`}
                      >
                        <div className="font-display text-lg font-extrabold leading-none tabular-nums">
                          {r.scorePct}%
                        </div>
                        <div className={`text-[11px] font-semibold mt-1.5 ${active ? 'opacity-90' : 'text-[#64625B]'}`}>
                          {meta.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Compact Feedback & Send Bar */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <input
                  type="number"
                  min={0}
                  max={100}
                  aria-label="Mark percent"
                  value={activeDraft.score}
                  onChange={(e) =>
                    setGradeDrafts((d) => ({
                      ...d,
                      [activeKey!]: { ...activeDraft, score: Number(e.target.value) },
                    }))
                  }
                  className="w-full sm:w-20 px-3 py-2.5 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] text-sm font-bold text-center tabular-nums outline-none focus:border-[#18181B]"
                />
                <div className="relative flex-1">
                  <MessageSquare className="w-4 h-4 text-[#949088] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={activeDraft.feedback}
                    onChange={(e) =>
                      setGradeDrafts((d) => ({
                        ...d,
                        [activeKey!]: { ...activeDraft, feedback: e.target.value },
                      }))
                    }
                    placeholder={`Short note for ${activeSub.full_name.split(' ')[0]}...`}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] text-sm outline-none focus:border-[#18181B]"
                  />
                </div>
                <button
                  onClick={submitGrade}
                  className="btn-tactile px-6 py-2.5 bg-[#1D6B4F] hover:bg-[#16543D] text-white text-sm shrink-0"
                >
                  <Check className="w-4 h-4" /> Send Grade
                </button>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
