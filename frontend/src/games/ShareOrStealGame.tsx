import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { GameContainer, type GameReportPayload } from './GameContainer';
import { sfx } from '../lib/sfx';

type Move = 'share' | 'steal';
type BotMode = 'classmate' | 'trusting' | 'ruthless' | 'tft';

const PAYOFFS: Record<`${Move}-${Move}`, [number, number]> = {
  'share-share': [5, 5],
  'share-steal': [0, 8],
  'steal-share': [8, 0],
  'steal-steal': [1, 1],
};

function CharacterFace({ mood, color, label }: { mood: 'idle' | 'happy' | 'smug' | 'shock' | 'sad'; color: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg viewBox="0 0 80 80" className="w-16 h-16">
        <circle cx="40" cy="40" r="34" fill={color} stroke="#161614" strokeWidth="3.5" />
        {/* Eyes */}
        {mood === 'smug' ? (
          <>
            <path d="M24 34 L34 37" stroke="#161614" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M56 34 L46 37" stroke="#161614" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="29" cy="34" r={mood === 'shock' ? 5 : 3.5} fill="#161614" />
            <circle cx="51" cy="34" r={mood === 'shock' ? 5 : 3.5} fill="#161614" />
          </>
        )}
        {/* Mouth */}
        {mood === 'happy' && <path d="M26 48 Q40 62 54 48" stroke="#161614" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
        {mood === 'smug' && <path d="M28 52 Q42 56 54 46" stroke="#161614" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
        {mood === 'shock' && <circle cx="40" cy="53" r="7" fill="#161614" />}
        {mood === 'sad' && <path d="M28 56 Q40 46 52 56" stroke="#161614" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
        {mood === 'idle' && <line x1="30" y1="52" x2="50" y2="52" stroke="#161614" strokeWidth="3.5" strokeLinecap="round" />}
      </svg>
      <span className="font-mono text-xs font-bold uppercase">{label}</span>
    </div>
  );
}

export function ShareOrStealGame() {
  const [bot, setBot] = useState<BotMode>('classmate');
  const [round, setRound] = useState(0);
  const [youScore, setYouScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [lastYou, setLastYou] = useState<Move | null>(null);
  const [lastOpp, setLastOpp] = useState<Move | null>(null);
  const [lastDelta, setLastDelta] = useState<[number, number] | null>(null);

  const playRound = async (move: Move, onComplete: (p: GameReportPayload) => Promise<void>) => {
    if (round >= 5) return;
    sfx.flip();
    let opp: Move = 'share';
    if (bot === 'classmate') opp = Math.random() < 0.5 ? 'share' : 'steal';
    else if (bot === 'trusting') opp = Math.random() < 0.8 ? 'share' : 'steal';
    else if (bot === 'ruthless') opp = Math.random() < 0.15 ? 'share' : 'steal';
    else opp = lastYou ? lastYou : 'share';

    const [dy, do_] = PAYOFFS[`${move}-${opp}`];
    const ny = youScore + dy;
    const no = oppScore + do_;
    const nr = round + 1;

    setLastYou(move);
    setLastOpp(opp);
    setLastDelta([dy, do_]);
    setYouScore(ny);
    setOppScore(no);
    setRound(nr);

    if (nr === 5) await onComplete({ score: ny, metricLabel: `You ${ny} vs Partner ${no}` });
  };

  const reset = () => {
    setRound(0);
    setYouScore(0);
    setOppScore(0);
    setLastYou(null);
    setLastOpp(null);
    setLastDelta(null);
  };

  const youMood = !lastYou ? 'idle' : lastYou === 'share' && lastOpp === 'share' ? 'happy' : lastYou === 'steal' && lastOpp === 'share' ? 'smug' : lastYou === 'share' && lastOpp === 'steal' ? 'shock' : 'sad';
  const oppMood = !lastOpp ? 'idle' : lastOpp === 'share' && lastYou === 'share' ? 'happy' : lastOpp === 'steal' && lastYou === 'share' ? 'smug' : lastOpp === 'share' && lastYou === 'steal' ? 'shock' : 'sad';

  return (
    <GameContainer slug="share-or-steal" weekId="w4" title="Share or Steal" subtitle="Game Show Table — Golden Balls Dilemma">
      {(onComplete) => (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={bot}
              onChange={(e) => { setBot(e.target.value as BotMode); reset(); }}
              className="px-3.5 py-2 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border-2 border-[#161614] text-sm font-bold"
            >
              <option value="classmate">Rival: Anonymous Classmate (50/50)</option>
              <option value="trusting">Rival: Trusting Friend (80% Share)</option>
              <option value="ruthless">Rival: Greedy Strategist (85% Steal)</option>
              <option value="tft">Rival: Mirror Bot (Copies your last card)</option>
            </select>

            <div className="flex items-center gap-2 font-mono text-sm">
              <span className="px-3 py-1 rounded-full bg-[#161614] text-white font-bold">Round {round} / 5</span>
              {round >= 5 && (
                <button onClick={reset} className="btn-tactile px-3 py-1 bg-white text-[#161614] text-xs">
                  <RotateCcw className="w-3.5 h-3.5" /> Play Again
                </button>
              )}
            </div>
          </div>

          {/* Illustrated Game Show Table */}
          <div className="rounded-3xl bg-[#1E3A2F] text-white p-6 border-2 border-[#161614] shadow-[0_5px_0_#161614] relative overflow-hidden">
            {/* Subtle felt table arc */}
            <div className="grid grid-cols-3 items-center gap-4 text-center">
              {/* YOU */}
              <div className="flex flex-col items-center gap-2">
                <CharacterFace mood={youMood} color="#FDE68A" label="YOU" />
                <div className="font-display text-3xl font-bold text-[#4ADE80]">{youScore} pts</div>
                {lastYou && (
                  <motion.div
                    key={`yc-${round}`}
                    initial={{ scale: 0.4, rotateY: 180 }}
                    animate={{ scale: 1, rotateY: 0 }}
                    className={`px-4 py-2 rounded-xl font-display font-bold text-sm border-2 border-[#161614] ${
                      lastYou === 'share' ? 'bg-[#4ADE80] text-[#161614]' : 'bg-[#D94826] text-white'
                    }`}
                  >
                    {lastYou.toUpperCase()} (+{lastDelta?.[0]})
                  </motion.div>
                )}
              </div>

              {/* Center Golden Jackpot Pot */}
              <div className="flex flex-col items-center">
                <motion.div
                  key={`pot-${round}`}
                  animate={{ scale: [1, 1.12, 1] }}
                  transition={{ duration: 0.4 }}
                  className="w-24 h-24 rounded-full bg-gradient-to-br from-[#FDE047] via-[#F59E0B] to-[#B45309] border-4 border-[#161614] shadow-xl flex flex-col items-center justify-center text-[#161614]"
                >
                  <span className="font-mono text-[10px] font-bold">POT</span>
                  <span className="font-display text-2xl font-bold">10</span>
                  <span className="font-mono text-[9px] font-bold">MARKS</span>
                </motion.div>
                <div className="mt-2 text-xs font-mono text-[#D1FAE5]">
                  {!lastYou
                    ? 'Choose your secret card below'
                    : lastYou === 'share' && lastOpp === 'share'
                    ? 'MUTUAL TRUST! +5 each'
                    : lastYou === 'steal' && lastOpp === 'steal'
                    ? 'BOTH GREEDY! Crashed to +1'
                    : lastYou === 'steal'
                    ? 'YOU ROBBED THE POT! +8'
                    : 'BETRAYED! Rival stole +8'}
                </div>
              </div>

              {/* RIVAL */}
              <div className="flex flex-col items-center gap-2">
                <CharacterFace mood={oppMood} color="#BFDBFE" label="RIVAL" />
                <div className="font-display text-3xl font-bold text-[#FBBF24]">{oppScore} pts</div>
                {lastOpp && (
                  <motion.div
                    key={`oc-${round}`}
                    initial={{ scale: 0.4, rotateY: -180 }}
                    animate={{ scale: 1, rotateY: 0 }}
                    className={`px-4 py-2 rounded-xl font-display font-bold text-sm border-2 border-[#161614] ${
                      lastOpp === 'share' ? 'bg-[#4ADE80] text-[#161614]' : 'bg-[#D94826] text-white'
                    }`}
                  >
                    {lastOpp.toUpperCase()} (+{lastDelta?.[1]})
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          {/* Chunky Tactile Playing Cards */}
          <div className="grid sm:grid-cols-2 gap-4">
            <motion.button
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              disabled={round >= 5}
              onClick={() => playRound('share', onComplete)}
              className="btn-tactile p-5 bg-[#1D6B4F] hover:bg-[#165840] text-white flex-col items-start text-left"
            >
              <span className="font-display text-2xl">🤝 Play SHARE Card</span>
              <span className="text-xs opacity-90 font-normal">Safe teamwork: +5 each if both Share (0 if robbed)</span>
            </motion.button>
            <motion.button
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              disabled={round >= 5}
              onClick={() => playRound('steal', onComplete)}
              className="btn-tactile p-5 bg-[#D94826] hover:bg-[#C23D1E] text-white flex-col items-start text-left"
            >
              <span className="font-display text-2xl">⚡ Play STEAL Card</span>
              <span className="text-xs opacity-90 font-normal">Dominant temptation: +8 vs Share · +1 if both Steal</span>
            </motion.button>
          </div>
        </div>
      )}
    </GameContainer>
  );
}
