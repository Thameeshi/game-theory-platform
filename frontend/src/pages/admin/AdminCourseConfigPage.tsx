import React from 'react';
import { CheckCircle2, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AdminCourseConfigPage() {
  const { course } = useAuth();
  if (!course) return null;

  const totalWeight = course.assessments.reduce((acc, a) => acc + a.weight, 0);

  return (
    <div className="space-y-7">
      <div>
        <p className="font-mono text-xs uppercase tracking-wider text-[#D94826] font-bold mb-1">
          Academic Governance & Module Configuration
        </p>
        <h1 className="font-display text-3xl font-bold">Module Metadata & Assessment Policy</h1>
        <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1 max-w-2xl">
          Verified institutional settings for {course.meta.moduleCode} ({course.meta.moduleName}) across grading
          weights, delivery parameters, and published modules.
        </p>
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-5 editorial-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#D94826]" />
            <h2 className="font-display text-xl font-bold">Institutional Module Registry</h2>
          </div>

          <div className="divide-y divide-[#EFEAE0] dark:divide-[#2D2925] text-xs sm:text-sm">
            {[
              ['Module Code', course.meta.moduleCode],
              ['Module Title', course.meta.moduleName],
              ['Credit Rating', course.meta.credits || '3.0 Credits · Level 2'],
              ['Degree Program', course.meta.degree],
              ['Department', course.meta.department || 'Information Technology & Management'],
              ['Faculty', course.meta.institution],
              ['Module Coordinator', course.meta.examiner],
              ['Duration', `${course.meta.durationWeeks} Weeks (${course.meta.weeklyHours})`],
              ['Delivery Mode', course.meta.deliveryMode],
            ].map(([k, v]) => (
              <div key={k} className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                <span className="font-mono text-xs text-[#5D5A53]">{k}</span>
                <span className="font-semibold sm:text-right max-w-xs">{v}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="xl:col-span-7 editorial-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Continuous Assessment Weighting Matrix</h2>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E4F2EC] text-[#1D6B4F] font-mono text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified Total: {totalWeight}%
            </span>
          </div>

          <div className="space-y-2.5">
            {course.assessments.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold">{a.name}</div>
                  <div className="text-xs text-[#5D5A53] dark:text-[#ABA59A]">
                    {a.when} · {a.rule}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-lg bg-white dark:bg-[#201E1B] border border-[#DED8CC] font-mono text-xs font-bold text-[#2447B3]">
                  {a.weight}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
