import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { GameContainer, type GameReportPayload } from './GameContainer';
import { sfx } from '../lib/sfx';

const SPOTS = [
  { id: 'canteen', name: 'Canteen', sub: 'Focal Hub', x: 145, y: 100, color: '#D94826', weight: 0.56 },
  { id: 'library', name: 'Library', sub: 'Study Hall', x: 455, y: 100, color: '#2447B3', weight: 0.24 },
  { id: 'gate', name: 'Main Gate', sub: 'Front Arch', x: 145, y: 230, color: '#1D6B4F', weight: 0.13 },
  { id: 'auditorium', name: 'Auditorium', sub: 'Events Hall', x: 455, y: 230, color: '#D18612', weight: 0.07 },
];

export function CanteenMeetupGame() {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [last, setLast] = useState<{ you: string; peer: string; matched: boolean; id: number } | null>(null);

  const pickSpot = async (spotId: string, onComplete: (p: GameReportPayload) => Promise<void>) => {
    if (round >= 5) return;
    sfx.flip();
    const r = Math.random();
    let acc = 0;
    let peer = SPOTS[0].id;
    for (const s of SPOTS) {
      acc += s.weight;
      if (r <= acc) { peer = s.id; break; }
    }
    const matched = spotId === peer;
    const nextScore = score + (matched ? 20 : 0);
    const nextRound = round + 1;
    setScore(nextScore);
    setRound(nextRound);
    setLast({ you: spotId, peer, matched, id: Date.now() });
    if (matched) sfx.success();
    else sfx.alert();
    if (nextRound === 5) {
      await onComplete({ score: nextScore, metricLabel: `${nextScore / 20}/5 campus meet-ups` });
    }
  };

  const reset = () => {
    setRound(0);
    setScore(0);
    setLast(null);
  };

  const youSpot = SPOTS.find((s) => s.id === last?.you);
  const peerSpot = SPOTS.find((s) => s.id === last?.peer);

  return (
    <GameContainer slug="canteen-meetup" weekId="w2" title="The Canteen Meet-up" subtitle="Click Any Campus Building on the Map to Meet Without Talking">
      {(onComplete) => (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-[#5D5A53] dark:text-[#C5BEB2]">
              No phone signal! Click where you think your classmate will walk across <strong>5 rounds</strong>.
            </p>
            <div className="flex items-center gap-2 font-mono text-sm">
              <span className="px-3 py-1 rounded-full bg-[#161614] text-white font-bold">Round {round}/5</span>
              <span className="px-3 py-1 rounded-full bg-[#E4F2EC] text-[#1D6B4F] font-bold">{score} pts</span>
              {round >= 5 && (
                <button onClick={reset} className="btn-tactile px-3 py-1 bg-white text-xs">
                  <RotateCcw className="w-3.5 h-3.5" /> Again
                </button>
              )}
            </div>
          </div>

          {/* Illustrated Interactive Campus Map */}
          <div className="rounded-3xl overflow-hidden border-2 border-[#161614] shadow-[0_5px_0_#161614] bg-[#D7E8D0]">
            <svg viewBox="0 0 600 320" className="w-full h-auto block select-none">
              {/* Campus Walkways */}
              <path d="M145 100 L455 100 L455 230 L145 230 Z" fill="none" stroke="#EFECE3" strokeWidth="26" strokeLinejoin="round" />
              <line x1="145" y1="100" x2="455" y2="230" stroke="#EFECE3" strokeWidth="18" />
              <line x1="455" y1="100" x2="145" y2="230" stroke="#EFECE3" strokeWidth="18" />
              {/* Center Fountain */}
              <circle cx="300" cy="165" r="24" fill="#93C5FD" stroke="#161614" strokeWidth="2.5" />
              <circle cx="300" cy="165" r="9" fill="#FFF" opacity="0.7" />

              {/* Trees */}
              {[[65, 165], [535, 165], [300, 40], [300, 290]].map(([tx, ty], i) => (
                <circle key={i} cx={tx} cy={ty} r="15" fill="#4D8B55" stroke="#161614" strokeWidth="2" />
              ))}

              {/* Clickable Buildings */}
              {SPOTS.map((s) => (
                <g
                  key={s.id}
                  onClick={() => pickSpot(s.id, onComplete)}
                  className={round < 5 ? 'cursor-pointer' : 'opacity-65'}
                >
                  <rect
                    x={s.x - 74}
                    y={s.y - 38}
                    width="148"
                    height="76"
                    rx="16"
                    fill="#FFFFFF"
                    stroke="#161614"
                    strokeWidth="3"
                  />
                  <rect x={s.x - 74} y={s.y - 38} width="148" height="22" rx="14" fill={s.color} />
                  <text x={s.x} y={s.y + 8} textAnchor="middle" fill="#161614" fontSize="15" fontWeight="700" fontFamily="Fraunces">
                    {s.name}
                  </text>
                  <text x={s.x} y={s.y + 25} textAnchor="middle" fill="#5D5A53" fontSize="10" fontFamily="IBM Plex Mono">
                    {s.sub}
                  </text>
                </g>
              ))}

              {/* Animated Walking Avatars */}
              {youSpot && (
                <motion.g
                  key={`you-${last?.id}`}
                  initial={{ x: 300, y: 165 }}
                  animate={{ x: youSpot.x - 24, y: youSpot.y - 44 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                >
                  <circle r="15" fill="#1D6B4F" stroke="#161614" strokeWidth="2.5" />
                  <text y="4" textAnchor="middle" fill="#FFF" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono">YOU</text>
                </motion.g>
              )}
              {peerSpot && (
                <motion.g
                  key={`peer-${last?.id}`}
                  initial={{ x: 300, y: 165 }}
                  animate={{ x: peerSpot.x + 24, y: peerSpot.y - 44 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                >
                  <circle r="15" fill="#D94826" stroke="#161614" strokeWidth="2.5" />
                  <text y="4" textAnchor="middle" fill="#FFF" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono">PEER</text>
                </motion.g>
              )}
            </svg>
          </div>

          {last && (
            <div className={`p-3.5 rounded-xl border-2 text-sm font-bold ${
              last.matched ? 'bg-[#E4F2EC] border-[#1D6B4F] text-[#1D6B4F]' : 'bg-[#FDECE6] border-[#D94826] text-[#9A2E14]'
            }`}>
              {last.matched
                ? `FOUND EACH OTHER at ${youSpot?.name}! (+20 pts) — Classic Schelling focal point!`
                : `Missed! You went to ${youSpot?.name}, classmate waited at ${peerSpot?.name}.`}
            </div>
          )}
        </div>
      )}
    </GameContainer>
  );
}
