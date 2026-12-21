import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Download, ExternalLink, FileSpreadsheet } from 'lucide-react';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';

export function LecturerAssessmentsPage() {
  const [tab, setTab] = useState<'bank' | 'moodle'>('bank');
  const [bank, setBank] = useState<any>(null);
  const [manifest, setManifest] = useState<any>(null);
  const [activeId, setActiveId] = useState<string>('pretest');
  const [hostedOrigin, setHostedOrigin] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.origin : 'https://your-app.onrender.com'
  );
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    api('/api/instructor/question-bank')
      .then((d) => {
        setBank(d);
        if (d.quizzes?.[0]) setActiveId(d.quizzes[0].id);
      })
      .catch(() => {});
    api('/api/moodle/manifest')
      .then(setManifest)
      .catch(() => {});
  }, []);

  const copySnippet = (slug: string, title: string) => {
    const cleanBase = hostedOrigin.trim().replace(/\/$/, '');
    const snippet = `<iframe src="${cleanBase}/embed/game/${slug}" width="100%" height="680" style="border:1px solid #e6e2d8;border-radius:14px;" loading="lazy" title="${title}"></iframe>`;
    navigator.clipboard.writeText(snippet);
    setCopied(slug);
    sfx.click();
    setTimeout(() => setCopied(null), 2000);
  };

  if (!bank) return <div className="p-6 text-sm text-[#64625B]">Loading assessment bank...</div>;

  const activeQuiz = bank.quizzes.find((q: any) => q.id === activeId) || bank.quizzes[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Question Bank & MoodleCloud Export
          </h1>
          <p className="text-sm text-[#64625B] dark:text-[#A19D94] mt-1">
            Inspect all {bank.totalQuestions} validated questions or export directly to MoodleCloud.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27]">
          <button
            onClick={() => setTab('bank')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
              tab === 'bank' ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
            }`}
          >
            Question Bank ({bank.totalQuestions})
          </button>
          <button
            onClick={() => setTab('moodle')}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
              tab === 'moodle' ? 'bg-white dark:bg-[#2A2825] shadow-xs' : 'text-[#64625B]'
            }`}
          >
            MoodleCloud Export
          </button>
        </div>
      </div>

      {tab === 'bank' && (
        <div className="grid xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-4 space-y-2">
            {bank.quizzes.map((q: any) => {
              const active = q.id === activeId;
              return (
                <button
                  key={q.id}
                  onClick={() => setActiveId(q.id)}
                  className={`w-full p-4 rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#F4F2EC] dark:text-[#18181B]'
                      : 'bg-white dark:bg-[#1C1B19] border-[#E6E2D8] dark:border-[#2D2B27] hover:border-[#18181B]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className={active ? 'text-[#FBBF24] font-semibold' : 'text-[#D94826] font-semibold'}>
                      Week {q.weekId.replace('w', '')} · {q.questions.length} Qs
                    </span>
                    <span className="opacity-75">{q.totalAttempts} attempts</span>
                  </div>
                  <div className="font-semibold text-sm">{q.title}</div>
                  <div className="mt-1 flex items-center justify-between text-xs opacity-75">
                    <span>{q.graded ? `Graded · ${q.maxAttempts}x` : 'Diagnostic'}</span>
                    <span>Mean: {q.classAvgPct !== null ? `${q.classAvgPct}%` : '—'}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {activeQuiz && (
            <div className="xl:col-span-8 editorial-card p-6 space-y-5">
              <div className="flex items-center gap-2.5 pb-4 border-b border-[#E6E2D8] dark:border-[#2D2B27]">
                <FileSpreadsheet className="w-5 h-5 text-[#2447B3]" />
                <div>
                  <h2 className="font-display text-lg font-bold">{activeQuiz.title}</h2>
                  <div className="text-xs text-[#64625B]">
                    {activeQuiz.questions.length} items · {activeQuiz.timeLimitMin} min limit · Cohort mean:{' '}
                    {activeQuiz.classAvgPct !== null ? `${activeQuiz.classAvgPct}%` : 'No attempts yet'}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {activeQuiz.questions.map((item: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] dark:border-[#2D2B27] space-y-2.5"
                  >
                    <div className="text-sm font-semibold">
                      <span className="text-[#D94826] mr-1.5">Q{idx + 1}.</span>
                      {item.q}
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {item.opts.map((opt: string, oi: number) => {
                        const isAns = oi === item.ans;
                        return (
                          <div
                            key={oi}
                            className={`p-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                              isAns
                                ? 'bg-[#E4F2EC] border-[#1D6B4F] text-[#1D6B4F] font-semibold'
                                : 'bg-white dark:bg-[#1C1B19] border-[#E6E2D8] dark:border-[#2D2B27]'
                            }`}
                          >
                            <span>
                              <strong className="mr-1.5">{String.fromCharCode(65 + oi)}.</strong>
                              {opt}
                            </span>
                            {isAns && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                          </div>
                        );
                      })}
                    </div>
                    <div className="text-xs text-[#64625B] pt-1">
                      <strong className="text-[#2447B3]">Feedback: </strong>
                      {item.fb}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'moodle' && (
        <div className="space-y-6">
          {/* Clean 3-Step MoodleCloud Integration Card */}
          <div className="editorial-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold">Connect to MoodleCloud</h2>
                <p className="text-sm text-[#64625B] mt-0.5">
                  Import all 74 questions in one file and embed any of the 10 HTML5 simulations inside MoodleCloud
                  Pages or Labels.
                </p>
              </div>
              <a
                href="/api/moodle/question-bank.xml"
                download
                className="btn-tactile px-4 py-2.5 bg-[#D94826] hover:bg-[#C23D1E] text-white text-sm"
              >
                <Download className="w-4 h-4" /> Download Moodle XML (74 Qs)
              </a>
            </div>

            <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-[#E6E2D8] dark:border-[#2D2B27]">
              <div className="p-4 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] space-y-1">
                <div className="text-xs font-semibold text-[#D94826]">Step 1 · Host App</div>
                <p className="text-xs text-[#64625B] leading-relaxed">
                  Deploy this app on Render or Railway to get a public HTTPS URL (MoodleCloud requires HTTPS iframes).
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] space-y-1">
                <div className="text-xs font-semibold text-[#1D6B4F]">Step 2 · Import Quizzes</div>
                <p className="text-xs text-[#64625B] leading-relaxed">
                  In MoodleCloud open <strong>Question Bank → Import → Moodle XML format</strong> and upload the XML
                  file above.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] space-y-1">
                <div className="text-xs font-semibold text-[#2447B3]">Step 3 · Embed Simulations</div>
                <p className="text-xs text-[#64625B] leading-relaxed">
                  In MoodleCloud add a <strong>Page</strong> (HTML view) and paste any game’s embed snippet below.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              <label className="text-xs font-semibold text-[#64625B] shrink-0">Hosted Embed Base URL:</label>
              <input
                value={hostedOrigin}
                onChange={(e) => setHostedOrigin(e.target.value)}
                placeholder="https://equilibrium-lms.onrender.com"
                className="flex-1 max-w-md px-3.5 py-2 rounded-xl bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] text-xs font-mono"
              />
            </div>
          </div>

          {/* 10 Embeddable Game Cards */}
          <div className="grid md:grid-cols-2 gap-4">
            {(manifest?.embeddableGames || []).map((g: any) => (
              <div key={g.slug} className="editorial-card p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#1D6B4F]">
                    Week {g.week} · {g.duration}
                  </div>
                  <div className="font-semibold text-sm truncate mt-0.5">{g.title}</div>
                  <div className="text-[11px] font-mono text-[#64625B] truncate mt-0.5">
                    /embed/game/{g.slug}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`/embed/game/${g.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Preview standalone embed"
                    className="p-2 rounded-lg bg-[#F8F6F1] dark:bg-[#252320] border border-[#E6E2D8] hover:border-[#18181B]"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => copySnippet(g.slug, g.title)}
                    className="px-3 py-2 rounded-lg bg-[#18181B] text-white dark:bg-[#F4F2EC] dark:text-[#18181B] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    {copied === g.slug ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied === g.slug ? 'Copied' : 'Copy iframe'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
