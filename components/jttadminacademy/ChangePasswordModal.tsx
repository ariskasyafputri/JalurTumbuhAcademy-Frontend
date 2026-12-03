'use client';
import { useState } from 'react';
import { X } from 'lucide-react';
import { api, errMsg } from '@/lib/api';

export default function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const r = await api<{ message: string }>('/auth/password', { method: 'PATCH', body: { currentPassword, newPassword } });
      setOk(r.message);
      setCurrent('');
      setNew('');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
      <form onSubmit={submit} className="card relative w-full max-w-md space-y-4">
        <button type="button" onClick={onClose} className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Tutup">
          <X className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-extrabold text-slate-900">Ganti Password</h2>
        {error && <div className="alert-error">{error}</div>}
        {ok && <div className="alert-ok">{ok}</div>}
        <div>
          <label className="label">Password Lama</label>
          <input type="password" className="input" value={currentPassword} onChange={(e) => setCurrent(e.target.value)} required />
        </div>
        <div>
          <label className="label">Password Baru</label>
          <input type="password" className="input" minLength={8} placeholder="Minimal 8 karakter" value={newPassword} onChange={(e) => setNew(e.target.value)} required />
        </div>
        <button type="submit" className="btn w-full" disabled={loading}>
          {loading ? 'Menyimpan...' : 'Simpan'}
        </button>
      </form>
    </div>
  );
}
