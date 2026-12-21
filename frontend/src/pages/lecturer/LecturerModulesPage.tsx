import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ExternalLink, Eye, EyeOff, Video } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';
import type { WeekSpec } from '../../types';

export function LecturerModulesPage() {
  const { course, refreshCourse, notify } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    windowStatus: 'open' as 'open' | 'scheduled' | 'closed',
    dropinSchedule: '',
    dropinUrl: '',
    recordingNote: '',
  });

  if (!course) return null;

  const startEdit = (w: WeekSpec) => {
    setEditing(w.id);
    setDraft({
      windowStatus: w.windowStatus || 'open',
      dropinSchedule: w.dropinSchedule || '',
      dropinUrl: w.dropinUrl || '',
      recordingNote: w.recordingNote || '',
    });
  };

  const togglePublish = async (w: WeekSpec) => {
    await api(`/api/instructor/weeks/${w.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished: !w.isPublished }),
    });
    sfx.click();
    await refreshCourse();
    notify(`Week ${w.num} ${!w.isPublished ? 'published to students' : 'hidden from students'}`);
  };

  const saveSettings = async (weekId: string) => {
    await api(`/api/instructor/weeks/${weekId}`, {
      method: 'PATCH',
      body: JSON.stringify(draft),
    });
    sfx.success();
    setEditing(null);
    await refreshCourse();
    notify(`${weekId.toUpperCase()} schedule & recording settings saved.`);
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="font-mono text-xs uppercase tracking-wider text-[#2447B3] font-bold mb-1">
          Curriculum & Delivery Control
        </p>
        <h1 className="font-display text-3xl font-bold">Course Modules, 48h Windows & Live Drop-Ins</h1>
        <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1 max-w-3xl">
          Control student visibility for each weekly module, manage asynchronous 48-hour simulation windows, update
          live drop-in meeting links, and preview any week’s interactive content.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {course.weeks.map((w) => {
          const isEdit = editing === w.id;
          return (
            <div key={w.id} className="editorial-card p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="font-bold text-[#D94826]">WEEK {w.num}</span>
                    <span>·</span>
                    <span className="text-[#5D5A53]">{w.minutes}m</span>
                    <span>·</span>
                    <span className="uppercase font-bold text-[#1D6B4F]">Window: {w.windowStatus || 'open'}</span>
                  </div>
                  <h2 className="font-display text-xl font-bold mt-0.5">{w.title}</h2>
                  <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A] mt-0.5">
                    Simulation: <strong>{w.game.title}</strong> · Lab: <strong>{w.lab.title}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/lecturer/preview/${w.num}`)}
                    className="px-3 py-1.5 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] hover:border-[#161614] text-xs font-bold inline-flex items-center gap-1"
                  >
                    Preview <ExternalLink className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => togglePublish(w)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 ${
                      w.isPublished ? 'bg-[#E4F2EC] text-[#1D6B4F]' : 'bg-[#FDECE6] text-[#9A2E14]'
                    }`}
                  >
                    {w.isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {w.isPublished ? 'Published' : 'Hidden'}
                  </button>
                </div>
              </div>

              {!isEdit ? (
                <div className="p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 font-bold text-[#2447B3]">
                      <Video className="w-3.5 h-3.5 shrink-0" />
                      <span>{w.dropinSchedule || 'No live drop-in scheduled'}</span>
                    </div>
                    {w.recordingNote && (
                      <p className="text-[#5D5A53] dark:text-[#ABA59A] line-clamp-2">{w.recordingNote}</p>
                    )}
                  </div>
                  <button
                    onClick={() => startEdit(w)}
                    className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#201E1B] border border-[#DED8CC] font-bold hover:border-[#161614] shrink-0"
                  >
                    Edit Schedule / Window
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#2447B3] space-y-3 text-xs">
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-bold mb-1">48h Simulation Window</label>
                      <select
                        value={draft.windowStatus}
                        onChange={(e) => setDraft({ ...draft, windowStatus: e.target.value as any })}
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#201E1B] border border-[#DED8CC]"
                      >
                        <option value="open">Open (Active 48h Window)</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="closed">Closed (Archive Mode)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Live Drop-In Time</label>
                      <input
                        value={draft.dropinSchedule}
                        onChange={(e) => setDraft({ ...draft, dropinSchedule: e.target.value })}
                        placeholder="Thursday · 7:00 PM IST"
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#201E1B] border border-[#DED8CC]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Live Session Meeting Link</label>
                    <input
                      value={draft.dropinUrl}
                      onChange={(e) => setDraft({ ...draft, dropinUrl: e.target.value })}
                      placeholder="https://meet.jit.si/..."
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#201E1B] border border-[#DED8CC] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Recorded Summary / Asynchronous Note</label>
                    <textarea
                      rows={2}
                      value={draft.recordingNote}
                      onChange={(e) => setDraft({ ...draft, recordingNote: e.target.value })}
                      className="w-full p-2.5 rounded-lg bg-white dark:bg-[#201E1B] border border-[#DED8CC]"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditing(null)}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#201E1B] border border-[#DED8CC] font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => saveSettings(w.id)}
                      className="btn-tactile px-4 py-1.5 bg-[#1D6B4F] text-white text-xs"
                    >
                      <Check className="w-3.5 h-3.5" /> Save Module Settings
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
