import React, { useEffect, useState } from 'react';
import { Megaphone, Reply, Send, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

export function LecturerDiscussionsPage() {
  const { notify } = useAuth();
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
      .then((d) => setBoards(d.boards || []))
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
    notify('Class announcement published.');
  };

  const deleteAnnouncement = async (id: number) => {
    await api(`/api/instructor/announcements/${id}`, { method: 'DELETE' });
    sfx.click();
    loadAnnouncements();
    notify('Announcement deleted.');
  };

  const postLecturerReply = async (e: React.FormEvent) => {
    e.preventDefault();
    await api(`/api/community/forums/${activeWeek}`, {
      method: 'POST',
      body: JSON.stringify({ body: replyBody, parentId: replyTo?.id || null }),
    });
    setReplyBody('');
    setReplyTo(null);
    sfx.success();
    loadPosts(activeWeek);
    loadBoards();
    notify('Official Lecturer response posted.');
  };

  const deletePost = async (id: number) => {
    await api(`/api/community/forums/post/${id}`, { method: 'DELETE' });
    sfx.click();
    loadPosts(activeWeek);
    loadBoards();
    notify('Forum post removed.');
  };

  const currentBoard = boards.find((b) => b.weekId === activeWeek);

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-wider text-[#2447B3] font-bold mb-1">
          Communication & Facilitation (48h SLA)
        </p>
        <h1 className="font-display text-3xl font-bold">Announcements & Forum Moderation</h1>
        <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1 max-w-2xl">
          Broadcast announcements to the student dashboard and guide weekly forum threads with verified Lecturer replies.
        </p>
      </div>

      {/* Announcements Section */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        <form onSubmit={publishAnnouncement} className="xl:col-span-5 editorial-card p-6 space-y-3.5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase font-bold text-[#D94826]">
            <Megaphone className="w-4 h-4" /> New Cohort Announcement
          </div>
          <input
            required
            value={annForm.title}
            onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
            placeholder="Announcement headline..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
          />
          <textarea
            required
            rows={3}
            value={annForm.body}
            onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })}
            placeholder="Write guidance, deadline reminders, or drop-in updates..."
            className="w-full p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
          />
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={annForm.pinned}
              onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
              className="accent-[#D94826]"
            />
            Pin to top of Student Dashboard
          </label>
          <button type="submit" className="btn-tactile w-full py-2.5 bg-[#D94826] text-white text-sm">
            Broadcast Announcement
          </button>
        </form>

        <div className="xl:col-span-7 editorial-card p-6 space-y-3">
          <h2 className="font-display text-xl font-bold">Active Announcements ({announcements.length})</h2>
          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {announcements.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{a.title}</span>
                    {Boolean(a.pinned) && (
                      <span className="px-2 py-0.5 rounded bg-[#FBF1DD] text-[#B46E09] font-mono text-[10px] font-bold">
                        PINNED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5D5A53] dark:text-[#C5BEB2] leading-relaxed">{a.body}</p>
                </div>
                <button
                  onClick={() => deleteAnnouncement(a.id)}
                  title="Delete announcement"
                  className="p-1.5 rounded-lg text-[#5D5A53] hover:text-[#D94826]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Forum Facilitation */}
      <div className="editorial-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">Weekly Discussion Facilitation</h2>
          <div className="flex flex-wrap gap-1.5">
            {boards.map((b) => (
              <button
                key={b.weekId}
                onClick={() => setActiveWeek(b.weekId)}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border ${
                  activeWeek === b.weekId
                    ? 'bg-[#2447B3] text-white border-[#2447B3]'
                    : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC]'
                }`}
              >
                W{b.weekNum} ({b.totalPosts})
              </button>
            ))}
          </div>
        </div>

        {currentBoard && (
          <div className="p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm font-semibold">
            Prompt: {currentBoard.prompt}
          </div>
        )}

        <form onSubmit={postLecturerReply} className="space-y-2.5">
          {replyTo && (
            <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#E6EEF9] text-[#2447B3] text-xs font-bold">
              <span>Replying as Lecturer to {replyTo.full_name}</span>
              <button type="button" onClick={() => setReplyTo(null)} className="underline">
                Cancel
              </button>
            </div>
          )}
          <div className="flex gap-2.5">
            <input
              required
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              placeholder="Post an official Lecturer reply or Socratic follow-up question..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
            />
            <button type="submit" className="btn-tactile px-5 py-2.5 bg-[#2447B3] text-white text-xs sm:text-sm">
              <Send className="w-3.5 h-3.5" /> Reply as Lecturer
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {posts.map((p) => {
            const isStaff = p.role === 'instructor' || p.role === 'admin';
            return (
              <div
                key={p.id}
                className={`p-4 rounded-xl border flex items-start justify-between gap-3 ${
                  p.parent_id ? 'ml-6' : ''
                } ${
                  isStaff
                    ? 'bg-[#E6EEF9]/65 dark:bg-[#1E2638] border-[#2447B3]/40'
                    : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold">{p.full_name}</span>
                    <span className="font-mono text-[#1D6B4F]">@{p.nickname}</span>
                    {isStaff && (
                      <span className="px-1.5 py-0.5 rounded bg-[#2447B3] text-white font-mono text-[10px] font-bold">
                        LECTURER
                      </span>
                    )}
                    <span className="font-mono text-[#5D5A53]">{p.created_at?.slice(0, 16)}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{p.body}</p>
                  {!p.parent_id && (
                    <button
                      onClick={() => setReplyTo(p)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#2447B3] hover:underline pt-1"
                    >
                      <Reply className="w-3 h-3" /> Reply to student
                    </button>
                  )}
                </div>
                <button
                  onClick={() => deletePost(p.id)}
                  title="Moderate / delete post"
                  className="p-1.5 rounded-lg text-[#5D5A53] hover:text-[#D94826]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
