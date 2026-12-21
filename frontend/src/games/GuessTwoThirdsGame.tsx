import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Send } from 'lucide-react';
import { GameContainer, type GameReportPayload } from './GameContainer';
import { sfx } from '../lib/sfx';

type CrowdType = 'freshers' | 'mixed' | 'grandmasters';

const CROWDS: Record<CrowdType, { label: string; desc: string; mean: number; spread: number }> = {
  freshers: { label: 'First-Time Class', desc: 'Mostly intuitive Level-0 & Level-1 guessers', mean: 43, spread: 18 },
  mixed: { label: 'IT & Management Cohort', desc: 'Mix of Level-1 (33) and Level-2 (22) thinkers', mean: 31, spread: 13 },
  grandmasters: { label: 'Game Theory Veterans', desc: 'Heavy elimination toward Nash (0)', mean: 14, spread: 9 },
};

export function GuessTwoThirdsGame() {
  const [crowd, setCrowd] = useState<CrowdType>('mixed');
  const [guess, setGuess] = useState<number>(33);
  const [result, setResult] = useState<{ peers: number[]; avg: number; target: number; dist: number; score: number } | null>(null);

  const play = async (onComplete: (p: GameReportPayload) => Promise<void>) => {
    sfx.flip();
    const cfg = CROWDS[crowd];
    const peers = Array.from({ length: 24 }, () => {
      const u = (Math.random() + Math.random() + Math.random() - 1.5) * 1.4;
      return Math.max(0, Math.min(100, Math.round(cfg.mean + u * cfg.spread)));
    });
    const all = [...peers, guess];
    const avg = all.reduce((a, b) => a + b, 0) / all.length;
    const target = Math.round(((avg * 2) / 3) * 10) / 10;
    const dist = Math.round(Math.abs(guess - target) * 10) / 10;
    const score = Math.max(10, Math.round(100 - dist * 2.2));
    setResult({ peers, avg: Math.round(avg * 10) / 10, target, dist, score });
    await onComplete({ score, metricLabel: `Picked ${guess} (target ${target})` });
  };

  return (
    <GameContainer slug="guess-two-thirds" weekId="w1" title="Guess 2/3 of the Average" subtitle="Depth of Reasoning Game">
      {(onComplete) => (
        <div className="space-y-6">
          <p className="text-sm sm:text-base text-[#5D5A53] dark:text-[#C5BEB2] max-w-2xl">
            Pick a number from <strong className="font-mono">0</strong> to <strong className="font-mono">100</strong>.
            Whoever lands closest to <strong>two-thirds of everyone’s average</strong> wins!
          </p>

          <div className="grid sm:grid-cols-3 gap-3">
            {(Object.keys(CROWDS) as CrowdType[]).map((k) => (
              <button
                key={k}
                onClick={() => { sfx.click(); setCrowd(k); setResult(null); }}
                className={`p-4 rounded-2xl text-left border-2 transition-all ${
                  crowd === k
                    ? 'bg-[#161614] text-white border-[#161614] dark:bg-[#F4F1EA] dark:text-[#161614]'
                    : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC] dark:border-[#35312C] hover:border-[#161614]'
                }`}
              >
                <div className="font-display font-bold text-base">{CROWDS[k].label}</div>
                <div className="text-xs opacity-75 mt-0.5">{CROWDS[k].desc}</div>
              </button>
            ))}
          </div>

          <div className="p-6 rounded-2xl bg-[#F6F3EC] dark:bg-[#2A2723] border-2 border-[#DED8CC] dark:border-[#35312C]">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
              <div>
                <div className="font-mono text-xs uppercase text-[#5D5A53]">Your Number</div>
                <div className="font-display text-5xl font-bold text-[#D94826] tabular-nums">{guess}</div>
              </div>
              <div className="font-mono text-xs text-[#5D5A53] space-y-0.5 text-right">
                <div>Random Avg ≈ 50 · One step ahead ≈ 33</div>
                <div>Two steps ahead ≈ 22 · Theory Nash = 0</div>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={guess}
              onChange={(e) => setGuess(Number(e.target.value))}
              className="w-full accent-[#D94826] cursor-pointer h-2"
            />
            <div className="flex justify-between text-xs font-mono text-[#5D5A53] mt-1.5">
              <span>0</span><span>22</span><span>33</span><span>50</span><span>67</span><span>100</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button onClick={() => play(onComplete)} className="btn-tactile px-6 py-3 bg-[#D94826] text-white text-sm">
                <Send className="w-4 h-4" /> Submit Guess
              </button>
              {result && (
                <button onClick={() => setResult(null)} className="btn-tactile px-4 py-3 bg-white dark:bg-[#201E1B] text-sm">
                  <RotateCcw className="w-4 h-4" /> Reset
                </button>
              )}
            </div>
          </div>

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-2xl bg-[#E4F2EC] dark:bg-[#1E2E26] border-2 border-[#1D6B4F] space-y-4"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-white dark:bg-[#201E1B]"><div className="font-mono text-[11px] text-[#5D5A53]">Class Avg</div><div className="font-mono text-xl font-bold">{result.avg}</div></div>
                <div className="p-3 rounded-xl bg-white dark:bg-[#201E1B]"><div className="font-mono text-[11px] text-[#1D6B4F] font-bold">2/3 Target</div><div className="font-mono text-xl font-bold text-[#1D6B4F]">{result.target}</div></div>
                <div className="p-3 rounded-xl bg-white dark:bg-[#201E1B]"><div className="font-mono text-[11px] text-[#5D5A53]">Distance</div><div className="font-mono text-xl font-bold">{result.dist}</div></div>
                <div className="p-3 rounded-xl bg-white dark:bg-[#201E1B]"><div className="font-mono text-[11px] text-[#D94826] font-bold">Score</div><div className="font-mono text-xl font-bold text-[#D94826]">{result.score}/100</div></div>
              </div>
              <div className="relative h-24 flex items-end gap-1.5 px-1">
                {Array.from({ length: 10 }, (_, b) => {
                  const cnt = result.peers.filter((v) => v >= b * 10 && v < (b + 1) * 10 + (b === 9 ? 1 : 0)).length;
                  const h = Math.max(10, (cnt / 10) * 100);
                  return (
                    <div key={b} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                      <div style={{ height: `${Math.min(100, h)}%` }} className="w-full rounded-t-md bg-[#161614]/20 dark:bg-white/25" />
                      <span className="text-[10px] font-mono">{b * 10}</span>
                    </div>
                  );
                })}
                <div style={{ left: `${result.target}%` }} className="absolute top-0 bottom-5 w-1 bg-[#1D6B4F] rounded" />
                <div style={{ left: `${guess}%` }} className="absolute top-0 bottom-5 w-1 bg-[#D94826] rounded" />
              </div>
              <p className="text-sm font-medium">
                Green bar = 2/3 target ({result.target}) · Red bar = your guess ({guess}). In real groups, winning means thinking just one step ahead of your actual peers.
              </p>
            </motion.div>
          )}
        </div>
      )}
    </GameContainer>
  );
}
