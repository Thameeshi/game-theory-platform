import React, { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  FileText,
  Link2,
  Pencil,
  Plus,
  Presentation,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { sfx } from '../lib/sfx';
import type { WeekMaterial } from '../types';

type FilterKind = 'all' | 'lecturer' | 'student' | 'mine';

const EMPTY_FORM = {
  weekId: 'w1',
  title: '',
  kind: 'note' as 'note' | 'slides' | 'pdf' | 'video' | 'link',
  description: '',
  url: '',
};

const KIND_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  note: FileText,
  slides: Presentation,
  pdf: FileText,
  video: Video,
  link: Link2,
};

function shortDate(ts?: string) {
  if (!ts) return '';
  const d = new Date(ts.replace(' ', 'T') + (ts.endsWith('Z') ? '' : 'Z'));
  if (Number.isNaN(d.getTime())) return ts.slice(0, 10);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function SharedNotesPage() {
  const { user, refreshCourse, notify } = useAuth();
  const [items, setItems] = useState<WeekMaterial[]>([]);
  const [filter, setFilter] = useState<FilterKind>('all');
  const [weekFilter, setWeekFilter] = useState<string>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    api<{ materials: WeekMaterial[] }>('/api/course/materials')
      .then((d) => setItems(d.materials || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const isStaff = user?.role === 'instructor' || user?.role === 'admin';
  const canModify = (item: WeekMaterial) => isStaff || item.author_id === user?.id;

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, weekId: weekFilter === 'all' ? 'w1' : weekFilter });
    setError('');
    setFormOpen(true);
    sfx.click();
  };

  const openEdit = (item: WeekMaterial) => {
    setEditingId(item.id);
    setForm({
      weekId: item.week_id,
      title: item.title,
      kind: item.kind,
      description: item.description || '',
      url: item.url || '',
    });
    setError('');
    setFormOpen(true);
    sfx.click();
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editingId !== null) {
        await api(`/api/course/materials/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        notify('Note updated');
      } else {
        await api('/api/course/materials', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        notify('Note added');
      }
      sfx.success();
      closeForm();
      load();
      refreshCourse();
    } catch (err: any) {
      sfx.alert();
      setError(err.message || 'Could not save note');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: WeekMaterial) => {
    try {
      await api(`/api/course/materials/${item.id}`, { method: 'DELETE' });
      sfx.click();
      if (editingId === item.id) closeForm();
      load();
      refreshCourse();
      notify('Note deleted');
    } catch (err: any) {
      notify(err.message || 'Could not delete note');
    }
  };

  const visible = items.filter((it) => {
    if (weekFilter !== 'all' && it.week_id !== weekFilter) return false;
    if (filter === 'lecturer' && it.author_role !== 'instructor' && it.author_role !== 'admin') return false;
    if (filter === 'student' && it.author_role !== 'student') return false;
    if (filter === 'mine' && it.author_id !== user?.id) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Minimal Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Shared Notes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Create, edit, and share notes or links between lecturers and students
          </p>
        </div>

        <button
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium inline-flex items-center gap-1.5 self-start sm:self-auto transition-colors"
        >
          <Plus className="w-4 h-4" /> New Note
        </button>
      </div>

      {/* Create / Edit Form Card */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white dark:bg-[#1C1B19] border border-blue-200 dark:border-blue-900/60 p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {editingId !== null ? 'Edit Note' : 'Add Shared Note'}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-12 gap-3">
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Title"
              className="sm:col-span-6 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-blue-500"
            />
            <select
              value={form.weekId}
              onChange={(e) => setForm({ ...form, weekId: e.target.value })}
              className="sm:col-span-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-blue-500"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={`w${n}`}>
                  Week {n}
                </option>
              ))}
            </select>
            <select
              value={form.kind}
              onChange={(e) => setForm({ ...form, kind: e.target.value as any })}
              className="sm:col-span-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-blue-500"
            >
              <option value="note">Note</option>
              <option value="slides">Slides</option>
              <option value="pdf">PDF</option>
              <option value="video">Video</option>
              <option value="link">Link</option>
            </select>
          </div>

          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Write a short note or summary..."
            className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-blue-500"
          />

          <input
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            placeholder="Optional link (https://...)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-blue-500"
          />

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              {editingId !== null ? 'Save Changes' : 'Create Note'}
            </button>
          </div>
        </form>
      )}

      {/* Compact Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
          {(
            [
              ['all', 'All'],
              ['lecturer', 'Lecturer'],
              ['student', 'Students'],
              ['mine', 'Mine'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <select
          value={weekFilter}
          onChange={(e) => setWeekFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white dark:bg-[#1C1B19] border border-slate-200 dark:border-slate-700 text-xs font-medium outline-none"
        >
          <option value="all">All Weeks</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <option key={n} value={`w${n}`}>
              Week {n}
            </option>
          ))}
        </select>
      </div>

      {/* Clean List of Shared Notes (READ + EDIT + DELETE) */}
      {visible.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/80 dark:border-slate-800 p-10 text-center space-y-2">
          <FileText className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto" />
          <p className="text-sm font-medium text-slate-500">No notes yet</p>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {visible.map((item) => {
            const Icon = KIND_ICON[item.kind] || FileText;
            const byStaff = item.author_role === 'instructor' || item.author_role === 'admin';
            const editable = canModify(item);

            return (
              <div
                key={item.id}
                className="p-5 flex items-start justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      byStaff
                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">{item.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-medium">
                        Week {item.week_id.replace('w', '')}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          byStaff
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {byStaff ? 'Lecturer' : 'Student'}
                      </span>
                    </div>

                    {item.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs text-slate-400">
                      <span>{item.author_name}</span>
                      <span>·</span>
                      <span>{shortDate(item.created_at)}</span>
                      {item.url && (
                        <>
                          <span>·</span>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium hover:underline"
                          >
                            Open link <ExternalLink className="w-3 h-3" />
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {editable && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(item)}
                      title="Edit"
                      className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      title="Delete"
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
