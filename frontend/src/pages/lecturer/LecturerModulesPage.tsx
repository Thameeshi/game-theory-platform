import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  Link2,
  Presentation,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GameArtwork } from '../../components/GameArtwork';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';
import type { WeekMaterial, WeekSpec } from '../../types';

const KIND_META: Record<string, { label: string; icon: React.ComponentType<{ className?: string }>; cls: string }> = {
  note: { label: 'Note', icon: FileText, cls: 'bg-[#E6EEF9] text-[#2447B3]' },
  slides: { label: 'Slides', icon: Presentation, cls: 'bg-[#FBF1DD] text-[#B46E09]' },
  pdf: { label: 'PDF', icon: FileText, cls: 'bg-[#FDECE6] text-[#D94826]' },
  video: { label: 'Video', icon: Video, cls: 'bg-[#E4F2EC] text-[#1D6B4F]' },
  link: { label: 'Link', icon: Link2, cls: 'bg-[#EFEAE0] text-[#4B4943]' },
};

export function LecturerModulesPage() {
  const { course, refreshCourse, notify } = useAuth();
  const navigate = useNavigate();

  const [materials, setMaterials] = useState<WeekMaterial[]>([]);
  const [filter, setFilter] = useState<'all' | 'visible' | 'hidden' | 'notes'>('all');
  const [panel, setPanel] = useState<{ weekId: string; mode: 'materials' | 'class' } | null>(null);

  const [classDraft, setClassDraft] = useState({
    dropinSchedule: '',
    dropinUrl: '',
    recordingNote: '',
  });

  const [matDraft, setMatDraft] = useState<{
    title: string;
    kind: 'note' | 'slides' | 'pdf' | 'video' | 'link';
    description: string;
    url: string;
  }>({ title: '', kind: 'note', description: '', url: '' });
  const [matError, setMatError] = useState('');

  const loadMaterials = () => {
    api<{ materials: WeekMaterial[] }>('/api/course/materials')
      .then((d) => setMaterials(d.materials || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadMaterials();
  }, []);

  if (!course) return null;

  const togglePublish = async (w: WeekSpec) => {
    await api(`/api/instructor/weeks/${w.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished: !w.isPublished }),
    });
    sfx.click();
    await refreshCourse();
    notify(!w.isPublished ? `Week ${w.num} is now live` : `Week ${w.num} is hidden`);
  };

  const openClassPanel = (w: WeekSpec) => {
    if (panel?.weekId === w.id && panel.mode === 'class') return setPanel(null);
    setPanel({ weekId: w.id, mode: 'class' });
    setClassDraft({
      dropinSchedule: w.dropinSchedule || '',
      dropinUrl: w.dropinUrl || '',
      recordingNote: w.recordingNote || '',
    });
  };

  const openMaterialsPanel = (w: WeekSpec) => {
    if (panel?.weekId === w.id && panel.mode === 'materials') return setPanel(null);
    setPanel({ weekId: w.id, mode: 'materials' });
    setMatDraft({ title: '', kind: 'note', description: '', url: '' });
    setMatError('');
  };

  const saveClass = async (w: WeekSpec) => {
    await api(`/api/instructor/weeks/${w.id}`, {
      method: 'PATCH',
      body: JSON.stringify(classDraft),
    });
    sfx.success();
    setPanel(null);
    await refreshCourse();
    notify(`Week ${w.num} class info saved`);
  };

  const addMaterial = async (e: React.FormEvent, w: WeekSpec) => {
    e.preventDefault();
    setMatError('');
    try {
      await api('/api/instructor/materials', {
        method: 'POST',
        body: JSON.stringify({ weekId: w.id, ...matDraft }),
      });
      sfx.success();
      setMatDraft({ title: '', kind: 'note', description: '', url: '' });
      loadMaterials();
      refreshCourse();
      notify(`Shared "${matDraft.title}" in Week ${w.num}`);
    } catch (err: any) {
      setMatError(err.message || 'Could not add note');
    }
  };

  const removeMaterial = async (m: WeekMaterial) => {
    await api(`/api/instructor/materials/${m.id}`, { method: 'DELETE' });
    sfx.click();
    loadMaterials();
    refreshCourse();
    notify('Removed');
  };

  const filteredWeeks = course.weeks.filter((w) => {
    const count = materials.filter((m) => m.week_id === w.id).length;
    if (filter === 'visible') return Boolean(w.isPublished);
    if (filter === 'hidden') return !w.isPublished;
    if (filter === 'notes') return count > 0;
    return true;
  });

  const liveCount = course.weeks.filter((w) => w.isPublished).length;

  return (
    <div className="space-y-6">
      {/* Ultra-Clean Header + Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D6B4F] mb-1">
            <span className="w-2 h-2 rounded-full bg-[#1D6B4F]" />
            {liveCount}/{course.weeks.length} live · Synced with students
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">Course Weeks</h1>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] self-start sm:self-auto">
          {(
            [
              ['all', `All (${course.weeks.length})`],
              ['visible', 'Live'],
              ['hidden', 'Hidden'],
              ['notes', 'With Notes'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === id
                  ? 'bg-white dark:bg-[#2A2825] text-[#18181B] dark:text-white shadow-xs'
                  : 'text-[#64625B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Attractive Visual Artwork Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 items-start">
        {filteredWeeks.map((w) => {
          const weekMats = materials.filter((m) => m.week_id === w.id);
          const isMatOpen = panel?.weekId === w.id && panel.mode === 'materials';
          const isClassOpen = panel?.weekId === w.id && panel.mode === 'class';
          const shortTime = (w.dropinSchedule || '').replace(' – 8:00 PM IST', '').replace('Thursday', 'Thu');

          return (
            <div key={w.id} className="editorial-card rounded-2xl overflow-hidden flex flex-col">
              {/* Crisp Artwork Header with Floating Status Pills */}
              <div className="relative bg-[#F8F6F1] dark:bg-[#252320] p-3 pb-0">
                <GameArtwork slug={w.game.slug} className="w-full h-32 rounded-xl" />
                <span className="absolute top-5 left-5 px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#1C1B19]/95 border border-[#E6E2D8] dark:border-[#2D2B27] text-xs font-extrabold text-[#D94826] shadow-xs">
                  Week {w.num}
                </span>
                <button
                  onClick={() => togglePublish(w)}
                  title={w.isPublished ? 'Hide from students' : 'Show to students'}
                  className={`absolute top-5 right-5 px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 shadow-xs transition-colors ${
                    w.isPublished
                      ? 'bg-[#1D6B4F] text-white hover:bg-[#16543D]'
                      : 'bg-white text-[#D94826] border border-[#F4C4B4] hover:bg-[#FDECE6]'
                  }`}
                >
                  {w.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {w.isPublished ? 'Live' : 'Hidden'}
                </button>
              </div>

              {/* Minimal Clean Card Body */}
              <div className="p-4 space-y-3.5">
                <div>
                  <h2 className="font-display text-lg font-bold leading-snug line-clamp-1">{w.title}</h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-[#64625B]">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-[#2447B3]" />
                      <strong className="text-[#18181B] dark:text-white">{weekMats.length}</strong> notes
                    </span>
                    <span>·</span>
                    <span>{w.minutes}m</span>
                    {shortTime && (
                      <>
                        <span>·</span>
                        <span className="truncate">{shortTime}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* 3 Crisp Action Buttons */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    onClick={() => openMaterialsPanel(w)}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 border transition-colors ${
                      isMatOpen
                        ? 'bg-[#18181B] text-white border-[#18181B]'
                        : 'bg-[#F8F6F1] dark:bg-[#252320] border-[#E6E2D8] dark:border-[#2D2B27] hover:border-[#D94826] hover:text-[#D94826]'
                    }`}
                  >
                    <FilePlus2 className="w-3.5 h-3.5" /> Notes
                  </button>
                  <button
                    onClick={() => openClassPanel(w)}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 border transition-colors ${
                      isClassOpen
                        ? 'bg-[#18181B] text-white border-[#18181B]'
                        : 'bg-[#F8F6F1] dark:bg-[#252320] border-[#E6E2D8] dark:border-[#2D2B27] hover:border-[#2447B3] hover:text-[#2447B3]'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" /> Class
                  </button>
                  <button
                    onClick={() => navigate(`/lecturer/preview/${w.num}`)}
                    className="py-2 px-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 bg-[#F2EFE8] dark:bg-[#252320] hover:bg-[#E6E2D8] transition-colors"
                  >
                    Preview <ExternalLink className="w-3 h-3" />
                  </button>
                </div>

                {/* Inline Notes Drawer */}
                {isMatOpen && (
                  <div className="p-3.5 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] border border-[#D4CEC0] space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>Shared in Week {w.num}</span>
                      <button onClick={() => setPanel(null)} className="text-[#64625B] hover:text-[#18181B]">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {weekMats.map((m) => {
                      const km = KIND_META[m.kind] || KIND_META.note;
                      const Icon = km.icon;
                      return (
                        <div
                          key={m.id}
                          className="p-2.5 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] flex items-start justify-between gap-2 text-xs"
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <span className={`p-1 rounded-md shrink-0 ${km.cls}`}>
                              <Icon className="w-3 h-3" />
                            </span>
                            <div className="min-w-0">
                              <div className="font-semibold truncate">{m.title}</div>
                              {m.url && (
                                <a
                                  href={m.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[11px] text-[#2447B3] hover:underline"
                                >
                                  Open link
                                </a>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => removeMaterial(m)}
                            className="p-1 text-[#64625B] hover:text-[#D94826] shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}

                    <form onSubmit={(e) => addMaterial(e, w)} className="space-y-2 pt-2 border-t border-[#E6E2D8]">
                      <input
                        required
                        value={matDraft.title}
                        onChange={(e) => setMatDraft({ ...matDraft, title: e.target.value })}
                        placeholder="Title (e.g. Week Slides)"
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] text-xs outline-none focus:border-[#18181B]"
                      />
                      <div className="flex gap-2">
                        <select
                          value={matDraft.kind}
                          onChange={(e) => setMatDraft({ ...matDraft, kind: e.target.value as any })}
                          className="px-2.5 py-2 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] text-xs"
                        >
                          <option value="note">Note</option>
                          <option value="slides">Slides</option>
                          <option value="pdf">PDF</option>
                          <option value="video">Video</option>
                          <option value="link">Link</option>
                        </select>
                        <input
                          value={matDraft.url}
                          onChange={(e) => setMatDraft({ ...matDraft, url: e.target.value })}
                          placeholder="https://... (optional)"
                          className="flex-1 min-w-0 px-2.5 py-2 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] text-xs outline-none"
                        />
                      </div>
                      <input
                        value={matDraft.description}
                        onChange={(e) => setMatDraft({ ...matDraft, description: e.target.value })}
                        placeholder="Short note (optional)"
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] text-xs outline-none"
                      />
                      {matError && <div className="text-[11px] text-[#D94826] font-semibold">{matError}</div>}
                      <button type="submit" className="btn-tactile w-full py-2 bg-[#D94826] text-white text-xs">
                        <Check className="w-3.5 h-3.5" /> Share Now
                      </button>
                    </form>
                  </div>
                )}

                {/* Inline Live Class Drawer */}
                {isClassOpen && (
                  <div className="p-3.5 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] border border-[#2447B3]/50 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between font-bold text-[#2447B3]">
                      <span>Live Class · Week {w.num}</span>
                      <button onClick={() => setPanel(null)} className="text-[#64625B] hover:text-[#18181B]">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      value={classDraft.dropinSchedule}
                      onChange={(e) => setClassDraft({ ...classDraft, dropinSchedule: e.target.value })}
                      placeholder="Day & time"
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8]"
                    />
                    <input
                      value={classDraft.dropinUrl}
                      onChange={(e) => setClassDraft({ ...classDraft, dropinUrl: e.target.value })}
                      placeholder="Meeting URL"
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8]"
                    />
                    <button
                      onClick={() => saveClass(w)}
                      className="btn-tactile w-full py-2 bg-[#1D6B4F] text-white text-xs"
                    >
                      <Check className="w-3.5 h-3.5" /> Save Class Link
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
