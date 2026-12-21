import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Megaphone,
  MessageSquare,
  Pin,
  Reply,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

const AVATAR_TONES = [
  'bg-[#FDECE6] text-[#D94826]',
  'bg-[#E6EEF9] text-[#2447B3]',
  'bg-[#E4F2EC] text-[#1D6B4F]',
  'bg-[#FBF1DD] text-[#B46E09]',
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

export function LecturerDiscussionsPage() {
  const { notify } = useAuth();
  const [tab, setTab] = useState<'chat' | 'updates'>('chat');

  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [annForm, setAnnForm] = useState({ title: '', body: '', pinned: true });

  const [boards, setBoards] = useState<any[]>([]);
  const [activeWeek, setActiveWeek] = useState('w1');
  const [posts, setPosts] = useState<any[]>([]);
  const [replyBody, setReplyBody] = useState('');
  const [replyTo, setReplyTo] = useState<any>(null);

  const loadAnnouncements = () => {
    api<{ announcements: any[] }>('/api/community/announcements')
      .then((d) => setAnnouncements(d.announcements || []))
      .catch(() => {});
  };

  const loadBoards = () => {
    api<{ boards: any[] }>('/api/community/forums')
      .then((d) => {
        const list = d.boards || [];
        setBoards(list);
      })
      .catch(() => {});
  };

  const loadPosts = (wk: string) => {
    api<{ posts: any[] }>(`/api/community/forums/${wk}`)
      .then((d) => setPosts(d.posts || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadAnnouncements();
    loadBoards();
  }, []);

  useEffect(() => {
    loadPosts(activeWeek);
    setReplyTo(null);
  }, [activeWeek]);

  const publishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/api/instructor/announcements', { method: 'POST', body: JSON.stringify(annForm) });
    setAnnForm({ title: '', body: '', pinned: true });
    sfx.success();
    loadAnnouncements();
    notify('Update posted for all students');
  };

  const deleteAnnouncement = async (id: number) => {
    await api(`/api/instructor/announcements/${id}`, { method: 'DELETE' });
    sfx.click();
    loadAnnouncements();
    notify('Update removed');
  };

  const postReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyBody.trim()) return;
    await api(`/api/community/forums/${activeWeek}`, {
      method: 'POST',
      body: JSON.stringify({ body: replyBody.trim(), parentId: replyTo?.id || null }),
    });
    setReplyBody('');
    setReplyTo(null);
    sfx.success();
    loadPosts(activeWeek);
    loadBoards();
    notify('Reply sent');
  };

  const deletePost = async (id: number) => {
    await api(`/api/community/forums/post/${id}`, { method: 'DELETE' });
    sfx.click();
    loadPosts(activeWeek);
    loadBoards();
    notify('Message deleted');
  };

  const needsReplyCount = boards.filter((b) => b.totalPosts > 0 && b.staffReplies === 0).length;
  const currentBoard = boards.find((b) => b.weekId === activeWeek);

  // Properly nest replies under their parent message!
  const rootPosts = posts.filter((p) => !p.parent_id);
  const repliesFor = (parentId: number) => posts.filter((p) => p.parent_id === parentId);

  return (
    <div className="space-y-6">
      {/* Clean Header + 2 Simple Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">Class Chat</h1>
          {needsReplyCount > 0 && tab === 'chat' && (
            <span className="px-2.5 py-1 rounded-full bg-[#FDECE6] text-[#D94826] text-xs font-bold tabular-nums">
              {needsReplyCount} need reply
            </span>
          )}
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] self-start sm:self-auto">
          <button
            onClick={() => setTab('chat')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
              tab === 'chat' ? 'bg-white dark:bg-[#2A2825] shadow-xs text-[#18181B] dark:text-white' : 'text-[#64625B]'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Messages
            {needsReplyCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#D94826] text-white text-[10px] font-bold leading-none tabular-nums">
                {needsReplyCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('updates')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
              tab === 'updates'
                ? 'bg-white dark:bg-[#2A2825] shadow-xs text-[#18181B] dark:text-white'
                : 'text-[#64625B]'
            }`}
          >
            <Megaphone className="w-4 h-4" />
            Updates ({announcements.length})
          </button>
        </div>
      </div>

      {/* TAB 1: Clean Friendly Split-Pane Chat */}
      {tab === 'chat' && (
        <div className="grid xl:grid-cols-12 gap-5 items-start">
          {/* Left: 8 Weekly Channels */}
          <aside className="xl:col-span-4 space-y-2">
            {boards.map((b) => {
              const active = b.weekId === activeWeek;
              const waiting = b.totalPosts > 0 && b.staffReplies === 0;
              return (
                <button
                  key={b.weekId}
                  onClick={() => setActiveWeek(b.weekId)}
                  className={`w-full px-4 py-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                    active
                      ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#F4F2EC] dark:text-[#18181B] shadow-md'
                      : 'editorial-card hover:border-[#C8C2B4]'
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-white/15 text-white dark:bg-[#18181B]/10 dark:text-[#18181B]'
                        : waiting
                        ? 'bg-[#FDECE6] text-[#D94826]'
                        : 'bg-[#F2EFE8] dark:bg-[#252320] text-[#4B4943] dark:text-[#C4C0B6]'
                    }`}
                  >
                    W{b.weekNum}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm truncate">{b.title}</div>
                    <div
                      className={`text-xs mt-0.5 flex items-center gap-1.5 ${
                        active ? 'text-white/75 dark:text-[#18181B]/70' : 'text-[#64625B]'
                      }`}
                    >
                      <span className="tabular-nums">
                        {b.totalPosts === 0 ? 'No messages' : `${b.totalPosts} message${b.totalPosts > 1 ? 's' : ''}`}
                      </span>
                      {waiting && (
                        <>
                          <span>·</span>
                          <span className={active ? 'text-[#FDBA74] font-semibold' : 'text-[#D94826] font-semibold'}>
                            Reply needed
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {waiting ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D94826] shrink-0" />
                  ) : b.staffReplies > 0 ? (
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${active ? 'text-[#4ADE80]' : 'text-[#1D6B4F]'}`} />
                  ) : null}
                </button>
              );
            })}
          </aside>

          {/* Right: Properly Threaded Conversation */}
          <section className="xl:col-span-8 editorial-card rounded-2xl overflow-hidden flex flex-col">
            {/* Compact Topic Header */}
            {currentBoard && (
              <div className="px-6 py-4 bg-[#F8F6F1] dark:bg-[#22201D] border-b border-[#E6E2D8] dark:border-[#2D2B27] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold">
                    Week {currentBoard.weekNum} · {currentBoard.title}
                  </h2>
                  <span className="text-xs font-medium text-[#64625B] tabular-nums shrink-0">
                    {posts.length} total
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#64625B] dark:text-[#A19D94] leading-relaxed">
                  {currentBoard.prompt}
                </p>
              </div>
            )}

            {/* Thread Messages */}
            <div className="p-5 sm:p-6 space-y-4 min-h-[300px] max-h-[520px] overflow-y-auto">
              {rootPosts.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <MessageSquare className="w-8 h-8 text-[#D4CEC0] mx-auto" />
                  <div className="text-sm font-semibold text-[#64625B]">No student messages yet</div>
                  <p className="text-xs text-[#949088]">Send a welcome prompt below to start the conversation.</p>
                </div>
              ) : (
                rootPosts.map((p, idx) => {
                  const isStaff = p.role === 'instructor' || p.role === 'admin';
                  const children = repliesFor(p.id);
                  const tone = isStaff ? 'bg-[#2447B3] text-white' : AVATAR_TONES[idx % AVATAR_TONES.length];

                  return (
                    <div key={p.id} className="space-y-2.5">
                      {/* Parent Message */}
                      <div
                        className={`p-4 rounded-2xl border flex items-start gap-3.5 group ${
                          isStaff
                            ? 'bg-[#F4F8FF] dark:bg-[#192131] border-[#C6D8F4] dark:border-[#2E4268]'
                            : 'bg-[#FAF8F5] dark:bg-[#252320] border-[#E6E2D8] dark:border-[#2D2B27]'
                        }`}
                      >
                        <div className={`w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${tone}`}>
                          {initials(p.full_name)}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-bold text-sm">{p.full_name}</span>
                              {isStaff && (
                                <span className="px-2 py-0.5 rounded-full bg-[#2447B3] text-white text-[10px] font-bold">
                                  Lecturer
                                </span>
                              )}
                              <span className="text-[#949088]">{shortDate(p.created_at)}</span>
                            </div>
                            <button
                              onClick={() => deletePost(p.id)}
                              title="Delete message"
                              className="p-1 rounded-lg text-[#949088] hover:text-[#D94826] opacity-70 hover:opacity-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-sm leading-relaxed text-[#27272A] dark:text-[#E4E1DA]">{p.body}</p>
                          <button
                            onClick={() => setReplyTo(p)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2447B3] hover:underline pt-1"
                          >
                            <Reply className="w-3.5 h-3.5" /> Reply
                          </button>
                        </div>
                      </div>

                      {/* Nested Replies directly underneath parent */}
                      {children.length > 0 && (
                        <div className="ml-6 sm:ml-10 pl-4 border-l-2 border-[#E6E2D8] dark:border-[#35312C] space-y-2.5">
                          {children.map((ch) => {
                            const chStaff = ch.role === 'instructor' || ch.role === 'admin';
                            return (
                              <div
                                key={ch.id}
                                className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                                  chStaff
                                    ? 'bg-[#EEF4FF] dark:bg-[#192131] border-[#C6D8F4] dark:border-[#2E4268]'
                                    : 'bg-white dark:bg-[#1C1B19] border-[#E6E2D8] dark:border-[#2D2B27]'
                                }`}
                              >
                                <div
                                  className={`w-8 h-8 rounded-full font-bold text-[11px] flex items-center justify-center shrink-0 ${
                                    chStaff ? 'bg-[#2447B3] text-white' : 'bg-[#E4F2EC] text-[#1D6B4F]'
                                  }`}
                                >
                                  {initials(ch.full_name)}
                                </div>
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="flex items-center justify-between gap-2 text-xs">
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold">{ch.full_name}</span>
                                      {chStaff && (
                                        <span className="px-2 py-0.5 rounded-full bg-[#2447B3] text-white text-[10px] font-bold">
                                          Lecturer
                                        </span>
                                      )}
                                      <span className="text-[#949088]">{shortDate(ch.created_at)}</span>
                                    </div>
                                    <button
                                      onClick={() => deletePost(ch.id)}
                                      title="Delete reply"
                                      className="p-1 text-[#949088] hover:text-[#D94826]"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <p className="text-sm leading-relaxed text-[#27272A] dark:text-[#E4E1DA]">{ch.body}</p>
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

            {/* Clean Bottom Message Composer */}
            <form
              onSubmit={postReply}
              className="p-4 bg-[#F8F6F1] dark:bg-[#22201D] border-t border-[#E6E2D8] dark:border-[#2D2B27] space-y-2"
            >
              {replyTo && (
                <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#E6EEF9] text-[#2447B3] text-xs font-semibold">
                  <span>Replying to {replyTo.full_name}</span>
                  <button type="button" onClick={() => setReplyTo(null)} className="hover:opacity-70">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <div className="flex gap-2.5">
                <input
                  required
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder={replyTo ? `Reply to ${replyTo.full_name.split(' ')[0]}...` : 'Write a message to the class...'}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] text-sm outline-none focus:border-[#2447B3]"
                />
                <button
                  type="submit"
                  className="btn-tactile px-5 py-2.5 bg-[#2447B3] hover:bg-[#1D3A94] text-white text-sm shrink-0"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* TAB 2: Clean Focused Updates / Announcements */}
      {tab === 'updates' && (
        <div className="grid xl:grid-cols-12 gap-6 items-start">
          <form onSubmit={publishAnnouncement} className="xl:col-span-5 editorial-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">New Class Update</h2>
            <input
              required
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              placeholder="Title..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] text-sm outline-none focus:border-[#18181B]"
            />
            <textarea
              required
              rows={4}
              value={annForm.body}
              onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })}
              placeholder="Short message for students..."
              className="w-full p-4 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] text-sm outline-none focus:border-[#18181B]"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-[#4B4943] dark:text-[#C4C0B6] cursor-pointer">
              <input
                type="checkbox"
                checked={annForm.pinned}
                onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
                className="accent-[#D94826] w-4 h-4"
              />
              Pin at top of Student Home
            </label>
            <button type="submit" className="btn-tactile w-full py-2.5 bg-[#D94826] hover:bg-[#C23D1E] text-white text-sm">
              <Megaphone className="w-4 h-4" /> Post Update
            </button>
          </form>

          <div className="xl:col-span-7 space-y-3">
            {announcements.length === 0 ? (
              <div className="editorial-card rounded-2xl p-8 text-center text-sm text-[#64625B]">
                No updates posted yet.
              </div>
            ) : (
              announcements.map((a) => (
                <div
                  key={a.id}
                  className="editorial-card rounded-2xl p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-base">{a.title}</span>
                      {Boolean(a.pinned) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FBF1DD] text-[#B46E09] text-[11px] font-bold">
                          <Pin className="w-3 h-3" /> Pinned
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#4B4943] dark:text-[#C4C0B6] leading-relaxed">{a.body}</p>
                    <div className="text-xs text-[#949088] pt-0.5">{shortDate(a.created_at)}</div>
                  </div>
                  <button
                    onClick={() => deleteAnnouncement(a.id)}
                    title="Delete update"
                    className="p-2 rounded-lg text-[#949088] hover:text-[#D94826] hover:bg-[#FDECE6]/60 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
