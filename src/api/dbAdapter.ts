
import { createClient } from '@supabase/supabase-js';
import { SCHEMA_SQL } from './schema';
import { User, Classroom, Subject, GradeCurriculum, TeacherAssignment, TimetableEntry, Announcement, AuditLog, Message, SchoolProfile, StudentAnalysis } from '../types';

// --- Configuration ---
// NOTE: Ensure these match your actual Supabase project settings
const SUPABASE_URL = 'https://jdflmsmsuycxdpdtedpc.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkZmxtc21zdXljeGRwZHRlZHBjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2Mjk1NDAsImV4cCI6MjA3OTIwNTU0MH0.lZhFL4PLhakjuf7iTOctwtZh5cDfETIIfQA99blMjVI';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Tables to Sync (Order matters for foreign keys)
const SYNC_TABLES = [
  'schools',
  'user_profiles',
  'classes',
  'sections',
  'subjects',
  'curriculum',
  'teacher_assignments',
  'timetable',
  'announcements',
  'messages',
  'audit_logs',
  'student_analysis'
];

// JSON Fields Mapping for transformations
const JSON_FIELDS: Record<string, string[]> = {
  'student_analysis': ['raw_metrics', 'psychometrics', 'error_profile', 'recommendations'],
  'assessments': ['config']
};

declare global {
  interface Window {
    initSqlJs: any;
    localforage: any;
  }
}

let db: any = null;

// Initialize DB
export const initDB = async () => {
  if (db) return db;

  try {
    const SQL = await window.initSqlJs({
      locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
    });

    const savedData = await window.localforage.getItem('manara_sqlite_db');
    
    if (savedData) {
      db = new SQL.Database(new Uint8Array(savedData));
    } else {
      db = new SQL.Database();
      db.run(SCHEMA_SQL);
      await saveDB();
    }
    
    // Enable Foreign Keys
    db.run("PRAGMA foreign_keys = ON;");
    
    console.log("✅ Local DB Initialized");
    return db;
  } catch (e) {
    console.error("Database initialization failed", e);
    return null;
  }
};

const saveDB = async () => {
  if (!db) return;
  try {
    const data = db.export();
    await window.localforage.setItem('manara_sqlite_db', data);
  } catch (e) {
    console.error("Failed to persist DB to disk", e);
  }
};

// Generic Execute - ASYNC to ensure persistence
const run = async (sql: string, params: any[] = []) => {
  if (!db) throw new Error("DB not initialized");
  try {
    db.run(sql, params);
    await saveDB(); // Wait for write to finish
  } catch (e) {
    console.error("SQL Execution Error:", e);
    console.error("Query:", sql, params);
    throw e;
  }
};

const query = (sql: string, params: any[] = []) => {
  if (!db) throw new Error("DB not initialized");
  const res = db.exec(sql, params);
  if (res.length > 0) {
    const columns = res[0].columns;
    const values = res[0].values;
    return values.map((row: any[]) => {
      const obj: any = {};
      columns.forEach((col: string, i: number) => {
        obj[col] = row[i];
      });
      return obj;
    });
  }
  return [];
};

