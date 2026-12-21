import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Clock, Layers, Video } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GameArtwork } from '../../components/GameArtwork';
import { sfx } from '../../lib/sfx';

export function StudentModulesPage() {
  const { course, progress } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  if (!course) return null;

  const doneCount = (weekId: string) =>
    ['play', 'reflect', 'learn', 'practice', 'discuss'].filter(
      (k) => Boolean(progress?.completedStages[`${weekId}:${k}`])
    ).length;

  const filteredWeeks = course.weeks.filter((w) => {
    const done = doneCount(w.id);
    if (filter === 'completed') return done === 5;
    if (filter === 'active') return done < 5;
    return true;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#D94826] font-bold mb-1">
            {course.meta.moduleCode} · 8-Week Academic Syllabus
          </p>
          <h1 className="font-display text-3xl font-bold">Course Modules & Learning Outcomes</h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1 max-w-2xl">
            Every module follows our five-stage experiential cycle: Play → Reflect → Learn → Practice → Discuss.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#EFEAE0] dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C]">
          {(
            [
              ['all', `All (${course.weeks.length})`],
              ['active', 'In Progress'],
              ['completed', 'Completed'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                filter === id
                  ? 'bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614]'
                  : 'text-[#5D5A53] dark:text-[#ABA59A] hover:text-[#161614]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 8-Week Module Cards */}
      <div className="grid md:grid-cols-2 gap-5">
        {filteredWeeks.map((w) => {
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
                  className="w-28 h-24 shrink-0 rounded-xl border border-[#DED8CC] hidden sm:block"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#5D5A53] dark:text-[#ABA59A]">
                    <span className="font-bold text-[#D94826]">WEEK {w.num} · {w.shortTag.toUpperCase()}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {w.minutes} min
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold mt-1 leading-snug">{w.title}</h2>
                  <p className="text-xs sm:text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1 leading-relaxed">{w.aim}</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[#DED8CC] dark:border-[#35312C]">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#E4F2EC] text-[#1D6B4F] font-semibold">
                      Simulation: {w.game.title}
                    </span>
                    <span className="font-mono text-[#5D5A53]">CLOs: {w.clos.join(', ')}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono font-bold">
                    {done === 5 && <Check className="w-3.5 h-3.5 text-[#1D6B4F]" />}
                    {done}/5 stages <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                {w.dropinSchedule && (
                  <div className="flex items-center gap-1.5 text-[11px] text-[#2447B3] font-medium">
                    <Video className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Live Drop-In: {w.dropinSchedule}</span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Constructive Alignment: CLOs & Learning Methodology */}
      <div className="grid xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 editorial-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#1D6B4F]" />
            <div>
              <h2 className="font-display text-xl font-bold">Course Learning Outcomes (CLOs 1–6)</h2>
              <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A]">
                Sequenced along the Revised Bloom’s Taxonomy from foundational recognition to strategic synthesis.
              </p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3.5">
            {course.clos.map((clo) => (
              <div
                key={clo.id}
                className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C]"
              >
                <div className="flex items-center justify-between font-mono text-xs mb-1.5">
                  <span className="font-bold text-[#D94826]">CLO {clo.id}</span>
                  <span className="text-[#2447B3] font-semibold">{clo.bloom}</span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed">{clo.text}</p>
                <div className="mt-2 text-[11px] font-mono text-[#5D5A53] dark:text-[#ABA59A]">
                  Taught in Weeks {clo.weeks.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="xl:col-span-5 editorial-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#2447B3]" />
            <div>
              <h2 className="font-display text-xl font-bold">5-Stage Pedagogical Cycle</h2>
              <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A]">
                Kolb’s Experiential Learning, Social Constructivism & SOLO alignment.
              </p>
            </div>
          </div>
          <div className="space-y-2.5">
            {course.learningTheories.map((lt, idx) => (
              <div
                key={lt.stage}
                className="p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C]"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>
                    <span className="font-mono text-[#D94826] mr-1.5">0{idx + 1}.</span>
                    {lt.stage}
                  </span>
                  <span className="font-mono text-[11px] text-[#1D6B4F]">{lt.modality}</span>
                </div>
                <div className="text-xs text-[#5D5A53] dark:text-[#ABA59A] mt-1">{lt.theory}</div>
                <div className="text-[11px] font-mono text-[#2447B3] mt-0.5">{lt.taxonomy}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
