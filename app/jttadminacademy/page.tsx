'use client';
import { useState } from 'react';
import { KeyRound, ShieldAlert, Users, Layers } from 'lucide-react';
import ChangePasswordModal from '@/components/jttadminacademy/ChangePasswordModal';
import LoginCard from '@/components/jttadminacademy/LoginCard';
import ProgramsTab from '@/components/jttadminacademy/ProgramsTab';
import RegistrationsTab from '@/components/jttadminacademy/RegistrationsTab';
import StatsCards from '@/components/jttadminacademy/StatsCards';
import { useAuth } from '@/lib/auth';

export default function AdminPage() {
  const { user, loading, logout } = useAuth();
  const [tab, setTab] = useState<'registrations' | 'programs'>('registrations');
  const [pwOpen, setPwOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-slate-500">Memuat...</div>;
  }
  if (!user) {
    return (
      <div className="mx-auto max-w-6xl px-4">
        <LoginCard />
      </div>
    );
  }
  if (user.role !== 'admin' && user.role !== 'super_admin') {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="card p-6 text-center sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-extrabold text-slate-900">Akses Ditolak</h1>
          <p className="mt-1.5 text-xs text-slate-600">
            Akun <span className="font-semibold">{user.email}</span> tidak memiliki izin mengakses halaman admin Academy.
          </p>
          <button type="button" onClick={logout} className="btn mt-5 w-full">
            Keluar & Ganti Akun Admin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Dashboard Admin</h1>
          <p className="mt-0.5 text-sm text-slate-500">Kelola data pendaftar dan daftar program Jalur Tumbuh Academy.</p>
        </div>
        <button type="button" onClick={() => setPwOpen(true)} className="btn-outline">
          <KeyRound className="mr-1.5 h-4 w-4" /> Ubah Password
        </button>
      </div>

      <StatsCards refreshKey={refreshKey} />

      <div className="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab('registrations')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            tab === 'registrations'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="h-4 w-4" /> Pendaftar
        </button>
        <button
          type="button"
          onClick={() => setTab('programs')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            tab === 'programs'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="h-4 w-4" /> Program
        </button>
      </div>

      {tab === 'registrations' ? (
        <RegistrationsTab onChanged={() => setRefreshKey((k) => k + 1)} />
      ) : (
        <ProgramsTab onChanged={() => setRefreshKey((k) => k + 1)} />
      )}

      {pwOpen && <ChangePasswordModal onClose={() => setPwOpen(false)} />}
    </div>
  );
}