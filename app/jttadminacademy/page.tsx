'use client';
import { useState } from 'react';
import { KeyRound, ListChecks, Package } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import LoginCard from '@/components/jttadminacademy/LoginCard';
import StatsCards from '@/components/jttadminacademy/StatsCards';
import RegistrationsTab from '@/components/jttadminacademy/RegistrationsTab';
import ProgramsTab from '@/components/jttadminacademy/ProgramsTab';
import ChangePasswordModal from '@/components/jttadminacademy/ChangePasswordModal';

export default function AdminPage() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<'registrations' | 'programs'>('registrations');
  const [statsKey, setStatsKey] = useState(0);
  const [pwOpen, setPwOpen] = useState(false);
  const refreshStats = () => setStatsKey((k) => k + 1);

  if (loading) {
    return <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">Memuat...</div>;
  }
  if (!user) return <LoginCard />;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-dark">Panel Admin Academy</h1>
          <p className="text-sm text-slate-500">Kelola data pendaftar dan katalog program.</p>
        </div>
        <button type="button" className="btn-outline" onClick={() => setPwOpen(true)}>
          <KeyRound className="mr-1.5 h-4 w-4" /> Ganti Password
        </button>
      </div>

      <StatsCards refreshKey={statsKey} />

      <div className="grid w-full max-w-md grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {[
          { id: 'registrations', label: 'Pendaftar', icon: ListChecks },
          { id: 'programs', label: 'Program', icon: Package },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as 'registrations' | 'programs')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              tab === t.id ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-600'
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'registrations' ? <RegistrationsTab onChanged={refreshStats} /> : <ProgramsTab onChanged={refreshStats} />}

      {pwOpen && <ChangePasswordModal onClose={() => setPwOpen(false)} />}
    </div>
  );
}
