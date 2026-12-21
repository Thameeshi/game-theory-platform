import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, GraduationCap, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sfx } from '../lib/sfx';

export function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [indexNumber, setIndexNumber] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const quickSignIn = async (role: 'student' | 'instructor' | 'admin') => {
    sfx.click();
    setError('');
    const creds =
      role === 'student'
        ? { id: 'student', pw: 'Student@2026' }
        : role === 'instructor'
        ? { id: 'instructor', pw: 'Teach@2026' }
        : { id: 'admin', pw: 'Admin@2026' };
    setIdentifier(creds.id);
    setPassword(creds.pw);
    setBusy(true);
    try {
      await login(creds.id, creds.pw);
      sfx.success();
    } catch (err: any) {
      sfx.alert();
      setError(err.message || 'Sign in failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(identifier, password);
      } else {
        await register({ username: identifier, email, fullName, nickname, indexNumber, password });
      }
      sfx.success();
    } catch (err: any) {
      sfx.alert();
      setError(err.message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#18181B] grid lg:grid-cols-12">
      {/* Left Calm Academic Brand Panel */}
      <div className="lg:col-span-6 xl:col-span-7 p-8 sm:p-14 xl:p-20 flex flex-col justify-between bg-[#F2EFE8] border-b lg:border-b-0 lg:border-r border-[#E6E2D8]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#D94826] text-white font-display font-bold text-sm flex items-center justify-center">
            EQ
          </div>
          <div>
            <div className="font-display font-bold text-base leading-tight">Equilibrium LMS</div>
            <div className="text-xs text-[#64625B]">Department of Information Technology & Management</div>
          </div>
        </div>

        <div className="my-12 max-w-xl space-y-6">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E6E2D8] text-xs font-semibold text-[#1D6B4F]">
            IM 2204 · B.Sc. (Hons) IT & Management
          </span>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-[#18181B]">
            Strategic Thinking &{' '}
            <span className="text-[#D94826]">Game Theory</span>
          </h1>

          <p className="text-base text-[#52504A] leading-relaxed">
            An interactive 8-week undergraduate course built around experiential simulations, structured reflection,
            guided labs, and continuous SOLO assessment.
          </p>

          <div className="grid grid-cols-3 gap-6 pt-4 border-t border-[#E6E2D8]">
            <div>
              <div className="font-display text-2xl font-bold text-[#18181B]">8 Weeks</div>
              <div className="text-xs text-[#64625B] mt-0.5">Self-paced modules</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-[#18181B]">10 Games</div>
              <div className="text-xs text-[#64625B] mt-0.5">Interactive simulations</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-[#18181B]">3 Portals</div>
              <div className="text-xs text-[#64625B] mt-0.5">Student · Lecturer · Admin</div>
            </div>
          </div>
        </div>

        <div className="text-xs text-[#64625B]">
          Faculty of Information Technology · Coordinator: Prof. Thanuja Sandanayake
        </div>
      </div>

      {/* Right Clean Sign-In Card */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-sm space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#18181B]">
              {mode === 'login' ? 'Sign in to your account' : 'Student registration'}
            </h2>
            <p className="text-sm text-[#64625B] mt-1">
              {mode === 'login'
                ? 'Use your institutional credentials to open your workspace.'
                : 'Enroll in IM 2204 Strategic Thinking & Game Theory.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#4B4943] mb-1.5">
                {mode === 'login' ? 'Email or username' : 'Username'}
              </label>
              <input
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                autoComplete="username"
                placeholder={mode === 'login' ? 'senadheera.22@itm.ac.lk' : 'kavindu22'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E6E2D8] focus:border-[#18181B] focus:bg-white outline-none text-sm transition-colors"
              />
            </div>

            {mode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#4B4943] mb-1.5">Full name</label>
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      placeholder="Perera K.A."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E6E2D8] focus:border-[#18181B] focus:bg-white outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4B4943] mb-1.5">Index number</label>
                    <input
                      value={indexNumber}
                      onChange={(e) => setIndexNumber(e.target.value)}
                      required
                      placeholder="225140B"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E6E2D8] focus:border-[#18181B] focus:bg-white outline-none text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#4B4943] mb-1.5">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="name@itm.ac.lk"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E6E2D8] focus:border-[#18181B] focus:bg-white outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4B4943] mb-1.5">Alias</label>
                    <input
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="NashRunner"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E6E2D8] focus:border-[#18181B] focus:bg-white outline-none text-sm"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#4B4943] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="Enter your password"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E6E2D8] focus:border-[#18181B] focus:bg-white outline-none text-sm transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64625B] hover:text-[#18181B]"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-[#FDECE6] border border-[#D94826]/40 text-[#9A2E14] text-xs font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn-tactile w-full py-2.5 bg-[#D94826] hover:bg-[#C23D1E] text-white text-sm"
            >
              {busy ? 'Signing in...' : mode === 'login' ? 'Sign in' : 'Create account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center text-xs text-[#64625B]">
            {mode === 'login' ? 'New student? ' : 'Already have an account? '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
              className="font-semibold text-[#2447B3] hover:underline"
            >
              {mode === 'login' ? 'Register here' : 'Sign in'}
            </button>
          </div>

          {mode === 'login' && (
            <div className="pt-5 border-t border-[#E6E2D8] space-y-2.5">
              <div className="text-xs text-[#64625B] text-center">Quick demo sign-in by role</div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => quickSignIn('student')}
                  className="py-2 px-2.5 rounded-xl bg-[#F8F6F1] hover:bg-[#E4F2EC] border border-[#E6E2D8] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-[#1D6B4F]" /> Student
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => quickSignIn('instructor')}
                  className="py-2 px-2.5 rounded-xl bg-[#F8F6F1] hover:bg-[#E6EEF9] border border-[#E6E2D8] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <UserCheck className="w-3.5 h-3.5 text-[#2447B3]" /> Lecturer
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => quickSignIn('admin')}
                  className="py-2 px-2.5 rounded-xl bg-[#F8F6F1] hover:bg-[#FDECE6] border border-[#E6E2D8] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D94826]" /> Admin
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
