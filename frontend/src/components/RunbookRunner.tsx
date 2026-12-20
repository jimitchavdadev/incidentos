'use client';

import { CheckSquare, Square } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { RunbookItem } from '@/lib/types';

interface Props {
  incidentId: string;
  runbooks: RunbookItem[];
  executions: Array<{ runbookId: string; completedStepIds: string[] }>;
  canEdit: boolean;
  onToggled: () => void;
}

export function RunbookRunner({ incidentId, runbooks, executions, canEdit, onToggled }: Props) {
  async function handleToggle(runbookId: string, stepId: string) {
    if (!canEdit) return;
    await apiFetch(`/runbooks/${runbookId}/incidents/${incidentId}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ stepId }),
    });
    onToggled();
  }

  return (
    <section className="panel p-5" aria-label="Incident Runbooks">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">Runbooks</h2>
      {runbooks.length === 0 ? (
        <p className="text-sm text-slate-500">No runbooks matched for this service.</p>
      ) : (
        <div className="space-y-4">
          {runbooks.map((rb) => {
            const exec = executions.find((e) => e.runbookId === rb.id);
            const completed = new Set(exec?.completedStepIds ?? []);
            return (
              <div key={rb.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-100">{rb.title}</h3>
                  <span className="font-mono text-xs text-slate-400">
                    {completed.size}/{rb.steps.length} steps
                  </span>
                </div>
                <div className="space-y-2">
                  {rb.steps.map((step) => {
                    const done = completed.has(step.id);
                    return (
                      <button
                        key={step.id}
                        type="button"
                        disabled={!canEdit}
                        onClick={() => handleToggle(rb.id, step.id)}
                        className="flex w-full items-start gap-2.5 rounded-md border border-slate-800/80 bg-slate-900/70 p-2.5 text-left transition hover:border-slate-700 disabled:cursor-default"
                      >
                        {done ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className={`text-xs font-medium ${done ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                            {step.title}
                          </p>
                          {step.command && (
                            <code className="mt-1 block overflow-x-auto rounded bg-slate-950 px-2 py-1 font-mono text-[11px] text-amber-300">
                              {step.command}
                            </code>
                          )}
                          <p className="mt-1 text-[11px] text-slate-400">Expected: {step.expectedOutcome}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
