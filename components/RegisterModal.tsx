'use client';
import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Send, X } from 'lucide-react';
import { api, errMsg } from '@/lib/api';
import { rp, typeLabel } from '@/lib/format';
import { Program } from '@/lib/types';

interface Props {
  programs: Program[];
  initialProgramId?: number | null;
  onClose: () => void;
}

const REFERRAL_SOURCES = [
  'Instagram',
  'TikTok',
  'LinkedIn',
  'Website Jalurtumbuh',
  'Google Search',
  'Teman / Rekan / Keluarga',
  'Perusahaan / Kampus',
  'Lainnya',
];

export default function RegisterModal({ programs, initialProgramId, onClose }: Props) {
  const [programId, setProgramId] = useState<string>(initialProgramId ? String(initialProgramId) : '');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [referralSource, setReferralSource] = useState('');
  const [otherSource, setOtherSource] = useState('');
  const [notes, setNotes] = useState('');
  const [website, setWebsite] = useState(''); // honeypot, disembunyikan dari pengguna
  const [loading, setLoading] = useState(false);
  const [popupMessage, setPopupMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const program = useMemo(() => programs.find((p) => String(p.id) === programId) ?? null, [programs, programId]);
  const corporate = programs.filter((p) => p.type === 'corporate');
  const bootcamp = programs.filter((p) => p.type === 'bootcamp');

  const estimate =
    program?.type === 'corporate' && program.price_per_hour != null
      ? program.duration_hours * program.price_per_hour
      : program?.type === 'bootcamp'
        ? program.price_offline ?? program.price_online ?? null
        : null;

  const validateForm = (): string | null => {
    if (!program) {
      return 'Silakan pilih program terlebih dahulu.';
    }

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      return 'Silakan isi nama lengkap terlebih dahulu.';
    }
    if (trimmedName.length < 2) {
      return 'Nama lengkap minimal terdiri dari 2 karakter.';
    }

    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (!cleanPhone) {
      return 'Silakan isi nomor WhatsApp terlebih dahulu.';
    }
    if (!/^(\+62|62|0)8[1-9][0-9]{6,10}$/.test(cleanPhone)) {
      return 'Nomor WhatsApp tidak valid. Gunakan format yang benar (contoh: 081234567890).';
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      return 'Silakan isi alamat email terlebih dahulu.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return 'Format email tidak valid (contoh: nama@email.com).';
    }

    if (!referralSource) {
      return 'Silakan pilih dari mana kamu mengetahui Jalur Tumbuh Academy.';
    }
    if (referralSource === 'Lainnya' && !otherSource.trim()) {
      return 'Silakan tuliskan sumber informasi kamu pada kolom yang tersedia.';
    }

    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setPopupMessage(validationError);
      return;
    }

    const finalSource =
      referralSource === 'Lainnya' ? `Lainnya (${otherSource.trim()})` : referralSource;

    const combinedNotes = [
      `Sumber info: ${finalSource}`,
      notes.trim() ? `Catatan: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setLoading(true);
    try {
      await api('/public/registrations', {
        method: 'POST',
        body: {
          programId: program!.id,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          participantCount: 1,
          referralSource: finalSource,
          notes: combinedNotes,
          website,
        },
      });
      setDone(true);
    } catch (err) {
      setPopupMessage(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div className="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header Modal */}
        <div className="flex shrink-0 items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">Form Pendaftaran</h2>
            <p className="mt-0.5 text-xs text-slate-500">Tanpa login. Isi data di bawah, tim kami yang akan menghubungi kamu.</p>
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

        {/* Body Modal (Scrollable) */}
        <div className="overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {done ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">Pendaftaran Terkirim</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm text-slate-600">
                Terima kasih, {fullName}. Tim kami akan menghubungi kamu lewat WhatsApp atau email untuk konfirmasi jadwal dan
                pembayaran.
              </p>
              <button type="button" onClick={onClose} className="btn mt-6">
                Tutup
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              <div>
                <label className="label">
                  Program <span className="text-red-500">*</span>
                </label>
                <select
                  className="input"
                  value={programId}
                  onChange={(e) => setProgramId(e.target.value)}
                >
                  <option value="">-- Pilih program --</option>
                  <optgroup label="Bootcamp">
                    {bootcamp.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Corporate Training">
                    {corporate.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.category ? `${p.category} - ` : ''}
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="input"
                    placeholder="Nama lengkap kamu"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">
                    No. WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="input"
                    type="tel"
                    inputMode="tel"
                    placeholder="081234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="label">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  className="input"
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="label">
                  Dari mana Anda mengetahui Jalur Tumbuh Academy? <span className="text-red-500">*</span>
                </label>
                <select
                  className="input"
                  value={referralSource}
                  onChange={(e) => setReferralSource(e.target.value)}
                >
                  <option value="">-- Pilih sumber informasi --</option>
                  {REFERRAL_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>

              {referralSource === 'Lainnya' && (
                <div>
                  <label className="label">
                    Sebutkan sumber informasi lainnya <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="input"
                    placeholder="Contoh: Event, Komunitas, dll."
                    value={otherSource}
                    onChange={(e) => setOtherSource(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label className="label">Catatan (opsional)</label>
                <textarea
                  className="input min-h-[80px]"
                  placeholder="opsional"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={2000}
                />
              </div>

              {/* Honeypot anti-bot: pengguna asli tidak melihat / mengisi ini */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </label>
              </div>

              {program && estimate != null && (
                <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Estimasi biaya
                  </p>
                  <p className="text-lg font-extrabold text-brand-blue">{rp(estimate)}</p>
                  <p className="text-[11px] text-slate-500">
                    {typeLabel[program.type]} · harga final dikonfirmasi oleh tim kami.
                  </p>
                </div>
              )}

              <button type="submit" className="btn w-full" disabled={loading}>
                <Send className="mr-2 h-4 w-4" />
                {loading ? 'Mengirim...' : 'Kirim Pendaftaran'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Pop-up Peringatan / Validasi */}
      {popupMessage && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-[1px]"
          onClick={() => setPopupMessage(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-base font-extrabold text-slate-900">Periksa Kembali Data Kamu</h3>
            <p className="mt-1.5 text-sm text-slate-600">{popupMessage}</p>
            <button
              type="button"
              onClick={() => setPopupMessage(null)}
              className="btn mt-5 w-full"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}