'use client';
import { Award, Clock, Layers, Laptop, X } from 'lucide-react';
import { rp } from '@/lib/format';
import { Program } from '@/lib/types';
import { PROGRAM_DETAILS } from '@/lib/programDetails';

interface Props {
  program: Program;
  onClose: () => void;
  onRegister: (programId: number) => void;
}

export default function ProgramDetailModal({ program, onClose, onRegister }: Props) {
  const customDetail = PROGRAM_DETAILS[program.name];
  const description = customDetail?.description || program.description;
  const syllabus = customDetail?.syllabus;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex shrink-0 items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-brand-blue">
              {program.type === 'corporate' ? (
                <>
                  <Layers className="h-3 w-3" /> {program.category || 'Corporate Training'}
                </>
              ) : (
                <>
                  <Award className="h-3 w-3" /> Bootcamp
                </>
              )}
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-slate-900 sm:text-xl">{program.name}</h2>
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

        {/* Body Modal */}
        <div className="space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Deskripsi Program */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Deskripsi Program</h3>
            {description ? (
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">{description}</p>
            ) : (
              <p className="mt-1.5 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs italic text-slate-400">
                Deskripsi program belum diisi.
              </p>
            )}
          </div>

          {/* Info Durasi & Biaya (Dari Database) */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Durasi</p>
              <div className="mt-1 space-y-1 text-sm font-bold text-slate-800">
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-brand-blue" /> {program.duration_hours} jam
                </p>
                {program.type === 'bootcamp' && program.final_project_hours ? (
                  <p className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                    <Laptop className="h-4 w-4 text-brand-blue" /> + {program.final_project_hours} jam final project
                  </p>
                ) : null}
              </div>
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Biaya</p>
              {program.type === 'corporate' ? (
                <div className="mt-1">
                  <p className="text-base font-extrabold text-brand-blue">{rp(program.price_per_hour)} / jam</p>
                  <p className="text-[11px] text-slate-500">
                    Estimasi per kelas: {rp(program.price_per_hour != null ? program.price_per_hour * program.duration_hours : null)}
                  </p>
                </div>
              ) : (
                <div className="mt-1 space-y-0.5 text-xs">
                  <p className="font-bold text-brand-blue">Offline: {rp(program.price_offline)}</p>
                  <p className="font-bold text-brand-blue">Online: {rp(program.price_online)}</p>
                </div>
              )}
            </div>
          </div>

          {/* Silabus / Materi (Hanya muncul kalau diisi di lib/programDetails.ts) */}
          {syllabus && syllabus.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Materi yang Dipelajari</h3>
              <ul className="mt-2.5 space-y-2">
                {syllabus.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 text-sm text-slate-700"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[11px] font-bold text-brand-blue">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer Modal */}
        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-100 px-5 py-3.5 sm:px-6">
          <button type="button" onClick={onClose} className="btn-outline px-4 py-2 text-sm">
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRegister(program.id);
            }}
            className="btn px-5 py-2 text-sm"
          >
            Daftar Program
          </button>
        </div>
      </div>
    </div>
  );
}