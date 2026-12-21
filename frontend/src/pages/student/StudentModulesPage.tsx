import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GameArtwork } from '../../components/GameArtwork';
import { sfx } from '../../lib/sfx';

export function StudentModulesPage() {
  const { course, progress } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'modules' | 'outcomes'>('modules');

  if (!course) return null;

  const doneCount = (weekId: string) =>
    ['play', 'reflect', 'learn', 'practice', 'discuss'].filter(
      (k) => Boolean(progress?.completedStages[`${weekId}:${k}`])
    ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Course Modules</h1>
          <p className="text-sm text-[#64625B] dark:text-[#A19D94] mt-1">
            {course.meta.moduleCode} · Eight structured weekly modules following Play → Reflect → Learn → Practice → Discuss.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27]">
          <button
            onClick={() => setTab('modules')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
              tab === 'modules' ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
            }`}
          >
            Weekly Modules (8)
          </button>
          <button
            onClick={() => setTab('outcomes')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
              tab === 'outcomes' ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
            }`}
          >
            Learning Outcomes
          </button>
        </div>
      </div>

      {tab === 'modules' && (
        <div className="grid md:grid-cols-2 gap-5">
          {course.weeks.map((w) => {
            const done = doneCount(w.id);
            return (
              <button
                key={w.id}
                onClick={() => {
                  sfx.click();
                  navigate(`/student/modules/${w.num}`);
                }}
                className="editorial-card editorial-card-interactive p-5 text-left flex flex-col justify-between gap-4"
              >
                <div className="flex gap-4 items-start">
                  <GameArtwork
                    slug={w.game.slug}
                    className="w-24 h-20 shrink-0 rounded-xl border border-[#E6E2D8] hidden sm:block"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-xs text-[#64625B]">
                      <span className="font-semibold text-[#D94826]">Week {w.num}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {w.minutes} min
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold mt-1 leading-snug">{w.title}</h2>
                    <p className="text-xs sm:text-sm text-[#64625B] dark:text-[#A19D94] mt-1 line-clamp-2">
                      {w.aim}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E6E2D8] dark:border-[#2D2B27] flex items-center justify-between text-xs">
                  <span className="text-[#1D6B4F] font-medium">Simulation: {w.game.title}</span>
                  <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                    {done === 5 && <Check className="w-3.5 h-3.5 text-[#1D6B4F]" />}
                    {done}/5 <ArrowRight className="w-3.5 h-3.5 text-[#64625B]" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'outcomes' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {course.clos.map((clo) => (
            <div key={clo.id} className="editorial-card p-5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#D94826]">CLO {clo.id}</span>
                <span className="text-[#2447B3] font-medium">{clo.bloom}</span>
              </div>
              <p className="text-sm leading-relaxed">{clo.text}</p>
              <div className="text-xs text-[#64625B] pt-1">Weeks {clo.weeks.join(', ')}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
