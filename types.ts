

export enum UserRole {
  ADMIN = 'admin',
  TEACHER = 'teacher',
  STUDENT = 'student',
  PARENT = 'parent'
}

export type UserStatus = 'active' | 'pending' | 'suspended';

export interface User {
  id: string;
  name: string;
  name_en?: string; // Added to match real schema
  email: string;
  phone?: string; 
  whatsapp?: string; // Added to match real schema
  role: UserRole;
  status: UserStatus; // active, pending, suspended
  avatar_url?: string;
  specialization?: string; // For Teachers
  student_child_id?: string; // For Parents
  classroom_id?: string; // Link student to a specific class immediately
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  timestamp: string;
  type: 'text' | 'report';
  read: boolean;
  related_student_id?: string;
  report_link?: string;
}

// --- Enterprise Features ---

export interface AuditLog {
  id: string;
  action: string;
  user_id: string;
  details: string;
  timestamp: string;
  ip_address?: string;
}

export type AnnouncementPriority = 'normal' | 'important' | 'urgent' | 'critical';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  target_role: 'all' | UserRole;
  priority: AnnouncementPriority;
  created_at: string;
  created_by: string;
  attachment_url?: string;
  attachment_type?: 'image' | 'pdf';
}

// --- School Profile ---
export interface SchoolProfile {
  name: string;
  logo_url?: string;
  country: string;
  governorate: string;
  educational_zone: string;
  address: string;
  phone: string;
  principal_name: string;
  principal_gender: 'male' | 'female';
}

// --- Academic Structure ---

export interface Classroom {
  id: string;
  name: string; 
  grade_level: number;
}

export interface Subject {
  id: string;
  name: string; 
  code: string; 
}

export interface GradeCurriculum {
  id: string;
  grade_level: number; 
  subject_id: string;
  part_name: string; 
  weight: number; 
  max_score: number; 
}

export interface TeacherAssignment {
  id: string;
  teacher_id: string;
  classroom_id: string;
  subject_id: string;
  part_name: string; 
}

export interface TimetableEntry {
  id: string;
  classroom_id: string;
  day: string; 
  period: number; 
  subject_id: string;
  teacher_id: string;
  part_name?: string;
}

// --- Assessment & AI ---

export interface AssessmentResult {
  id: string;
  student_id: string;
  assessment_id: string;
  score: number;
  max_score: number;
  answers: Answer[]; 
  duration_seconds: number;
  created_at: string;
  
  ai_features?: string; 
  psychometrics?: string; 
}

export interface Answer {
  question_id: string;
  is_correct: boolean;
  selected_option: string;
  response_time_ms: number;
  difficulty_level?: number; 
  category?: string;
}

export interface StudentAnalysis {
  id: string;
  student_id: string;
  analysis_type: 'pre' | 'post' | 'periodic';
  created_at: string;
  
  raw_metrics: RawMetrics;
  psychometrics: PsychometricData;
  
  risk_score: number;
  engagement_score: number;
  mastery_score: number;
  
  anxiety_estimate: number;
  confidence_estimate: number;
  error_profile: ErrorProfile;
  
  explanation: string;
  recommendations: Recommendation[];
}

export interface RawMetrics {
  avg_score: number;
  std_score: number;
  error_rate: number;
  completion_rate: number;
}

export interface PsychometricData {
  cronbach_alpha: number;
  item_difficulty_avg: number;
  item_discrimination_avg: number;
}

export interface ErrorProfile {
  careless_errors: number;
  knowledge_gaps: number;
  misconceptions: number;
}

export interface Recommendation {
  type: 'urgent' | 'strategic' | 'enrichment' | 'supportive';
  text: string;
  resource_link?: string;
}