
export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

-- 1. GEOGRAPHY
CREATE TABLE IF NOT EXISTS countries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name_ar TEXT NOT NULL,
  name_en TEXT,
  code TEXT UNIQUE NOT NULL,
  phone_code TEXT,
  currency TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS governorates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  country_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE CASCADE,
  name_ar TEXT NOT NULL,
  name_en TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS cities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  governorate_id INTEGER NOT NULL REFERENCES governorates(id) ON DELETE CASCADE,
  name_ar TEXT NOT NULL,
  name_en TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

-- 2. SCHOOL & USERS
CREATE TABLE IF NOT EXISTS schools (
  id TEXT PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name_en TEXT,
  logo_url TEXT,
  country_id INTEGER,
  governorate_id INTEGER,
  city_id INTEGER,
  address_detail TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  established_year INTEGER,
  school_type TEXT,
  description TEXT,
  principal_name TEXT,
  principal_gender TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS user_profiles (
  id TEXT PRIMARY KEY,
  school_id TEXT,
  full_name_ar TEXT NOT NULL,
  full_name_en TEXT,
  email TEXT UNIQUE,
  phone TEXT,
  whatsapp TEXT,
  photo_url TEXT,
  role TEXT DEFAULT 'teacher',
  status TEXT DEFAULT 'active', -- active, pending, suspended
  specialization TEXT, -- For teachers app logic
  student_child_id TEXT, -- For parents app logic
  classroom_id TEXT, -- For students app logic (denormalized for app speed)
  is_active INTEGER DEFAULT 1,
  email_verified INTEGER DEFAULT 0,
  last_login TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

-- Extended User Tables (from full schema)
CREATE TABLE IF NOT EXISTS teachers (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL,
  specialization TEXT NOT NULL,
  qualifications TEXT,
  years_of_experience INTEGER,
  bio TEXT,
  teaching_style TEXT,
  office_hours TEXT,
  social_links TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL,
  full_name_ar TEXT NOT NULL,
  full_name_en TEXT,
  national_id TEXT UNIQUE,
  birth_date TEXT,
  gender TEXT,
  nationality TEXT,
  parent_name TEXT,
  parent_phone TEXT,
  parent_relation TEXT,
  student_code TEXT UNIQUE,
  enrollment_date TEXT DEFAULT (date('now')),
  medical_notes TEXT,
  special_needs TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

-- 3. ACADEMIC STRUCTURE
CREATE TABLE IF NOT EXISTS academic_years (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  school_id TEXT NOT NULL,
  name TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  is_current INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS classes (
  id TEXT PRIMARY KEY,
  school_id TEXT,
  academic_year_id INTEGER,
  name_ar TEXT NOT NULL,
  name_en TEXT,
  grade_level INTEGER NOT NULL,
  stage TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sections (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  name_en TEXT,
  capacity INTEGER,
  homeroom_teacher_id TEXT,
  grade_level INTEGER, -- Denormalized for app
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0,
  FOREIGN KEY(class_id) REFERENCES classes(id)
);

CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY,
  school_id TEXT,
  name_ar TEXT NOT NULL,
  name_en TEXT,
  code TEXT,
  total_score INTEGER DEFAULT 100,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

-- App specific Curriculum table (maps subjects to grades with weights)
CREATE TABLE IF NOT EXISTS curriculum (
  id TEXT PRIMARY KEY,
  grade_level INTEGER NOT NULL,
  subject_id TEXT NOT NULL,
  part_name TEXT DEFAULT 'عام',
  weight INTEGER DEFAULT 1,
  max_score INTEGER DEFAULT 100,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

-- 4. ENROLLMENT & ASSIGNMENTS
CREATE TABLE IF NOT EXISTS student_enrollments (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  school_id TEXT NOT NULL,
  academic_year_id INTEGER NOT NULL,
  class_id TEXT NOT NULL,
  section_id TEXT NOT NULL,
  enrollment_status TEXT DEFAULT 'active',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_enrollment_unique ON student_enrollments(student_id, academic_year_id);

CREATE TABLE IF NOT EXISTS teacher_subjects (
  id TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  class_id TEXT NOT NULL,
  section_id TEXT NOT NULL,
  academic_year_id INTEGER,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

-- App specific assignments (matches TeacherAssignment type)
CREATE TABLE IF NOT EXISTS teacher_assignments (
  id TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL,
  classroom_id TEXT NOT NULL, -- Links to sections(id)
  subject_id TEXT NOT NULL,
  part_name TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0,
  FOREIGN KEY(teacher_id) REFERENCES user_profiles(id)
);

CREATE TABLE IF NOT EXISTS timetable (
  id TEXT PRIMARY KEY,
  classroom_id TEXT NOT NULL,
  day TEXT NOT NULL,
  period INTEGER NOT NULL,
  subject_id TEXT NOT NULL,
  teacher_id TEXT NOT NULL,
  part_name TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

-- 5. ASSESSMENTS & GRADING (Full Schema)
CREATE TABLE IF NOT EXISTS assessments (
  id TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  class_id TEXT NOT NULL,
  section_id TEXT NOT NULL,
  academic_year_id INTEGER,
  title_ar TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  stage TEXT,
  term TEXT,
  assessment_date TEXT DEFAULT (date('now')),
  total_score REAL DEFAULT 100,
  weight REAL DEFAULT 100,
  config TEXT,
  status TEXT DEFAULT 'draft',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS assessment_criteria (
  id TEXT PRIMARY KEY,
  assessment_id TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  max_score REAL NOT NULL,
  weight_percentage REAL DEFAULT 100,
  order_index INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS student_assessment_results (
  id TEXT PRIMARY KEY,
  assessment_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  criterion_id TEXT NOT NULL,
  score REAL,
  error_type TEXT DEFAULT 'none',
  confidence_level TEXT,
  anxiety_level TEXT,
  qualitative_rating INTEGER,
  intervention_suggested TEXT,
  teacher_feedback TEXT,
  custom_metrics TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0,
  UNIQUE(assessment_id, student_id, criterion_id)
);

CREATE TABLE IF NOT EXISTS student_assessment_summaries (
  id TEXT PRIMARY KEY,
  assessment_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  total_score REAL,
  percentage REAL,
  calculated_risk_score REAL,
  hybrid_risk_level TEXT,
  teacher_general_notes TEXT,
  analysis_id TEXT, -- Link to AI analysis
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0,
  UNIQUE(assessment_id, student_id)
);

-- 6. ATTENDANCE & BEHAVIOR
CREATE TABLE IF NOT EXISTS student_attendance (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  section_id TEXT NOT NULL,
  academic_year_id INTEGER,
  attendance_date TEXT DEFAULT (date('now')),
  status TEXT DEFAULT 'present',
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0,
  UNIQUE(student_id, attendance_date)
);

CREATE TABLE IF NOT EXISTS student_observations (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  teacher_id TEXT NOT NULL,
  observation_date TEXT DEFAULT (date('now')),
  observation TEXT NOT NULL,
  priority TEXT DEFAULT 'medium',
  tags TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS intervention_plans (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  teacher_id TEXT NOT NULL,
  title TEXT NOT NULL,
  goals TEXT,
  strategies TEXT,
  status TEXT DEFAULT 'active',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

-- 7. APP SPECIFIC ENTITIES (Announcements, Messages, AI Analysis)

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  target_role TEXT DEFAULT 'all',
  priority TEXT DEFAULT 'normal',
  attachment_url TEXT,
  attachment_type TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  created_by TEXT,
  is_synced INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  sender_id TEXT NOT NULL,
  receiver_id TEXT NOT NULL,
  content TEXT,
  msg_type TEXT DEFAULT 'text',
  is_read INTEGER DEFAULT 0,
  related_student_id TEXT,
  report_link TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  details TEXT,
  user_id TEXT,
  timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
  is_synced INTEGER DEFAULT 0
);

-- AI Analysis Table (App version)
CREATE TABLE IF NOT EXISTS student_analysis (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  assessment_id TEXT,
  analysis_type TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  raw_metrics TEXT, -- JSON
  psychometrics TEXT, -- JSON
  risk_score REAL,
  engagement_score REAL,
  mastery_score REAL,
  anxiety_estimate REAL,
  confidence_estimate REAL,
  error_profile TEXT, -- JSON
  recommendations TEXT, -- JSON
  model_version TEXT,
  explanation TEXT,
  is_synced INTEGER DEFAULT 0
);

-- SEED DATA (Essential for First Run)
-- Ensure Admin exists
INSERT OR IGNORE INTO user_profiles (id, full_name_ar, email, role, status, phone, is_synced) 
VALUES ('admin_01', 'مدير النظام', 'admin@manara.edu.sy', 'admin', 'active', '0911111111', 0);

-- Ensure School exists
INSERT OR IGNORE INTO schools (id, name_ar, governorate_id, address_detail, phone, principal_name, principal_gender, is_synced) 
VALUES ('sch_1', 'مدرسة المنارة النموذجية', 1, 'شارع الفيلات', '011-666555', 'أ. عصام الدين', 'male', 0);
