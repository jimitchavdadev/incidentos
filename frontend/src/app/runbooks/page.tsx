'use client';

import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SeverityBadge } from '@/components/Badges';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { RunbookItem, ServiceItem } from '@/lib/types';

export default function RunbooksPage() {
  const { user } = useAuth();
  const [runbooks, setRunbooks] = useState<RunbookItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [title, setTitle] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [stepTitle, setStepTitle] = useState('');
  const [stepCommand, setStepCommand] = useState('');
  const [showForm, setShowForm] = useState(false);

  const loadData = useCallback(async () => {
    const [rbs, svcs] = await Promise.all([
      apiFetch<RunbookItem[]>('/runbooks'),
      apiFetch<ServiceItem[]>('/services'),
    ]);
    setRunbooks(rbs);
    setServices(svcs);
    if (svcs[0]) setServiceId((p) => p || svcs[0].id);
  }, []);

  useEffect(() => {
    if (user) loadData();
  }, [user, loadData]);

  async function createRunbook(e: React.FormEvent) {
    e.preventDefault();
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    await apiFetch('/runbooks', {
      method: 'POST',
      body: JSON.stringify({
        title,
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        serviceId,
        steps: [
          {
            id: 'step-1',
            title: stepTitle || 'Verify service telemetry',
            command: stepCommand || undefined,
            expectedOutcome: 'Baseline latency and error rate confirmed.',
          },
        ],
      }),
    });
    setTitle('');
    setStepTitle('');
    setStepCommand('');
    setShowForm(false);
    loadData();
  }

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Operational Runbooks</h1>
          <p className="text-sm text-slate-400">Executable remediation procedures attached to production services.</p>
        </div>
        {user?.role !== 'VIEWER' && (
          <button type="button" onClick={() => setShowForm((v) => !v)} className="btn-primary">
            <Plus className="h-4 w-4" />
            New Runbook
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={createRunbook} className="panel mb-6 space-y-3 p-5">
          <div className="grid gap-3 md:grid-cols-2">
            <input aria-label="Runbook title" className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Runbook title" required />
            <select aria-label="Service" className="input-field" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
              {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <input aria-label="First step" className="input-field" value={stepTitle} onChange={(e) => setStepTitle(e.target.value)} placeholder="Step 1 description" required />
            <input aria-label="Diagnostic command" className="input-field font-mono" value={stepCommand} onChange={(e) => setStepCommand(e.target.value)} placeholder="Diagnostic command (optional)" />
          </div>
          <button type="submit" className="btn-primary">Save Runbook</button>
        </form>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {runbooks.map((rb) => (
          <article key={rb.id} className="panel p-5">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-amber-400" />
                <h2 className="font-semibold text-white">{rb.title}</h2>
              </div>
              {rb.severityFilter && <SeverityBadge severity={rb.severityFilter} />}
            </div>
            <p className="mb-3 text-xs text-slate-400">{rb.summary || 'Standard remediation procedure'}</p>
            <ol className="space-y-2">
              {rb.steps.map((s, idx) => (
                <li key={s.id} className="rounded border border-slate-800 bg-slate-950/60 p-2.5 text-xs">
                  <p className="font-medium text-slate-200">{idx + 1}. {s.title}</p>
                  {s.command && <code className="mt-1 block font-mono text-[11px] text-amber-300">{s.command}</code>}
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
