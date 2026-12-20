'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { ServiceItem, Severity } from '@/lib/types';

interface Props {
  services: ServiceItem[];
  onClose: () => void;
  onIngested: () => void;
}

export function AlertIntakeModal({ services, onClose, onIngested }: Props) {
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('PROMETHEUS');
  const [severity, setSeverity] = useState<Severity>('SEV2');
  const [serviceSlug, setServiceSlug] = useState(services[0]?.slug || 'checkout-api');
  const [description, setDescription] = useState('');
  const [autoEscalate, setAutoEscalate] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiFetch('/alerts/webhook', {
        method: 'POST',
        body: JSON.stringify({ source, title, severity, serviceSlug, description, autoEscalate }),
      });
      onIngested();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to ingest alert');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-label="Ingest Alert Webhook">
      <div className="panel w-full max-w-lg p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Send Webhook Alert Payload</h2>
          <button type="button" onClick={onClose} aria-label="Close modal" className="text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-sm text-rose-300">{error}</p>}
          <div>
            <label htmlFor="al-title" className="mb-1 block text-xs font-medium text-slate-300">Alert Name / Rule</label>
            <input id="al-title" className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., HighKafkaConsumerLag" required />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="al-src" className="mb-1 block text-xs font-medium text-slate-300">Source</label>
              <select id="al-src" className="input-field" value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="PROMETHEUS">Prometheus</option>
                <option value="DATADOG">Datadog</option>
                <option value="PAGERDUTY">PagerDuty</option>
                <option value="CUSTOM">Custom</option>
              </select>
            </div>
            <div>
              <label htmlFor="al-sev" className="mb-1 block text-xs font-medium text-slate-300">Severity</label>
              <select id="al-sev" className="input-field" value={severity} onChange={(e) => setSeverity(e.target.value as Severity)}>
                <option value="SEV1">SEV1</option>
                <option value="SEV2">SEV2</option>
                <option value="SEV3">SEV3</option>
                <option value="SEV4">SEV4</option>
              </select>
            </div>
            <div>
              <label htmlFor="al-svc" className="mb-1 block text-xs font-medium text-slate-300">Service</label>
              <select id="al-svc" className="input-field" value={serviceSlug} onChange={(e) => setServiceSlug(e.target.value)}>
                {services.map((s) => (
                  <option key={s.id} value={s.slug}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="al-desc" className="mb-1 block text-xs font-medium text-slate-300">Alert Payload Details</label>
            <textarea id="al-desc" rows={2} className="input-field" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Threshold exceeded over 5m evaluation window..." />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={autoEscalate} onChange={(e) => setAutoEscalate(e.target.checked)} className="rounded border-slate-600 bg-slate-900" />
            Auto-escalate directly into an active Incident (SEV1 always auto-escalates)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Sending...' : 'Ingest Alert'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
