import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { GameContainer, type GameReportPayload } from './GameContainer';
import { sfx } from '../lib/sfx';

export function SealedBidAuctionGame() {
  const [rule, setRule] = useState<'first' | 'second'>('first');
  const [valuation, setValuation] = useState(72);
  const [bid, setBid] = useState(60);
  const [res, setRes] = useState<{ rivals: number[]; won: boolean; paid: number; surplus: number; id: number } | null>(null);

  const runBid = async (onComplete: (p: GameReportPayload) => Promise<void>) => {
    sfx.flip();
    const rivals = [
      Math.round(35 + Math.random() * 55),
      Math.round(35 + Math.random() * 55),
      Math.round(35 + Math.random() * 55),
    ].sort((a, b) => b - a);
    const topRival = rivals[0];
    const won = bid >= topRival;
    const paid = won ? (rule === 'first' ? bid : topRival) : 0;
    const surplus = won ? valuation - paid : 0;
    setRes({ rivals, won, paid, surplus, id: Date.now() });
    if (won && surplus >= 0) sfx.success();
    else sfx.alert();
    await onComplete({ score: Math.max(0, surplus + 40), metricLabel: `${rule === 'first' ? '1st-Price' : 'Vickrey'} · Surplus ${surplus}M` });
  };

  const newContract = () => {
    const v = Math.round(50 + Math.random() * 45);
    setValuation(v);
    setBid(Math.round(v * 0.85));
    setRes(null);
  };

  return (
    <GameContainer slug="sealed-bid-auction" weekId="w7" title="Sealed-Bid Auction House" subtitle="Wax-Sealed Tender Envelopes — 1st vs. 2nd Price">
      {(onComplete) => (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                onClick={() => { setRule('first'); setRes(null); }}
                className={`px-4 py-2 rounded-xl text-xs font-bold border-2 ${
                  rule === 'first' ? 'bg-[#161614] text-white border-[#161614]' : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC]'
                }`}
              >
                First-Price (Pay Your Bid)
              </button>
              <button
                onClick={() => { setRule('second'); setRes(null); }}
                className={`px-4 py-2 rounded-xl text-xs font-bold border-2 ${
                  rule === 'second' ? 'bg-[#1D6B4F] text-white border-[#161614]' : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC]'
                }`}
              >
                Vickrey Second-Price (Pay 2nd Highest)
              </button>
            </div>
            <button onClick={newContract} className="text-xs font-bold text-[#2447B3] inline-flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5" /> New Contract
            </button>
          </div>

          {/* Auction House Stage */}
          <div className="rounded-3xl bg-[#2A211B] p-6 border-2 border-[#161614] shadow-[0_5px_0_#161614] text-white space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#3A2E26] border border-[#5B493C]">
                <div className="font-mono text-xs text-[#FDE047]">YOUR SECRET VALUATION</div>
                <div className="font-display text-3xl font-bold mt-1">LKR {valuation}M</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#1E3A2F] border border-[#1D6B4F]">
                <div className="font-mono text-xs text-[#4ADE80]">YOUR SEALED ENVELOPE</div>
                <div className="font-display text-3xl font-bold mt-1">LKR {bid}M</div>
              </div>
            </div>

            <input
              type="range"
              min={10}
              max={100}
              value={bid}
              onChange={(e) => setBid(Number(e.target.value))}
              className="w-full accent-[#F0B429]"
            />

            {/* 4 Sealed Envelopes Row */}
            <div className="grid grid-cols-4 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-[#F6F3EC] text-[#161614] border-2 border-[#161614]">
                <div className="text-[10px] font-mono font-bold text-[#1D6B4F]">YOU</div>
                <div className="font-display text-xl font-bold mt-1">{bid}M</div>
              </div>
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={`${i}-${res?.id || 0}`}
                  initial={{ rotateX: 90 }}
                  animate={{ rotateX: 0 }}
                  className="p-3 rounded-xl bg-[#FBF1DD] text-[#161614] border-2 border-[#161614]"
                >
                  <div className="text-[10px] font-mono font-bold text-[#D94826]">RIVAL {i + 1}</div>
                  <div className="font-display text-xl font-bold mt-1">{res ? `${res.rivals[i]}M` : '✉️ ?'}</div>
                </motion.div>
              ))}
            </div>

            <button onClick={() => runBid(onComplete)} className="btn-tactile w-full py-3 bg-[#F0B429] text-[#161614] text-sm">
              🔨 Open Envelopes & Slam Gavel
            </button>
          </div>

          {res && (
            <div className={`p-4 rounded-2xl border-2 text-sm font-bold ${
              res.won && res.surplus >= 0 ? 'bg-[#E4F2EC] border-[#1D6B4F] text-[#1D6B4F]' : 'bg-[#FDECE6] border-[#D94826] text-[#9A2E14]'
            }`}>
              {res.won
                ? `SOLD TO YOU! Paid LKR ${res.paid}M → Net Profit: ${res.surplus >= 0 ? '+' : ''}${res.surplus}M`
                : `OUTBID! Highest rival bid was LKR ${res.rivals[0]}M.`}
            </div>
          )}
        </div>
      )}
    </GameContainer>
  );
}
