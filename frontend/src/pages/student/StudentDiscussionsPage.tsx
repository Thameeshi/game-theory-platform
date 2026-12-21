import React, { useEffect, useState } from 'react';
import { Heart, MessageSquare, Reply, Send, Sparkles, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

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
    try {
      await api(`/api/community/forums/${activeWeek}`, {
        method: 'POST',
        body: JSON.stringify({ body, parentId: replyTo?.id || null }),
      });
      setBody('');
      setReplyTo(null);
      sfx.success();
      loadPosts(activeWeek);
      loadBoards();
      await refreshProgress();
      notify('Discussion post published!');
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
      notify('Added to Equilibrium of the Week Gallery!');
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
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#1D6B4F] font-bold mb-1">
            Collaborative & Social Learning · 10% Course Weight
          </p>
          <h1 className="font-display text-3xl font-bold">Class Discussions & Equilibrium Gallery</h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1 max-w-2xl">
            Contribute to weekly strategic prompts, reply to at least two classmates, and share everyday coordination
            puzzles in the class gallery.
          </p>
        </div>

        <div className="flex gap-1.5 p-1 rounded-xl bg-[#EFEAE0] dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C]">
          <button
            onClick={() => setTab('forums')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
              tab === 'forums'
                ? 'bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614]'
                : 'text-[#5D5A53] dark:text-[#ABA59A]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Weekly Forums (8)
          </button>
          <button
            onClick={() => setTab('gallery')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
              tab === 'gallery'
                ? 'bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614]'
                : 'text-[#5D5A53] dark:text-[#ABA59A]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Equilibrium of the Week
          </button>
        </div>
      </div>

      {tab === 'forums' && (
        <div className="grid xl:grid-cols-12 gap-6 items-start">
          {/* Left 4 Cols: 8 Weekly Boards */}
          <div className="xl:col-span-4 space-y-2.5">
            {boards.map((b) => {
              const active = b.weekId === activeWeek;
              return (
                <button
                  key={b.weekId}
                  onClick={() => setActiveWeek(b.weekId)}
                  className={`w-full p-4 rounded-2xl border text-left transition-all ${
                    active
                      ? 'bg-[#161614] text-white border-[#161614] dark:bg-[#F4F1EA] dark:text-[#161614]'
                      : 'bg-white dark:bg-[#201E1B] border-[#DED8CC] dark:border-[#35312C] hover:border-[#161614]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono mb-1">
                    <span className={active ? 'text-[#FBBF24] font-bold' : 'text-[#D94826] font-bold'}>
                      WEEK {b.weekNum}
                    </span>
                    <span>{b.totalPosts} posts</span>
                  </div>
                  <div className="font-display font-bold text-sm leading-snug">{b.title}</div>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono opacity-80">
                    <span>Your posts: {b.myPosts}</span>
                    {b.staffReplies > 0 && (
                      <span className="inline-flex items-center gap-1 text-[#4ADE80] dark:text-[#1D6B4F] font-bold">
                        <UserCheck className="w-3 h-3" /> Lecturer active
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right 8 Cols: Active Thread Reader & Composer */}
          <div className="xl:col-span-8 editorial-card p-6 space-y-5">
            {currentBoard && (
              <div className="p-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C]">
                <div className="font-mono text-xs uppercase font-bold text-[#D94826] mb-1">
                  Week {currentBoard.weekNum} Discussion Prompt
                </div>
                <p className="text-sm sm:text-base font-semibold leading-relaxed">{currentBoard.prompt}</p>
              </div>
            )}

            <form onSubmit={submitPost} className="space-y-3">
              {replyTo && (
                <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#E6EEF9] text-[#2447B3] text-xs font-semibold">
                  <span>Replying to {replyTo.full_name} (@{replyTo.nickname})</span>
                  <button type="button" onClick={() => setReplyTo(null)} className="underline">
                    Cancel
                  </button>
                </div>
              )}
              <textarea
                rows={3}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={
                  replyTo
                    ? `Write your peer reply to ${replyTo.full_name}...`
                    : 'Share your strategic analysis with the cohort...'
                }
                className="w-full p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] focus:border-[#161614] outline-none text-sm"
              />
              <div className="flex justify-end">
                <button type="submit" className="btn-tactile px-5 py-2.5 bg-[#D94826] text-white text-xs sm:text-sm">
                  <Send className="w-3.5 h-3.5" /> {replyTo ? 'Post Peer Reply' : 'Publish Contribution'}
                </button>
              </div>
            </form>

            <div className="space-y-4 pt-2">
              {rootPosts.length === 0 ? (
                <p className="text-sm text-[#5D5A53]">No posts yet for this week. Start the discussion above!</p>
              ) : (
                rootPosts.map((p) => {
                  const isStaff = p.role === 'instructor' || p.role === 'admin';
                  const children = repliesFor(p.id);
                  return (
                    <div
                      key={p.id}
                      className="p-4 rounded-2xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{p.full_name}</span>
                          <span className="font-mono text-[#1D6B4F]">@{p.nickname}</span>
                          {isStaff && (
                            <span className="px-2 py-0.5 rounded bg-[#2447B3] text-white font-mono text-[10px] font-bold">
                              LECTURER
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[#5D5A53]">{p.created_at?.slice(0, 16)}</span>
                      </div>

                      <p className="text-sm leading-relaxed">{p.body}</p>

                      <div>
                        <button
                          type="button"
                          onClick={() => setReplyTo(p)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#2447B3] hover:underline"
                        >
                          <Reply className="w-3.5 h-3.5" /> Reply to classmate
                        </button>
                      </div>

                      {children.length > 0 && (
                        <div className="pl-4 border-l-2 border-[#DED8CC] dark:border-[#49443C] space-y-2.5 pt-1">
                          {children.map((ch) => {
                            const chStaff = ch.role === 'instructor' || ch.role === 'admin';
                            return (
                              <div
                                key={ch.id}
                                className={`p-3 rounded-xl border text-xs space-y-1 ${
                                  chStaff
                                    ? 'bg-[#E6EEF9]/70 dark:bg-[#1E2638] border-[#2447B3]/40'
                                    : 'bg-white dark:bg-[#201E1B] border-[#DED8CC] dark:border-[#35312C]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold">{ch.full_name}</span>
                                    <span className="font-mono text-[#1D6B4F]">@{ch.nickname}</span>
                                    {chStaff && (
                                      <span className="px-1.5 py-0.5 rounded bg-[#2447B3] text-white font-mono text-[10px] font-bold">
                                        LECTURER
                                      </span>
                                    )}
                                  </div>
                                  <span className="font-mono text-[11px] text-[#5D5A53]">
                                    {ch.created_at?.slice(0, 16)}
                                  </span>
                                </div>
                                <p className="text-xs sm:text-sm leading-relaxed">{ch.body}</p>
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
          </div>
        </div>
      )}

      {tab === 'gallery' && (
        <div className="grid xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 grid sm:grid-cols-2 gap-4">
            {gallery.map((item) => (
              <div key={item.id} className="editorial-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-[#D94826] font-bold">{item.week_id.toUpperCase()} · @{item.nickname}</span>
                    <span className="text-[#5D5A53]">{item.created_at?.slice(0, 10)}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#5D5A53] dark:text-[#C5BEB2] leading-relaxed">
                    {item.scenario}
                  </p>
                  {item.equilibrium_note && (
                    <div className="p-2.5 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] text-xs">
                      <strong className="text-[#1D6B4F]">Equilibrium Insight: </strong>
                      {item.equilibrium_note}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[#DED8CC] dark:border-[#35312C] flex items-center justify-between">
                  <button
                    onClick={() => toggleLike(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      item.liked_by_me
                        ? 'bg-[#FDECE6] border-[#D94826] text-[#D94826]'
                        : 'bg-[#F6F3EC] dark:bg-[#2A2723] border-[#DED8CC] text-[#5D5A53]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${item.liked_by_me ? 'fill-current' : ''}`} />
                    {item.likes} Upvotes
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={submitGallery} className="xl:col-span-4 editorial-card p-6 space-y-3.5">
            <div className="font-mono text-xs uppercase font-bold text-[#2447B3]">Submit Everyday Dilemma</div>
            <h2 className="font-display text-xl font-bold">Share an Equilibrium of the Week</h2>
            <p className="text-xs text-[#5D5A53] dark:text-[#ABA59A]">
              Spot a light-hearted coordination problem in campus life, traffic, or group chats? Post it for the cohort!
            </p>
            <input
              required
              value={gForm.title}
              onChange={(e) => setGForm({ ...gForm, title: e.target.value })}
              placeholder="Catchy title (e.g. Canteen Table Claim)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
            />
            <textarea
              required
              rows={3}
              value={gForm.scenario}
              onChange={(e) => setGForm({ ...gForm, scenario: e.target.value })}
              placeholder="Describe the everyday strategic situation..."
              className="w-full p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
            />
            <input
              value={gForm.equilibriumNote}
              onChange={(e) => setGForm({ ...gForm, equilibriumNote: e.target.value })}
              placeholder="Why is it an equilibrium or dilemma?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
            />
            <button type="submit" className="btn-tactile w-full py-2.5 bg-[#1D6B4F] text-white text-sm">
              Post to Class Gallery
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
