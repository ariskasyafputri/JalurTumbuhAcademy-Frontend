'use client';
import { useState } from 'react';
import { LogIn } from 'lucide-react';
import { errMsg } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function LoginCard() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="card">
        <h1 className="text-xl font-extrabold text-brand-dark">Login Admin</h1>
        <p className="mt-1 text-xs text-slate-500">Khusus pengelola Academy. Pendaftar tidak perlu login.</p>
        {error && <div className="alert-error mt-4">{error}</div>}
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn w-full" disabled={loading}>
            <LogIn className="mr-2 h-4 w-4" /> {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  );
}
