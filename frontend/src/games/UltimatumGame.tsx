import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GameContainer, type GameReportPayload } from './GameContainer';
import { sfx } from '../lib/sfx';

export function UltimatumGame() {
  const [offer, setOffer] = useState(5);
  const [outcome, setOutcome] = useState<{ accepted: boolean; you: number; peer: number; note: string } | null>(null);

  const propose = async (onComplete: (p: GameReportPayload) => Promise<void>) => {
    sfx.flip();
    const acceptProb = offer >= 5 ? 0.96 : offer === 4 ? 0.82 : offer === 3 ? 0.48 : offer === 2 ? 0.2 : 0.05;
    const accepted = Math.random() < acceptProb;
    const you = accepted ? 10 - offer : 0;
    const peer = accepted ? offer : 0;
    const note = accepted
      ? `DEAL ACCEPTED! You keep ${you} gold bars and your partner takes ${peer}.`
      : `DEAL REJECTED! Partner thought ${offer}/10 was unfair — BOTH get 0!`;
    setOutcome({ accepted, you, peer, note });
    if (accepted) sfx.success();
    else sfx.alert();
    await onComplete({ score: you * 10, metricLabel: accepted ? `Deal ${10 - offer}/${offer}` : `Rejected (${10 - offer}/${offer})` });
  };

  return (
    <GameContainer slug="ultimatum-game" weekId="w6" title="The Ultimatum Game" subtitle="Click Any Coin to Split the 10-Bar Gold Stack">
      {(onComplete) => (
        <div className="space-y-5">
          {/* Interactive Visual Gold Stack Split Stage */}
          <div className="rounded-3xl bg-[#251D17] p-6 border-2 border-[#161614] shadow-[0_5px_0_#161614] text-white space-y-5">
            <div className="flex justify-between items-center text-sm font-mono">
              <div className="px-3.5 py-1.5 rounded-xl bg-[#2447B3] font-bold">YOU KEEP: {10 - offer}</div>
              <div className="text-xs text-[#FDE047]">CLICK BAR TO SPLIT</div>
              <div className="px-3.5 py-1.5 rounded-xl bg-[#1D6B4F] font-bold">PARTNER GETS: {offer}</div>
            </div>

            {/* 10 Physical Clickable Gold Bars */}
            <div className="grid grid-cols-10 gap-1.5 py-3">
              {Array.from({ length: 10 }, (_, i) => {
                const isMine = i < 10 - offer;
                return (
                  <motion.button
                    key={i}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      sfx.click();
                      setOffer(10 - (i + 1));
                      setOutcome(null);
                    }}
                    className={`h-20 rounded-xl border-2 border-[#161614] font-mono font-bold text-xs flex flex-col items-center justify-center shadow-[0_3px_0_#161614] transition-colors ${
                      isMine
                        ? 'bg-gradient-to-b from-[#93C5FD] to-[#2447B3] text-white'
                        : 'bg-gradient-to-b from-[#FEF08A] to-[#D18612] text-[#161614]'
                    }`}
                  >
                    <span>{i + 1}</span>
                    <span className="text-[9px] mt-1">{isMine ? 'YOU' : 'PEER'}</span>
                  </motion.button>
                );
              })}
            </div>

            <div className="flex justify-center">
              <button onClick={() => propose(onComplete)} className="btn-tactile px-7 py-3 bg-[#F0B429] text-[#161614] text-sm">
                Offer Split ({10 - offer} for You / {offer} for Partner)
              </button>
            </div>
          </div>

          {outcome && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-2xl border-2 text-sm font-bold ${
                outcome.accepted ? 'bg-[#E4F2EC] border-[#1D6B4F] text-[#1D6B4F]' : 'bg-[#FDECE6] border-[#D94826] text-[#9A2E14]'
              }`}
            >
              <div>{outcome.note}</div>
              <div className="text-xs font-normal mt-1 text-[#161614]">
                Pure backward induction predicts (9, 1) — yet real people punish unfair offers, turning fairness into a credible threat!
              </div>
            </motion.div>
          )}
        </div>
      )}
    </GameContainer>
  );
}
