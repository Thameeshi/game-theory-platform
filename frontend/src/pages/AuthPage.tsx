import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Layers,
  Lock,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sfx } from '../lib/sfx';

const SYLLABUS_HIGHLIGHTS = [
  { weeks: 'Weeks 1–2', topic: 'Strategic Foundations, Dominance & Pure Nash Equilibrium' },
  { weeks: 'Week 3', topic: 'Mixed Strategies & Unpredictability Under Observation' },
  { weeks: 'Weeks 4–5', topic: 'The Prisoner’s Dilemma, Reputation & Repeated Tournaments' },
  { weeks: 'Week 6', topic: 'Sequential Game Trees, Backward Induction & Credible Threats' },
  { weeks: 'Weeks 7–8', topic: 'Price Competition, Auctions, Standards & Cybersecurity Defense' },
];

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
    <div className="min-h-screen bg-[#F6F3EC] text-[#161614] grid lg:grid-cols-12">
      {/* Left Institutional & Course Overview Panel */}
      <div className="lg:col-span-7 xl:col-span-7 p-8 sm:p-12 xl:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#DED8CC] bg-[#EFEAE0]/65">
        {/* Top University Branding */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#D94826] border-2 border-[#161614] shadow-[0_2px_0_#161614] text-white font-display font-bold text-lg flex items-center justify-center">
              EQ
            </div>
            <div>
              <div className="font-display font-bold text-lg leading-tight">Equilibrium Learning Portal</div>
              <div className="text-xs font-mono text-[#5D5A53]">
                Department of Information Technology & Management
              </div>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-white border border-[#DED8CC] font-mono text-xs font-semibold text-[#1D6B4F]">
            Module IM 2204 · 3.0 Credits
          </span>
        </div>

        {/* Center Academic Course Summary */}
        <div className="my-10 space-y-7 max-w-2xl">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#D94826] font-bold mb-2.5">
              <GraduationCap className="w-4 h-4" />
              B.Sc. (Hons) in Information Technology & Management · Level 2
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-[#161614]">
              Strategic Thinking &{' '}
              <span className="italic font-medium text-[#D94826]">Game Theory</span>
            </h1>
            <p className="mt-4 text-base text-[#4A4741] leading-relaxed">
              An experiential online learning environment designed around active decision-making. Each weekly module
              guides learners from live strategic simulation and guided reflection to formal equilibrium analysis,
              interactive labs, and peer academic discourse.
            </p>
          </div>

          {/* 3 Structured Pillars */}
          <div className="grid sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-2xl bg-white border border-[#DED8CC]">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#1D6B4F] mb-1">
                <BookOpen className="w-3.5 h-3.5" /> 8 WEEKLY MODULES
              </div>
              <p className="text-xs text-[#5D5A53] leading-relaxed">
                Self-paced 3–3.5 hr weekly workload with 48-hour asynchronous game windows & recorded drop-ins.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#DED8CC]">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#2447B3] mb-1">
                <Layers className="w-3.5 h-3.5" /> 5-STAGE PEDAGOGY
              </div>
              <p className="text-xs text-[#5D5A53] leading-relaxed">
                Play → Reflect → Learn → Practice → Discuss, aligned with Kolb’s Cycle, Revised Bloom & SOLO rubrics.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#DED8CC]">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#D94826] mb-1">
                <Users className="w-3.5 h-3.5" /> ROLE-BASED LMS
              </div>
              <p className="text-xs text-[#5D5A53] leading-relaxed">
                Dedicated Student, Lecturer, and System Administrator workspaces with continuous 100% grading.
              </p>
            </div>
          </div>

          {/* Compact Course Syllabus Strip */}
          <div className="p-5 rounded-2xl bg-white border border-[#DED8CC] space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#5D5A53] font-bold">
              <span>Curriculum Structure</span>
              <span>IM 2204 Syllabus</span>
            </div>
            <div className="divide-y divide-[#EFEAE0]">
              {SYLLABUS_HIGHLIGHTS.map((row) => (
                <div key={row.weeks} className="py-2 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs">
                  <span className="font-mono font-bold text-[#1D6B4F] w-24 shrink-0">{row.weeks}</span>
                  <span className="text-[#161614] font-medium">{row.topic}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Institutional Info */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#5D5A53]">
          <span>Faculty of Information Technology · Academic Year 2026</span>
          <span>Module Coordinator: Prof. Thanuja Sandanayake</span>
        </div>
      </div>

      {/* Right Clean Sign-In / Registration Portal */}
      <div className="lg:col-span-5 xl:col-span-5 flex items-center justify-center p-6 sm:p-10 xl:p-14 bg-white">
        <div className="w-full max-w-md space-y-6">
          {/* Mode Switcher Tabs */}
          <div className="p-1 rounded-xl bg-[#F6F3EC] border border-[#DED8CC] grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'login' ? 'bg-[#161614] text-white shadow-xs' : 'text-[#5D5A53] hover:text-[#161614]'
              }`}
            >
              Portal Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'register' ? 'bg-[#161614] text-white shadow-xs' : 'text-[#5D5A53] hover:text-[#161614]'
              }`}
            >
              Student Enrollment
            </button>
          </div>

          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#161614]">
              {mode === 'login' ? 'Sign in to your workspace' : 'Enroll as a new student'}
            </h2>
            <p className="text-sm text-[#5D5A53] mt-1">
              {mode === 'login'
                ? 'Enter your university username or email to access your role-assigned portal.'
                : 'Create your student account for IM 2204 Strategic Thinking & Game Theory.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5D5A53] mb-1.5">
                {mode === 'login' ? 'Institutional Email or Username' : 'Preferred Username'}
              </label>
              <input
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                autoComplete="username"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DED8CC] focus:border-[#161614] focus:bg-white outline-none text-sm transition-colors"
                placeholder={mode === 'login' ? 'e.g. senadheera.22@itm.ac.lk or student' : 'e.g. kavindu22'}
              />
            </div>

            {mode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5D5A53] mb-1.5">
                      Full Name
                    </label>
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      placeholder="Perera K.A."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DED8CC] focus:border-[#161614] focus:bg-white outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5D5A53] mb-1.5">
                      Index Number
                    </label>
                    <input
                      value={indexNumber}
                      onChange={(e) => setIndexNumber(e.target.value)}
                      required
                      placeholder="225140B"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DED8CC] focus:border-[#161614] focus:bg-white outline-none text-sm font-mono"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5D5A53] mb-1.5">
                      University Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="name.22@itm.ac.lk"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DED8CC] focus:border-[#161614] focus:bg-white outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5D5A53] mb-1.5">
                      Leaderboard Alias
                    </label>
                    <input
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="StrategyWolf"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DED8CC] focus:border-[#161614] focus:bg-white outline-none text-sm"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5D5A53] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="••••••••••••"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#F6F3EC] border border-[#DED8CC] focus:border-[#161614] focus:bg-white outline-none text-sm font-mono transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5D5A53] hover:text-[#161614]"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-[#FDECE6] border border-[#D94826] text-[#9A2E14] text-xs font-semibold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn-tactile w-full py-3 bg-[#D94826] hover:bg-[#C23D1E] text-white text-sm"
            >
              <Lock className="w-4 h-4" />
              {busy ? 'Authenticating...' : mode === 'login' ? 'Sign In to Portal' : 'Complete Student Enrollment'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Clean Role-Separated Quick Access for Demonstration / Viva */}
          {mode === 'login' && (
            <div className="pt-5 border-t border-[#DED8CC] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#5D5A53]">
                  Quick Portal Access (Role Portals)
                </span>
                <span className="text-[11px] text-[#5D5A53]">1-click login</span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => quickSignIn('student')}
                  className="p-3 rounded-xl bg-[#F6F3EC] hover:bg-[#E4F2EC] border border-[#DED8CC] hover:border-[#1D6B4F] text-left transition-all group"
                >
                  <div className="flex items-center justify-between text-[#1D6B4F] mb-1">
                    <GraduationCap className="w-4 h-4" />
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-xs font-bold text-[#161614]">Student</div>
                  <div className="text-[10px] font-mono text-[#5D5A53] truncate">225101X</div>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => quickSignIn('instructor')}
                  className="p-3 rounded-xl bg-[#F6F3EC] hover:bg-[#E6EEF9] border border-[#DED8CC] hover:border-[#2447B3] text-left transition-all group"
                >
                  <div className="flex items-center justify-between text-[#2447B3] mb-1">
                    <UserCheck className="w-4 h-4" />
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-xs font-bold text-[#161614]">Lecturer</div>
                  <div className="text-[10px] font-mono text-[#5D5A53] truncate">Coordinator</div>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => quickSignIn('admin')}
                  className="p-3 rounded-xl bg-[#F6F3EC] hover:bg-[#FDECE6] border border-[#DED8CC] hover:border-[#D94826] text-left transition-all group"
                >
                  <div className="flex items-center justify-between text-[#D94826] mb-1">
                    <ShieldCheck className="w-4 h-4" />
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-xs font-bold text-[#161614]">Admin</div>
                  <div className="text-[10px] font-mono text-[#5D5A53] truncate">LMS Ops</div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
