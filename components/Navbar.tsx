'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ClipboardList, LogIn, LogOut, Menu, UserCircle, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import PublicLoginModal from './PublicLoginModal';

const LINKS = [
  { href: '/#corporate', id: 'corporate', label: 'Corporate Training' },
  { href: '/#bootcamp', id: 'bootcamp', label: 'Bootcamp' },
];

const ADMIN_PATH = '/jttadminacademy';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const isAdmin = pathname.startsWith(ADMIN_PATH);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (pathname !== '/') {
      setActiveSection('');
      return;
    }

    const initialHash = window.location.hash.replace('#', '');
    if (initialHash && LINKS.some((l) => l.id === initialHash)) {
      setActiveSection(initialHash);
    } else {
      setActiveSection('');
    }

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 140;
      let current = '';

      for (let i = LINKS.length - 1; i >= 0; i--) {
        const section = document.getElementById(LINKS[i].id);
        if (section && section.offsetTop <= scrollPosition) {
          current = LINKS[i].id;
          break;
        }
      }

      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  const handleLogout = () => {
    logout();
    if (isAdmin) router.push(ADMIN_PATH);
  };

  return (
    <>
      <header className="fixed left-0 right-0 top-0 z-50 h-16 w-full border-b border-blue-200/70 bg-gradient-to-r from-[#F0F7FF]/95 via-white/95 to-[#EBF4FF]/95 shadow-sm shadow-blue-900/5 backdrop-blur-md">
        <div className="h-[3px] w-full bg-gradient-to-r from-sky-400 via-brand-blue to-blue-600" />
        <div className="mx-auto flex h-[calc(100%-3px)] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link
              href={isAdmin ? ADMIN_PATH : '/'}
              onClick={() => !isAdmin && setActiveSection('')}
              className="flex shrink-0 items-center gap-2"
            >
              <Image
                src="/images/jjt academy.jpeg"
                alt="Logo Jalurtumbuh"
                width={160}
                height={30}
                className="h-12 w-auto rounded-md object-contain mix-blend-multiply"
                priority
              />
            </Link>
            {!isAdmin && (
              <nav className="hidden items-center gap-1.5 md:flex">
                {LINKS.map((l) => {
                  const isActive = pathname === '/' && activeSection === l.id;
                  return (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setActiveSection(l.id)}
                      className={`rounded-xl px-4 py-2 text-sm transition ${
                        isActive
                          ? 'bg-white font-semibold text-brand-blue shadow-sm ring-1 ring-blue-100'
                          : 'font-medium text-slate-600 hover:bg-white/80 hover:text-brand-blue'
                      }`}
                    >
                      {l.label}
                    </Link>
                  );
                })}
                {user && (
                  <Link
                    href="/registrations"
                    className={`rounded-xl px-4 py-2 text-sm transition ${
                      pathname === '/registrations'
                        ? 'bg-white font-semibold text-brand-blue shadow-sm ring-1 ring-blue-100'
                        : 'font-medium text-slate-600 hover:bg-white/80 hover:text-brand-blue'
                    }`}
                  >
                    Riwayat Pendaftaran
                  </Link>
                )}
              </nav>
            )}
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            {isAdmin ? (
              user && (
                <>
                  <div className="flex items-center gap-2.5 rounded-full border border-blue-200/80 bg-white/90 py-1.5 pl-3 pr-3 text-xs">
                    <UserCircle className="h-4 w-4 text-brand-blue" />
                    <span className="max-w-[160px] truncate font-semibold text-slate-800">{user.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Keluar
                  </button>
                </>
              )
            ) : (
              <>
                {user ? (
                  <>
                    <div className="flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/90 py-1.5 pl-3 pr-3 text-xs">
                      <UserCircle className="h-4 w-4 text-brand-blue" />
                      <span className="max-w-[140px] truncate font-semibold text-slate-800">{user.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Keluar
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLoginOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-blue px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                  >
                    <LogIn className="h-3.5 w-3.5" /> Masuk
                  </button>
                )}
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpen((p) => !p)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-white text-slate-700 transition hover:bg-blue-50 active:scale-95 md:hidden"
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5 text-brand-blue" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="fixed inset-0 bg-slate-900/35" onClick={() => setOpen(false)} />
          <div className="fixed left-0 right-0 top-16 max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-blue-100 bg-white px-4 pb-6 pt-4 shadow-2xl">
            {isAdmin ? (
              user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3">
                    <UserCircle className="h-6 w-6 text-brand-blue" />
                    <p className="text-sm font-bold text-slate-800">{user.name}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-3 text-sm font-semibold text-rose-600"
                  >
                    <LogOut className="h-4 w-4" /> Keluar
                  </button>
                </div>
              ) : (
                <p className="text-sm text-slate-500">Silakan login untuk membuka panel admin.</p>
              )
            ) : (
              <>
                <nav className="flex flex-col space-y-1.5">
                  {LINKS.map((l) => {
                    const isActive = pathname === '/' && activeSection === l.id;
                    return (
                      <Link
                        key={l.href}
                        href={l.href}
                        onClick={() => {
                          setActiveSection(l.id);
                          setOpen(false);
                        }}
                        className={`rounded-xl px-4 py-3 text-sm transition ${
                          isActive
                            ? 'bg-blue-50/80 font-semibold text-brand-blue'
                            : 'font-medium text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {l.label}
                      </Link>
                    );
                  })}
                  {user && (
                    <Link
                      href="/registrations"
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm transition ${
                        pathname === '/registrations'
                          ? 'bg-blue-50/80 font-semibold text-brand-blue'
                          : 'font-medium text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <ClipboardList className="h-4 w-4" /> Riwayat Pendaftaran
                    </Link>
                  )}
                </nav>

                {user ? (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-2.5">
                      <UserCircle className="h-5 w-5 text-brand-blue" />
                      <span className="truncate text-xs font-bold text-slate-800">{user.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        handleLogout();
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-semibold text-rose-600"
                    >
                      <LogOut className="h-4 w-4" /> Keluar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setLoginOpen(true);
                    }}
                    className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-blue py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                  >
                    <LogIn className="h-4 w-4" /> Masuk Akun Jalur Tumbuh
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {loginOpen && <PublicLoginModal onClose={() => setLoginOpen(false)} />}
    </>
  );
}