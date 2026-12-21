import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, ArrowLeftRight } from 'lucide-react';
import { GameContainer, type GameReportPayload } from './GameContainer';
import { sfx } from '../lib/sfx';

const SERVERS = [
  { id: 0, name: 'Auth Core', value: 100, x: 110, opt: '48%' },
  { id: 1, name: 'Payment Vault', value: 70, x: 300, opt: '33%' },
  { id: 2, name: 'Backup Node', value: 40, x: 490, opt: '19%' },
];

export function GuardTheServersGame() {
  const [role, setRole] = useState<'defender' | 'attacker'>('defender');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(200);
  const [picks, setPicks] = useState<number[]>([]);
  const [last, setLast] = useState<{ def: number; atk: number; blocked: boolean; delta: number; id: number } | null>(null);

  const act = async (serverId: number, onComplete: (p: GameReportPayload) => Promise<void>) => {
    if (round >= 8) return;
    let aiPick = 0;
    if (role === 'defender') {
      const counts = [0, 1, 2].map((id) => picks.filter((p) => p === id).length);
      if (picks.length >= 2) {
        const exp = SERVERS.map((s, idx) => s.value * (1 - counts[idx] / picks.length));
        aiPick = exp.indexOf(Math.max(...exp));
      } else aiPick = Math.random() < 0.5 ? 0 : Math.random() < 0.7 ? 1 : 2;
    } else {
      const r = Math.random();
      aiPick = r < 0.48 ? 0 : r < 0.81 ? 1 : 2;
    }

    const def = role === 'defender' ? serverId : aiPick;
    const atk = role === 'attacker' ? serverId : aiPick;
    const blocked = def === atk;
    const val = SERVERS[atk].value;
    const delta = role === 'defender' ? (blocked ? 15 : -Math.round(val * 0.4)) : blocked ? -15 : Math.round(val * 0.5);

    if (delta >= 0) sfx.success();
    else sfx.alert();

    const nextScore = Math.max(0, score + delta);
    const nextRound = round + 1;
    setPicks((p) => [...p, serverId]);
    setScore(nextScore);
    setRound(nextRound);
    setLast({ def, atk, blocked, delta, id: Date.now() });

    if (nextRound === 8) {
      await onComplete({ score: nextScore, metricLabel: `${role === 'defender' ? 'Defender' : 'Attacker'} · ${nextScore} pts` });
    }
  };

  const reset = (newRole = role) => {
    setRole(newRole);
    setRound(0);
    setScore(200);
    setPicks([]);
    setLast(null);
  };

  return (
    <GameContainer slug="guard-the-servers" weekId="w8" title="Guard the Servers" subtitle="Click Any Server Rack on the Map to Patrol or Strike">
      {(onComplete) => (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => reset(role === 'defender' ? 'attacker' : 'defender')}
              className="btn-tactile px-4 py-2 bg-[#2447B3] text-white text-xs"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Playing as: {role === 'defender' ? 'SOC DEFENDER (Swap to Hacker)' : 'RED-TEAM HACKER (Swap to Defender)'}
            </button>
            <div className="flex items-center gap-2 font-mono text-sm">
              <span className="px-3 py-1 rounded-full bg-[#161614] text-white font-bold">Turn {round}/8</span>
              <span className="px-3 py-1 rounded-full bg-[#E4F2EC] border border-[#1D6B4F] text-[#1D6B4F] font-bold">
                Score: {score}
              </span>
              {round >= 8 && (
                <button onClick={() => reset()} className="btn-tactile px-3 py-1 bg-white text-xs">
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              )}
            </div>
          </div>

          {/* Interactive Tactical Server Room Canvas */}
          <div className="rounded-3xl overflow-hidden border-2 border-[#161614] shadow-[0_5px_0_#161614] bg-[#141A24]">
            <svg viewBox="0 0 600 300" className="w-full h-auto block select-none">
              {/* Floor Grid */}
              {Array.from({ length: 12 }, (_, i) => (
                <line key={`g${i}`} x1={i * 55} y1="0" x2={i * 55} y2="300" stroke="rgba(255,255,255,0.05)" />
              ))}
              {/* Hacker Threat Source at Top */}
              <rect x="235" y="14" width="130" height="34" rx="10" fill="#D94826" stroke="#161614" strokeWidth="2.5" />
              <text x="300" y="36" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono">
                ATTACKER NODE
              </text>

              {/* Animated Red Laser Attack Beam */}
              {last && (
                <motion.line
                  key={`laser-${last.id}`}
                  x1="300"
                  y1="48"
                  x2={SERVERS[last.atk].x}
                  y2="132"
                  stroke={last.blocked ? '#4ADE80' : '#F43F5E'}
                  strokeWidth="6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 1 }}
                  animate={{ pathLength: 1, opacity: [1, 1, 0.35] }}
                  transition={{ duration: 0.45 }}
                />
              )}

              {/* Clickable 3D-style Server Racks */}
              {SERVERS.map((s) => {
                const isDef = last?.def === s.id;
                const isHit = last?.atk === s.id && !last.blocked;
                return (
                  <g
                    key={s.id}
                    onClick={() => act(s.id, onComplete)}
                    className={round < 8 ? 'cursor-pointer' : 'opacity-60'}
                  >
                    {/* Shield Halo when guarded */}
                    {isDef && (
                      <motion.ellipse
                        cx={s.x}
                        cy="195"
                        rx="68"
                        ry="62"
                        fill="rgba(74,222,128,0.16)"
                        stroke="#4ADE80"
                        strokeWidth="3"
                        initial={{ scale: 0.7 }}
                        animate={{ scale: 1 }}
                      />
                    )}
                    {/* Server Chassis */}
                    <rect
                      x={s.x - 46}
                      y="132"
                      width="92"
                      height="112"
                      rx="12"
                      fill={isHit ? '#7F1D1D' : '#1E293B'}
                      stroke={isHit ? '#F43F5E' : isDef ? '#4ADE80' : '#64748B'}
                      strokeWidth="3"
                    />
                    {/* Server Rack Blades + Blinking LEDs */}
                    {[0, 1, 2].map((b) => (
                      <g key={b}>
                        <rect x={s.x - 34} y={146 + b * 24} width="68" height="16" rx="4" fill="#0F172A" />
                        <circle cx={s.x - 24} cy={154 + b * 24} r="3.5" fill={isHit ? '#F43F5E' : '#4ADE80'} />
                        <circle cx={s.x - 13} cy={154 + b * 24} r="3.5" fill="#FBBF24" />
                      </g>
                    ))}
                    {/* Value Pill */}
                    <rect x={s.x - 34} y="218" width="68" height="20" rx="6" fill="#F0B429" />
                    <text x={s.x} y="232" textAnchor="middle" fill="#161614" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono">
                      ${s.value}K
                    </text>
                    {/* Labels */}
                    <text x={s.x} y="264" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="700" fontFamily="DM Sans">
                      {s.name}
                    </text>
                    <text x={s.x} y="280" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
                      Optimal patrol: {s.opt}
                    </text>
                  </g>
                );
              })}

              {/* Flying Patrol Shield Drone */}
              <motion.g
                animate={{ x: last ? SERVERS[last.def].x : 300, y: last ? 112 : 95 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              >
                <circle r="17" fill="#1D6B4F" stroke="#4ADE80" strokeWidth="3" />
                <text y="5" textAnchor="middle" fill="#FFF" fontSize="14">🛡</text>
              </motion.g>
            </svg>
          </div>

          {last && (
            <div className={`p-3.5 rounded-xl border-2 font-mono text-xs font-bold flex justify-between ${
              last.delta >= 0 ? 'bg-[#E4F2EC] border-[#1D6B4F] text-[#1D6B4F]' : 'bg-[#FDECE6] border-[#D94826] text-[#9A2E14]'
            }`}>
              <span>Patrol guarded {SERVERS[last.def].name} · Attacker targeted {SERVERS[last.atk].name}</span>
              <span>{last.blocked ? 'INTERCEPTED!' : 'SERVER BREACHED!'} ({last.delta >= 0 ? '+' : ''}{last.delta})</span>
            </div>
          )}
        </div>
      )}
    </GameContainer>
  );
}
