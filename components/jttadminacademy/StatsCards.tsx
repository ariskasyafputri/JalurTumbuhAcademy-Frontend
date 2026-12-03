'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Program } from '@/lib/types';

interface RegistrationRow {
  id: number;
  program_type?: 'corporate' | 'bootcamp';
  type?: 'corporate' | 'bootcamp';
  program_id?: number;
  program?: { type?: 'corporate' | 'bootcamp' };
}

interface ComputedStats {
  total: number;
  corporate: number;
  bootcamp: number;
  activePrograms: number;
  totalPrograms: number;
}

export default function StatsCards({ refreshKey }: { refreshKey: number }) {
  const [stats, setStats] = useState<ComputedStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      try {
        const [regRes, progRes] = await Promise.all([
          api<{ data: RegistrationRow[]; total?: number }>('/admin/registrations?limit=1000'),
          api<{ data: Program[] }>('/admin/programs'),
        ]);

        if (cancelled) return;

        const regs = Array.isArray(regRes?.data) ? regRes.data : [];
        const progs = Array.isArray(progRes?.data) ? progRes.data : [];

        const progTypeById = new Map<number, 'corporate' | 'bootcamp'>();
        progs.forEach((p) => progTypeById.set(p.id, p.type));

        let corporate = 0;
        let bootcamp = 0;

        for (const r of regs) {
          const pType =
            r.program_type ||
            r.type ||
            r.program?.type ||
            (typeof r.program_id === 'number' ? progTypeById.get(r.program_id) : undefined);

          if (pType === 'corporate') corporate++;
          else if (pType === 'bootcamp') bootcamp++;
        }

        setStats({
          total: typeof regRes?.total === 'number' && regRes.total > regs.length ? regRes.total : regs.length,
          corporate,
          bootcamp,
          activePrograms: progs.filter((p) => !!p.is_active).length,
          totalPrograms: progs.length,
        });
      } catch {
        try {
          const r = await api<{ data: Record<string, unknown> }>('/admin/stats');
          if (cancelled || !r?.data) return;
          const d = r.data as {
            registrations?: { total?: number; corporate?: number; bootcamp?: number };
            programs?: { active?: number; total?: number };
          };
          setStats({
            total: d.registrations?.total ?? 0,
            corporate: d.registrations?.corporate ?? 0,
            bootcamp: d.registrations?.bootcamp ?? 0,
            activePrograms: d.programs?.active ?? 0,
            totalPrograms: d.programs?.total ?? 0,
          });
        } catch {
          // Biarkan null jika gagal
        }
      }
    }

    loadStats();
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const items = [
    { label: 'Total Pendaftar', value: stats?.total, tone: 'text-slate-900' },
    { label: 'Corporate Training', value: stats?.corporate, tone: 'text-slate-900' },
    { label: 'Bootcamp', value: stats?.bootcamp, tone: 'text-slate-900' },
    {
      label: 'Program Aktif',
      value: stats ? `${stats.activePrograms}/${stats.totalPrograms}` : undefined,
      tone: 'text-brand-blue',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((i) => (
        <div key={i.label} className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-slate-500">{i.label}</p>
          <p className={`mt-1 text-2xl font-extrabold ${i.tone}`}>{i.value ?? '-'}</p>
        </div>
      ))}
    </div>
  );
}