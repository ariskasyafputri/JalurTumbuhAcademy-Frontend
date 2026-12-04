'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, Mail, MessageCircle, Search, Trash2, X } from 'lucide-react';
import { api, errMsg, qs } from '@/lib/api';
import { dateTimeID, rp, typeLabel, whatsappLink } from '@/lib/format';
import { Meta, Registration } from '@/lib/types';
import Pagination from '@/components/Pagination';

const gmailComposeLink = (reg: Registration) => {
  const subject = encodeURIComponent(`Konfirmasi Pendaftaran ${reg.program_name} - Jalurtumbuh Academy`);
  const body = encodeURIComponent(
    `Halo ${reg.full_name},\n\nTerima kasih telah mendaftar pada program ${reg.program_name} (${typeLabel[reg.program_type]}) di Jalurtumbuh Academy.\n\n`
  );
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(reg.email)}&su=${subject}&body=${body}`;
};

function renderProgramPrice(r: Registration) {
  if (r.program_type === 'corporate') {
    const total =
      r.estimated_total ??
      (r.price_per_hour != null && r.duration_hours != null ? r.price_per_hour * r.duration_hours : r.price_per_hour);
    return <span className="font-semibold text-slate-800">{rp(total)}</span>;
  }

  // Bootcamp
  if (r.mode === 'offline') {
    const harga = r.estimated_total ?? r.price_offline;
    return <span className="font-semibold text-slate-800">Offline {rp(harga)}</span>;
  }
  if (r.mode === 'online') {
    const harga = r.estimated_total ?? r.price_online;
    return <span className="font-semibold text-slate-800">Online {rp(harga)}</span>;
  }
  if (r.price_offline != null || r.price_online != null) {
    return (
      <span className="text-slate-800">
        <span className="font-semibold">Offline {rp(r.price_offline)}</span>
        <br />
        <span className="font-semibold">Online {rp(r.price_online)}</span>
      </span>
    );
  }
  return <span className="font-semibold text-slate-800">{rp(r.estimated_total)}</span>;
}

export default function RegistrationsTab({ onChanged }: { onChanged: () => void }) {
  const [rows, setRows] = useState<Registration[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState<Registration | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api<{ data: Registration[]; meta: Meta }>('/admin/registrations' + qs({ q, type, page, limit: 10 }));
      setRows(r.data);
      setMeta(r.meta);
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

  const filteredRows = useMemo(() => {
    const keyword = q.trim().toLowerCase();
    if (!keyword) return rows;
    return rows.filter(
      (r) =>
        r.full_name.toLowerCase().includes(keyword) ||
        r.program_name.toLowerCase().includes(keyword)
    );
  }, [rows, q]);

  const replaceRow = (r: Registration) => setRows((prev) => prev.map((x) => (x.id === r.id ? r : x)));

  const remove = async (r: Registration) => {
    if (!confirm(`Hapus pendaftaran dari ${r.full_name}?`)) return;
    try {
      await api(`/admin/registrations/${r.id}`, { method: 'DELETE' });
      onChanged();
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const resetPage = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-4 sm:p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Cari nama atau program..."
            value={q}
            onChange={(e) => resetPage(setQ)(e.target.value)}
          />
        </div>
        <select className="input w-auto" value={type} onChange={(e) => resetPage(setType)(e.target.value)}>
          <option value="">Semua jenis</option>
          <option value="corporate">Corporate Training</option>
          <option value="bootcamp">Bootcamp</option>
        </select>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="card overflow-hidden p-0 sm:p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className="th w-12">No.</th>
                <th className="th">Tanggal</th>
                <th className="th">Pendaftar</th>
                <th className="th">Program</th>
                <th className="th">Harga</th>
                <th className="th text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="td py-10 text-center text-slate-500">
                    Memuat data...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="td py-10 text-center text-slate-500">
                    Belum ada data pendaftar.
                  </td>
                </tr>
              ) : (
                filteredRows.map((r, idx) => (
                  <tr key={r.id} className="align-top hover:bg-slate-50/50">
                    <td className="td whitespace-nowrap text-xs font-semibold text-slate-500">
                      {(page - 1) * 10 + idx + 1}.
                    </td>
                    <td className="td whitespace-nowrap text-xs text-slate-500">{dateTimeID(r.created_at)}</td>
                    <td className="td">
                      <p className="font-semibold text-slate-900">{r.full_name}</p>
                      <div className="mt-0.5 flex flex-col gap-0.5">
                        <a
                          href={gmailComposeLink(r)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-brand-blue hover:underline"
                        >
                          <Mail className="h-3 w-3" /> {r.email}
                        </a>
                        <a
                          href={whatsappLink(r.phone)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:underline"
                        >
                          <MessageCircle className="h-3 w-3" /> {r.phone}
                        </a>
                      </div>
                    </td>
                    <td className="td">
                      <p className="font-semibold text-slate-800">{r.program_name}</p>
                      <p className="text-xs text-slate-500">{typeLabel[r.program_type]}</p>
                    </td>
                    <td className="td whitespace-nowrap text-xs">{renderProgramPrice(r)}</td>
                    <td className="td">
                      <div className="flex justify-end gap-2">
                        <button type="button" className="btn-outline px-2.5 py-1.5 text-xs" onClick={() => setDetail(r)}>
                          <Eye className="mr-1 h-3.5 w-3.5" /> Detail
                        </button>
                        <button type="button" className="btn-danger" onClick={() => remove(r)} aria-label="Hapus">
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

      <Pagination meta={meta} onPage={setPage} />

      {detail && (
        <DetailModal
          reg={detail}
          onClose={() => setDetail(null)}
          onSaved={(r) => {
            replaceRow(r);
            setDetail(r);
            onChanged();
          }}
        />
      )}
    </div>
  );
}

function DetailModal({ reg, onClose, onSaved }: { reg: Registration; onClose: () => void; onSaved: (r: Registration) => void }) {
  const [notes, setNotes] = useState(reg.admin_notes ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState(false);

  const save = async () => {
    setSaving(true);
    setError('');
    setOk(false);
    try {
      const res = await api<{ data: Registration }>(`/admin/registrations/${reg.id}`, {
        method: 'PATCH',
        body: { adminNotes: notes },
      });
      onSaved(res.data);
      setOk(true);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div className="grid grid-cols-3 gap-3 py-2 text-sm">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="col-span-2 text-slate-800">{value || '-'}</dd>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center">
      <div className="card relative my-4 w-full max-w-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          aria-label="Tutup"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="pr-8">
          <h2 className="text-lg font-extrabold text-slate-900">{reg.full_name}</h2>
          <p className="text-xs text-slate-500">Masuk {dateTimeID(reg.created_at)}</p>
        </div>

        <dl className="mt-3 divide-y divide-slate-100">
          <Row label="Program" value={`${reg.program_name} (${typeLabel[reg.program_type]})`} />
          <Row
            label="Email"
            value={
              <a
                className="inline-flex items-center gap-1.5 font-medium text-brand-blue hover:underline"
                href={gmailComposeLink(reg)}
                target="_blank"
                rel="noreferrer"
              >
                <Mail className="h-3.5 w-3.5" /> {reg.email}
              </a>
            }
          />
          <Row
            label="WhatsApp"
            value={
              <a
                className="inline-flex items-center gap-1.5 font-medium text-emerald-600 hover:underline"
                href={whatsappLink(reg.phone)}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle className="h-3.5 w-3.5" /> {reg.phone}
              </a>
            }
          />
          <Row label="Dari mana tahu Academy" value={reg.referral_source} />
          <Row label="Harga" value={renderProgramPrice(reg)} />
          <Row label="Catatan pendaftar" value={reg.notes && <span className="whitespace-pre-wrap">{reg.notes}</span>} />
        </dl>

        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          <div>
            <label className="label">Catatan admin</label>
            <textarea
              className="input min-h-[80px]"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={3000}
              placeholder="Catatan internal (tidak terlihat pendaftar)"
            />
          </div>
          {error && <div className="alert-error">{error}</div>}
          {ok && <div className="alert-ok">Tersimpan.</div>}
          <button type="button" className="btn w-full" onClick={save} disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Catatan'}
          </button>
        </div>
      </div>
    </div>
  );
}