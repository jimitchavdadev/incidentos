'use client';

import { useState } from 'react';
import { Pin, Send } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { TimelineEntryItem } from '@/lib/types';

interface Props {
  incidentId: string;
  entries: TimelineEntryItem[];
  canEdit: boolean;
  onAdded: (entry: TimelineEntryItem) => void;
}

export function IncidentTimeline({ incidentId, entries, canEdit, onAdded }: Props) {
  const [message, setMessage] = useState('');
  const [pinned, setPinned] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    setError('');
    try {
      const created = await apiFetch<TimelineEntryItem>(`/incidents/${incidentId}/timeline`, {
        method: 'POST',
        body: JSON.stringify({ message, kind: 'NOTE', pinned }),
      });
      setMessage('');
      setPinned(false);
      onAdded(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post note');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="panel p-5" aria-label="Incident Timeline">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">Live Timeline</h2>
        <span className="font-mono text-xs text-emerald-400">● Realtime Sync</span>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
        {entries.length === 0 && (
          <p className="text-sm text-slate-500">No timeline events recorded yet.</p>
        )}
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`rounded-lg border p-3 text-sm ${
              entry.pinned
                ? 'border-amber-500/40 bg-amber-500/10'
                : 'border-slate-800 bg-slate-950/70'
            }`}
          >
            <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="font-mono rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                  {entry.kind}
                </span>
                <span className="font-medium text-slate-200">{entry.author?.name ?? 'System'}</span>
                {entry.pinned && <Pin className="h-3 w-3 text-amber-400" />}
              </div>
              <time className="font-mono text-[11px]">
                {new Date(entry.createdAt).toLocaleTimeString()}
              </time>
            </div>
            <p className="text-slate-200">{entry.message}</p>
          </div>
        ))}
      </div>

      {canEdit && (
        <form onSubmit={handleSubmit} className="mt-4 space-y-2 border-t border-slate-800 pt-4">
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <div className="flex gap-2">
            <input
              aria-label="Timeline note"
              className="input-field"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Log investigation finding, hypothesis, or mitigation step..."
            />
            <button type="submit" disabled={sending} className="btn-primary shrink-0">
              <Send className="h-4 w-4" />
              Post
            </button>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-400">
            <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
            Pin as key evidence
          </label>
        </form>
      )}
    </section>
  );
}
