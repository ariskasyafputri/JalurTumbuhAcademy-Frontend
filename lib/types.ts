export type ProgramType = 'corporate' | 'bootcamp';
export type RegStatus = 'new' | 'contacted' | 'confirmed' | 'cancelled';
export type LearnMode = 'offline' | 'online';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin';
}

export interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Program {
  id: number;
  type: ProgramType;
  category: string | null;
  name: string;
  description: string | null;
  duration_hours: number;
  price_per_hour: number | null; // corporate
  final_project_hours: number | null; // bootcamp
  price_offline: number | null; // bootcamp
  price_online: number | null; // bootcamp
  // hanya ada di endpoint admin
  is_active?: number;
  sort_order?: number;
  total_registrations?: number;
}

export interface Registration {
  id: number;
  program_id: number | null;
  program_name: string;
  program_type: ProgramType;
  full_name: string;
  email: string;
  phone: string;
  participant_count: number;
  mode: LearnMode | null;
  notes: string | null;
  estimated_total: number | null;
  status: RegStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminStats {
  registrations: {
    total: number;
    new: number;
    contacted: number;
    confirmed: number;
    cancelled: number;
    corporate: number;
    bootcamp: number;
  };
  programs: { total: number; active: number };
}
