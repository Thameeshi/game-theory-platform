import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Database, Download, HardDrive, ShieldCheck, Users } from 'lucide-react';
import { api } from '../../lib/api';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([api('/api/admin/overview'), api<{ logs: any[] }>('/api/admin/audit-logs')])
      .then(([ov, lg]) => {
        setData(ov);
        setLogs((lg.logs || []).slice(0, 8));
      })
      .catch(() => {});
  }, []);

  if (!data) return <div className="p-6 text-sm text-[#5D5A53]">Loading system console...</div>;

  const roleCount = (role: string) => data.roles.find((r: any) => r.role === role)?.count ?? 0;

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#D94826] font-bold mb-1">
            Platform Administration Console
          </p>
          <h1 className="font-display text-3xl font-bold">System Health, Roles & Infrastructure</h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1">
            Monitor database integrity, active security middleware, role distributions, and audit trails.
          </p>
        </div>

        <a
          href="/api/admin/backup.json"
          className="btn-tactile px-4 py-2.5 bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614] text-xs sm:text-sm"
        >
          <Download className="w-4 h-4" /> Export System Snapshot (.json)
        </a>
      </div>

      {/* 4 System KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          onClick={() => navigate('/admin/users')}
          className="editorial-card editorial-card-interactive p-5 text-left"
        >
          <div className="flex items-center justify-between font-mono text-xs text-[#5D5A53]">
            <span>PROVISIONED ACCOUNTS</span>
            <Users className="w-4 h-4 text-[#2447B3]" />
          </div>
          <div className="font-display text-3xl font-bold mt-2">{data.records.users}</div>
          <div className="text-xs text-[#5D5A53] mt-1">
            {roleCount('student')} Students · {roleCount('instructor')} Lecturers · {roleCount('admin')} Admins
          </div>
        </button>

        <div className="editorial-card p-5">
          <div className="flex items-center justify-between font-mono text-xs text-[#5D5A53]">
            <span>DATABASE ENGINE</span>
            <Database className="w-4 h-4 text-[#1D6B4F]" />
          </div>
          <div className="font-display text-2xl font-bold text-[#1D6B4F] mt-2">SQLite WAL</div>
          <div className="text-xs font-mono text-[#5D5A53] mt-1.5">Size: {data.system.databaseSizeKb} KB on disk</div>
        </div>

        <div className="editorial-card p-5">
          <div className="flex items-center justify-between font-mono text-xs text-[#5D5A53]">
            <span>RUNTIME & UPTIME</span>
            <HardDrive className="w-4 h-4 text-[#D18612]" />
          </div>
          <div className="font-display text-2xl font-bold mt-2">Node {data.system.nodeVersion}</div>
          <div className="text-xs font-mono text-[#5D5A53] mt-1.5">
            Env: {data.system.environment} · Up {Math.max(1, Math.round(data.system.uptimeSeconds / 60))}m
          </div>
        </div>

        <button
          onClick={() => navigate('/admin/audit')}
          className="editorial-card editorial-card-interactive p-5 text-left"
        >
          <div className="flex items-center justify-between font-mono text-xs text-[#5D5A53]">
            <span>SECURITY POSTURE</span>
            <ShieldCheck className="w-4 h-4 text-[#D94826]" />
          </div>
          <div className="font-display text-2xl font-bold text-[#1D6B4F] mt-2">6 Guards Active</div>
          <div className="text-xs text-[#5D5A53] mt-1.5">{data.records.auditLogs} recorded audit events</div>
        </button>
      </div>

      {/* Security Badges */}
      <div className="flex flex-wrap gap-2 text-xs font-mono">
        {[
          'Helmet Content-Security-Policy',
          'HttpOnly + Bearer JWT Sessions',
          'scrypt + timingSafeEqual Hashing',
          'Role-Based Access Control (RBAC)',
          'Zod Schema Input Validation',
          'Express API Rate Limiting',
        ].map((t) => (
          <span key={t} className="px-3 py-1.5 rounded-lg bg-[#E4F2EC] text-[#1D6B4F] font-bold">
            ✓ {t}
          </span>
        ))}
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Database Table Telemetry */}
        <section className="xl:col-span-6 editorial-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#2447B3]" />
            <h2 className="font-display text-xl font-bold">Database Record Telemetry</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              ['Users', data.records.users],
              ['Quiz Attempts', data.records.quizAttempts],
              ['Game Sessions', data.records.gameScores],
              ['Forum Posts', data.records.forumPosts],
              ['Journals', data.records.journals],
              ['Wiki Reports', data.records.wikiReports],
              ['Capstones', data.records.capstones],
              ['Announcements', data.records.announcements],
              ['Audit Events', data.records.auditLogs],
            ].map(([label, count]) => (
              <div
                key={label as string}
                className="p-3.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C]"
              >
                <div className="text-xs text-[#5D5A53]">{label}</div>
                <div className="font-display text-2xl font-bold mt-0.5">{count}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Latest Security Audit Stream */}
        <section className="xl:col-span-6 editorial-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Recent Security Audit Events</h2>
            <button
              onClick={() => navigate('/admin/audit')}
              className="text-xs font-bold text-[#2447B3] hover:underline"
            >
              Full audit log →
            </button>
          </div>
          <div className="space-y-2 font-mono text-xs">
            {logs.length === 0 ? (
              <p className="text-[#5D5A53]">No audit events logged yet.</p>
            ) : (
              logs.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] dark:border-[#35312C]"
                >
                  <div>
                    <strong className="text-[#2447B3]">{l.action}</strong> · <span>{l.target || 'system'}</span>{' '}
                    <span className="text-[#5D5A53]">({l.username || 'system'})</span>
                  </div>
                  <span className="text-[#5D5A53]">{l.created_at?.slice(0, 16)}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
