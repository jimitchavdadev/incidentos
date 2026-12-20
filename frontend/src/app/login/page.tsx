'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Globe } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function LoginPage() {
  const { login, register } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('alex.chen@incidentos.dev');
  const [password, setPassword] = useState('IncidentOS!2026');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password, title);
      }
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#090d16] p-4">
      <div className="panel w-full max-w-md p-7">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-white">IncidentOS</h1>
              <p className="text-xs text-slate-400">Production Incident Command</p>
            </div>
          </div>
          <Link href="/status" className="inline-flex items-center gap-1 text-xs text-amber-400 hover:underline">
            <Globe className="h-3.5 w-3.5" />
            Public Status
          </Link>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-lg bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-md py-1.5 text-xs font-semibold ${mode === 'login' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-md py-1.5 text-xs font-semibold ${mode === 'register' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
          >
            Register Responder
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-300">{error}</p>}
          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-name" className="mb-1 block text-xs text-slate-300">Full Name</label>
                <input id="auth-name" className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="auth-title" className="mb-1 block text-xs text-slate-300">Role Title</label>
                <input id="auth-title" className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Site Reliability Engineer" />
              </div>
            </>
          )}
          <div>
            <label htmlFor="auth-email" className="mb-1 block text-xs text-slate-300">Email</label>
            <input id="auth-email" type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="auth-pass" className="mb-1 block text-xs text-slate-300">Password</label>
            <input id="auth-pass" type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Authenticating...' : mode === 'login' ? 'Enter War Room' : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-400">
          <p className="mb-1.5 font-semibold text-slate-300">Local Seed Accounts (Demo Data)</p>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => { setMode('login'); setEmail('alex.chen@incidentos.dev'); setPassword('IncidentOS!2026'); }} className="rounded bg-slate-800 px-2 py-1 text-[11px] text-amber-300 hover:bg-slate-700">
              Admin (Alex)
            </button>
            <button type="button" onClick={() => { setMode('login'); setEmail('maya.patel@incidentos.dev'); setPassword('IncidentOS!2026'); }} className="rounded bg-slate-800 px-2 py-1 text-[11px] text-sky-300 hover:bg-slate-700">
              Responder (Maya)
            </button>
            <button type="button" onClick={() => { setMode('login'); setEmail('viewer@incidentos.dev'); setPassword('IncidentOS!2026'); }} className="rounded bg-slate-800 px-2 py-1 text-[11px] text-emerald-300 hover:bg-slate-700">
              Viewer (Jordan)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
