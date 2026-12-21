import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { GameContainer, type GameReportPayload } from './GameContainer';
import { sfx } from '../lib/sfx';

type Tier = 'low' | 'med' | 'high';

const PROFIT: Record<`${Tier}-${Tier}`, [number, number, number]> = {
  'high-high': [36, 36, 50],
  'high-med': [14, 46, 25],
  'high-low': [6, 52, 12],
  'med-high': [46, 14, 75],
  'med-med': [24, 24, 50],
  'med-low': [10, 34, 28],
  'low-high': [52, 6, 88],
  'low-med': [34, 10, 72],
  'low-low': [14, 14, 50],
};

export function PriceWarGame() {
  const [quarter, setQuarter] = useState(0);
  const [myTotal, setMyTotal] = useState(0);
  const [rivalTotal, setRivalTotal] = useState(0);
  const [myShare, setMyShare] = useState(50);
  const [last, setLast] = useState<{ you: Tier; rival: Tier; py: number; pr: number } | null>(null);

  const choose = async (tier: Tier, onComplete: (p: GameReportPayload) => Promise<void>) => {
    if (quarter >= 6) return;
    sfx.click();
    const rivalMove: Tier =
      quarter === 0 ? 'high' : last?.you === 'low' ? 'low' : last?.you === 'med' ? 'med' : Math.random() < 0.35 ? 'med' : 'high';
    const [py, pr, share] = PROFIT[`${tier}-${rivalMove}`];
    const ny = myTotal + py;
    const nr = rivalTotal + pr;
    const nq = quarter + 1;

    setMyTotal(ny);
    setRivalTotal(nr);
    setMyShare(share);
    setQuarter(nq);
    setLast({ you: tier, rival: rivalMove, py, pr });

    if (nq === 6) await onComplete({ score: ny, metricLabel: `LKR ${ny}M vs Rival ${nr}M` });
  };

  const reset = () => {
    setQuarter(0);
    setMyTotal(0);
    setRivalTotal(0);
    setMyShare(50);
    setLast(null);
  };

  return (
    <GameContainer slug="price-war" weekId="w7" title="Mobile Data Price War" subtitle="Live Telecom Duopoly Market Arena">
      {(onComplete) => (
        <div className="space-y-5">
          {/* Illustrated Two-Tower Telecom City Arena */}
          <div className="rounded-3xl bg-[#1B263B] p-6 border-2 border-[#161614] shadow-[0_5px_0_#161614] text-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="px-3 py-1 rounded-full bg-[#1D6B4F] font-bold">YOUR CARRIER: LKR {myTotal}M</span>
              <span className="text-[#FDE047] font-bold">QUARTER {quarter} / 6</span>
              <span className="px-3 py-1 rounded-full bg-[#D94826] font-bold">RIVAL TELCO: LKR {rivalTotal}M</span>
            </div>

            {/* Visual Market Share Tug-of-War + Animated Subscriber Crowd */}
            <div className="space-y-2 py-2">
              <div className="flex justify-between text-xs font-mono">
                <span>YOUR SUBSCRIBERS ({myShare}%)</span>
                <span>RIVAL SUBSCRIBERS ({100 - myShare}%)</span>
              </div>
              <div className="h-8 rounded-full bg-[#D94826] border-2 border-[#161614] overflow-hidden flex">
                <motion.div
                  animate={{ width: `${myShare}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                  className="h-full bg-[#4ADE80] flex items-center justify-end pr-2 text-[#161614] font-mono text-xs font-bold"
                >
                  {myShare}%
                </motion.div>
              </div>
              <div className="flex justify-between pt-2 text-xs text-[#CBD5E1]">
                <span>📡 Your Last Plan: <strong className="uppercase text-[#4ADE80]">{last?.you || '—'}</strong> {last ? `(+${last.py}M)` : ''}</span>
                <span>📡 Rival Last Plan: <strong className="uppercase text-[#FCA5A5]">{last?.rival || '—'}</strong> {last ? `(+${last.pr}M)` : ''}</span>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { id: 'high' as Tier, label: 'High (Rs. 1,499)', sub: '36M each if mutual', bg: 'bg-[#1D6B4F] text-white' },
              { id: 'med' as Tier, label: 'Medium (Rs. 999)', sub: '24M each if mutual', bg: 'bg-[#2447B3] text-white' },
              { id: 'low' as Tier, label: 'Flash Cut (Rs. 599)', sub: '52M steal · 14M crash', bg: 'bg-[#D94826] text-white' },
            ].map((t) => (
              <button
                key={t.id}
                disabled={quarter >= 6}
                onClick={() => choose(t.id, onComplete)}
                className={`btn-tactile p-4 flex-col items-start text-left ${t.bg}`}
              >
                <span className="font-display text-lg">{t.label}</span>
                <span className="text-xs font-normal opacity-90">{t.sub}</span>
              </button>
            ))}
          </div>

          {quarter >= 6 && (
            <div className="flex justify-end">
              <button onClick={reset} className="btn-tactile px-4 py-2 bg-white text-xs">
                <RotateCcw className="w-3.5 h-3.5" /> Play New Financial Year
              </button>
            </div>
          )}
        </div>
      )}
    </GameContainer>
  );
}
