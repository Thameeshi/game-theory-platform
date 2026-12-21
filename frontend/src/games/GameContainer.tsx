import React, { useEffect, useState } from 'react';
import { Trophy, Check } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { sfx } from '../lib/sfx';

export interface GameReportPayload {
  score: number;
  metricLabel: string;
  badgeId?: string;
  details?: Record<string, any>;
}

interface Props {
  slug: string;
  weekId: string;
  title: string;
  subtitle: string;
  children: (onComplete: (payload: GameReportPayload) => Promise<void>) => React.ReactNode;
}

export function GameContainer({ slug, weekId, title, subtitle, children }: Props) {
  const { user, refreshProgress, notify } = useAuth();
  const [board, setBoard] = useState<any[]>([]);
  const [saved, setSaved] = useState(false);

  const loadBoard = () => {
    api<{ leaderboard: any[] }>(`/api/games/${slug}/leaderboard`)
      .then((d) => setBoard(d.leaderboard || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadBoard();
  }, [slug]);

  const handleComplete = async (payload: GameReportPayload) => {
    sfx.success();
    if (!user) return;
    try {
      await api(`/api/games/${slug}/score`, {
        method: 'POST',
        body: JSON.stringify({ weekId, ...payload }),
      });
      setSaved(true);
      await refreshProgress();
      loadBoard();
      notify('Score saved! Play step completed.');
    } catch {
      // Non-blocking in preview mode
    }
  };

  return (
    <div className="space-y-5">
      <div className="editorial-card p-5 sm:p-8 border-2 border-[#161614] dark:border-[#49443C] shadow-[0_4px_0_#161614] dark:shadow-[0_4px_0_#0B0A09]">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-6 border-b border-[#DED8CC] dark:border-[#35312C]">
          <div>
            <div className="font-mono text-xs uppercase tracking-wider text-[#D94826] font-bold">
              {weekId.toUpperCase()} · {subtitle}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">{title}</h2>
          </div>

          {saved && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E4F2EC] border border-[#1D6B4F] text-[#1D6B4F] text-xs font-bold">
              <Check className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>

        {children(handleComplete)}
      </div>

      {board.length > 0 && (
        <div className="editorial-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#B46E09] font-bold">
            <Trophy className="w-4 h-4" /> Class Leaderboard (Nicknames Only)
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {board.slice(0, 6).map((row, idx) => (
              <div
                key={row.id}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-xs font-bold text-[#D94826] w-5">#{idx + 1}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">@{row.nickname}</div>
                    <div className="text-xs text-[#5D5A53] dark:text-[#ABA59A] truncate">{row.metric_label}</div>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#1D6B4F] tabular-nums">{row.score}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
