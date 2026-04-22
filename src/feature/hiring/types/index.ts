export type ApplicationStatus = 'New' | 'Reviewing' | 'Interview' | 'Offered' | 'Hired' | 'Rejected' | 'Archived';

export interface Application {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  age: number | null;
  city: string | null;
  linkedin: string | null;
  education: string | null;
  currentStatus: string | null;
  field: string | null;
  expertiseLevel: string | null;
  experience: string | null;
  englishLevel: string | null;
  skills: string;
  notes: string | null;
  voiceNoteName: string | null;
  voiceNoteType: string | null;
  videoUrl: string | null;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  has_voice: number;
  reviewedBy: string | null;
  reviewedAt: string | null;
  internalNotes: string | null;
}

export interface HiringStats {
  total: number;
  new_count: number;
  reviewing_count: number;
  interview_count: number;
  hired_count: number;
  rejected_count: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
