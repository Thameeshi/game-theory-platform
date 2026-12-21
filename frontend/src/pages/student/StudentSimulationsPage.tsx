import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Trophy } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GameRenderer } from '../../games/GameRenderer';
import { GameArtwork } from '../../components/GameArtwork';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';
import type { GameSpec } from '../../types';

export function StudentSimulationsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { course } = useAuth();
  const [games, setGames] = useState<GameSpec[]>([]);
  const [topicFilter, setTopicFilter] = useState<'all' | 'foundations' | 'dilemmas' | 'applications'>('all');

  useEffect(() => {
    api<{ games: GameSpec[] }>('/api/games')
      .then((d) => setGames(d.games || []))
      .catch(() => {});
  }, [slug]);

  if (slug) {
    const current = games.find((g) => g.slug === slug);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate('/student/simulations')}
            className="text-sm font-semibold text-[#5D5A53] hover:text-[#161614] dark:hover:text-white inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Simulation Lab
          </button>
          {current?.weekNum && (
            <button
              onClick={() => navigate(`/student/modules/${current.weekNum}`)}
              className="text-xs font-bold text-[#2447B3] hover:underline"
            >
              Go to Week {current.weekNum} Lesson Workspace →
            </button>
          )}
        </div>
        <GameRenderer slug={slug} />
      </div>
    );
  }

  const list =
    games.length > 0
      ? games
      : (course?.weeks || []).flatMap((w) => [
          { ...w.game, weekNum: w.num, majorTopic: w.majorTopic },
          ...(w.secondaryGame ? [{ ...w.secondaryGame, weekNum: w.num, majorTopic: w.majorTopic }] : []),
        ]);

  const filtered = list.filter((g) => {
    const wk = g.weekNum || 1;
    if (topicFilter === 'foundations') return wk <= 3;
    if (topicFilter === 'dilemmas') return wk === 4 || wk === 5;
    if (topicFilter === 'applications') return wk >= 6;
    return true;
  });

  return (
    <div className="space-y-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#D94826] font-bold mb-1">
            Experiential Game Theory Lab
          </p>
          <h1 className="font-display text-3xl font-bold">Interactive Simulations (10)</h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1 max-w-2xl">
            Experiment with every strategic environment from Weeks 1 to 8. Scores automatically update your module
            progress and anonymous nickname leaderboards.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#EFEAE0] dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C]">
          {(
            [
              ['all', 'All (10)'],
              ['foundations', 'Weeks 1–3 · Equilibrium'],
              ['dilemmas', 'Weeks 4–5 · Dilemmas'],
              ['applications', 'Weeks 6–8 · Trees & Markets'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTopicFilter(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                topicFilter === id
                  ? 'bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614]'
                  : 'text-[#5D5A53] dark:text-[#ABA59A] hover:text-[#161614]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map((g) => (
          <button
            key={g.slug}
            onClick={() => {
              sfx.click();
              navigate(`/student/simulations/${g.slug}`);
            }}
            className="editorial-card editorial-card-interactive p-4 text-left flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="relative">
                <GameArtwork slug={g.slug} className="w-full h-36 rounded-xl border border-[#DED8CC]" />
                {g.bestScore !== null && g.bestScore !== undefined && (
                  <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#161614]/90 text-white font-mono text-[11px] font-bold">
                    <Trophy className="w-3 h-3 text-[#FBBF24]" /> {g.bestScore}
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-[#5D5A53] dark:text-[#ABA59A]">
                  <span className="font-bold text-[#1D6B4F]">WEEK {g.weekNum}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {g.duration}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold mt-1 leading-snug">{g.title}</h2>
                <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A] mt-1 line-clamp-3 leading-relaxed">
                  {g.desc}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DED8CC] dark:border-[#35312C] flex items-center justify-between text-xs font-bold">
              <span className="text-[#D94826]">Launch simulation</span>
              <span className="font-mono text-[#5D5A53]">
                {g.plays ? `${g.plays} play${g.plays > 1 ? 's' : ''}` : 'Start'} <ArrowRight className="inline w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
