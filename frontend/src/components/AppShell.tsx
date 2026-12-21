import React, { useEffect, useState } from 'react';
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
  FileText,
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
  ChevronRight,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../lib/api';
import { sfx } from '../lib/sfx';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, course, logout, toastMsg } = useAuth();
  const { theme, toggleTheme, soundOn, toggleSound } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingGradeCount, setPendingGradeCount] = useState(0);
  const [pendingChatCount, setPendingChatCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    if (user.role === 'instructor' || user.role === 'admin') {
      api<{ pendingGradingCount?: number; unansweredWeeks?: any[] }>('/api/instructor/analytics')
        .then((d) => {
          setPendingGradeCount(d.pendingGradingCount || 0);
          setPendingChatCount(d.unansweredWeeks?.length || 0);
        })
        .catch(() => {});
    }
  }, [user, location.pathname]);

  if (!user) return null;

  const roleMeta =
    user.role === 'student'
      ? { label: 'Student', dotCls: 'bg-[#1D6B4F]', home: '/student/dashboard' }
      : user.role === 'instructor'
      ? { label: 'Lecturer', dotCls: 'bg-[#2447B3]', home: '/lecturer/dashboard' }
      : { label: 'Admin', dotCls: 'bg-[#D94826]', home: '/admin/dashboard' };

  const navItems: NavItem[] =
    user.role === 'student'
      ? [
          { to: '/student/dashboard', label: 'Home', icon: LayoutDashboard },
          { to: '/student/modules', label: 'My Course', icon: BookOpen },
          { to: '/student/simulations', label: 'Games', icon: Gamepad2 },
          { to: '/student/assessments', label: 'Tasks & Quizzes', icon: ClipboardCheck },
          { to: '/student/discussions', label: 'Class Chat', icon: MessageSquare },
          { to: '/student/notes', label: 'Shared Notes', icon: FileText },
          { to: '/student/grades', label: 'My Grades', icon: Award },
        ]
      : user.role === 'instructor'
      ? [
          { to: '/lecturer/dashboard', label: 'Home', icon: LayoutDashboard },
          { to: '/lecturer/modules', label: 'Course Weeks', icon: BookOpen },
          { to: '/lecturer/grading', label: 'Grade Work', icon: CheckSquare, badge: pendingGradeCount },
          { to: '/lecturer/students', label: 'Students', icon: Users },
          { to: '/lecturer/discussions', label: 'Class Chat', icon: MessageSquare, badge: pendingChatCount },
          { to: '/lecturer/notes', label: 'Shared Notes', icon: FileText },
          { to: '/lecturer/assessments', label: 'Quizzes', icon: FileSpreadsheet },
        ]
      : [
          { to: '/admin/dashboard', label: 'Home', icon: Activity },
          { to: '/admin/users', label: 'Users', icon: Users },
          { to: '/admin/course', label: 'Course Settings', icon: Settings },
          { to: '/admin/audit', label: 'Activity Log', icon: ShieldCheck },
        ];

  const activeNavLabel =
    navItems.find((item) => location.pathname === item.to || location.pathname.startsWith(item.to + '/'))?.label ||
    (location.pathname.startsWith('/student/modules/') ? 'Lesson' : 'Workspace');

  const initials = user.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => {
    const isCompact = !isMobile && collapsed;
    return (
      <div className="h-full flex flex-col bg-[#F2EFE8] dark:bg-[#191816] border-r border-[#E6E2D8] dark:border-[#2D2B27]">
        {/* Clean Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between shrink-0">
          <button
            onClick={() => {
              navigate(roleMeta.home);
              setMobileOpen(false);
            }}
            className="flex items-center gap-2.5 min-w-0 text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-[#D94826] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
              EQ
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <div className="font-display font-bold text-sm leading-tight truncate">Equilibrium</div>
                <div className="text-[11px] text-[#64625B] dark:text-[#A19D94] truncate">
                  {course?.meta.moduleCode || 'IM 2204'} · Game Theory
                </div>
              </div>
            )}
          </button>

          {isMobile ? (
            <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5">
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => setCollapsed((v) => !v)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-[#64625B] dark:text-[#A19D94] hover:bg-black/5 dark:hover:bg-white/5"
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Clean Role Label */}
        {!isCompact && (
          <div className="px-4 pb-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/80 dark:bg-[#252320] border border-[#E6E2D8] dark:border-[#2D2B27] text-xs font-medium text-[#64625B] dark:text-[#C4C0B6]">
              <span className={`w-2 h-2 rounded-full ${roleMeta.dotCls}`} />
              {roleMeta.label} Workspace
            </div>
          </div>
        )}

        {/* Uncluttered Primary Navigation */}
        <nav aria-label="Portal navigation" className="flex-1 px-3 py-2 space-y-1">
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
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#18181B] text-white dark:bg-[#F4F2EC] dark:text-[#18181B]'
                    : 'text-[#4B4943] dark:text-[#B8B4AA] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:text-[#18181B] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isCompact && (
                  <span className="flex-1 flex items-center justify-between gap-2 min-w-0">
                    <span className="truncate">{item.label}</span>
                    {Boolean(item.badge && item.badge > 0) && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                          active
                            ? 'bg-[#D94826] text-white'
                            : 'bg-[#D94826]/12 text-[#D94826]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Clean Bottom Account Footer */}
        <div className="p-3 border-t border-[#E6E2D8] dark:border-[#2D2B27] shrink-0">
          <div className={`flex items-center ${isCompact ? 'justify-center' : 'justify-between'} gap-2.5 px-1`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#18181B] dark:bg-[#F4F2EC] text-white dark:text-[#18181B] font-semibold text-xs flex items-center justify-center shrink-0">
                {initials}
              </div>
              {!isCompact && (
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{user.fullName}</div>
                  <div className="text-[11px] text-[#64625B] dark:text-[#A19D94] truncate">
                    {user.indexNumber || user.email}
                  </div>
                </div>
              )}
            </div>

            {!isCompact && (
              <button
                onClick={logout}
                title="Sign out"
                className="p-1.5 rounded-lg text-[#64625B] hover:text-[#D94826] hover:bg-black/[0.04] transition-colors shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
          {isCompact && (
            <button
              onClick={logout}
              title="Sign out"
              className="mt-2 w-full p-1.5 rounded-lg flex items-center justify-center text-[#64625B] hover:text-[#D94826]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F8F6F1] dark:bg-[#141413] text-[#18181B] dark:text-[#F4F2EC] transition-colors">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/35"
            />
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.16 }}
              className="relative w-64 max-w-[80vw] h-full z-10"
            >
              <SidebarContent isMobile />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Full-Width Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 px-5 sm:px-8 bg-[#F8F6F1]/90 dark:bg-[#141413]/90 backdrop-blur-md border-b border-[#E6E2D8] dark:border-[#2D2B27] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-8 h-8 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] flex items-center justify-center shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="hidden sm:inline text-xs font-medium text-[#64625B] dark:text-[#A19D94]">
              {course?.meta.moduleCode || 'IM 2204'} · {course?.meta.moduleName || 'Strategic Thinking & Game Theory'}
            </span>
            <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[#A19D94]" />
            <span className="text-sm font-semibold truncate">{activeNavLabel}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user.role === 'instructor' && (
              <a
                href="/api/instructor/gradebook.csv"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] text-xs font-medium hover:border-[#18181B]"
              >
                <Download className="w-3.5 h-3.5 text-[#1D6B4F]" />
                Export CSV
              </a>
            )}
            {user.role === 'admin' && (
              <a
                href="/api/admin/backup.json"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] text-xs font-medium hover:border-[#18181B]"
              >
                <Download className="w-3.5 h-3.5 text-[#D94826]" />
                Backup JSON
              </a>
            )}
            <button
              onClick={() => {
                sfx.click();
                toggleSound();
              }}
              aria-label="Toggle sound"
              className="w-8 h-8 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] flex items-center justify-center text-[#64625B] dark:text-[#A19D94] hover:text-[#18181B]"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={() => {
                sfx.click();
                toggleTheme();
              }}
              aria-label="Toggle theme"
              className="w-8 h-8 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E2D8] dark:border-[#2D2B27] flex items-center justify-center text-[#64625B] dark:text-[#A19D94] hover:text-[#18181B]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#18181B] text-white dark:bg-[#F4F2EC] dark:text-[#18181B] text-sm font-medium shadow-lg"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
