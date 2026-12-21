import React, { useEffect, useState } from 'react';
import { RefreshCw, Search, ShieldCheck } from 'lucide-react';
import { api } from '../../lib/api';

export function AdminAuditPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [query, setQuery] = useState('');

  const load = (q = query) => {
    api<{ logs: any[] }>(`/api/admin/audit-logs?q=${encodeURIComponent(q)}`)
      .then((d) => setLogs(d.logs || []))
      .catch(() => {});
  };

  useEffect(() => {
    load('');
  }, []);

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#D94826] font-bold mb-1">
            Security & Compliance Telemetry
          </p>
          <h1 className="font-display text-3xl font-bold">Immutable Security Audit Trail</h1>
          <p className="text-sm text-[#5D5A53] dark:text-[#ABA59A] mt-1">
            Tracks authentication events, role assignments, grade publications, announcement updates, and module changes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5D5A53] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                load(e.target.value);
              }}
              placeholder="Filter action, actor, or target..."
              className="pl-9 pr-3.5 py-2 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] text-xs sm:text-sm"
            />
          </div>
          <button
            onClick={() => load(query)}
            className="p-2.5 rounded-xl bg-white dark:bg-[#201E1B] border border-[#DED8CC] hover:border-[#161614]"
            title="Refresh logs"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="editorial-card p-6 overflow-x-auto">
        <div className="flex items-center gap-2 mb-4 text-xs font-mono text-[#1D6B4F] font-bold">
          <ShieldCheck className="w-4 h-4" /> Showing {logs.length} most recent audit records
        </div>

        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b-2 border-[#DED8CC] uppercase text-[#5D5A53]">
              <th className="py-2.5 pr-3">ID</th>
              <th className="py-2.5 pr-3">Timestamp (UTC)</th>
              <th className="py-2.5 pr-3">Actor</th>
              <th className="py-2.5 pr-3">Role</th>
              <th className="py-2.5 pr-3">Action</th>
              <th className="py-2.5 pr-3">Target</th>
              <th className="py-2.5">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEAE0] dark:divide-[#2D2925]">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="py-2.5 pr-3 text-[#5D5A53]">#{l.id}</td>
                <td className="py-2.5 pr-3 text-[#5D5A53]">{l.created_at}</td>
                <td className="py-2.5 pr-3 font-bold">{l.username || 'system'}</td>
                <td className="py-2.5 pr-3">
                  <span className="px-2 py-0.5 rounded bg-[#F6F3EC] dark:bg-[#2A2723] uppercase text-[10px]">
                    {l.role || 'guest'}
                  </span>
                </td>
                <td className="py-2.5 pr-3 font-bold text-[#2447B3]">{l.action}</td>
                <td className="py-2.5 pr-3">{l.target || '—'}</td>
                <td className="py-2.5 text-[#5D5A53] max-w-xs truncate">{l.meta_json}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
