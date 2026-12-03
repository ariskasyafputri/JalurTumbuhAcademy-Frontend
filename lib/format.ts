import { LearnMode, ProgramType, RegStatus } from './types';

export const rp = (n: number | null | undefined) => (n == null ? '-' : 'Rp ' + n.toLocaleString('id-ID'));

export const dateID = (s?: string | null) =>
  s ? new Date(s.replace(' ', 'T')).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

export const dateTimeID = (s?: string | null) =>
  s
    ? new Date(s.replace(' ', 'T')).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-';

export const typeLabel: Record<ProgramType, string> = {
  corporate: 'Corporate Training',
  bootcamp: 'Bootcamp',
};

export const modeLabel: Record<LearnMode, string> = {
  offline: 'Offline',
  online: 'Online (video + Zoom)',
};

export const statusLabel: Record<RegStatus, string> = {
  new: 'Baru',
  contacted: 'Sudah Dihubungi',
  confirmed: 'Dikonfirmasi',
  cancelled: 'Dibatalkan',
};

export const statusColor: Record<RegStatus, string> = {
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const STATUS_OPTIONS = Object.keys(statusLabel) as RegStatus[];

/** 0812xxxx -> https://wa.me/62812xxxx */
export function whatsappLink(phone: string) {
  let d = phone.replace(/\D/g, '');
  if (d.startsWith('0')) d = '62' + d.slice(1);
  return `https://wa.me/${d}`;
}