export const dbAdapter = {
  init: initDB,

  // --- DEBUGGING TOOLS ---
  exportDB: async () => {
     if (!db) return null;
     const data = db.export();
     return new Blob([data], { type: 'application/x-sqlite3' });
  },
  
  getTableStats: async () => {
     const stats: any[] = [];
     for (const table of SYNC_TABLES) {
         const count = query(`SELECT COUNT(*) as c FROM ${table}`)[0].c;
         const unsynced = query(`SELECT COUNT(*) as c FROM ${table} WHERE is_synced = 0`)[0].c;
         const sample = query(`SELECT * FROM ${table} LIMIT 5`);
         stats.push({ table, count, unsynced, sample });
     }
     return stats;
  },

  // --- SYNC ENGINE ---
  sync: async () => {
    if (!navigator.onLine) {
      console.warn("Cannot sync: Offline");
      return;
    }
    console.log("🔄 Starting Sync...");

    try {
      for (const table of SYNC_TABLES) {
        // 1. PUSH: Upload local changes
        const unsyncedRows = query(`SELECT * FROM ${table} WHERE is_synced = 0`);
        
        if (unsyncedRows.length > 0) {
          console.log(`📤 Pushing ${unsyncedRows.length} rows to ${table}`);
          // Transform for Supabase (Parse JSON strings to Objects)
          const rowsToPush = unsyncedRows.map(row => {
            const newRow = { ...row };
            delete newRow.is_synced; // Don't send this flag
            
            if (JSON_FIELDS[table]) {
              JSON_FIELDS[table].forEach(field => {
                if (newRow[field] && typeof newRow[field] === 'string') {
                  try {
                    newRow[field] = JSON.parse(newRow[field]);
                  } catch (e) { /* ignore parse error */ }
                }
              });
            }
            return newRow;
          });

          const { error } = await supabase.from(table).upsert(rowsToPush);
          
          if (!error) {
            const ids = unsyncedRows.map(r => `'${r.id}'`).join(',');
            await run(`UPDATE ${table} SET is_synced = 1 WHERE id IN (${ids})`);
          } else {
            console.error(`❌ Push failed for ${table}:`, error);
            // Don't throw here, try to continue syncing other tables
          }
        }

        // 2. PULL: Download remote changes
        const lastSyncKey = `last_sync_${table}`;
        const lastSync = localStorage.getItem(lastSyncKey) || '1970-01-01T00:00:00Z';
        
        const { data: remoteRows, error: pullError } = await supabase
          .from(table)
          .select('*')
          .gt('updated_at', lastSync);

        if (!pullError && remoteRows && remoteRows.length > 0) {
          console.log(`⬇️ Pulling ${remoteRows.length} rows from ${table}`);
          let maxDate = lastSync;
          
          for (const row of remoteRows) {
            // Transform for SQLite (Stringify Objects to JSON strings)
            const rowToSave = { ...row, is_synced: 1 }; // Mark as synced since it came from cloud
            
            if (JSON_FIELDS[table]) {
              JSON_FIELDS[table].forEach(field => {
                if (rowToSave[field] && typeof rowToSave[field] === 'object') {
                  rowToSave[field] = JSON.stringify(rowToSave[field]);
                }
              });
            }

            // Construct Insert Statement dynamically
            const keys = Object.keys(rowToSave);
            const placeholders = keys.map(() => '?').join(',');
            const values = keys.map(k => rowToSave[k]);
            
            // Using INSERT OR REPLACE to handle updates
            await run(`INSERT OR REPLACE INTO ${table} (${keys.join(',')}) VALUES (${placeholders})`, values);

            if (row.updated_at > maxDate) maxDate = row.updated_at;
          }
          
          localStorage.setItem(lastSyncKey, maxDate);
        }
      }
      console.log("✨ Sync Cycle Complete");
    } catch (e) {
      console.error("Sync Error:", e);
      throw e;
    }
  },

  // --- SCHOOL PROFILE ---
  getSchoolProfile: async (): Promise<SchoolProfile | null> => {
    const res = query("SELECT * FROM schools LIMIT 1");
    if (res.length === 0) return null;
    const r = res[0];
    return {
      name: r.name_ar,
      logo_url: r.logo_url,
      country: 'سوريا',
      governorate: r.governorate,
      educational_zone: r.educational_zone,
      address: r.address_detail,
      phone: r.phone,
      principal_name: r.principal_name,
      principal_gender: r.principal_gender as 'male'|'female'
    };
  },
  
  updateSchoolProfile: async (p: SchoolProfile) => {
    await run(`UPDATE schools SET name_ar=?, logo_url=?, governorate=?, educational_zone=?, address_detail=?, phone=?, principal_name=?, principal_gender=?, is_synced=0 WHERE id='sch_1'`,
      [p.name, p.logo_url, p.governorate, p.educational_zone, p.address, p.phone, p.principal_name, p.principal_gender]
    );
  },

  // --- USERS ---
  getUsers: async (): Promise<User[]> => {
    const rows = query("SELECT * FROM user_profiles");
    return rows.map((r: any) => ({
      id: r.id,
      name: r.full_name_ar,
      name_en: r.full_name_en,
      email: r.email,
      phone: r.phone,
      whatsapp: r.whatsapp,
      role: r.role,
      status: r.status,
      avatar_url: r.photo_url || `https://ui-avatars.com/api/?name=${r.full_name_ar}&background=random`,
      specialization: r.specialization,
      student_child_id: r.student_child_id,
      classroom_id: r.classroom_id
    }));
  },

  saveUser: async (u: User) => {
    const exists = query("SELECT id FROM user_profiles WHERE id = ?", [u.id]);
    if (exists.length > 0) {
      await run(`UPDATE user_profiles SET full_name_ar=?, full_name_en=?, email=?, phone=?, whatsapp=?, role=?, status=?, photo_url=?, specialization=?, student_child_id=?, classroom_id=?, is_synced=0 WHERE id=?`,
        [u.name, u.name_en || null, u.email, u.phone, u.whatsapp || null, u.role, u.status, u.avatar_url, u.specialization, u.student_child_id, u.classroom_id, u.id]
      );
    } else {
      await run(`INSERT INTO user_profiles (id, full_name_ar, full_name_en, email, phone, whatsapp, role, status, photo_url, specialization, student_child_id, classroom_id, is_synced) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0)`,
        [u.id, u.name, u.name_en || null, u.email, u.phone, u.whatsapp || null, u.role, u.status, u.avatar_url, u.specialization, u.student_child_id, u.classroom_id]
      );
    }
  },

  deleteUser: async (id: string) => {
    await run("DELETE FROM user_profiles WHERE id = ?", [id]);
  },

  // --- ACADEMIC ---
  getClassrooms: async (): Promise<Classroom[]> => {
    const rows = query("SELECT * FROM sections");
    return rows.map((r: any) => ({
      id: r.id,
      name: r.name_ar,
      grade_level: r.grade_level
    }));
  },

  addClassroom: async (c: Classroom) => {
    // Ensure class parent exists (Grade Level)
    const gradeId = `grade_${c.grade_level}`;
    const gradeExists = query("SELECT id FROM classes WHERE id=?", [gradeId]);
    if (gradeExists.length === 0) {
      await run("INSERT INTO classes (id, grade_level, name_ar, is_synced) VALUES (?, ?, ?, 0)", [gradeId, c.grade_level, `الصف ${c.grade_level}`]);
    }
    // Insert Section
    await run("INSERT INTO sections (id, class_id, name_ar, grade_level, is_synced) VALUES (?, ?, ?, ?, 0)",
      [c.id, gradeId, c.name, c.grade_level]
    );
  },

  deleteClassroom: async (id: string) => {
    // CRITICAL FIX: Manually cascade delete to avoid Foreign Key Constraint violation
    // 1. Remove related assignments
    await run("DELETE FROM teacher_assignments WHERE classroom_id=?", [id]);
    // 2. Remove related timetable entries
    await run("DELETE FROM timetable WHERE classroom_id=?", [id]);
    // 3. Unlink students (set classroom_id to NULL) or delete enrollments if any
    await run("UPDATE user_profiles SET classroom_id=NULL, is_synced=0 WHERE classroom_id=?", [id]);
    
    // 4. Finally delete the section
    await run("DELETE FROM sections WHERE id=?", [id]);
  },

  getSubjects: async (): Promise<Subject[]> => {
    return query("SELECT id, name_ar as name, code FROM subjects");
  },

  addSubject: async (s: Subject) => {
    await run("INSERT INTO subjects (id, name_ar, code, is_synced) VALUES (?,?,?,0)", [s.id, s.name, s.code]);
  },

  getCurriculum: async (): Promise<GradeCurriculum[]> => {
    return query("SELECT * FROM curriculum");
  },

  addCurriculum: async (c: GradeCurriculum) => {
    await run("INSERT INTO curriculum (id, grade_level, subject_id, part_name, weight, max_score, is_synced) VALUES (?,?,?,?,?,?,0)",
      [c.id, c.grade_level, c.subject_id, c.part_name, c.weight, c.max_score]
    );
  },

  removeCurriculum: async (id: string) => {
    await run("DELETE FROM curriculum WHERE id=?", [id]);
  },

  // --- ASSIGNMENTS & TIMETABLE ---
  getAssignments: async (): Promise<TeacherAssignment[]> => {
    return query("SELECT * FROM teacher_assignments");
  },

  addAssignment: async (a: TeacherAssignment) => {
    await run("INSERT INTO teacher_assignments (id, teacher_id, classroom_id, subject_id, part_name, is_synced) VALUES (?,?,?,?,?,0)",
      [a.id, a.teacher_id, a.classroom_id, a.subject_id, a.part_name]
    );
  },

  deleteAssignment: async (id: string) => {
    await run("DELETE FROM teacher_assignments WHERE id=?", [id]);
  },

  getTimetable: async (): Promise<TimetableEntry[]> => {
    return query("SELECT * FROM timetable");
  },

  addTimetable: async (t: TimetableEntry) => {
    // Remove existing
    await run("DELETE FROM timetable WHERE classroom_id=? AND day=? AND period=?", [t.classroom_id, t.day, t.period]);
    await run("INSERT INTO timetable (id, classroom_id, day, period, subject_id, teacher_id, part_name, is_synced) VALUES (?,?,?,?,?,?,?,0)",
      [t.id, t.classroom_id, t.day, t.period, t.subject_id, t.teacher_id, t.part_name]
    );
  },

  removeTimetable: async (id: string) => {
    await run("DELETE FROM timetable WHERE id=?", [id]);
  },

  // --- APP EXTRAS (Announcements, Logs, Messages) ---
  getAnnouncements: async (): Promise<Announcement[]> => {
    return query("SELECT * FROM announcements ORDER BY created_at DESC");
  },

  addAnnouncement: async (a: Announcement) => {
    await run("INSERT INTO announcements (id, title, content, target_role, priority, attachment_url, attachment_type, created_at, created_by, is_synced) VALUES (?,?,?,?,?,?,?,?,?,0)",
      [a.id, a.title, a.content, a.target_role, a.priority, a.attachment_url, a.attachment_type, a.created_at, a.created_by]
    );
  },

  deleteAnnouncement: async (id: string) => {
    await run("DELETE FROM announcements WHERE id=?", [id]);
  },

  getLogs: async (): Promise<AuditLog[]> => {
    return query("SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100");
  },

  addLog: async (l: AuditLog) => {
    await run("INSERT INTO audit_logs (id, action, details, user_id, timestamp, is_synced) VALUES (?,?,?,?,?,0)",
      [l.id, l.action, l.details, l.user_id, l.timestamp]
    );
  },

  getMessages: async (): Promise<Message[]> => {
    const rows = query("SELECT * FROM messages");
    return rows.map((r: any) => ({
      id: r.id,
      sender_id: r.sender_id,
      receiver_id: r.receiver_id,
      content: r.content,
      type: r.msg_type,
      read: r.is_read === 1,
      timestamp: r.created_at,
      related_student_id: r.related_student_id,
      report_link: r.report_link
    }));
  },

  addMessage: async (m: Message) => {
    await run("INSERT INTO messages (id, sender_id, receiver_id, content, msg_type, is_read, related_student_id, report_link, created_at, is_synced) VALUES (?,?,?,?,?,?,?,?,?,0)",
      [m.id, m.sender_id, m.receiver_id, m.content, m.type, m.read ? 1 : 0, m.related_student_id, m.report_link, m.timestamp]
    );
  },

  markMessageRead: async (id: string) => {
    await run("UPDATE messages SET is_read=1, is_synced=0 WHERE id=?", [id]);
  },

  // --- ANALYSIS ---
  getStudentAnalysis: async (studentId: string): Promise<StudentAnalysis[]> => {
    const rows = query("SELECT * FROM student_analysis WHERE student_id = ?", [studentId]);
    return rows.map((r: any) => ({
      id: r.id,
      student_id: r.student_id,
      analysis_type: r.analysis_type,
      created_at: r.created_at,
      raw_metrics: JSON.parse(r.raw_metrics),
      psychometrics: JSON.parse(r.psychometrics),
      risk_score: r.risk_score,
      mastery_score: r.mastery_score,
      engagement_score: r.engagement_score,
      anxiety_estimate: r.anxiety_estimate,
      confidence_estimate: r.confidence_estimate,
      error_profile: JSON.parse(r.error_profile),
      explanation: r.explanation || "Analysis Report", 
      recommendations: JSON.parse(r.recommendations)
    }));
  },

  saveAnalysis: async (a: StudentAnalysis) => {
    await run(`INSERT INTO student_analysis 
      (id, student_id, analysis_type, created_at, raw_metrics, psychometrics, risk_score, mastery_score, engagement_score, anxiety_estimate, confidence_estimate, error_profile, recommendations, explanation, is_synced)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,0)`,
      [a.id, a.student_id, a.analysis_type, a.created_at, JSON.stringify(a.raw_metrics), JSON.stringify(a.psychometrics), 
       a.risk_score, a.mastery_score, a.engagement_score, a.anxiety_estimate, a.confidence_estimate, JSON.stringify(a.error_profile), JSON.stringify(a.recommendations), a.explanation]
    );
  }
};
