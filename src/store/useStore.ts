
import { create } from 'zustand';
import { User, UserRole, Classroom, Subject, TeacherAssignment, SchoolProfile, GradeCurriculum, Message, AuditLog, Announcement, TimetableEntry } from '../types';
import { dbAdapter } from '../api/dbAdapter';

interface AppState {
  isInitialized: boolean;
  currentUser: User | null;
  isOnline: boolean;
  isSidebarOpen: boolean;
  syncStatus: 'idle' | 'syncing' | 'error' | 'success';
  lastSyncTime: string | null;
  
  schoolProfile: SchoolProfile;
  auditLogs: AuditLog[];
  announcements: Announcement[];

  users: User[];
  classrooms: Classroom[];
  subjects: Subject[];
  curriculum: GradeCurriculum[];
  assignments: TeacherAssignment[];
  timetable: TimetableEntry[];
  messages: Message[];

  // Actions
  initialize: () => Promise<void>;
  sync: () => Promise<void>;
  forceSync: () => Promise<void>;
  
  login: (user: User) => { success: boolean, message?: string };
  logout: () => void;
  setOnlineStatus: (status: boolean) => void;
  toggleSidebar: () => void;
  setSyncStatus: (status: 'idle' | 'syncing' | 'error' | 'success') => void;
  
  updateSchoolProfile: (profile: SchoolProfile) => Promise<void>;
  
  addClassroom: (c: Classroom) => Promise<void>;
  removeClassroom: (id: string) => Promise<void>;
  addSubject: (s: Subject) => Promise<void>;
  
  addCurriculumPart: (c: GradeCurriculum) => Promise<void>;
  removeCurriculumPart: (id: string) => Promise<void>;
  
  assignTeacher: (a: TeacherAssignment) => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;

  addTimetableEntry: (entry: TimetableEntry) => Promise<void>;
  removeTimetableEntry: (id: string) => Promise<void>;

  addUser: (u: User) => Promise<void>;
  updateUser: (u: User) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  approveUser: (id: string) => Promise<void>;
  rejectUser: (id: string) => Promise<void>;

  sendMessage: (msg: Message) => Promise<void>;
  markMessageRead: (id: string) => Promise<void>;

  addAnnouncement: (announcement: Announcement) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  
  // Enterprise Actions
  addAuditLog: (action: string, details: string) => void;
}

// Helper to create log entry
const createLog = (state: AppState, action: string, details: string): AuditLog => {
  const log: AuditLog = {
    id: `log_${Date.now()}_${Math.random()}`,
    action,
    details,
    user_id: state.currentUser?.id || 'system',
    timestamp: new Date().toISOString()
  };
  // Fire and forget log save
  dbAdapter.addLog(log);
  return log;
};

