import React, { useEffect, useState } from 'react';
import { Download, Search, X } from 'lucide-react';
import { api } from '../../lib/api';

export function LecturerStudentsPage() {
  const [cohort, setCohort] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<any>(null);

  useEffect(() => {
    api<{ cohort: any[] }>('/api/instructor/analytics')
      .then((d) => setCohort(d.cohort || []))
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
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#2447B3] font-bold mb-1">
            Cohort Master Gradebook
          </p>
          <h1 className="font-display text-3xl font-bold">Enrolled Students & Academic Transcripts</h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1">
            Click any student row to inspect their complete quiz history, simulation scores, written submissions, and
            weighted breakdown.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5D5A53] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or index..."
              className="pl-9 pr-3.5 py-2 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] text-xs sm:text-sm outline-none focus:border-[#161614]"
            />
          </div>
          <a
            href="/api/instructor/gradebook.csv"
            className="btn-tactile px-4 py-2 bg-[#1D6B4F] text-white text-xs sm:text-sm"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </a>
        </div>
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        <div className={`${selectedId ? 'xl:col-span-7' : 'xl:col-span-12'} editorial-card p-5 overflow-x-auto`}>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-[#DED8CC] dark:border-[#35312C] font-mono text-[11px] uppercase text-[#5D5A53]">
                <th className="py-3 pr-3">Student</th>
                <th className="py-3 pr-3">Index</th>
                <th className="py-3 pr-3">Progress</th>
                <th className="py-3 pr-3">Quizzes</th>
                <th className="py-3 pr-3">Written</th>
                <th className="py-3 pr-3">Pre → Post</th>
                <th className="py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0] dark:divide-[#2D2925]">
              {filtered.map((s) => {
                const b = s.grade.breakdown;
                const writtenEarned =
                  Math.round((b.journals.earned + b.wiki.earned + b.capstone.earned) * 10) / 10;
                const active = selectedId === s.id;
                return (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className={`cursor-pointer transition-colors ${
                      active ? 'bg-[#E6EEF9]/70 dark:bg-[#1E2638]' : 'hover:bg-[#F6F3EC] dark:hover:bg-[#2A2723]'
                    }`}
                  >
                    <td className="py-3 pr-3">
                      <div className="font-bold">{s.full_name}</div>
                      <div className="font-mono text-[11px] text-[#5D5A53]">{s.email}</div>
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs">{s.index_number || '—'}</td>
                    <td className="py-3 pr-3 font-mono text-xs">
                      {s.completionPct}% ({s.doneSteps}/40)
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs">{b.quizzes.earned}/20%</td>
                    <td className="py-3 pr-3 font-mono text-xs">{writtenEarned}/60%</td>
                    <td className="py-3 pr-3 font-mono text-xs text-[#1D6B4F] font-semibold">
                      {s.grade.diagnostic.prePct ?? '—'}% → {s.grade.diagnostic.postPct ?? '—'}%
                    </td>
                    <td className="py-3 text-right font-mono font-bold text-[#2447B3]">{s.grade.total}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {selectedId && detail && (
          <div className="xl:col-span-5 editorial-card p-6 space-y-4 border-2 border-[#2447B3]">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#DED8CC]">
              <div>
                <div className="font-mono text-xs uppercase font-bold text-[#2447B3]">Student Academic Record</div>
                <h2 className="font-display text-xl font-bold mt-0.5">{detail.student.full_name}</h2>
                <div className="font-mono text-xs text-[#5D5A53]">
                  {detail.student.index_number} · @{detail.student.nickname} · {detail.student.email}
                </div>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                className="p-1.5 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723]">
                <div className="font-mono text-[10px] text-[#5D5A53]">TOTAL GRADE</div>
                <div className="font-display text-xl font-bold text-[#2447B3]">{detail.summary.grade.total}%</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723]">
                <div className="font-mono text-[10px] text-[#5D5A53]">COMPLETION</div>
                <div className="font-display text-xl font-bold text-[#1D6B4F]">{detail.summary.completion.pct}%</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723]">
                <div className="font-mono text-[10px] text-[#5D5A53]">BADGES</div>
                <div className="font-display text-xl font-bold text-[#D18612]">{detail.summary.badges.length}</div>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="font-mono uppercase font-bold text-[#5D5A53]">
                Quiz & Test Attempts ({detail.quizAttempts.length})
              </div>
              {detail.quizAttempts.length === 0 ? (
                <p className="text-[#5D5A53]">No quiz attempts recorded.</p>
              ) : (
                detail.quizAttempts.slice(0, 6).map((qa: any) => (
                  <div
                    key={qa.id}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723]"
                  >
                    <span className="font-mono font-bold uppercase">{qa.quiz_id}</span>
                    <span className="font-mono">
                      {qa.score}/{qa.total} (<strong>{qa.pct}%</strong>)
                    </span>
                    <span className="font-mono text-[11px] text-[#5D5A53]">{qa.created_at?.slice(0, 10)}</span>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="font-mono uppercase font-bold text-[#5D5A53]">
                Simulation Activity ({detail.gameScores.length})
              </div>
              {detail.gameScores.length === 0 ? (
                <p className="text-[#5D5A53]">No game sessions recorded.</p>
              ) : (
                detail.gameScores.slice(0, 5).map((gs: any) => (
                  <div
                    key={gs.id}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723]"
                  >
                    <span className="font-semibold">{gs.game_slug}</span>
                    <span className="font-mono text-[#1D6B4F] font-bold">{gs.score}</span>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="font-mono uppercase font-bold text-[#5D5A53]">
                Forum Contributions ({detail.forumPosts.length})
              </div>
              {detail.forumPosts.slice(0, 3).map((fp: any) => (
                <div key={fp.id} className="p-2.5 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723]">
                  <span className="font-mono font-bold text-[#D94826] mr-1.5">{fp.week_id.toUpperCase()}:</span>
                  <span className="line-clamp-2">{fp.body}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
