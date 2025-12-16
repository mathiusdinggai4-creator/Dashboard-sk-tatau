
export interface Student {
  id: string;
  name: string;
  gender: 'Lelaki' | 'Perempuan';
  class: string;
  race: 'Melayu' | 'Cina' | 'India' | 'Dayak' | 'Lain-lain';
}

export interface Warden {
  id: string;
  name: string;
  phone: string;
  notes: string;
}

export interface HealthRecord {
  id: string;
  studentName: string;
  illness: string;
  action: string;
}

export interface WardenSchedule {
  date: string; // Format YYYY-MM-DD
  wardenId: string;
  wardenName: string; // Stored for easier display, or look up via ID
}

export interface WardenReport {
  id: string;
  date: string;
  cleanliness: 'Bersih' | 'Kurang Memuaskan' | 'Tidak Bersih';
  menuCompliance: 'Patuh' | 'Tidak Patuh';
  recreation: 'Dijalankan' | 'Tidak Dijalankan';
  prepClass: 'Memuaskan' | 'Tidak Memuaskan';
  lightOffTime: string;
  discipline: string;
  damageReport: string;
  overallComment: string;
  rollCallMorning: string;
  rollCallNight: string;
  preparedBy: string;
  images: string[]; // Base64 strings
  // Food Reporting
  menuBreakfast?: string;
  menuLunch?: string;
  menuDinner?: string;
  menuSupper?: string;
  foodComment?: string;
}

export interface Rule {
  id: string;
  text: string;
}

export interface ManagementProfile {
  id: string; // e.g., 'gb', 'pkhem', 'warden1'
  roleTitle: string;
  name: string;
  imageUrl: string | null;
}

export interface SiskaGroup {
  id: string;
  groupName: string; // e.g. "Kumpulan 1"
  teacherName: string;
  students: string[]; // List of student names
}

export type ViewState = 
  | 'STUDENTS' 
  | 'DEMOGRAPHICS' 
  | 'MANAGEMENT'
  | 'WARDENS' 
  | 'SCHEDULE' 
  | 'HEALTH' 
  | 'REPORT' 
  | 'RULES'
  | 'OTHERS'
  | 'CHAT';

// --- AUTHENTICATION TYPES ---

export type UserRole = 'admin' | 'warden';

export interface User {
  username: string;
  name: string;
  role: UserRole;
  password?: string; // In a real app, never store plain text passwords on client
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}