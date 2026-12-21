import React, { useEffect, useState } from 'react';
import { KeyRound, Search, Trash2, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { sfx } from '../../lib/sfx';
import type { Role, User } from '../../types';

export function AdminUsersPage() {
  const { user: currentAdmin, notify } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all');
  const [query, setQuery] = useState('');
  const [resetId, setResetId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const [form, setForm] = useState({
    username: '',
    email: '',
    fullName: '',
    nickname: '',
    indexNumber: '',
    role: 'student' as Role,
    password: '',
  });

  const load = () => {
    api<{ users: User[] }>('/api/admin/users')
      .then((d) => setUsers(d.users || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/api/admin/users', { method: 'POST', body: JSON.stringify(form) });
      setForm({
        username: '',
        email: '',
        fullName: '',
        nickname: '',
        indexNumber: '',
        role: 'student',
        password: '',
      });
      sfx.success();
      notify('Account provisioned successfully.');
      load();
    } catch (err: any) {
      notify(err.message);
    }
  };

  const updateUser = async (id: number, patch: { role?: Role; isActive?: boolean; newPassword?: string }) => {
    try {
      await api(`/api/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
      sfx.click();
      notify('User account updated.');
      setResetId(null);
      setNewPassword('');
      load();
    } catch (err: any) {
      notify(err.message);
    }
  };

  const deleteUser = async (u: User) => {
    if (!window.confirm(`Permanently delete user @${u.username} (${u.fullName})?`)) return;
    try {
      await api(`/api/admin/users/${u.id}`, { method: 'DELETE' });
      sfx.click();
      notify(`Deleted account @${u.username}`);
      load();
    } catch (err: any) {
      notify(err.message);
    }
  };

  const filtered = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.indexNumber || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-7">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#D94826] font-bold mb-1">
            Identity & Role-Based Access Control
          </p>
          <h1 className="font-display text-3xl font-bold">Users, Roles & Credential Management</h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1">
            Provision Student, Lecturer, and Administrator accounts, reassign roles, reset passwords, or suspend access.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5D5A53] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search accounts..."
              className="pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] text-xs sm:text-sm"
            />
          </div>

          <div className="flex gap-1 p-1 rounded-xl bg-[#EFEAE0] dark:bg-[#201E1B] border border-[#DED8CC]">
            {(
              [
                ['all', `All (${users.length})`],
                ['student', 'Students'],
                ['instructor', 'Lecturers'],
                ['admin', 'Admins'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setRoleFilter(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  roleFilter === id
                    ? 'bg-[#161614] text-white dark:bg-[#F4F1EA] dark:text-[#161614]'
                    : 'text-[#5D5A53]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Accounts Table */}
        <div className="xl:col-span-8 editorial-card p-6 overflow-x-auto space-y-4">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-[#DED8CC] font-mono text-[11px] uppercase text-[#5D5A53]">
                <th className="py-2.5 pr-3">Account</th>
                <th className="py-2.5 pr-3">ID / Index</th>
                <th className="py-2.5 pr-3">Role</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0] dark:divide-[#2D2925]">
              {filtered.map((u) => (
                <React.Fragment key={u.id}>
                  <tr>
                    <td className="py-3 pr-3">
                      <div className="font-bold">{u.fullName}</div>
                      <div className="font-mono text-[11px] text-[#5D5A53]">
                        @{u.username} · {u.email}
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs">{u.indexNumber || '—'}</td>
                    <td className="py-3 pr-3">
                      <select
                        value={u.role}
                        disabled={u.id === currentAdmin?.id}
                        onChange={(e) => updateUser(u.id, { role: e.target.value as Role })}
                        className="px-2.5 py-1 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] font-mono text-xs font-semibold"
                      >
                        <option value="student">student</option>
                        <option value="instructor">instructor (lecturer)</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs font-bold">
                      <span className={u.isActive ? 'text-[#1D6B4F]' : 'text-[#D94826]'}>
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setResetId(resetId === u.id ? null : u.id)}
                          title="Reset password"
                          className="p-1.5 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] hover:border-[#161614]"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={u.id === currentAdmin?.id}
                          onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                          className="px-2.5 py-1 rounded-lg bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-xs font-bold disabled:opacity-40"
                        >
                          {u.isActive ? 'Suspend' : 'Restore'}
                        </button>
                        {u.id !== currentAdmin?.id && (
                          <button
                            onClick={() => deleteUser(u)}
                            title="Delete account"
                            className="p-1.5 rounded-lg text-[#5D5A53] hover:text-[#D94826]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>

                  {resetId === u.id && (
                    <tr>
                      <td colSpan={5} className="pb-3">
                        <div className="p-3 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#2447B3] flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold">New password for @{u.username}:</span>
                          <input
                            type="password"
                            minLength={8}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Min 8 characters..."
                            className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#201E1B] border border-[#DED8CC] font-mono"
                          />
                          <button
                            onClick={() => updateUser(u.id, { newPassword })}
                            disabled={newPassword.length < 8}
                            className="px-3 py-1.5 rounded-lg bg-[#1D6B4F] text-white font-bold disabled:opacity-40"
                          >
                            Save Password
                          </button>
                          <button onClick={() => setResetId(null)} className="underline text-[#5D5A53]">
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Provision New User Form */}
        <form onSubmit={createUser} className="xl:col-span-4 editorial-card p-6 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase font-bold text-[#1D6B4F]">
            <UserPlus className="w-4 h-4" /> Provision New Account
          </div>
          <h2 className="font-display text-xl font-bold">Create Portal User</h2>

          <div className="grid grid-cols-2 gap-2.5">
            <input
              required
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
            />
            <input
              placeholder="Index / Staff ID"
              value={form.indexNumber}
              onChange={(e) => setForm({ ...form, indexNumber: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm font-mono"
            />
          </div>

          <input
            required
            type="email"
            placeholder="Institutional Email (@itm.ac.lk)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
          />
          <input
            required
            placeholder="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              required
              placeholder="Nickname"
              value={form.nickname}
              onChange={(e) => setForm({ ...form, nickname: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm"
            />
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
              className="w-full px-3 py-2 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm font-semibold"
            >
              <option value="student">Student</option>
              <option value="instructor">Lecturer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <input
            required
            type="password"
            minLength={8}
            placeholder="Initial Password (8+ chars)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#F6F3EC] dark:bg-[#2A2723] border border-[#DED8CC] text-sm font-mono"
          />
          <button type="submit" className="btn-tactile w-full py-2.5 bg-[#1D6B4F] text-white text-sm">
            Provision Account
          </button>
        </form>
      </div>
    </div>
  );
}
