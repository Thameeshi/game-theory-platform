import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { GameContainer, type GameReportPayload } from './GameContainer';
import { sfx } from '../lib/sfx';

export function CoinRaceGame() {
  const [startCoins, setStartCoins] = useState<9 | 10>(9);
  const [coins, setCoins] = useState(9);
  const [yourTray, setYourTray] = useState(0);
  const [aiTray, setAiTray] = useState(0);
  const [turn, setTurn] = useState<'you' | 'ai'>('you');
  const [winner, setWinner] = useState<'you' | 'ai' | null>(null);
  const [status, setStatus] = useState('Take 1 or 2 gold coins from the table. Whoever grabs the LAST coin wins!');

  const reset = (newStart: 9 | 10 = startCoins, first: 'you' | 'ai' = 'you') => {
    setStartCoins(newStart);
    setCoins(newStart);
    setYourTray(0);
    setAiTray(0);
    setWinner(null);
    setTurn(first);
    setStatus(`${newStart} coins on the table. ${first === 'you' ? 'Your turn!' : 'Robot AI is thinking...'}`);
    if (first === 'ai') setTimeout(() => runAiMove(newStart, 0, null), 520);
  };

  const runAiMove = (remaining: number, curAi: number, onComplete: ((p: GameReportPayload) => Promise<void>) | null) => {
    const take = remaining % 3 === 0 ? (Math.random() < 0.5 ? 1 : 2) : remaining % 3;
    const after = Math.max(0, remaining - take);
    sfx.click();
    setCoins(after);
    setAiTray(curAi + take);
    if (after === 0) {
      setWinner('ai');
      setStatus(`Robot took the final ${take} coin(s) and won! Try moving 2nd on 9 coins or changing the pile to 10.`);
      sfx.alert();
      if (onComplete) onComplete({ score: 50, metricLabel: `Played Coin Race (${startCoins} coins)` });
    } else {
      setStatus(`Robot took ${take} coin(s) — leaving ${after} on the table. Your turn!`);
      setTurn('you');
    }
  };

  const takeCoins = async (n: 1 | 2, onComplete: (p: GameReportPayload) => Promise<void>) => {
    if (winner || turn !== 'you' || n > coins) return;
    sfx.flip();
    const after = coins - n;
    setCoins(after);
    setYourTray((y) => y + n);
    if (after === 0) {
      setWinner('you');
      setStatus('YOU GRABBED THE LAST COIN! "Beat the Machine" badge unlocked!');
      await onComplete({ score: 100, metricLabel: `Beat Optimal AI (${startCoins} coins)`, badgeId: 'b_beat_machine' });
      return;
    }
    setTurn('ai');
    setStatus(`You took ${n} coin(s)... Robot is calculating backward induction...`);
    setTimeout(() => runAiMove(after, aiTray, onComplete), 520);
  };

  return (
    <GameContainer slug="coin-race" weekId="w6" title="The Coin Race" subtitle="Sequential Tabletop Nim vs. Optimal Robot">
      {(onComplete) => (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button onClick={() => reset(9, 'you')} className="px-3 py-1.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border-2 border-[#161614] text-xs font-bold">
                9 Coins · Go 1st
              </button>
              <button onClick={() => reset(9, 'ai')} className="px-3 py-1.5 rounded-xl bg-[#E4F2EC] border-2 border-[#1D6B4F] text-[#1D6B4F] text-xs font-bold">
                9 Coins · Go 2nd (Winning Lock!)
              </button>
              <button onClick={() => reset(10, 'you')} className="px-3 py-1.5 rounded-xl bg-[#FBF1DD] border-2 border-[#D18612] text-[#8A5404] text-xs font-bold">
                10 Coins · Rule Hack
              </button>
            </div>
            <button onClick={() => reset(startCoins, 'you')} className="text-xs font-bold flex items-center gap-1">
              <RotateCcw className="w-3.5 h-3.5" /> Restart
            </button>
          </div>

          {/* Rich Wooden & Felt Tabletop Arena */}
          <div className="rounded-3xl bg-[#2C2017] p-6 border-2 border-[#161614] shadow-[0_5px_0_#161614] text-white space-y-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="px-3 py-1 rounded-full bg-[#1D6B4F]">YOUR TRAY: {yourTray} coins</span>
              <span className="text-[#FDE047] font-bold">{coins} LEFT ON TABLE</span>
              <span className="px-3 py-1 rounded-full bg-[#D94826]">ROBOT TRAY: {aiTray} coins</span>
            </div>

            {/* Tactile 3D Gold Coins Pile */}
            <div className="min-h-[115px] rounded-2xl bg-[#1E3A2F] border-2 border-[#161614] p-5 flex flex-wrap items-center justify-center gap-3">
              <AnimatePresence>
                {Array.from({ length: coins }, (_, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0, y: -24 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.2, y: turn === 'you' ? 40 : -40, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                    className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FEF08A] via-[#F59E0B] to-[#B45309] border-[3px] border-[#161614] shadow-[0_4px_0_#161614] flex items-center justify-center font-display font-bold text-lg text-[#161614]"
                  >
                    {i + 1}
                  </motion.div>
                ))}
              </AnimatePresence>
              {coins === 0 && (
                <div className="font-display text-2xl font-bold text-[#FDE047]">
                  {winner === 'you' ? '🏆 YOU WIN!' : '🤖 ROBOT WINS!'}
                </div>
              )}
            </div>

            <div className="text-center text-sm font-medium text-[#F4F1EA]">{status}</div>

            {!winner && (
              <div className="flex justify-center gap-4">
                <button
                  disabled={turn !== 'you' || coins < 1}
                  onClick={() => takeCoins(1, onComplete)}
                  className="btn-tactile px-7 py-3 bg-[#F0B429] hover:bg-[#E0A31A] text-[#161614] text-base"
                >
                  Grab 1 Coin
                </button>
                <button
                  disabled={turn !== 'you' || coins < 2}
                  onClick={() => takeCoins(2, onComplete)}
                  className="btn-tactile px-7 py-3 bg-[#4ADE80] hover:bg-[#22C55E] text-[#161614] text-base"
                >
                  Grab 2 Coins
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </GameContainer>
  );
}
