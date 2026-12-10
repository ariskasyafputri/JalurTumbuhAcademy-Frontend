'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Clock,
  GraduationCap,
  Layers,
  Laptop,
  MousePointerClick,
  RefreshCw,
  Rocket,
  Users,
} from 'lucide-react';
import { api, errMsg } from '@/lib/api';
import { rp } from '@/lib/format';
import { Program } from '@/lib/types';
import { PROGRAM_DETAILS } from '@/lib/programDetails';
import RegisterModal from '@/components/RegisterModal';
import ProgramDetailModal from '../components/ProgramDetailModal';

const SHOW_DETAIL = true;

export default function HomePage() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detailProgram, setDetailProgram] = useState<Program | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api<{ data: Program[] }>('/public/programs');
      setPrograms(res.data);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openRegister = useCallback((id: number | null = null) => {
    setSelectedId(id);
    setModalOpen(true);
  }, []);

  const closeRegister = () => {
    setModalOpen(false);
    if (window.location.hash === '#daftar') history.replaceState(null, '', window.location.pathname);
  };

  useEffect(() => {
    const handler = () => openRegister(null);
    window.addEventListener('open-register', handler);
    if (window.location.hash === '#daftar') openRegister(null);
    return () => window.removeEventListener('open-register', handler);
  }, [openRegister]);

  const corporate = useMemo(() => programs.filter((p) => p.type === 'corporate'), [programs]);
  const bootcamp = useMemo(() => programs.filter((p) => p.type === 'bootcamp'), [programs]);
  const categories = useMemo(
    () => Array.from(new Set(corporate.map((p) => p.category).filter((c): c is string => !!c))),
    [corporate]
  );
  const shownCorporate = category ? corporate.filter((p) => p.category === category) : corporate;

  return (
    <div className="w-full bg-slate-50 text-slate-800">
      {/* HERO */}
      <section
        id="beranda"
        className="relative flex w-full scroll-mt-16 items-center overflow-hidden border-b border-blue-100 bg-gradient-to-br from-[#EFF6FF] via-[#F7FAFF] to-[#DCEBFF] py-14 sm:py-20 lg:min-h-[calc(100vh-4rem)]"
      >
        <div className="pointer-events-none absolute -left-28 -top-28 h-80 w-80 rounded-full bg-sky-200/45 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-blue-200/45 blur-3xl" />

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/90 bg-white/95 px-3.5 py-1 text-xs font-semibold text-brand-blue">
                <GraduationCap className="h-3.5 w-3.5" /> Jalur Tumbuh Academy
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[42px]">
                Tingkatkan Skill Tim & Kariermu{' '}
                <span className="bg-gradient-to-r from-brand-blue to-sky-500 bg-clip-text text-transparent">
                  bersama Academy
                </span>
              </h1>
              <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Pilih Corporate Training untuk kebutuhan perusahaan atau Bootcamp intensif untuk pindah karier. Daftar
                langsung lewat form dengan akun Jalur Tumbuh kamu, data diri langsung terisi otomatis.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={() => openRegister(null)} className="btn px-5 py-2.5 text-sm">
                  Daftar Sekarang <ArrowRight className="ml-2 h-4 w-4" />
                </button>
                <a href="#corporate" className="btn-outline px-5 py-2.5 text-sm">
                  Lihat Program
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-blue-100 bg-white/95 p-5 shadow-lg shadow-blue-900/5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Program tersedia</p>
                <div className="mt-3.5 grid gap-3">
                  <a
                    href="#corporate"
                    className="group flex items-center gap-3.5 rounded-xl border border-slate-200/80 p-3.5 transition duration-200 hover:border-brand-blue hover:bg-blue-50/40"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
                      <Users className="h-5 w-5" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-bold text-slate-800">Corporate Training</span>
                      <span className="block text-xs text-slate-500">
                        {corporate.length || '-'} program · {categories.length || '-'} kategori
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-blue" />
                  </a>
                  <a
                    href="#bootcamp"
                    className="group flex items-center gap-3.5 rounded-xl border border-slate-200/80 p-3.5 transition duration-200 hover:border-brand-blue hover:bg-blue-50/40"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
                      <Rocket className="h-5 w-5" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-bold text-slate-800">Bootcamp</span>
                      <span className="block text-xs text-slate-500">
                        {bootcamp.length || '-'} program · offline & online
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-blue" />
                  </a>
                </div>
                <p className="mt-3.5 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700">
                  <MousePointerClick className="h-4 w-4 shrink-0" /> Isi form, tim kami yang menghubungi kamu.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="alert-error flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>
            <button type="button" onClick={load} className="btn-outline px-3 py-1.5 text-xs">
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Coba lagi
            </button>
          </div>
        </div>
      )}

      {/* CORPORATE TRAINING */}
      <section id="corporate" className="scroll-mt-16 bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-brand-blue">
              Corporate Training SkillUp
            </span>
            <h2 className="mt-2.5 text-xl font-bold text-slate-900 sm:text-2xl">
              Pelatihan untuk Tim & Perusahaan
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">Pilih paket sesuai kebutuhan tim dan perusahaanmu.</p>
          </div>

          {categories.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {['', ...categories].map((c) => (
                <button
                  key={c || 'all'}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    category === c
                      ? 'border-brand-blue bg-brand-blue text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-brand-blue hover:text-brand-blue'
                  }`}
                >
                  {c || 'Semua'}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <p className="mt-6 text-sm text-slate-500">Memuat program...</p>
          ) : shownCorporate.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">Belum ada program Corporate Training.</p>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {shownCorporate.map((p) => {
                const totalPrice = p.price_per_hour != null ? p.price_per_hour * p.duration_hours : null;
                const shortDesc = p.description || PROGRAM_DETAILS[p.name]?.description;

                return (
                  <div
                    key={p.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-blue hover:shadow-md"
                  >
                    <div className="h-36 w-full overflow-hidden bg-slate-100">
                      <img
                        src="/images/coding.jpg"
                        alt={p.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-blue">
                        <Layers className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{p.category || 'Corporate Training'}</span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-slate-900 transition-colors group-hover:text-brand-blue">
                        {p.name}
                      </h3>
                      {shortDesc && (
                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">{shortDesc}</p>
                      )}

                      <div className="mt-auto pt-4">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="rounded-xl border border-slate-100 bg-slate-50 px-2.5 py-2">
                            <p className="text-[11px] font-medium text-slate-500">Durasi</p>
                            <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-slate-800">
                              <Clock className="h-3.5 w-3.5 shrink-0 text-brand-blue" /> {p.duration_hours} jam
                            </p>
                          </div>
                          <div className="flex items-center rounded-xl bg-blue-50/70 px-2.5 py-2">
                            <p className="text-xs font-bold text-brand-blue">{rp(totalPrice)}</p>
                          </div>
                        </div>

                        <div className={`mt-3 grid gap-2 ${SHOW_DETAIL ? 'grid-cols-2' : 'grid-cols-1'}`}>
                          {SHOW_DETAIL && (
                            <button
                              type="button"
                              onClick={() => setDetailProgram(p)}
                              className="btn-outline w-full px-2.5 py-2 text-xs"
                            >
                              Lihat Detail
                            </button>
                          )}
                          <button type="button" onClick={() => openRegister(p.id)} className="btn w-full px-2.5 py-2 text-xs">
                            Daftar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* BOOTCAMP */}
      <section
        id="bootcamp"
        className="scroll-mt-16 border-t border-slate-200/80 bg-slate-50 py-12 sm:py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-brand-blue">Bootcamp</span>
            <h2 className="mt-2.5 text-xl font-bold text-slate-900 sm:text-2xl">
              Bootcamp Intensif Teori, Praktik & Final Project
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">Pilih belajar offline atau online (video + Zoom).</p>
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-slate-500">Memuat program...</p>
          ) : bootcamp.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">Belum ada program Bootcamp.</p>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {bootcamp.map((p) => {
                const shortDesc = p.description || PROGRAM_DETAILS[p.name]?.description;

                return (
                  <div
                    key={p.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-blue hover:shadow-md"
                  >
                    <div className="h-36 w-full overflow-hidden bg-slate-100">
                      <img
                        src="/images/coding.jpg"
                        alt={p.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-blue">
                        <Award className="h-3.5 w-3.5 shrink-0" /> Bootcamp Intensif
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-slate-900 transition-colors group-hover:text-brand-blue">
                        {p.name}
                      </h3>
                      {shortDesc && (
                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">{shortDesc}</p>
                      )}
                      <div className="mt-auto pt-3.5">
                        <ul className="space-y-1 text-xs text-slate-600">
                          <li className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" /> {p.duration_hours} jam teori &
                            praktik
                          </li>
                          {p.final_project_hours ? (
                            <li className="flex items-center gap-2">
                              <Laptop className="h-3.5 w-3.5 shrink-0 text-slate-400" /> {p.final_project_hours} jam
                              final project
                            </li>
                          ) : null}
                        </ul>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <div className="rounded-xl bg-blue-50/70 px-2.5 py-2">
                            <p className="text-[11px] font-medium text-slate-500">Offline</p>
                            <p className="text-xs font-bold text-brand-blue">{rp(p.price_offline)}</p>
                          </div>
                          <div className="rounded-xl bg-blue-50/70 px-2.5 py-2">
                            <p className="text-[11px] font-medium text-slate-500">Online</p>
                            <p className="text-xs font-bold text-brand-blue">{rp(p.price_online)}</p>
                          </div>
                        </div>
                        <div className={`mt-3 grid gap-2 ${SHOW_DETAIL ? 'grid-cols-2' : 'grid-cols-1'}`}>
                          {SHOW_DETAIL && (
                            <button
                              type="button"
                              onClick={() => setDetailProgram(p)}
                              className="btn-outline w-full px-2.5 py-2 text-xs"
                            >
                              Lihat Detail
                            </button>
                          )}
                          <button type="button" onClick={() => openRegister(p.id)} className="btn w-full px-2.5 py-2 text-xs">
                            Daftar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-brand-blue to-blue-700 py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">Siap tingkatkan skill bersama kami?</h2>
            <p className="mt-1 text-sm text-blue-100">
              Kirim pendaftaran sekarang, tim kami akan segera menghubungi kamu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openRegister(null)}
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand-blue shadow-sm transition hover:bg-blue-50"
          >
            Daftar Sekarang
          </button>
        </div>
      </section>

      {modalOpen && <RegisterModal programs={programs} initialProgramId={selectedId} onClose={closeRegister} />}
      {SHOW_DETAIL && detailProgram && (
        <ProgramDetailModal
          program={detailProgram}
          onClose={() => setDetailProgram(null)}
          onRegister={(id) => openRegister(id)}
        />
      )}
    </div>
  );
}