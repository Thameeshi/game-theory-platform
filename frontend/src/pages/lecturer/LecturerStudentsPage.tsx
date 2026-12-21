import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Download, FileText, Search, Star, X } from 'lucide-react';
import { api } from '../../lib/api';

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

export function LecturerStudentsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'progress' ? 'progress' : 'students';
  const [tab, setTab] = useState<'students' | 'progress'>(initialTab);
  const [cohort, setCohort] = useState<any[]>([]);
  const [weeklyProgress, setWeeklyProgress] = useState<any[]>([]);
  const [pilotEvaluation, setPilotEvaluation] = useState<any>(null);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<any>(null);

  useEffect(() => {
    setTab(searchParams.get('tab') === 'progress' ? 'progress' : 'students');
  }, [searchParams]);

  useEffect(() => {
    api<{ cohort: any[]; weeklyProgress: any[]; pilotEvaluation: any }>('/api/instructor/analytics')
      .then((d) => {
        setCohort(d.cohort || []);
        setWeeklyProgress(d.weeklyProgress || []);
        setPilotEvaluation(d.pilotEvaluation || null);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    api(`/api/instructor/students/${selectedId}`)
      .then(setDetail)
      .catch(() => {});
  }, [selectedId]);

  const switchTab = (next: 'students' | 'progress') => {
    setTab(next);
    setSearchParams(next === 'progress' ? { tab: 'progress' } : {});
  };

  const filtered = cohort.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.full_name.toLowerCase().includes(q) ||
      (s.index_number || '').toLowerCase().includes(q) ||
      (s.email || '').toLowerCase().includes(q) ||
      (s.nickname || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">Students</h1>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27]">
            <button
              onClick={() => switchTab('students')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                tab === 'students' ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
              }`}
            >
              Students ({cohort.length})
            </button>
            <button
              onClick={() => switchTab('progress')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                tab === 'progress' ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
              }`}
            >
              Class Progress
            </button>
          </div>
          {tab === 'students' && (
            <div className="relative">
              <Search className="w-4 h-4 text-[#64625B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                className="pl-9 pr-3.5 py-2 rounded-xl bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] text-xs sm:text-sm outline-none focus:border-[#18181B]"
              />
            </div>
          )}
          <a
            href="/api/instructor/gradebook.csv"
            className="btn-tactile px-4 py-2 bg-[#1D6B4F] text-white text-xs sm:text-sm"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </a>
        </div>
      </div>

      {tab === 'progress' ? (
        <div className="grid xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-8 editorial-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Weekly Progress (Weeks 1–8)</h2>
              <button
                onClick={() => navigate('/lecturer/modules')}
                className="text-xs font-semibold text-[#2447B3] hover:underline inline-flex items-center gap-1"
              >
                Course Weeks <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-2.5">
              {weeklyProgress.map((wp: any) => {
                const total = wp.totalStudents || 1;
                const activePct = Math.round((wp.activeStudents / total) * 100);
                const donePct = Math.round((wp.completedStudents / total) * 100);
                return (
                  <button
                    key={wp.weekId}
                    onClick={() => navigate('/lecturer/modules')}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] hover:bg-[#F2EFE8] text-left flex items-center gap-4 transition-colors"
                  >
                    <span className="w-11 py-1 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] text-center text-xs font-bold text-[#D94826] shrink-0">
                      W{wp.weekNum}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-semibold truncate">{wp.title}</span>
                        <span className="text-xs font-semibold text-[#64625B] tabular-nums shrink-0">
                          {wp.completedStudents}/{wp.totalStudents}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#E6E2D8] dark:bg-[#35312C] overflow-hidden flex">
                        <div style={{ width: `${donePct}%` }} className="h-full bg-[#1D6B4F] rounded-l-full" />
                        <div style={{ width: `${Math.max(0, activePct - donePct)}%` }} className="h-full bg-[#E5A037]" />
                      </div>
                    </div>
                    {wp.materialCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6EEF9] text-[#2447B3] text-[11px] font-semibold shrink-0">
                        <FileText className="w-3 h-3" /> {wp.materialCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="xl:col-span-4 editorial-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Student Rating</h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FBF1DD] text-[#B46E09] text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-current" />
                {pilotEvaluation?.survey?.engagement ?? '—'}
              </span>
            </div>
            <div className="space-y-3">
              {[
                ['Fun', pilotEvaluation?.survey?.engagement],
                ['Easy to use', pilotEvaluation?.survey?.usability],
                ['Enjoyment', pilotEvaluation?.survey?.enjoyment],
                ['Mobile', pilotEvaluation?.survey?.mobileEase],
              ].map(([label, val]) => (
                <div key={label as string} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-[#64625B]">{label}</span>
                    <span className="font-bold text-[#1D6B4F] tabular-nums">{val ?? '—'}/5</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F2EFE8] dark:bg-[#2D2B27] overflow-hidden">
                    <div
                      style={{ width: `${typeof val === 'number' ? Math.round((val / 5) * 100) : 0}%` }}
                      className="h-full bg-[#1D6B4F] rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
            {pilotEvaluation?.avgGain !== null && pilotEvaluation?.avgGain !== undefined && (
              <div className="p-3.5 rounded-xl bg-[#E4F2EC] text-[#1D6B4F] text-xs font-semibold">
                Score Gain: +{pilotEvaluation.avgGain}% ({pilotEvaluation.avgPreTest}% → {pilotEvaluation.avgPostTest}%)
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="grid xl:grid-cols-12 gap-5 items-start">
          <div className={`${selectedId ? 'xl:col-span-7' : 'xl:col-span-12'} editorial-card rounded-2xl overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-[#F8F6F1] dark:bg-[#22201D] border-b border-[#E6E2D8] dark:border-[#2D2B27] text-xs font-semibold text-[#64625B]">
                    <th className="py-3.5 px-5">Student</th>
                    <th className="py-3.5 px-4">ID</th>
                    <th className="py-3.5 px-4 w-44">Progress</th>
                    <th className="py-3.5 px-4">Quizzes</th>
                    <th className="py-3.5 px-4">Written</th>
                    <th className="py-3.5 px-5 text-right">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4] dark:divide-[#2A2825]">
                  {filtered.map((s, idx) => {
                    const b = s.grade.breakdown;
                    const writtenEarned =
                      Math.round((b.journals.earned + b.wiki.earned + b.capstone.earned) * 10) / 10;
                    const active = selectedId === s.id;
                    return (
                      <tr
                        key={s.id}
                        onClick={() => setSelectedId(s.id)}
                        className={`cursor-pointer transition-colors ${
                          active ? 'bg-[#EEF4FF] dark:bg-[#1E2638]' : 'hover:bg-[#FAF8F4] dark:hover:bg-[#24221F]'
                        }`}
                      >
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
                                AVATAR_TONES[idx % AVATAR_TONES.length]
                              }`}
                            >
                              {initials(s.full_name)}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-sm">{s.full_name}</div>
                              <div className="text-xs text-[#64625B]">{s.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#64625B] tabular-nums">{s.index_number || '—'}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex-1 h-2 rounded-full bg-[#EFECE4] dark:bg-[#2D2B27] overflow-hidden">
                              <div
                                style={{ width: `${s.completionPct}%` }}
                                className="h-full bg-[#1D6B4F] rounded-full"
                              />
                            </div>
                            <span className="text-xs font-semibold tabular-nums w-9 text-right">
                              {s.completionPct}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs tabular-nums text-[#4B4943] dark:text-[#C4C0B6]">
                          {b.quizzes.earned}/20
                        </td>
                        <td className="py-3.5 px-4 text-xs tabular-nums text-[#4B4943] dark:text-[#C4C0B6]">
                          {writtenEarned}/60
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <span className="px-2.5 py-1 rounded-full bg-[#E6EEF9] text-[#2447B3] text-xs font-bold tabular-nums">
                            {s.grade.total}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {selectedId && detail && (
            <div className="xl:col-span-5 editorial-card rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#E6E2D8] dark:border-[#2D2B27]">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#E6EEF9] text-[#2447B3] font-bold text-sm flex items-center justify-center">
                    {initials(detail.student.full_name)}
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold">{detail.student.full_name}</h2>
                    <div className="text-xs text-[#64625B]">
                      {detail.student.index_number} · {detail.student.email}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedId(null)}
                  className="p-1.5 rounded-lg hover:bg-[#F2EFE8] dark:hover:bg-[#252320] text-[#64625B]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-3 rounded-xl bg-[#EEF4FF] dark:bg-[#1C2332]">
                  <div className="text-[11px] font-medium text-[#2447B3]">Grade</div>
                  <div className="font-display text-xl font-extrabold text-[#2447B3] tabular-nums">
                    {detail.summary.grade.total}%
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#E4F2EC] dark:bg-[#182921]">
                  <div className="text-[11px] font-medium text-[#1D6B4F]">Done</div>
                  <div className="font-display text-xl font-extrabold text-[#1D6B4F] tabular-nums">
                    {detail.summary.completion.pct}%
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#FBF1DD] dark:bg-[#2A2419]">
                  <div className="text-[11px] font-medium text-[#B46E09]">Badges</div>
                  <div className="font-display text-xl font-extrabold text-[#B46E09] tabular-nums">
                    {detail.summary.badges.length}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#64625B] uppercase tracking-wider">Recent Quizzes</div>
                {detail.quizAttempts.length === 0 ? (
                  <p className="text-xs text-[#64625B]">No quizzes yet.</p>
                ) : (
                  detail.quizAttempts.slice(0, 5).map((qa: any) => (
                    <div
                      key={qa.id}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] text-xs"
                    >
                      <span className="font-semibold uppercase">{qa.quiz_id}</span>
                      <span className="font-bold text-[#1D6B4F] tabular-nums">{qa.pct}%</span>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#64625B] uppercase tracking-wider">Games Played</div>
                {detail.gameScores.length === 0 ? (
                  <p className="text-xs text-[#64625B]">No games yet.</p>
                ) : (
                  detail.gameScores.slice(0, 4).map((gs: any) => (
                    <div
                      key={gs.id}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] text-xs"
                    >
                      <span className="font-semibold capitalize">{gs.game_slug.replace(/-/g, ' ')}</span>
                      <span className="font-bold text-[#2447B3] tabular-nums">{gs.score}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
