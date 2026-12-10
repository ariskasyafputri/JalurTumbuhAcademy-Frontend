'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, GraduationCap, Laptop, RefreshCw } from 'lucide-react';
import { api, errMsg } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { dateID, rp, typeLabel } from '@/lib/format';
import { Registration } from '@/lib/types';
import PublicLoginModal from '@/components/PublicLoginModal';

export default function MyRegistrationsPage() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loginOpen, setLoginOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api<{ data: Registration[] }>('/public/my-registrations');
      setItems(res.data || []);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    load();
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-white shadow-sm" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Masuk Diperlukan</h1>
          <p className="mt-2 text-sm text-slate-600">
            Silakan masuk menggunakan akun Jalur Tumbuh untuk melihat riwayat pendaftaran program kamu.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="btn px-5 py-2.5 text-sm"
            >
              Masuk Akun
            </button>
            <Link href="/" className="btn-outline px-5 py-2.5 text-sm">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
        {loginOpen && <PublicLoginModal onClose={() => setLoginOpen(false)} />}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Riwayat Pendaftaran Saya</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau daftar program Corporate Training dan Bootcamp yang sudah kamu ikuti.
          </p>
        </div>
   
      </div>

      {error && (
        <div className="alert-error mb-6 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button type="button" onClick={load} className="btn-outline px-3 py-1.5 text-xs">
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Coba Lagi
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-brand-blue">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900">Belum ada riwayat pendaftaran</h2>
          <p className="mt-1 text-sm text-slate-500">
            Kamu belum mendaftar pada program pelatihan atau bootcamp apa pun.
          </p>
          <Link href="/" className="btn mt-5 inline-flex px-5 py-2.5 text-sm">
            Lihat Program Academy
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-blue/40 hover:shadow-md sm:flex-row sm:items-center"
            >
              {/* Sisi Kiri */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-brand-blue">
                    {typeLabel[item.program_type]}
                  </span>
                  {item.mode && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                      <Laptop className="h-3 w-3" /> {item.mode}
                    </span>
                  )}
                </div>

                <h2 className="text-base font-bold text-slate-900 sm:text-lg">{item.program_name}</h2>

                {item.notes && (
                  <p className="text-xs text-slate-500">
                    <span className="font-medium text-slate-600">Catatan:</span> {item.notes}
                  </p>
                )}

                <p className="inline-flex items-center gap-1.5 pt-0.5 text-xs text-slate-400">
                  <Calendar className="h-3.5 w-3.5" /> Didaftarkan pada {dateID(item.created_at)}
                </p>
              </div>

              {/* Sisi Kanan */}
              {item.estimated_total != null && (
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <span className="text-xs text-slate-500">Estimasi Biaya</span>
                  <span className="mt-0.5 text-sm font-bold text-brand-blue sm:text-base">
                    {rp(item.estimated_total)}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}