import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Trophy } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GameRenderer } from '../../games/GameRenderer';
import { GameArtwork } from '../../components/GameArtwork';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';
import type { GameSpec } from '../../types';

export function StudentSimulationsPage({ embedMode = false }: { embedMode?: boolean }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { course } = useAuth();
  const [games, setGames] = useState<GameSpec[]>([]);
  const [topicFilter, setTopicFilter] = useState<'all' | 'foundations' | 'dilemmas' | 'applications'>('all');

  useEffect(() => {
    if (embedMode) return;
    api<{ games: GameSpec[] }>('/api/games')
      .then((d) => setGames(d.games || []))
      .catch(() => {});
  }, [slug, embedMode]);

  if (embedMode && slug) {
    return (
      <div className="min-h-screen bg-[#F8F6F1] dark:bg-[#141413] text-[#18181B] dark:text-[#F4F2EC] p-4 sm:p-6">
        <div className="max-w-4xl mx-auto">
          <GameRenderer slug={slug} />
        </div>
      </div>
    );
  }

  if (slug) {
    const current = games.find((g) => g.slug === slug);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate('/student/simulations')}
            className="text-sm font-medium text-[#64625B] hover:text-[#18181B] dark:hover:text-white inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> All Simulations
          </button>
          {current?.weekNum && (
            <button
              onClick={() => navigate(`/student/modules/${current.weekNum}`)}
              className="text-xs font-semibold text-[#2447B3] hover:underline"
            >
              Open Week {current.weekNum} Lesson →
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
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Simulations</h1>
          <p className="text-sm text-[#64625B] dark:text-[#A19D94] mt-1">
            Ten interactive strategic experiments across Weeks 1–8.
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27]">
          {(
            [
              ['all', 'All (10)'],
              ['foundations', 'Equilibrium'],
              ['dilemmas', 'Dilemmas'],
              ['applications', 'Markets & Security'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTopicFilter(id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                topicFilter === id ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
                <GameArtwork slug={g.slug} className="w-full h-40 rounded-xl border border-[#E6E2D8]" />
                {g.bestScore !== null && g.bestScore !== undefined && (
                  <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#18181B]/85 text-white text-xs font-semibold tabular-nums">
                    <Trophy className="w-3 h-3 text-[#FBBF24]" /> {g.bestScore}
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-[#64625B]">
                  <span className="font-semibold text-[#1D6B4F]">Week {g.weekNum}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {g.duration}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold mt-1">{g.title}</h2>
                <p className="text-xs sm:text-sm text-[#64625B] dark:text-[#A19D94] mt-1 line-clamp-2">{g.desc}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E6E2D8] dark:border-[#2D2B27] flex items-center justify-between text-xs font-semibold text-[#D94826]">
              <span>Launch simulation</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
