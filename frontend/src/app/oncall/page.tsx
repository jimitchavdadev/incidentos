'use client';

import { useCallback, useEffect, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { UserSummary } from '@/lib/types';

interface ScheduleItem {
  id: string;
  name: string;
  team: string;
  timezone: string;
  escalationDelayMins: number;
  currentPrimary?: { user: UserSummary } | null;
  currentSecondary?: { user: UserSummary } | null;
  shifts: Array<{
    id: string;
    tier: 'PRIMARY' | 'SECONDARY';
    startsAt: string;
    endsAt: string;
    isOverride: boolean;
    user: UserSummary;
  }>;
}

export default function OncallPage() {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [scheduleId, setScheduleId] = useState('');
  const [userId, setUserId] = useState('');
  const [tier, setTier] = useState<'PRIMARY' | 'SECONDARY'>('PRIMARY');

  const loadData = useCallback(async () => {
    const [sch, usr] = await Promise.all([
      apiFetch<ScheduleItem[]>('/oncall/schedules'),
      apiFetch<UserSummary[]>('/auth/users'),
    ]);
    setSchedules(sch);
    setUsers(usr);
    if (sch[0]) setScheduleId((prev) => prev || sch[0].id);
    if (usr[0]) setUserId((prev) => prev || usr[0].id);
  }, []);

  useEffect(() => {
    if (user) loadData();
  }, [user, loadData]);

  async function addOverride(e: React.FormEvent) {
    e.preventDefault();
    const now = new Date();
    const end = new Date(now.getTime() + 24 * 3600_000);
    await apiFetch('/oncall/shifts', {
      method: 'POST',
      body: JSON.stringify({
        scheduleId,
        userId,
        tier,
        startsAt: now.toISOString(),
        endsAt: end.toISOString(),
        isOverride: true,
      }),
    });
    loadData();
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">On-Call Rota & Escalation Policies</h1>
        <p className="text-sm text-slate-400">Active primary/secondary responders and 24-hour shift overrides.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {schedules.map((sch) => (
          <section key={sch.id} className="panel p-5">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">{sch.name}</h2>
                <p className="text-xs text-slate-400">{sch.team} · Escalate after {sch.escalationDelayMins}m</p>
              </div>
              <CalendarClock className="h-5 w-5 text-amber-400" />
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
                <p className="text-[11px] uppercase text-amber-300">Primary Now</p>
                <p className="mt-1 font-semibold text-white">{sch.currentPrimary?.user.name ?? 'Unassigned'}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <p className="text-[11px] uppercase text-slate-400">Secondary Now</p>
                <p className="mt-1 font-semibold text-slate-200">{sch.currentSecondary?.user.name ?? 'Unassigned'}</p>
              </div>
            </div>

            <div className="space-y-2">
              {sch.shifts.map((sh) => (
                <div key={sh.id} className="flex items-center justify-between rounded border border-slate-800 bg-slate-950/50 px-3 py-2 text-xs">
                  <div>
                    <span className="font-medium text-slate-200">{sh.user.name}</span>
                    {sh.isOverride && <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">OVERRIDE</span>}
                  </div>
                  <span className="font-mono text-slate-400">{sh.tier}</span>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {user?.role !== 'VIEWER' && schedules.length > 0 && (
        <section className="panel mt-6 p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">Schedule 24h Shift Override</h2>
          <form onSubmit={addOverride} className="flex flex-wrap gap-3">
            <select aria-label="Schedule" className="input-field max-w-xs" value={scheduleId} onChange={(e) => setScheduleId(e.target.value)}>
              {schedules.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select aria-label="Responder" className="input-field max-w-xs" value={userId} onChange={(e) => setUserId(e.target.value)}>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            <select aria-label="Tier" className="input-field max-w-[150px]" value={tier} onChange={(e) => setTier(e.target.value as 'PRIMARY' | 'SECONDARY')}>
              <option value="PRIMARY">PRIMARY</option>
              <option value="SECONDARY">SECONDARY</option>
            </select>
            <button type="submit" className="btn-primary">Apply Override</button>
          </form>
        </section>
      )}
    </AppShell>
  );
}
