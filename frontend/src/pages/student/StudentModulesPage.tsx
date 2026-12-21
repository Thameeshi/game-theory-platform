import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Clock, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GameArtwork } from '../../components/GameArtwork';
import { sfx } from '../../lib/sfx';

export function StudentModulesPage() {
  const { course, progress } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'modules' | 'outcomes'>('modules');

  if (!course) return null;

  const doneCount = (weekId: string) =>
    ['play', 'reflect', 'learn', 'practice', 'discuss'].filter((k) =>
      Boolean(progress?.completedStages[`${weekId}:${k}`])
    ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D6B4F] mb-1">
            <span className="w-2 h-2 rounded-full bg-[#1D6B4F]" />
            {course.weeks.length} weeks live
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">My Course</h1>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] self-start sm:self-auto">
          <button
            onClick={() => setTab('modules')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${
              tab === 'modules' ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
            }`}
          >
            Weeks ({course.weeks.length})
          </button>
          <button
            onClick={() => setTab('outcomes')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${
              tab === 'outcomes' ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
            }`}
          >
            Goals
          </button>
        </div>
      </div>

      {tab === 'modules' && (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {course.weeks.map((w) => {
            const done = doneCount(w.id);
            const complete = done === 5;
            return (
              <button
                key={w.id}
                onClick={() => {
                  sfx.click();
                  navigate(`/student/modules/${w.num}`);
                }}
                className="editorial-card editorial-card-interactive rounded-2xl overflow-hidden text-left flex flex-col"
              >
                <div className="relative bg-[#F8F6F1] dark:bg-[#252320] p-3 pb-0">
                  <GameArtwork slug={w.game.slug} className="w-full h-32 rounded-xl" />
                  <span className="absolute top-5 left-5 px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#1C1B19]/95 border border-[#E6E2D8] text-xs font-extrabold text-[#D94826] shadow-xs">
                    Week {w.num}
                  </span>
                  {complete && (
                    <span className="absolute top-5 right-5 px-2.5 py-1 rounded-full bg-[#1D6B4F] text-white text-xs font-bold inline-flex items-center gap-1 shadow-xs">
                      <Check className="w-3 h-3" /> Done
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold leading-snug line-clamp-1">{w.title}</h2>
                    <div className="flex items-center gap-2 mt-1.5 text-xs text-[#64625B]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {w.minutes}m
                      </span>
                      {Boolean(w.materialCount && w.materialCount > 0) && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 text-[#2447B3] font-semibold">
                            <FileText className="w-3.5 h-3.5" /> {w.materialCount} note{w.materialCount! > 1 ? 's' : ''}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="h-1.5 rounded-full bg-[#F2EFE8] dark:bg-[#252320] overflow-hidden">
                      <div style={{ width: `${(done / 5) * 100}%` }} className="h-full bg-[#1D6B4F] rounded-full" />
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#64625B] tabular-nums">{done}/5 steps</span>
                      <span className={complete ? 'text-[#1D6B4F]' : 'text-[#D94826]'}>
                        {complete ? 'Review' : done > 0 ? 'Continue' : 'Start'}{' '}
                        <ArrowRight className="w-3.5 h-3.5 inline" />
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'outcomes' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {course.clos.map((clo) => (
            <div key={clo.id} className="editorial-card rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#D94826]">Goal {clo.id}</span>
                <span className="text-[#2447B3] font-semibold">{clo.bloom}</span>
              </div>
              <p className="text-sm leading-relaxed">{clo.text}</p>
              <div className="text-xs text-[#64625B]">Weeks {clo.weeks.join(', ')}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
