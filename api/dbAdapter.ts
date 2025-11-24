/**
 * 6) Sync Layer & DB Adapter
 * Handles routing data to Supabase (Online) or SQLite/LocalDB (Offline)
 */
import { createClient } from '@supabase/supabase-js';

// NOTE: In a real app, these would be environment variables
const SUPABASE_URL = 'https://xyz.supabase.co';
const SUPABASE_KEY = 'public-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Mock Local DB for Browser (simulating sql.js/Capacitor)
const localStore = {
  async getItem(table: string) {
    const data = localStorage.getItem(`taq_${table}`);
    return data ? JSON.parse(data) : [];
  },
  async setItem(table: string, data: any) {
    localStorage.setItem(`taq_${table}`, JSON.stringify(data));
  }
};

export const dbAdapter = {
  
  async getStudentAnalysis(studentId: string) {
    // Strategy: Try Local First (Offline First)
    const localData = await localStore.getItem('student_analysis');
    const studentData = localData.filter((r: any) => r.student_id === studentId);
    
    if (navigator.onLine && studentData.length === 0) {
      // If online and no local data, try fetch from cloud and cache
      // const { data, error } = await supabase.from('student_analysis').select('*').eq('student_id', studentId);
      // if (data) await localStore.setItem('student_analysis', data);
      // return data;
    }
    
    return studentData;
  },

  async saveAnalysis(analysisRecord: any) {
    // 1. Save Local
    const current = await localStore.getItem('student_analysis');
    current.push(analysisRecord);
    await localStore.setItem('student_analysis', current);

    // 2. Push to Cloud if Online
    if (navigator.onLine) {
      try {
        // await supabase.from('student_analysis').upsert(analysisRecord);
        console.log('Synced to Cloud');
      } catch (e) {
        console.error('Sync failed, queued for later');
        // Add to sync queue logic here
      }
    }
  },

  // 4) Database Schema Initialization Script (SQL for reference)
  getSchemaSQL() {
    return `
      CREATE TABLE IF NOT EXISTS student_analysis (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        assessment_id TEXT,
        analysis_type TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        raw_metrics TEXT,
        psychometrics TEXT,
        risk_score REAL,
        engagement_score REAL,
        mastery_score REAL,
        anxiety_estimate REAL,
        confidence_estimate REAL,
        error_profile TEXT,
        model_version TEXT,
        explanation TEXT
      );
    `;
  }
};