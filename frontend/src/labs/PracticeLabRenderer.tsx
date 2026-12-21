import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { sfx } from '../lib/sfx';

function BestResponseLab() {
  const puzzles = [
    {
      title: 'Puzzle 1 · Dominant Strategy (Software Launch)',
      rows: ['Ship Early', 'Polish First'],
      cols: ['Ship Early', 'Polish First'],
      cells: [[[4, 4], [8, 2]], [[2, 8], [6, 6]]],
      nash: ['0-0'],
      hint: 'Check Row’s best response in each column, then Column’s best response in each row.',
    },
    {
      title: 'Puzzle 2 · Two Equilibria (Campus App)',
      rows: ['WhatsApp', 'Telegram'],
      cols: ['WhatsApp', 'Telegram'],
      cells: [[[10, 10], [0, 0]], [[0, 0], [8, 8]]],
      nash: ['0-0', '1-1'],
      hint: 'Both matching cells are stable pure-strategy Nash equilibria.',
    },
    {
      title: 'Puzzle 3 · No Pure Equilibrium (IT Security Audit)',
      rows: ['Audit', 'Skip'],
      cols: ['Comply', 'Cut Corners'],
      cells: [[[3, 4], [7, 0]], [[5, 6], [1, 9]]],
      nash: [],
      hint: 'Is there ANY cell where both players simultaneously pick best responses?',
    },
  ];

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const p = puzzles[idx];
  const toggle = (key: string) => {
    sfx.click();
    setChecked(false);
    setSelected((s) => (s.includes(key) ? s.filter((x) => x !== key) : [...s, key]));
  };

  const isCorrect = checked && selected.length === p.nash.length && p.nash.every((n) => selected.includes(n));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {puzzles.map((pz, i) => (
          <button
            key={pz.title}
            onClick={() => { setIdx(i); setSelected([]); setChecked(false); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border-2 ${
              idx === i ? 'bg-[#161614] text-white border-[#161614]' : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC]'
            }`}
          >
            Puzzle {i + 1}
          </button>
        ))}
      </div>

      <div className="font-display font-bold text-lg">{p.title}</div>
      <p className="text-sm text-[#5D5A53]">Click every Pure-Strategy Nash Equilibrium cell (or leave none selected), then check.</p>

      <div className="grid grid-cols-3 gap-2 font-mono text-center text-sm max-w-md">
        <div />
        {p.cols.map((c) => <div key={c} className="font-bold py-1 text-xs">{c}</div>)}
        {p.rows.map((r, ri) => (
          <React.Fragment key={r}>
            <div className="font-bold flex items-center justify-end pr-2 text-xs">{r}</div>
            {p.cells[ri].map(([a, b], ci) => {
              const key = `${ri}-${ci}`;
              const on = selected.includes(key);
              return (
                <button
                  key={key}
                  onClick={() => toggle(key)}
                  className={`py-4 rounded-xl border-2 font-bold transition-all ${
                    on
                      ? 'bg-[#E4F2EC] border-[#1D6B4F] text-[#1D6B4F]'
                      : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC] hover:border-[#161614]'
                  }`}
                >
                  ({a}, {b})
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => { setChecked(true); sfx.success(); }} className="btn-tactile px-5 py-2 bg-[#1D6B4F] text-white text-xs">
          Check Answer
        </button>
        {checked && (
          <span className={`text-sm font-bold ${isCorrect ? 'text-[#1D6B4F]' : 'text-[#D94826]'}`}>
            {isCorrect ? 'Correct! Every Nash equilibrium found.' : `Hint: ${p.hint}`}
          </span>
        )}
      </div>
    </div>
  );
}

function GameTreeLab() {
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1: Solve the End Node (Incumbent’s Reply)',
      prompt: 'If a New Telecom ENTERS, Incumbent earns (4, 4) by Accommodating vs (-2, -2) by Fighting. Which branch survives?',
      choices: ['Fight Price War (-2, -2)', 'Accommodate (4, 4)'],
      correct: 1,
      explain: 'Rational Incumbent never chooses -2 over +4 — so the Fight threat is NOT credible.',
    },
    {
      title: 'Step 2: Fold Back to Start (Entrant’s First Move)',
      prompt: 'Knowing Incumbent will Accommodate for (4, 4), should the Entrant Stay Out (0, 10) or Enter (4, 4)?',
      choices: ['Stay Out (0, 10)', 'Enter (4, 4)'],
      correct: 1,
      explain: '4 > 0, so the Entrant ignores the empty threat and ENTERS!',
    },
  ];
  const [picked, setPicked] = useState<number | null>(null);
  const cur = steps[step];

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC]">
        <svg viewBox="0 0 540 165" className="w-full h-auto font-mono text-xs">
          <line x1="70" y1="82" x2="230" y2="35" stroke="#5D5A53" strokeWidth="2.5" />
          <line x1="70" y1="82" x2="230" y2="122" stroke="#1D6B4F" strokeWidth="3" />
          <line x1="230" y1="122" x2="420" y2="85" stroke="#1D6B4F" strokeWidth="3" />
          <line x1="230" y1="122" x2="420" y2="148" stroke="#D94826" strokeWidth="2" strokeDasharray={step > 0 ? '4 4' : '0'} opacity={step > 0 ? 0.35 : 1} />
          <circle cx="70" cy="82" r="16" fill="#2447B3" />
          <text x="70" y="86" textAnchor="middle" fill="#fff" fontWeight="bold">E</text>
          <text x="145" y="45" fill="#5D5A53">Stay Out → (0, 10)</text>
          <text x="135" y="120" fill="#1D6B4F" fontWeight="bold">Enter</text>
          <circle cx="230" cy="122" r="16" fill="#D18612" />
          <text x="230" y="126" textAnchor="middle" fill="#fff" fontWeight="bold">I</text>
          <text x="430" y="89" fill="#1D6B4F" fontWeight="bold">Accommodate (4, 4)</text>
          <text x="430" y="152" fill="#D94826">Fight (-2, -2)</text>
        </svg>
      </div>
      <div className="font-display font-bold text-lg">{cur.title}</div>
      <p className="text-sm text-[#5D5A53]">{cur.prompt}</p>
      <div className="flex flex-wrap gap-2.5">
        {cur.choices.map((c, ci) => (
          <button
            key={c}
            onClick={() => { setPicked(ci); if (ci === cur.correct) sfx.success(); else sfx.alert(); }}
            className={`btn-tactile px-4 py-2 text-xs ${
              picked === ci ? (ci === cur.correct ? 'bg-[#1D6B4F] text-white' : 'bg-[#D94826] text-white') : 'bg-white dark:bg-[#201E1B]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      {picked !== null && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3.5 rounded-xl bg-[#E4F2EC] border border-[#1D6B4F] text-sm text-[#161614]">
          {picked === cur.correct ? cur.explain : 'Compare the payoffs at that decision node again.'}
          {picked === cur.correct && step === 0 && (
            <button onClick={() => { setStep(1); setPicked(null); }} className="ml-3 underline font-bold text-[#2447B3]">
              Continue to Step 2 →
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
}

const LAB_DECKS: Record<string, { title: string; items: { prompt: string; options: string[]; ans: number; fb: string }[] }> = {
  'building-blocks': {
    title: 'Match the 4 Building Blocks',
    items: [
      { prompt: 'Two Colombo SaaS vendors set monthly prices simultaneously without seeing each other’s sheet. What is "Simultaneous / Hidden"?', options: ['Players', 'Strategies', 'Payoffs', 'Information'], ans: 3, fb: 'Information specifies what each player knows when choosing.' },
      { prompt: 'In a group software project, students choose "Work Hard" or "Free-Ride". These choices are:', options: ['Payoffs', 'Strategies', 'Equilibria', 'Trees'], ans: 1, fb: 'Strategies are the available actions.' },
      { prompt: 'Project GPA marks plus reputation with teammates represent:', options: ['Payoffs', 'Information', 'Nodes', 'Players'], ans: 0, fb: 'Payoffs capture all valued outcomes.' },
    ],
  },
  'spot-the-pattern': {
    title: 'Spot the Pattern',
    items: [
      { prompt: 'A kicker’s last 8 shots: L, R, L, R, L, R, L, R. Where should the goalkeeper dive next?', options: ['Left (100%)', 'Right (100%)', '50/50 random'], ans: 0, fb: 'Strict alternation is 100% predictable — next move is Left!' },
      { prompt: 'An IT team only audits Server A on Friday afternoons. What is an attacker’s best response?', options: ['Attack Server A on Friday', 'Attack other servers or Mon–Thu', 'Never attack'], ans: 1, fb: 'Predictable schedules invite exploitation.' },
    ],
  },
  'find-the-dilemma': {
    title: 'Is This a Prisoner’s Dilemma?',
    items: [
      { prompt: 'Two mobile carriers earn more at High prices together, yet each wants to undercut to steal users.', options: ['Yes — Prisoner’s Dilemma', 'No — Coordination Game'], ans: 0, fb: 'Classic T > R > P > S dilemma!' },
      { prompt: 'Two developers want to pick the same API format (JSON or GraphQL) — neither gains by disagreeing.', options: ['Yes — Prisoner’s Dilemma', 'No — Coordination Game'], ans: 1, fb: 'Pure coordination with two Nash equilibria.' },
      { prompt: 'Hostel students all stream 4K video at peak hours, crashing bandwidth for everyone.', options: ['Yes — Prisoner’s Dilemma', 'No — Coordination Game'], ans: 0, fb: 'Multi-player Prisoner’s Dilemma (shared resource trap).' },
    ],
  },
  'vendor-client-case': {
    title: 'Vendor–Client Trust Case',
    items: [
      { prompt: 'A vendor knows this is a one-time legacy job with zero future contracts. What risk rises?', options: ['Short-horizon corner-cutting', 'Automatic long-term loyalty'], ans: 0, fb: 'Without a shadow of the future, short-term temptation dominates.' },
      { prompt: 'How can the university sustain quality across a 5-year ERP partnership?', options: ['Milestone-linked renewals & public SLAs', 'Pay 100% upfront with no SLA'], ans: 0, fb: 'Conditional renewal turns it into an indefinite repeated game.' },
    ],
  },
  'procurement-case': {
    title: 'University IT Procurement Case',
    items: [
      { prompt: 'One vendor quotes LKR 12M for an LMS upgrade. Accept immediately or run a sealed-bid tender?', options: ['Accept first quote', 'Run a sealed-bid tender to improve BATNA'], ans: 1, fb: 'Competition improves price discovery and walk-away power.' },
      { prompt: 'Should the university reveal its exact maximum LKR 14M budget upfront?', options: ['Yes, immediately', 'No — keep maximum private'], ans: 1, fb: 'Revealing your walk-away limit hands the surplus to the vendor.' },
    ],
  },
  'name-that-game': {
    title: 'Name That Game — Course Recap',
    items: [
      { prompt: 'Defending 3 servers with 1 security patrol against an adaptive hacker:', options: ['Mixed-Strategy Security Game', 'Pure Coordination', 'Vickrey Auction'], ans: 0, fb: 'Weighted randomization prevents predictable gaps.' },
      { prompt: 'Developers adopt an OS mainly because all users and developers are already there:', options: ['Network-Effect Coordination', 'Prisoner’s Dilemma', 'Ultimatum Game'], ans: 0, fb: 'Network effects tip markets to one standard.' },
      { prompt: 'An incumbent threatens a destructive price war that would hurt itself too:', options: ['Sequential Game — Non-Credible Threat', 'First-Price Auction', 'Matching Pennies'], ans: 0, fb: 'Backward induction exposes empty threats.' },
    ],
  },
};

export function PracticeLabRenderer({ slug, onFinish }: { slug: string; onFinish?: () => void }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});

  return (
    <div className="editorial-card p-6 space-y-4">
      <div className="font-mono text-xs uppercase font-bold text-[#2447B3]">Interactive Practice Lab</div>
      {slug === 'best-response-matrix' ? (
        <BestResponseLab />
      ) : slug === 'game-tree-builder' ? (
        <GameTreeLab />
      ) : LAB_DECKS[slug] ? (
        <div className="space-y-4">
          <div className="font-display font-bold text-xl">{LAB_DECKS[slug].title}</div>
          {LAB_DECKS[slug].items.map((item, idx) => {
            const pick = answers[idx];
            return (
              <div key={idx} className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] space-y-2.5">
                <div className="text-sm font-bold">{idx + 1}. {item.prompt}</div>
                <div className="flex flex-wrap gap-2">
                  {item.options.map((opt, oi) => (
                    <button
                      key={opt}
                      onClick={() => {
                        setAnswers((a) => ({ ...a, [idx]: oi }));
                        if (oi === item.ans) sfx.success();
                        else sfx.alert();
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                        pick === oi
                          ? oi === item.ans
                            ? 'bg-[#E4F2EC] border-[#1D6B4F] text-[#1D6B4F]'
                            : 'bg-[#FDECE6] border-[#D94826] text-[#9A2E14]'
                          : 'bg-white dark:bg-[#201E1B] border-[#DED8CC] hover:border-[#161614]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {pick !== undefined && (
                  <div className={`text-xs font-semibold flex items-center gap-1.5 ${pick === item.ans ? 'text-[#1D6B4F]' : 'text-[#D94826]'}`}>
                    <CheckCircle2 className="w-4 h-4 shrink-0" /> {item.fb}
                  </div>
                )}
              </div>
            );
          })}
          {Object.keys(answers).length === LAB_DECKS[slug].items.length && onFinish && (
            <button onClick={onFinish} className="btn-tactile px-5 py-2.5 bg-[#1D6B4F] text-white text-xs">
              Mark Practice Lab Complete
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
