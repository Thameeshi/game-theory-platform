import React, { useEffect, useState } from 'react';
import { Heart, MessageSquare, Reply, Send, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

const STUDENT_AVATARS = [
  'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200',
];

function initials(name: string) {
  return (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

function shortDate(ts?: string) {
  if (!ts) return '';
  const d = new Date(ts.replace(' ', 'T') + (ts.endsWith('Z') ? '' : 'Z'));
  if (Number.isNaN(d.getTime())) return ts.slice(5, 16);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function StudentDiscussionsPage() {
  const { refreshProgress, notify } = useAuth();
  const [tab, setTab] = useState<'forums' | 'gallery'>('forums');
  const [boards, setBoards] = useState<any[]>([]);
  const [activeWeek, setActiveWeek] = useState('w1');
  const [posts, setPosts] = useState<any[]>([]);
  const [body, setBody] = useState('');
  const [replyTo, setReplyTo] = useState<any>(null);

  const [gallery, setGallery] = useState<any[]>([]);
  const [gForm, setGForm] = useState({ weekId: 'w2', title: '', scenario: '', equilibriumNote: '' });

  const loadBoards = () => {
    api<{ boards: any[] }>('/api/community/forums')
      .then((d) => setBoards(d.boards || []))
      .catch(() => {});
  };

  const loadPosts = (wk: string) => {
    api<{ posts: any[] }>(`/api/community/forums/${wk}`)
      .then((d) => setPosts(d.posts || []))
      .catch(() => {});
  };

  const loadGallery = () => {
    api<{ items: any[] }>('/api/community/gallery')
      .then((d) => setGallery(d.items || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadBoards();
    loadGallery();
  }, []);

  useEffect(() => {
    loadPosts(activeWeek);
    setReplyTo(null);
  }, [activeWeek]);

  const submitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    try {
      await api(`/api/community/forums/${activeWeek}`, {
        method: 'POST',
        body: JSON.stringify({ body: body.trim(), parentId: replyTo?.id || null }),
      });
      setBody('');
      setReplyTo(null);
      sfx.success();
      loadPosts(activeWeek);
      loadBoards();
      await refreshProgress();
      notify('Message posted');
    } catch (err: any) {
      notify(err.message);
    }
  };

  const submitGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/api/community/gallery', { method: 'POST', body: JSON.stringify(gForm) });
      setGForm({ weekId: 'w2', title: '', scenario: '', equilibriumNote: '' });
      sfx.success();
      loadGallery();
      notify('Shared to gallery');
    } catch (err: any) {
      notify(err.message);
    }
  };

  const toggleLike = async (id: number) => {
    await api(`/api/community/gallery/${id}/like`, { method: 'POST' });
    sfx.click();
    loadGallery();
  };

  const currentBoard = boards.find((b) => b.weekId === activeWeek);
  const rootPosts = posts.filter((p) => !p.parent_id);
  const repliesFor = (parentId: number) => posts.filter((p) => p.parent_id === parentId);

  return (
    <div className="space-y-6">
      {/* Minimal Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Class Chat
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Weekly discussions and real-world examples
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 self-start sm:self-auto">
          <button
            onClick={() => setTab('forums')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-all ${
              tab === 'forums'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Discussions
          </button>
          <button
            onClick={() => setTab('gallery')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-all ${
              tab === 'gallery'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Gallery
          </button>
        </div>
      </div>

      {/* Discussions Tab */}
      {tab === 'forums' && (
        <div className="grid xl:grid-cols-12 gap-5 items-start">
          {/* Quiet Minimal Week List */}
          <aside className="xl:col-span-4 rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/80 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80">
            {boards.map((b) => {
              const active = b.weekId === activeWeek;
              return (
                <button
                  key={b.weekId}
                  onClick={() => setActiveWeek(b.weekId)}
                  className={`w-full px-4 py-3.5 text-left flex items-center gap-3 transition-colors relative ${
                    active
                      ? 'bg-slate-50 dark:bg-slate-800/60'
                      : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/30'
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r bg-blue-600" />
                  )}
                  <span
                    className={`w-8 h-8 rounded-lg text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    W{b.weekNum}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm truncate ${
                        active
                          ? 'font-semibold text-slate-900 dark:text-white'
                          : 'font-medium text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {b.title}
                    </div>
                    <div className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1.5 mt-0.5 tabular-nums">
                      <span>{b.totalPosts} {b.totalPosts === 1 ? 'post' : 'posts'}</span>
                      {b.staffReplies > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-blue-600 dark:text-blue-400 font-medium">Lecturer replied</span>
                        </>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Clean Conversation Surface */}
          <section className="xl:col-span-8 rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col">
            {/* Subtle Prompt Bar */}
            {currentBoard && (
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    Week {currentBoard.weekNum} Prompt
                  </span>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {posts.length} {posts.length === 1 ? 'message' : 'messages'}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {currentBoard.prompt}
                </p>
              </div>
            )}

            {/* Thread List */}
            <div className="p-6 space-y-5 min-h-[300px] max-h-[520px] overflow-y-auto">
              {rootPosts.length === 0 ? (
                <div className="py-12 text-center space-y-1.5">
                  <MessageSquare className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto" />
                  <p className="text-sm font-medium text-slate-500">No messages yet</p>
                  <p className="text-xs text-slate-400">Start the conversation below.</p>
                </div>
              ) : (
                rootPosts.map((p, idx) => {
                  const isStaff = p.role === 'instructor' || p.role === 'admin';
                  const children = repliesFor(p.id);
                  const avCls = isStaff
                    ? 'bg-blue-600 text-white'
                    : STUDENT_AVATARS[idx % STUDENT_AVATARS.length];

                  return (
                    <div key={p.id} className="space-y-3">
                      <div className="flex items-start gap-3.5">
                        <div className={`w-9 h-9 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 ${avCls}`}>
                          {initials(p.full_name)}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-semibold text-sm text-slate-900 dark:text-white">
                              {p.full_name}
                            </span>
                            {isStaff && (
                              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 text-[11px] font-medium">
                                Lecturer
                              </span>
                            )}
                            <span className="text-slate-400">{shortDate(p.created_at)}</span>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{p.body}</p>
                          <button
                            type="button"
                            onClick={() => setReplyTo(p)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-blue-600 transition-colors pt-0.5"
                          >
                            <Reply className="w-3.5 h-3.5" /> Reply
                          </button>
                        </div>
                      </div>

                      {children.length > 0 && (
                        <div className="ml-12 pl-4 border-l border-slate-200 dark:border-slate-700 space-y-3">
                          {children.map((ch) => {
                            const chStaff = ch.role === 'instructor' || ch.role === 'admin';
                            return (
                              <div
                                key={ch.id}
                                className={`flex items-start gap-3 rounded-xl p-3 ${
                                  chStaff ? 'bg-blue-50/50 dark:bg-blue-950/25' : ''
                                }`}
                              >
                                <div
                                  className={`w-7 h-7 rounded-full text-[11px] font-semibold flex items-center justify-center shrink-0 ${
                                    chStaff
                                      ? 'bg-blue-600 text-white'
                                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                  }`}
                                >
                                  {initials(ch.full_name)}
                                </div>
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="flex items-center gap-2 text-xs">
                                    <span className="font-semibold text-slate-900 dark:text-white">
                                      {ch.full_name}
                                    </span>
                                    {chStaff && (
                                      <span className="px-1.5 py-0.5 rounded-full bg-blue-100/80 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 text-[10px] font-medium">
                                        Lecturer
                                      </span>
                                    )}
                                    <span className="text-slate-400">{shortDate(ch.created_at)}</span>
                                  </div>
                                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {ch.body}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Minimal Single-Row Composer */}
            <form
              onSubmit={submitPost}
              className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 space-y-2"
            >
              {replyTo && (
                <div className="flex items-center justify-between px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-medium">
                  <span>Replying to {replyTo.full_name}</span>
                  <button type="button" onClick={() => setReplyTo(null)} className="hover:opacity-70">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <div className="flex gap-2.5">
                <input
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={replyTo ? `Reply to ${replyTo.full_name.split(' ')[0]}...` : 'Write a message...'}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1B19] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <Send className="w-3.5 h-3.5" /> Send
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Minimal Gallery Tab */}
      {tab === 'gallery' && (
        <div className="grid xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-8 grid sm:grid-cols-2 gap-4">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-medium text-blue-600 dark:text-blue-400">
                      Week {item.week_id.replace('w', '')}
                    </span>
                    <span>{shortDate(item.created_at)}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.scenario}</p>
                  {item.equilibrium_note && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-lg px-3 py-2">
                      {item.equilibrium_note}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    onClick={() => toggleLike(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      item.liked_by_me
                        ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950/50 dark:border-blue-800 dark:text-blue-300'
                        : 'bg-white dark:bg-transparent border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${item.liked_by_me ? 'fill-current' : ''}`} />
                    {item.likes}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={submitGallery}
            className="xl:col-span-4 rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/80 dark:border-slate-800 p-5 space-y-3.5"
          >
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Share an Example</h2>
            <input
              required
              value={gForm.title}
              onChange={(e) => setGForm({ ...gForm, title: e.target.value })}
              placeholder="Title"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-blue-500"
            />
            <textarea
              required
              rows={3}
              value={gForm.scenario}
              onChange={(e) => setGForm({ ...gForm, scenario: e.target.value })}
              placeholder="Real-life situation..."
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-blue-500"
            />
            <input
              value={gForm.equilibriumNote}
              onChange={(e) => setGForm({ ...gForm, equilibriumNote: e.target.value })}
              placeholder="Key takeaway (optional)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
            >
              Share
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
