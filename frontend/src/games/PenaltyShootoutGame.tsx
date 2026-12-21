import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { GameContainer, type GameReportPayload } from './GameContainer';
import { sfx } from '../lib/sfx';

type Side = 'L' | 'R';

function calcEntropy(moves: Side[]) {
  if (moves.length < 2) return 100;
  const pL = moves.filter((m) => m === 'L').length / moves.length;
  const pR = 1 - pL;
  const freqEntropy = (pL > 0 ? -pL * Math.log2(pL) : 0) + (pR > 0 ? -pR * Math.log2(pR) : 0);
  let switches = 0;
  for (let i = 1; i < moves.length; i++) if (moves[i] !== moves[i - 1]) switches++;
  const altPenalty = Math.abs(switches / (moves.length - 1) - 0.5) * 0.7;
  return Math.max(0, Math.min(100, Math.round((freqEntropy - altPenalty) * 100)));
}

export function PenaltyShootoutGame() {
  const [moves, setMoves] = useState<Side[]>([]);
  const [goals, setGoals] = useState(0);
  const [kicking, setKicking] = useState(false);
  const [shot, setShot] = useState<{
    kick: Side;
    high: boolean;
    dive: Side;
    scored: boolean;
    aiNote: string;
    id: number;
  } | null>(null);

  const shoot = async (kick: Side, high: boolean, onComplete: (p: GameReportPayload) => Promise<void>) => {
    if (moves.length >= 12 || kicking) return;
    setKicking(true);

    // Adaptive AI Keeper
    let dive: Side = Math.random() < 0.5 ? 'L' : 'R';
    let aiNote = 'Keeper guessing 50/50';
    if (moves.length >= 3) {
      const recent = moves.slice(-4);
      const isAlt = recent.every((m, i) => i === 0 || m !== recent[i - 1]);
      const leftRatio = moves.filter((m) => m === 'L').length / moves.length;
      if (isAlt) {
        dive = moves[moves.length - 1] === 'L' ? 'R' : 'L';
        aiNote = 'Keeper spotted your L-R-L-R pattern!';
      } else if (leftRatio >= 0.65) {
        dive = 'L';
        aiNote = 'Keeper read your Left-side habit!';
      } else if (leftRatio <= 0.35) {
        dive = 'R';
        aiNote = 'Keeper read your Right-side habit!';
      }
    }

    const scored = kick !== dive;
    const nextMoves = [...moves, kick];
    const nextGoals = goals + (scored ? 1 : 0);

    setShot({ kick, high, dive, scored, aiNote, id: Date.now() });
    if (scored) sfx.success();
    else sfx.alert();

    setMoves(nextMoves);
    setGoals(nextGoals);
    setTimeout(() => setKicking(false), 550);

    if (nextMoves.length === 12) {
      const entropy = calcEntropy(nextMoves);
      await onComplete({
        score: nextGoals,
        metricLabel: `${nextGoals}/12 goals · ${entropy}% random`,
        details: { goals: nextGoals, entropy },
      });
    }
  };

  const reset = () => {
    setMoves([]);
    setGoals(0);
    setShot(null);
  };

  const entropy = calcEntropy(moves);
  const ballTargetX = !shot ? 300 : shot.kick === 'L' ? 168 : 432;
  const ballTargetY = !shot ? 278 : shot.scored ? (shot.high ? 105 : 172) : shot.high ? 122 : 170;

  return (
    <GameContainer slug="penalty-shootout" weekId="w3" title="Penalty Shootout" subtitle="Click Any Corner of the Goal to Shoot">
      {(onComplete) => (
        <div className="space-y-4">
          {/* Scoreboard HUD */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#161614] text-[#F4F1EA]">
            <div className="flex items-center gap-5 font-mono text-sm">
              <div>
                <span className="text-[10px] text-[#ABA59A] block">SHOTS</span>
                <strong>{moves.length} / 12</strong>
              </div>
              <div>
                <span className="text-[10px] text-[#4ADE80] block">GOALS</span>
                <strong className="text-[#4ADE80] text-lg">{goals}</strong>
              </div>
              <div>
                <span className="text-[10px] text-[#FBBF24] block">UNPREDICTABILITY</span>
                <strong className="text-[#FBBF24]">{entropy}%</strong>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-[#FBBF24]">{shot?.aiNote || 'Click a target inside the goal!'}</span>
              {moves.length >= 12 && (
                <button onClick={reset} className="px-3 py-1.5 rounded-lg bg-[#D94826] text-white text-xs font-bold flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5" /> Play Again
                </button>
              )}
            </div>
          </div>

          {/* Interactive Stadium Pitch SVG */}
          <div className="relative rounded-2xl overflow-hidden border-2 border-[#161614] shadow-[0_4px_0_#161614] select-none">
            <svg viewBox="0 0 600 330" className="w-full h-auto block">
              {/* Sky & Stadium Stands */}
              <rect width="600" height="125" fill="#1D3557" />
              <rect y="58" width="600" height="68" fill="#2A4469" />
              {/* Stadium Floodlights */}
              <circle cx="80" cy="30" r="14" fill="#FFFBEB" opacity="0.9" />
              <circle cx="520" cy="30" r="14" fill="#FFFBEB" opacity="0.9" />
              {/* Crowd silhouettes */}
              {Array.from({ length: 28 }, (_, i) => (
                <circle
                  key={i}
                  cx={18 + i * 21}
                  cy={102 + (i % 2) * 5}
                  r="7"
                  fill={['#D94826', '#F0B429', '#E4F2EC', '#93C5FD'][i % 4]}
                  opacity="0.75"
                />
              ))}
              {/* Pitch Grass Stripes */}
              <rect y="125" width="600" height="205" fill="#237A4B" />
              <rect y="155" width="600" height="35" fill="#288854" />
              <rect y="225" width="600" height="38" fill="#288854" />
              <rect y="295" width="600" height="35" fill="#288854" />
              {/* Penalty Box Markings */}
              <polygon points="95,215 505,215 565,330 35,330" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="3" />
              <circle cx="300" cy="285" r="5" fill="#FFF" />

              {/* Goal Frame + Net */}
              <rect x="115" y="65" width="370" height="142" fill="rgba(255,255,255,0.12)" stroke="#FFFFFF" strokeWidth="7" rx="4" />
              {/* Net mesh lines */}
              {Array.from({ length: 11 }, (_, i) => (
                <line key={`v${i}`} x1={148 + i * 31} y1="68" x2={148 + i * 31} y2="205" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
              ))}
              {Array.from({ length: 4 }, (_, i) => (
                <line key={`h${i}`} x1="118" y1={95 + i * 30} x2="482" y2={95 + i * 30} stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
              ))}

              {/* Clickable Target Zones Inside the Goal */}
              {moves.length < 12 && (
                <g className="cursor-pointer">
                  {[
                    { side: 'L' as Side, high: true, x: 132, y: 78, label: 'TOP LEFT' },
                    { side: 'L' as Side, high: false, x: 132, y: 146, label: 'LOW LEFT' },
                    { side: 'R' as Side, high: true, x: 358, y: 78, label: 'TOP RIGHT' },
                    { side: 'R' as Side, high: false, x: 358, y: 146, label: 'LOW RIGHT' },
                  ].map((z) => (
                    <g
                      key={z.label}
                      onClick={() => shoot(z.side, z.high, onComplete)}
                      className="group"
                    >
                      <rect
                        x={z.x}
                        y={z.y}
                        width="110"
                        height="52"
                        rx="12"
                        fill="rgba(255,255,255,0.12)"
                        stroke="#FDE047"
                        strokeWidth="2"
                        strokeDasharray="6 4"
                      />
                      <circle cx={z.x + 55} cy={z.y + 26} r="14" fill="rgba(217,72,38,0.85)" stroke="#FFF" strokeWidth="2" />
                      <text x={z.x + 55} y={z.y + 30} textAnchor="middle" fill="#FFF" fontSize="9" fontWeight="700" fontFamily="DM Sans">
                        AIM
                      </text>
                    </g>
                  ))}
                </g>
              )}

              {/* Animated Goalkeeper Character */}
              <motion.g
                key={`gk-${shot?.id || 0}`}
                initial={{ x: 0, y: 0, rotate: 0 }}
                animate={{
                  x: !shot ? 0 : shot.dive === 'L' ? -112 : 112,
                  y: !shot ? 0 : 12,
                  rotate: !shot ? 0 : shot.dive === 'L' ? -48 : 48,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                style={{ originX: '300px', originY: '160px' }}
              >
                {/* Shadow */}
                <ellipse cx="300" cy="204" rx="26" ry="7" fill="rgba(0,0,0,0.28)" />
                {/* Legs */}
                <rect x="288" y="168" width="9" height="30" rx="4" fill="#161614" />
                <rect x="303" y="168" width="9" height="30" rx="4" fill="#161614" />
                {/* Jersey */}
                <rect x="282" y="130" width="36" height="42" rx="10" fill="#F0B429" stroke="#161614" strokeWidth="2.5" />
                {/* Outstretched Arms + Gloves */}
                <line x1="282" y1="142" x2="256" y2="124" stroke="#F0B429" strokeWidth="8" strokeLinecap="round" />
                <line x1="318" y1="142" x2="344" y2="124" stroke="#F0B429" strokeWidth="8" strokeLinecap="round" />
                <circle cx="253" cy="121" r="8" fill="#FFF" stroke="#161614" strokeWidth="2" />
                <circle cx="347" cy="121" r="8" fill="#FFF" stroke="#161614" strokeWidth="2" />
                {/* Head */}
                <circle cx="300" cy="114" r="14" fill="#F5CBA7" stroke="#161614" strokeWidth="2.5" />
                <circle cx="295" cy="112" r="2" fill="#161614" />
                <circle cx="305" cy="112" r="2" fill="#161614" />
              </motion.g>

              {/* Animated Football with Scale Perspective */}
              <motion.g
                key={`ball-${shot?.id || 0}`}
                initial={{ x: 300, y: 282, scale: 1.25 }}
                animate={{
                  x: ballTargetX,
                  y: ballTargetY,
                  scale: shot ? 0.72 : 1.25,
                  rotate: shot ? 360 : 0,
                }}
                transition={{ duration: 0.42, ease: 'easeOut' }}
              >
                <circle r="13" fill="#FFFFFF" stroke="#161614" strokeWidth="2.5" />
                <polygon points="0,-6 5,-2 3,5 -3,5 -5,-2" fill="#161614" />
              </motion.g>
            </svg>

            {/* GOAL / SAVED Banner Overlay */}
            <AnimatePresence>
              {shot && (
                <motion.div
                  key={shot.id}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2"
                >
                  <div
                    className={`px-5 py-1.5 rounded-full font-display font-bold text-lg border-2 border-[#161614] shadow-[0_3px_0_#161614] ${
                      shot.scored ? 'bg-[#4ADE80] text-[#161614]' : 'bg-[#D94826] text-white'
                    }`}
                  >
                    {shot.scored ? 'GOAL!!' : 'SAVED!'}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Shot History Dots */}
          {moves.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#5D5A53]">HISTORY:</span>
              {moves.map((m, i) => (
                <span
                  key={i}
                  className={`w-7 h-7 rounded-lg font-mono text-xs font-bold border border-[#161614] flex items-center justify-center ${
                    m === 'L' ? 'bg-[#E6EEF9] text-[#2447B3]' : 'bg-[#FDECE6] text-[#D94826]'
                  }`}
                >
                  {m}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </GameContainer>
  );
}
