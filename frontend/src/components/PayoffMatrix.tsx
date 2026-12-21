import React, { useState } from 'react';
import type { ConceptMatrix } from '../types';
import { sfx } from '../lib/sfx';

export function PayoffMatrix({ matrix }: { matrix: ConceptMatrix }) {
  const [activeCell, setActiveCell] = useState<[number, number] | null>(null);

  return (
    <div className="mt-4 rounded-2xl border border-[#DED8CC] dark:border-[#35312C] bg-[#F6F3EC] dark:bg-[#2A2723] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-xs font-mono uppercase tracking-wider text-[#2447B3] font-bold">
          Payoff Matrix
        </span>
        <span className="text-xs font-mono text-[#5D5A53] dark:text-[#ABA59A]">
          ({matrix.rowPlayer}, {matrix.colPlayer})
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-center font-mono text-sm">
          <thead>
            <tr>
              <th className="p-2 text-left text-xs text-[#5D5A53] dark:text-[#ABA59A]">
                {matrix.rowPlayer} \ {matrix.colPlayer}
              </th>
              {matrix.cols.map((col, ci) => (
                <th
                  key={col}
                  className={`p-2 text-xs font-bold rounded-t-lg ${
                    activeCell?.[1] === ci ? 'text-[#2447B3]' : 'text-[#161614] dark:text-[#F4F1EA]'
                  }`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.rows.map((row, ri) => (
              <tr key={row}>
                <td
                  className={`p-2 text-left text-xs font-bold ${
                    activeCell?.[0] === ri ? 'text-[#1D6B4F]' : 'text-[#161614] dark:text-[#F4F1EA]'
                  }`}
                >
                  {row}
                </td>
                {matrix.cells[ri].map((val, ci) => {
                  const isEq = val.includes('★');
                  const isSel = activeCell?.[0] === ri && activeCell?.[1] === ci;
                  return (
                    <td key={ci} className="p-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          setActiveCell([ri, ci]);
                        }}
                        className={`w-full py-3 px-3 rounded-xl border-2 transition-all tabular-nums ${
                          isEq
                            ? 'bg-[#E4F2EC] border-[#1D6B4F] text-[#1D6B4F] font-bold'
                            : isSel
                            ? 'bg-[#E6EEF9] border-[#2447B3] text-[#2447B3] font-bold'
                            : 'bg-white dark:bg-[#201E1B] border-[#DED8CC] dark:border-[#35312C] hover:border-[#161614]'
                        }`}
                      >
                        {val}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-[#5D5A53] dark:text-[#ABA59A]">{matrix.note}</p>
    </div>
  );
}
