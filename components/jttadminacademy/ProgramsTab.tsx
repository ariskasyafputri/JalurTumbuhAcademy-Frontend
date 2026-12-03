'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api, errMsg, qs } from '@/lib/api';
import { rp, typeLabel } from '@/lib/format';
import { Meta, Program, ProgramType } from '@/lib/types';
import Pagination from '@/components/Pagination';

const LIMIT = 10;

export default function ProgramsTab({ onChanged }: { onChanged: () => void }) {
  const [rows, setRows] = useState<Program[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Program | 'new' | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api<{ data: Program[]; meta?: Meta }>(
        '/admin/programs' + qs({ q, type, page, limit: LIMIT })
      );
      setRows(r.data);
      setMeta(r.meta ?? null);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [q, type, page]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  // Jika backend sudah mem-paginate (meta ada), pakai langsung; jika belum, slice 10 baris di frontend
  const isServerPaginated = meta != null && typeof meta.totalPages === 'number';

  const displayedRows = useMemo(() => {
    if (isServerPaginated) return rows;
    const start = (page - 1) * LIMIT;
    return rows.slice(start, start + LIMIT);
  }, [rows, page, isServerPaginated]);

  const effectiveMeta: Meta | null = useMemo(() => {
    if (isServerPaginated) return meta;
    if (rows.length <= LIMIT) return null;
    return {
      page,
      limit: LIMIT,
      total: rows.length,
      totalPages: Math.ceil(rows.length / LIMIT),
    };
  }, [isServerPaginated, meta, rows.length, page]);

  const resetPage = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  const toggleActive = async (p: Program) => {
    try {
      await api(`/admin/programs/${p.id}`, { method: 'PATCH', body: { isActive: !p.is_active } });
      onChanged();
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const remove = async (p: Program) => {
    const warn = p.total_registrations ? `\n${p.total_registrations} data pendaftar tetap tersimpan.` : '';
    if (!confirm(`Hapus program "${p.name}"?${warn}`)) return;
    try {
      await api(`/admin/programs/${p.id}`, { method: 'DELETE' });
      onChanged();
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-4 sm:p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Cari nama program / kategori..."
            value={q}
            onChange={(e) => resetPage(setQ)(e.target.value)}
          />
        </div>
        <select className="input w-auto" value={type} onChange={(e) => resetPage(setType)(e.target.value)}>
          <option value="">Semua jenis</option>
          <option value="corporate">Corporate Training</option>
          <option value="bootcamp">Bootcamp</option>
        </select>
        <button type="button" className="btn" onClick={() => setEditing('new')}>
          <Plus className="mr-1.5 h-4 w-4" /> Tambah Program
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="card overflow-hidden p-0 sm:p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className="th w-12">No.</th>
                <th className="th">Program</th>
                <th className="th">Jenis</th>
                <th className="th">Durasi</th>
                <th className="th">Harga</th>
                <th className="th">Pendaftar</th>
                <th className="th">Tampil</th>
                <th className="th text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="td py-10 text-center text-slate-500">
                    Memuat data...
                  </td>
                </tr>
              ) : displayedRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="td py-10 text-center text-slate-500">
                    Belum ada program.
                  </td>
                </tr>
              ) : (
                displayedRows.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="td whitespace-nowrap text-xs font-semibold text-slate-500">
                      {(page - 1) * LIMIT + idx + 1}.
                    </td>
                    <td className="td">
                      <p className="font-semibold text-slate-900">{p.name}</p>
                      {p.category && <p className="text-xs text-slate-500">{p.category}</p>}
                    </td>
                    <td className="td text-xs">{typeLabel[p.type]}</td>
                    <td className="td text-xs">
                      {p.duration_hours} jam{p.final_project_hours ? ` + ${p.final_project_hours} jam final project` : ''}
                    </td>
                    <td className="td text-xs">
                      {p.type === 'corporate' ? (
                        <span className="font-semibold">{rp(p.price_per_hour)} / jam</span>
                      ) : (
                        <span>
                          <span className="font-semibold">Offline {rp(p.price_offline)}</span>
                          <br />
                          <span className="font-semibold">Online {rp(p.price_online)}</span>
                        </span>
                      )}
                    </td>
                    <td className="td text-xs">{p.total_registrations ?? 0}</td>
                    <td className="td">
                      <button
                        type="button"
                        onClick={() => toggleActive(p)}
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          p.is_active ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-100 text-slate-500'
                        }`}
                      >
                        {p.is_active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="td">
                      <div className="flex justify-end gap-2">
                        <button type="button" className="btn-outline px-2.5 py-1.5 text-xs" onClick={() => setEditing(p)}>
                          <Pencil className="mr-1 h-3.5 w-3.5" /> Edit
                        </button>
                        <button type="button" className="btn-danger" onClick={() => remove(p)} aria-label="Hapus">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination meta={effectiveMeta} onPage={setPage} />

      {editing && (
        <ProgramForm
          program={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            onChanged();
            load();
          }}
        />
      )}
    </div>
  );
}

const numOrNull = (v: string) => (v.trim() === '' ? null : Number(v));

function ProgramForm({ program, onClose, onSaved }: { program: Program | null; onClose: () => void; onSaved: () => void }) {
  const [type, setType] = useState<ProgramType>(program?.type ?? 'corporate');
  const [category, setCategory] = useState(program?.category ?? '');
  const [name, setName] = useState(program?.name ?? '');
  const [description, setDescription] = useState(program?.description ?? '');
  const [duration, setDuration] = useState(String(program?.duration_hours ?? ''));
  const [pricePerHour, setPricePerHour] = useState(String(program?.price_per_hour ?? ''));
  const [finalHours, setFinalHours] = useState(String(program?.final_project_hours ?? ''));
  const [priceOffline, setPriceOffline] = useState(String(program?.price_offline ?? ''));
  const [priceOnline, setPriceOnline] = useState(String(program?.price_online ?? ''));
  const [sortOrder, setSortOrder] = useState(String(program?.sort_order ?? 0));
  const [isActive, setIsActive] = useState(program ? !!program.is_active : true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const body = {
      type,
      category: category || null,
      name,
      description: description || null,
      durationHours: Number(duration),
      pricePerHour: type === 'corporate' ? numOrNull(pricePerHour) : null,
      finalProjectHours: type === 'bootcamp' ? numOrNull(finalHours) : null,
      priceOffline: type === 'bootcamp' ? numOrNull(priceOffline) : null,
      priceOnline: type === 'bootcamp' ? numOrNull(priceOnline) : null,
      sortOrder: Number(sortOrder) || 0,
      isActive,
    };
    try {
      if (program) await api(`/admin/programs/${program.id}`, { method: 'PATCH', body });
      else await api('/admin/programs', { method: 'POST', body });
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center">
      <form onSubmit={submit} className="card relative my-4 w-full max-w-xl space-y-4">
        <button type="button" onClick={onClose} className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Tutup">
          <X className="h-5 w-5" />
        </button>
        <h2 className="pr-8 text-lg font-extrabold text-slate-900">{program ? 'Edit Program' : 'Tambah Program'}</h2>
        {error && <div className="alert-error">{error}</div>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Jenis *</label>
            <select className="input" value={type} onChange={(e) => setType(e.target.value as ProgramType)}>
              <option value="corporate">Corporate Training</option>
              <option value="bootcamp">Bootcamp</option>
            </select>
          </div>
          {type === 'corporate' && (
            <div>
              <label className="label">Kategori</label>
              <input className="input" placeholder="Mis. Networking" value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
          )}
        </div>

        <div>
          <label className="label">Nama Program *</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
        </div>
        <div>
          <label className="label">Deskripsi (opsional)</label>
          <textarea className="input min-h-[70px]" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">{type === 'bootcamp' ? 'Durasi Teori & Praktik (jam) *' : 'Durasi (jam) *'}</label>
            <input className="input" type="number" min={1} value={duration} onChange={(e) => setDuration(e.target.value)} required />
          </div>
          {type === 'corporate' ? (
            <div>
              <label className="label">Biaya per Jam (Rp) *</label>
              <input className="input" type="number" min={0} value={pricePerHour} onChange={(e) => setPricePerHour(e.target.value)} required />
            </div>
          ) : (
            <div>
              <label className="label">Final Project (jam)</label>
              <input className="input" type="number" min={0} value={finalHours} onChange={(e) => setFinalHours(e.target.value)} />
            </div>
          )}
        </div>

        {type === 'bootcamp' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Biaya Offline (Rp) *</label>
              <input className="input" type="number" min={0} value={priceOffline} onChange={(e) => setPriceOffline(e.target.value)} required />
            </div>
            <div>
              <label className="label">Biaya Online (Rp) *</label>
              <input className="input" type="number" min={0} value={priceOnline} onChange={(e) => setPriceOnline(e.target.value)} required />
            </div>
          </div>
        )}

        <div className="grid items-end gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Urutan tampil</label>
            <input className="input" type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 pb-2.5 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
            Tampilkan di halaman awal
          </label>
        </div>

        <button type="submit" className="btn w-full" disabled={saving}>
          {saving ? 'Menyimpan...' : 'Simpan Program'}
        </button>
      </form>
    </div>
  );
}