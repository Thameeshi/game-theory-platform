import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  Gamepad2,
  ClipboardCheck,
  MessageSquare,
  Award,
  Users,
  CheckSquare,
  FileSpreadsheet,
  ShieldCheck,
  Settings,
  Activity,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Check,
  ChevronRight,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { sfx } from '../lib/sfx';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, course, progress, logout, toastMsg } = useAuth();
  const { theme, toggleTheme, soundOn, toggleSound } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const roleMeta =
    user.role === 'student'
      ? { label: 'Student Portal', badgeCls: 'bg-[#E4F2EC] text-[#1D6B4F] border-[#1D6B4F]/30', home: '/student/dashboard' }
      : user.role === 'instructor'
      ? { label: 'Lecturer Portal', badgeCls: 'bg-[#E6EEF9] text-[#2447B3] border-[#2447B3]/30', home: '/lecturer/dashboard' }
      : { label: 'Admin Console', badgeCls: 'bg-[#FDECE6] text-[#D94826] border-[#D94826]/30', home: '/admin/dashboard' };

  const navItems: NavItem[] =
    user.role === 'student'
      ? [
          { to: '/student/dashboard', label: 'Overview', icon: LayoutDashboard },
          { to: '/student/modules', label: 'Course Modules', icon: BookOpen, badge: '8 Wks' },
          { to: '/student/simulations', label: 'Simulation Lab', icon: Gamepad2, badge: '10' },
          { to: '/student/assessments', label: 'Assessments', icon: ClipboardCheck },
          { to: '/student/discussions', label: 'Discussions & Gallery', icon: MessageSquare },
          { to: '/student/grades', label: 'Grades & Achievements', icon: Award },
        ]
      : user.role === 'instructor'
      ? [
          { to: '/lecturer/dashboard', label: 'Cohort Overview', icon: LayoutDashboard },
          { to: '/lecturer/modules', label: 'Modules & Drop-Ins', icon: BookOpen },
          { to: '/lecturer/grading', label: 'SOLO Grading Queue', icon: CheckSquare },
          { to: '/lecturer/students', label: 'Student Roster & Grades', icon: Users },
          { to: '/lecturer/discussions', label: 'Forums & Announcements', icon: MessageSquare },
          { to: '/lecturer/assessments', label: 'Question Bank & Pilot', icon: FileSpreadsheet },
        ]
      : [
          { to: '/admin/dashboard', label: 'System Health', icon: Activity },
          { to: '/admin/users', label: 'Users & Access Control', icon: Users },
          { to: '/admin/course', label: 'Module & Grading Policy', icon: Settings },
          { to: '/admin/audit', label: 'Security Audit Trail', icon: ShieldCheck },
        ];

  const weekDoneSteps = (weekId: string) =>
    ['play', 'reflect', 'learn', 'practice', 'discuss'].filter(
      (k) => Boolean(progress?.completedStages[`${weekId}:${k}`])
    ).length;

  const activeNavLabel =
    navItems.find((item) => location.pathname === item.to || location.pathname.startsWith(item.to + '/'))?.label ||
    (location.pathname.startsWith('/student/modules/') ? 'Weekly Lesson Workspace' : 'Workspace');

  const initials = user.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => {
    const isCompact = !isMobile && collapsed;
    return (
      <div className="h-full flex flex-col bg-[#EFEAE0] dark:bg-[#1B1917] border-r border-[#DED8CC] dark:border-[#35312C]">
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#DED8CC] dark:border-[#35312C] shrink-0">
          <button
            onClick={() => {
              navigate(roleMeta.home);
              setMobileOpen(false);
            }}
            className="flex items-center gap-3 min-w-0 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-[#D94826] border border-[#161614] text-white font-display font-bold text-base flex items-center justify-center shrink-0 shadow-[0_2px_0_#161614]">
              EQ
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <div className="font-display font-bold text-sm leading-tight truncate">Equilibrium LMS</div>
                <div className="text-[11px] font-mono text-[#5D5A53] dark:text-[#ABA59A] truncate">
                  {course?.meta.moduleCode || 'IM 2204'} · Game Theory
                </div>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => setCollapsed((v) => !v)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-[#5D5A53] dark:text-[#ABA59A] hover:bg-black/5 dark:hover:bg-white/5"
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Role Indicator */}
        {!isCompact && (
          <div className="px-4 pt-3.5 pb-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold uppercase tracking-wider border ${roleMeta.badgeCls}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              {roleMeta.label}
            </span>
          </div>
        )}

        {/* Primary Role Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
          <nav aria-label="Portal navigation" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to || location.pathname.startsWith(item.to + '/');
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => {
                    sfx.click();
                    setMobileOpen(false);
                  }}
                  title={isCompact ? item.label : undefined}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614] shadow-sm'
                      : 'text-[#45423C] dark:text-[#C5BEB2] hover:bg-[#E4DECFE8] dark:hover:bg-[#282521] hover:text-[#161614] dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </div>
                  {!isCompact && item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                        active
                          ? 'bg-white/20 text-white dark:bg-black/15 dark:text-[#161614]'
                          : 'bg-white/80 dark:bg-[#2A2723] text-[#5D5A53] dark:text-[#ABA59A]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Student Weekly Quick Tree */}
          {user.role === 'student' && !isCompact && course && (
            <div className="pt-2 border-t border-[#DED8CC] dark:border-[#35312C]">
              <div className="px-2 mb-2 flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#5D5A53] dark:text-[#ABA59A] font-semibold">
                <span>Weekly Modules</span>
                <span>{progress?.completion.pct ?? 0}%</span>
              </div>
              <div className="space-y-0.5">
                {course.weeks.map((w) => {
                  const done = weekDoneSteps(w.id);
                  const activeWeek = location.pathname === `/student/modules/${w.num}`;
                  return (
                    <button
                      key={w.id}
                      onClick={() => {
                        sfx.click();
                        navigate(`/student/modules/${w.num}`);
                        setMobileOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors ${
                        activeWeek
                          ? 'bg-white dark:bg-[#2A2723] font-bold text-[#D94826] border border-[#DED8CC] dark:border-[#3B3630]'
                          : 'text-[#5D5A53] dark:text-[#ABA59A] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#161614] dark:hover:text-white'
                      }`}
                    >
                      <span className="truncate">
                        <strong className="font-mono mr-1.5">W{w.num}</strong>
                        {w.shortTag}
                      </span>
                      {done === 5 ? (
                        <span className="w-4 h-4 rounded-full bg-[#1D6B4F] text-white flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] opacity-75 shrink-0">{done}/5</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Lecturer Quick Module Preview Jump */}
          {user.role === 'instructor' && !isCompact && course && (
            <div className="pt-2 border-t border-[#DED8CC] dark:border-[#35312C]">
              <div className="px-2 mb-2 text-[11px] font-mono uppercase tracking-wider text-[#5D5A53] dark:text-[#ABA59A] font-semibold">
                Quick Content Preview
              </div>
              <div className="grid grid-cols-4 gap-1 px-1">
                {course.weeks.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => {
                      navigate(`/lecturer/preview/${w.num}`);
                      setMobileOpen(false);
                    }}
                    title={`Preview Week ${w.num}: ${w.title}`}
                    className={`py-1.5 rounded-lg font-mono text-xs font-bold border transition-colors ${
                      location.pathname === `/lecturer/preview/${w.num}`
                        ? 'bg-[#2447B3] text-white border-[#2447B3]'
                        : 'bg-white dark:bg-[#26231F] border-[#DED8CC] dark:border-[#35312C] hover:border-[#161614]'
                    }`}
                  >
                    W{w.num}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Footer */}
        <div className="p-3 border-t border-[#DED8CC] dark:border-[#35312C] bg-[#EAE4D7]/70 dark:bg-[#161513]/60 shrink-0">
          <div className={`flex items-center ${isCompact ? 'justify-center' : 'justify-between'} gap-2.5`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#161614] dark:bg-[#F4F1EA] text-white dark:text-[#161614] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                {initials}
              </div>
              {!isCompact && (
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{user.fullName}</div>
                  <div className="text-[11px] font-mono text-[#5D5A53] dark:text-[#ABA59A] truncate">
                    {user.indexNumber || `@${user.username}`}
                  </div>
                </div>
              )}
            </div>

            {!isCompact && (
              <button
                onClick={logout}
                title="Sign out"
                className="p-2 rounded-lg bg-white dark:bg-[#26231F] border border-[#DED8CC] dark:border-[#35312C] text-[#5D5A53] hover:text-[#D94826] hover:border-[#D94826] transition-colors shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
          {isCompact && (
            <button
              onClick={logout}
              title="Sign out"
              className="mt-2 w-full p-2 rounded-lg flex items-center justify-center text-[#5D5A53] hover:text-[#D94826]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F6F3EC] dark:bg-[#161513] text-[#161614] dark:text-[#F4F1EA] transition-colors">
      {/* Persistent Desktop Left Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-72'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.18 }}
              className="relative w-72 max-w-[85vw] h-full z-10"
            >
              <SidebarContent isMobile />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Full-Width Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Contextual Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 bg-[#F6F3EC]/95 dark:bg-[#161513]/95 backdrop-blur-md border-b border-[#DED8CC] dark:border-[#35312C] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden w-9 h-9 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] flex items-center justify-center shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="hidden sm:inline font-mono text-xs font-semibold text-[#5D5A53] dark:text-[#ABA59A]">
                {course?.meta.moduleCode || 'IM 2204'} · {course?.meta.moduleName || 'Strategic Thinking & Game Theory'}
              </span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[#5D5A53]" />
              <span className="font-bold truncate">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {user.role === 'student' && progress && (
              <button
                onClick={() => navigate('/student/grades')}
                className="hidden md:inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] text-xs font-mono hover:border-[#161614]"
              >
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#1D6B4F]">
                  <span className="w-2 h-2 rounded-full bg-[#1D6B4F]" />
                  {progress.completion.pct}% Complete
                </span>
                <span className="text-[#DED8CC] dark:text-[#35312C]">|</span>
                <span className="font-bold text-[#2447B3]">Grade: {progress.grade.total}%</span>
              </button>
            )}

            {user.role === 'instructor' && (
              <a
                href="/api/instructor/gradebook.csv"
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] text-xs font-semibold hover:border-[#161614]"
              >
                <Download className="w-3.5 h-3.5 text-[#1D6B4F]" />
                Export Gradebook CSV
              </a>
            )}

            {user.role === 'admin' && (
              <a
                href="/api/admin/backup.json"
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] text-xs font-semibold hover:border-[#161614]"
              >
                <Download className="w-3.5 h-3.5 text-[#D94826]" />
                System Snapshot
              </a>
            )}

            <button
              onClick={() => {
                sfx.click();
                toggleSound();
              }}
              aria-label="Toggle sound effects"
              title={soundOn ? 'Mute UI sounds' : 'Enable UI sounds'}
              className="w-9 h-9 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] flex items-center justify-center text-[#5D5A53] dark:text-[#ABA59A] hover:border-[#161614]"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={() => {
                sfx.click();
                toggleTheme();
              }}
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-9 h-9 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] dark:border-[#35312C] flex items-center justify-center text-[#5D5A53] dark:text-[#ABA59A] hover:border-[#161614]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Full-Width Workspace Content */}
        <main className="flex-1 w-full max-w-[1680px] mx-auto px-4 sm:px-7 lg:px-10 py-6 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614] text-sm font-semibold shadow-lg border border-white/10"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