export const useStore = create<AppState>((set, get) => ({
  isInitialized: false,
  currentUser: null,
  isOnline: navigator.onLine,
  isSidebarOpen: true,
  syncStatus: 'idle',
  lastSyncTime: null,

  // Default Empty State
  schoolProfile: {
    name: 'جاري التحميل...',
    country: '', governorate: '', educational_zone: '', address: '', phone: '', principal_name: '', principal_gender: 'male'
  },
  auditLogs: [],
  announcements: [],
  users: [],
  classrooms: [],
  subjects: [],
  curriculum: [],
  assignments: [],
  timetable: [],
  messages: [],

  initialize: async () => {
    if (get().isInitialized) return;
    
    try {
      await dbAdapter.init();

      // Load Real Data from DB
      const profile = await dbAdapter.getSchoolProfile();
      const users = await dbAdapter.getUsers();
      const classrooms = await dbAdapter.getClassrooms();
      const subjects = await dbAdapter.getSubjects();
      const curriculum = await dbAdapter.getCurriculum();
      const assignments = await dbAdapter.getAssignments();
      const timetable = await dbAdapter.getTimetable();
      const announcements = await dbAdapter.getAnnouncements();
      const logs = await dbAdapter.getLogs();
      const messages = await dbAdapter.getMessages();

      set({
        isInitialized: true,
        schoolProfile: profile || { 
            name: 'مدرسة المنارة النموذجية', 
            country: 'سوريا', governorate: 'دمشق', educational_zone: '', address: '', phone: '', principal_name: '', principal_gender: 'male' 
        },
        users,
        classrooms,
        subjects,
        curriculum,
        assignments,
        timetable,
        announcements,
        auditLogs: logs,
        messages
      });

      // Start Sync Interval
      setInterval(() => {
        if (get().isOnline) {
          get().sync();
        }
      }, 120000); // Every 2 mins
      
      // Initial Sync if online
      if (navigator.onLine) {
          get().sync();
      }

    } catch (e) {
      console.error("Failed to initialize store from DB", e);
    }
  },

  sync: async () => {
    if (!get().isOnline) return;
    set({ syncStatus: 'syncing' });
    try {
        await dbAdapter.sync();
        
        // Refresh data after sync
        const users = await dbAdapter.getUsers();
        const messages = await dbAdapter.getMessages();
        const announcements = await dbAdapter.getAnnouncements();
        const assignments = await dbAdapter.getAssignments();
        
        set({ 
            syncStatus: 'success', 
            users, messages, announcements, assignments,
            lastSyncTime: new Date().toLocaleTimeString()
        });
    } catch (e) {
        console.error("Sync failed", e);
        set({ syncStatus: 'error' });
    }
    setTimeout(() => set({ syncStatus: 'idle' }), 3000);
  },

  forceSync: async () => {
    await get().sync();
  },

  login: (user) => {
    if (user.status === 'pending') {
        return { success: false, message: 'حسابك في انتظار موافقة الإدارة.' };
    }
    if (user.status === 'suspended') {
        return { success: false, message: 'تم إيقاف هذا الحساب. راجع الإدارة.' };
    }
    
    set((state) => ({ 
        currentUser: user,
        auditLogs: [...state.auditLogs, createLog(state, 'LOGIN', `User ${user.name} logged in`)]
    }));
    return { success: true };
  },
  
  logout: () => set((state) => ({ 
      currentUser: null,
      auditLogs: [...state.auditLogs, createLog(state, 'LOGOUT', `User ${state.currentUser?.name} logged out`)] 
  })),
  
  setOnlineStatus: (status) => {
    set({ isOnline: status });
    if (status) get().sync();
  },
  
  setSyncStatus: (status) => set({ syncStatus: status }),
  
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  updateSchoolProfile: async (profile) => {
    await dbAdapter.updateSchoolProfile(profile);
    set((state) => ({ 
      schoolProfile: profile,
      auditLogs: [...state.auditLogs, createLog(state, 'UPDATE_SETTINGS', 'School profile updated')] 
    }));
  },
  
  addClassroom: async (c) => {
    await dbAdapter.addClassroom(c);
    set((state) => ({ classrooms: [...state.classrooms, c] }));
  },
  
  removeClassroom: async (id) => {
    await dbAdapter.deleteClassroom(id);
    set((state) => ({ classrooms: state.classrooms.filter(c => c.id !== id) }));
  },

  addSubject: async (s) => {
    await dbAdapter.addSubject(s);
    set((state) => ({ subjects: [...state.subjects, s] }));
  },
  
  addCurriculumPart: async (c) => {
    await dbAdapter.addCurriculum(c);
    set((state) => ({ curriculum: [...state.curriculum, c] }));
  },
  removeCurriculumPart: async (id) => {
    await dbAdapter.removeCurriculum(id);
    set((state) => ({ curriculum: state.curriculum.filter(c => c.id !== id) }));
  },
  
  assignTeacher: async (a) => {
    await dbAdapter.addAssignment(a);
    set((state) => ({ 
      assignments: [...state.assignments, a],
      auditLogs: [...state.auditLogs, createLog(state, 'ASSIGN_TEACHER', `Assigned teacher ${a.teacher_id} to class ${a.classroom_id}`)] 
    }));
  },
  deleteAssignment: async (id) => {
    await dbAdapter.deleteAssignment(id);
    set((state) => ({ 
      assignments: state.assignments.filter(a => a.id !== id),
      auditLogs: [...state.auditLogs, createLog(state, 'DELETE_ASSIGNMENT', `Deleted assignment ${id}`)] 
    }));
  },

  addTimetableEntry: async (entry) => {
    await dbAdapter.addTimetable(entry);
    set((state) => {
      const cleanList = state.timetable.filter(t => !(t.classroom_id === entry.classroom_id && t.day === entry.day && t.period === entry.period));
      return { 
          timetable: [...cleanList, entry],
          auditLogs: [...state.auditLogs, createLog(state, 'UPDATE_TIMETABLE', `Set timetable for ${entry.classroom_id} Day ${entry.day} P${entry.period}`)]
      };
    });
  },
  removeTimetableEntry: async (id) => {
    await dbAdapter.removeTimetable(id);
    set((state) => ({ timetable: state.timetable.filter(t => t.id !== id) }));
  },

  addUser: async (u) => {
    await dbAdapter.saveUser(u);
    set((state) => ({ 
      users: [...state.users, u],
      auditLogs: [...state.auditLogs, createLog(state, 'ADD_USER', `Added new user: ${u.name} (${u.role})`)] 
    }));
  },
  updateUser: async (updatedUser) => {
    await dbAdapter.saveUser(updatedUser);
    set((state) => ({
      users: state.users.map(u => u.id === updatedUser.id ? updatedUser : u),
      auditLogs: [...state.auditLogs, createLog(state, 'UPDATE_USER', `Updated user: ${updatedUser.name} (${updatedUser.role})`)]
    }));
  },
  deleteUser: async (id) => {
    await dbAdapter.deleteUser(id);
    set((state) => ({ 
      users: state.users.filter(u => u.id !== id),
      auditLogs: [...state.auditLogs, createLog(state, 'DELETE_USER', `Deleted user with ID ${id}`)] 
    }));
  },
  
  approveUser: async (id) => {
    const user = get().users.find(u => u.id === id);
    if (user) {
       const updated = { ...user, status: 'active' as const };
       await dbAdapter.saveUser(updated);
       set((state) => ({ 
        users: state.users.map(u => u.id === id ? updated : u),
        auditLogs: [...state.auditLogs, createLog(state, 'APPROVE_USER', `Approved user registration: ${id}`)] 
      }));
    }
  },
  
  rejectUser: async (id) => {
    await dbAdapter.deleteUser(id);
    set((state) => ({ 
      users: state.users.filter(u => u.id !== id),
      auditLogs: [...state.auditLogs, createLog(state, 'REJECT_USER', `Rejected user registration: ${id}`)] 
    }));
  },

  sendMessage: async (msg) => {
    await dbAdapter.addMessage(msg);
    set((state) => ({ messages: [...state.messages, msg] }));
  },
  markMessageRead: async (id) => {
    await dbAdapter.markMessageRead(id);
    set((state) => ({
      messages: state.messages.map(m => m.id === id ? { ...m, read: true } : m)
    }));
  },

  addAnnouncement: async (a) => {
    await dbAdapter.addAnnouncement(a);
    set((state) => ({
      announcements: [a, ...state.announcements],
      auditLogs: [...state.auditLogs, createLog(state, 'PUBLISH_ANNOUNCEMENT', `Published: ${a.title}`)]
    }));
  },

  deleteAnnouncement: async (id) => {
    await dbAdapter.deleteAnnouncement(id);
    set((state) => ({
      announcements: state.announcements.filter(a => a.id !== id),
      auditLogs: [...state.auditLogs, createLog(state, 'DELETE_ANNOUNCEMENT', `Deleted announcement ${id}`)]
    }));
  },

  addAuditLog: (action, details) => {
      set((state) => ({ auditLogs: [...state.auditLogs, createLog(state, action, details)] }));
  }
}));

window.addEventListener('online', () => useStore.getState().setOnlineStatus(true));
window.addEventListener('offline', () => useStore.getState().setOnlineStatus(false));
