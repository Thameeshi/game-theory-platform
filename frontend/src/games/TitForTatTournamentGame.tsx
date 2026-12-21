import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GameContainer, type GameReportPayload } from './GameContainer';
import { sfx } from '../lib/sfx';

type Action = 'C' | 'D';
interface BotSpec { id: string; name: string; decide: (oppHist: Action[]) => Action }

const CLASSIC_BOTS: BotSpec[] = [
  { id: 'tft', name: 'Tit-for-Tat', decide: (h) => (h.length === 0 ? 'C' : h[h.length - 1]) },
  { id: 'gtft', name: 'Forgiving TFT', decide: (h) => (h.length === 0 || h[h.length - 1] === 'C' ? 'C' : Math.random() < 0.2 ? 'C' : 'D') },
  { id: 'grudger', name: 'Grudger', decide: (h) => (h.includes('D') ? 'D' : 'C') },
  { id: 'allc', name: 'Always Cooperate', decide: () => 'C' },
  { id: 'alld', name: 'Always Defect', decide: () => 'D' },
  { id: 'rand', name: 'Random 50/50', decide: () => (Math.random() < 0.5 ? 'C' : 'D') },
];

function scoreMatch(a: BotSpec, b: BotSpec, rounds = 20): [number, number] {
  const ha: Action[] = [], hb: Action[] = [];
  let sa = 0, sb = 0;
  for (let i = 0; i < rounds; i++) {
    const ma = a.decide(hb), mb = b.decide(ha);
    ha.push(ma); hb.push(mb);
    if (ma === 'C' && mb === 'C') { sa += 3; sb += 3; }
    else if (ma === 'D' && mb === 'C') { sa += 5; }
    else if (ma === 'C' && mb === 'D') { sb += 5; }
    else { sa += 1; sb += 1; }
  }
  return [sa, sb];
}

export function TitForTatTournamentGame() {
  const [name, setName] = useState('Colombo Peacekeeper');
  const [firstMove, setFirstMove] = useState<Action>('C');
  const [afterC, setAfterC] = useState<Action>('C');
  const [afterD, setAfterD] = useState<Action>('D');
  const [forgivePct, setForgivePct] = useState(15);
  const [standings, setStandings] = useState<{ id: string; name: string; total: number; isUser?: boolean }[]>([]);

  const runTournament = async (onComplete: (p: GameReportPayload) => Promise<void>) => {
    sfx.success();
    const userBot: BotSpec = {
      id: 'user',
      name: name.trim() || 'My Strategy',
      decide: (h) => {
        if (h.length === 0) return firstMove;
        const prev = h[h.length - 1];
        if (prev === 'C') return afterC;
        return Math.random() * 100 < forgivePct ? 'C' : afterD;
      },
    };
    const pool = [userBot, ...CLASSIC_BOTS];
    const totals: Record<string, number> = Object.fromEntries(pool.map((b) => [b.id, 0]));
    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < pool.length; j++) {
        const [s1, s2] = scoreMatch(pool[i], pool[j], 20);
        totals[pool[i].id] += s1;
        totals[pool[j].id] += s2;
      }
    }
    const sorted = pool
      .map((b) => ({ id: b.id, name: b.name, total: totals[b.id], isUser: b.id === 'user' }))
      .sort((a, b) => b.total - a.total);
    setStandings(sorted);
    const rank = sorted.findIndex((s) => s.isUser) + 1;
    await onComplete({ score: totals.user, metricLabel: `${userBot.name} · Rank #${rank}` });
  };

  const maxPts = standings[0]?.total || 1;

  return (
    <GameContainer slug="tit-for-tat-tournament" weekId="w5" title="Tit-for-Tat Tournament" subtitle="Repeated Game Rule Builder">
      {(onComplete) => (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4 p-5 rounded-2xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC]">
            <div className="space-y-3">
              <div>
                <label className="block font-mono text-xs font-bold mb-1">Strategy Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={32} className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] text-sm font-bold" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold mb-1">1st Move</label>
                  <select value={firstMove} onChange={(e) => setFirstMove(e.target.value as Action)} className="w-full px-2 py-2 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] text-xs font-bold">
                    <option value="C">Cooperate</option><option value="D">Defect</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">After Coop</label>
                  <select value={afterC} onChange={(e) => setAfterC(e.target.value as Action)} className="w-full px-2 py-2 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] text-xs font-bold">
                    <option value="C">Cooperate</option><option value="D">Defect</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">After Defect</label>
                  <select value={afterD} onChange={(e) => setAfterD(e.target.value as Action)} className="w-full px-2 py-2 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] text-xs font-bold">
                    <option value="D">Retaliate</option><option value="C">Forgive</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>Forgiveness Chance</span>
                  <span className="font-mono text-[#1D6B4F]">{forgivePct}%</span>
                </div>
                <input type="range" min={0} max={50} step={5} value={forgivePct} onChange={(e) => setForgivePct(Number(e.target.value))} className="w-full accent-[#1D6B4F]" />
                <p className="text-xs text-[#5D5A53] mt-1">Round payoffs: (C,C)=3,3 · (D,C)=5,0 · (D,D)=1,1</p>
              </div>
              <button onClick={() => runTournament(onComplete)} className="btn-tactile w-full py-3 bg-[#1D6B4F] text-white text-sm">
                Run Round-Robin Tournament
              </button>
            </div>
          </div>

          {standings.length > 0 && (
            <div className="space-y-2">
              {standings.map((row, idx) => (
                <div key={row.id} className={`p-3 rounded-xl border-2 flex items-center gap-3 ${row.isUser ? 'bg-[#E4F2EC] border-[#1D6B4F] text-[#161614]' : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC]'}`}>
                  <span className="font-mono text-xs font-bold w-6">#{idx + 1}</span>
                  <div className="w-40 text-sm font-bold truncate">{row.name}</div>
                  <div className="flex-1 h-2.5 rounded-full bg-[#DED8CC] overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${(row.total / maxPts) * 100}%` }} className={`h-full ${row.isUser ? 'bg-[#1D6B4F]' : 'bg-[#2447B3]'}`} />
                  </div>
                  <span className="font-mono text-sm font-bold w-12 text-right">{row.total}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </GameContainer>
  );
}
