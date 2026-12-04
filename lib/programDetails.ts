export interface ProgramDetailItem {
  description: string;
  syllabus?: string[];
}

/**
 * Isi detail masing-masing program di sini.
 * Gunakan NAMA PROGRAM persis seperti yang tampil di kartu sebagai key.
 */
export const PROGRAM_DETAILS: Record<string, ProgramDetailItem> = {
  // 'Linux Complete': {
  //   description:
  //     'Pelatihan komprehensif administrasi sistem Linux dari tingkat dasar hingga pengelolaan server produksi. Peserta akan mempelajari arsitektur Linux, manajemen file dan hak akses, konfigurasi jaringan, manajemen paket, hingga automasi tugas dengan Bash scripting.',
  //   syllabus: [
  //     'Pengenalan Arsitektur Linux & Navigasi Command Line (CLI)',
  //     'Manajemen User, Group, & Hak Akses File (Permissions)',
  //     'Manajemen Proses, Storage, Partisi, & Filesystem',
  //     'Konfigurasi Jaringan, SSH, & Manajemen Layanan (Systemd)',
  //     'Shell Scripting (Bash) & Automasi Tugas dengan Cron',
  //     'Troubleshooting Sistem & Studi Kasus Administrasi Server',
  //   ],
  // },

  // 'Linux Security': {
  //   description:
  //     'Program pelatihan khusus pengamanan server dan infrastruktur berbasis Linux. Fokus pada hardening sistem operasi, konfigurasi firewall, pengamanan layanan jaringan, deteksi intrusi, serta audit log untuk meminimalkan celah keamanan di lingkungan produksi.',
  //   syllabus: [
  //     'Prinsip Dasar Keamanan Linux & System Hardening',
  //     'Pengamanan Akses SSH, Sudoers, & Kebijakan Autentikasi (PAM)',
  //     'Konfigurasi Firewall (UFW / iptables / firewalld) & Port Security',
  //     'Mandatory Access Control dengan SELinux / AppArmor',
  //     'Monitoring Log Sistem, Audit Keamanan, & Fail2Ban',
  //     'Simulasi Mitigasi Serangan & Best Practices Server Hardening',
  //   ],
  // },
};