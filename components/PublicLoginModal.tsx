'use client';
import { useState } from 'react';
import { LogIn, X } from 'lucide-react';
import { errMsg } from '@/lib/api';
import { useAuth } from '@/lib/auth';

interface Props {
  onClose: () => void;
  /** Dipanggil setelah login berhasil. Kalau tidak diisi, modal ditutup. */
  onSuccess?: () => void;
  title?: string;
  description?: string;
}

const JOBS_URL = process.env.NEXT_PUBLIC_JOBS_URL;

export default function PublicLoginModal({
  onClose,
  onSuccess,
  title = 'Masuk Akun Jalur Tumbuh',
  description = 'Gunakan email & password akun Jalur Tumbuh Jobs kamu.',
}: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      if (onSuccess) onSuccess();
      else onClose();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-1.5 -mt-1 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className="label">Email</label>
            <input
              type="email"
              className="input"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="label">Password</label>
            <input
              type="password"
              className="input"
              placeholder="Masukkan password akun kamu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn w-full" disabled={loading}>
            <LogIn className="mr-2 h-4 w-4" />
            {loading ? "Memproses..." : "Masuk"}
          </button>

          {JOBS_URL && (
            <p className="text-center text-xs text-slate-500">
              Belum punya akun?{' '}
              <a href={JOBS_URL} target="_blank" rel="noreferrer" className="font-semibold text-brand-blue hover:underline">
                Daftar di Jalur Tumbuh Jobs
              </a>
            </p>
          )}
        </form>
      </div>
    </div>
  );
}