import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { sfx } from '../lib/sfx';

export function QuizRunner({ quizId }: { quizId: string }) {
  const { refreshProgress, notify } = useAuth();
  const [data, setData] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    api(`/api/quizzes/${quizId}`)
      .then((d) => {
        setData(d);
        setAnswers({});
        setResult(null);
      })
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, [quizId]);

  if (error) return <div className="p-4 rounded-xl bg-[#FDECE6] text-[#9A2E14] text-sm">{error}</div>;
  if (!data) return <div className="p-4 text-sm text-[#5D5A53]">Loading quiz...</div>;

  const { quiz, attempts, remainingAttempts } = data;
  const allAnswered = Object.keys(answers).length === quiz.questions.length;

  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const ordered = quiz.questions.map((_: any, i: number) => answers[i]);
      const res = await api(`/api/quizzes/${quizId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: ordered }),
      });
      setResult(res);
      sfx.success();
      await refreshProgress();
      notify(`Quiz scored: ${res.score}/${res.total} (${res.pct}%)`);
    } catch (e: any) {
      sfx.alert();
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="editorial-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DED8CC] dark:border-[#35312C]">
        <div>
          <span className="font-mono text-xs uppercase font-bold text-[#2447B3]">
            {quiz.graded ? 'Graded Quiz' : 'Practice / Diagnostic'} · {quiz.timeLimitMin} min
          </span>
          <h3 className="font-display text-xl font-bold mt-0.5">{quiz.title}</h3>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1 rounded-full bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] font-semibold">
            Attempts left: {result ? result.remainingAttempts : remainingAttempts}/{quiz.maxAttempts}
          </span>
          {attempts.length > 0 && (
            <span className="px-3 py-1 rounded-full bg-[#E4F2EC] text-[#1D6B4F] font-bold">
              Best: {Math.max(...attempts.map((a: any) => a.pct))}%
            </span>
          )}
        </div>
      </div>

      {result && (
        <div className="p-4 rounded-2xl bg-[#E4F2EC] border-2 border-[#1D6B4F] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-display text-lg font-bold text-[#1D6B4F]">
              You scored {result.score} / {result.total} ({result.pct}%)
            </div>
            <div className="text-xs text-[#161614]">Saved to your gradebook.</div>
          </div>
          {result.remainingAttempts > 0 && (
            <button onClick={load} className="btn-tactile px-4 py-2 bg-white text-[#161614] text-xs">
              <RotateCcw className="w-3.5 h-3.5" /> Retake (highest counts)
            </button>
          )}
        </div>
      )}

      <div className="space-y-4">
        {quiz.questions.map((item: any, idx: number) => {
          const rev = result?.review?.[idx];
          return (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C] space-y-3"
            >
              <div className="text-sm sm:text-base font-bold">
                <span className="font-mono text-[#D94826] mr-2">Q{idx + 1}.</span>
                {item.q}
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {item.opts.map((opt: string, oi: number) => {
                  const chosen = answers[idx] === oi;
                  let cls = 'bg-white dark:bg-[#201E1B] border-[#DED8CC] dark:border-[#35312C] hover:border-[#161614]';
                  if (rev) {
                    if (oi === rev.correctIndex) cls = 'bg-[#E4F2EC] border-[#1D6B4F] text-[#1D6B4F] font-bold';
                    else if (chosen && !rev.isCorrect) cls = 'bg-[#FDECE6] border-[#D94826] text-[#9A2E14] font-bold';
                  } else if (chosen) {
                    cls = 'bg-[#161614] text-white border-[#161614] dark:bg-[#F4F1EA] dark:text-[#161614] font-bold';
                  }
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={!!result || remainingAttempts === 0}
                      onClick={() => {
                        sfx.click();
                        setAnswers((a) => ({ ...a, [idx]: oi }));
                      }}
                      className={`p-3 rounded-xl border-2 text-left text-sm transition-all ${cls}`}
                    >
                      <span className="font-mono opacity-70 mr-2">{String.fromCharCode(65 + oi)}.</span>
                      {opt}
                    </button>
                  );
                })}
              </div>
              {rev && (
                <div className={`text-xs font-medium flex items-center gap-1.5 ${rev.isCorrect ? 'text-[#1D6B4F]' : 'text-[#D94826]'}`}>
                  {rev.isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                  {rev.feedback}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!result && remainingAttempts > 0 && (
        <button
          disabled={!allAnswered || submitting}
          onClick={submit}
          className="btn-tactile px-6 py-3 bg-[#1D6B4F] hover:bg-[#165840] text-white text-sm"
        >
          {submitting ? 'Checking answers...' : `Submit answers (${Object.keys(answers).length}/${quiz.questions.length})`}
        </button>
      )}
    </div>
  );
}
