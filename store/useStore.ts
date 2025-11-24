import { create } from 'zustand';
import { User, UserRole, Classroom, Subject, TeacherAssignment, SchoolProfile, GradeCurriculum, Message, AuditLog, Announcement, TimetableEntry } from '../types';

interface AppState {
  currentUser: User | null;
  isOnline: boolean;
  isSidebarOpen: boolean;
  syncStatus: 'idle' | 'syncing' | 'error' | 'success';
  
  // School Data
  schoolProfile: SchoolProfile;
  
  // Enterprise Data
  auditLogs: AuditLog[];
  announcements: Announcement[];

  // Mock Data Stores
  users: User[];
  classrooms: Classroom[];
  subjects: Subject[];
  curriculum: GradeCurriculum[];
  assignments: TeacherAssignment[];
  timetable: TimetableEntry[]; // New Timetable Store
  messages: Message[];

  // Actions
  login: (user: User) => { success: boolean, message?: string };
  logout: () => void;
  setOnlineStatus: (status: boolean) => void;
  toggleSidebar: () => void;
  setSyncStatus: (status: 'idle' | 'syncing' | 'error' | 'success') => void;
  
  updateSchoolProfile: (profile: SchoolProfile) => void;
  
  addClassroom: (c: Classroom) => void;
  addSubject: (s: Subject) => void;
  
  addCurriculumPart: (c: GradeCurriculum) => void;
  removeCurriculumPart: (id: string) => void;
  
  assignTeacher: (a: TeacherAssignment) => void;
  deleteAssignment: (id: string) => void;

  // Timetable Actions
  addTimetableEntry: (entry: TimetableEntry) => void;
  removeTimetableEntry: (id: string) => void;

  addUser: (u: User) => void;
  updateUser: (u: User) => void;
  deleteUser: (id: string) => void;
  approveUser: (id: string) => void;
  rejectUser: (id: string) => void;

  sendMessage: (msg: Message) => void;
  markMessageRead: (id: string) => void;

  // Enterprise Actions
  addAuditLog: (action: string, details: string) => void;
  addAnnouncement: (announcement: Announcement) => void;
  deleteAnnouncement: (id: string) => void;
}

// Helper to create log entry
const createLog = (state: AppState, action: string, details: string): AuditLog => ({
    id: `log_${Date.now()}_${Math.random()}`,
    action,
    details,
    user_id: state.currentUser?.id || 'system',
    timestamp: new Date().toISOString()
});

export const useStore = create<AppState>((set, get) => ({
  currentUser: null,
  isOnline: navigator.onLine,
  isSidebarOpen: true,
  syncStatus: 'idle',

  // Initial School Profile
  schoolProfile: {
    name: 'مدرسة المنارة النموذجية',
    country: 'الجمهورية العربية السورية',
    governorate: 'دمشق',
    educational_zone: 'المزة',
    address: 'شارع الفيلات الغربية',
    phone: '011-666555',
    principal_name: 'أ. عصام الدين',
    principal_gender: 'male',
    logo_url: undefined
  },

  auditLogs: [
    { id: 'log_0', action: 'SYSTEM_INIT', details: 'تم تهيئة النظام بنجاح', user_id: 'system', timestamp: new Date().toISOString() }
  ],

  announcements: [
    { 
        id: 'ann_1', 
        title: 'موعد الامتحانات النصفية', 
        content: 'يرجى العلم أن الامتحانات ستبدأ بتاريخ 15/11/2024.', 
        target_role: 'all', 
        priority: 'urgent', 
        created_at: new Date().toISOString(), 
        created_by: 'admin_01' 
    },
    { 
        id: 'ann_img_demo', 
        title: 'جدول الأنشطة اللاصفية', 
        content: 'يرجى الاطلاع على جدول الأنشطة المرفق للأسبوع القادم.', 
        target_role: 'all', 
        priority: 'normal', 
        created_at: new Date(Date.now() - 86400000).toISOString(), 
        created_by: 'admin_01',
        attachment_type: 'image',
        attachment_url: 'https://placehold.co/600x400/1B395C/ffffff?text=Activities+Schedule'
    },
    { 
        id: 'ann_critical_demo', 
        title: 'تنبيه عاجل: عطلة رسمية', 
        content: 'تعطل الجهات العامة يوم غد بسبب الظروف الجوية السائدة.', 
        target_role: 'all', 
        priority: 'critical', 
        created_at: new Date(Date.now() - 3600000).toISOString(), 
        created_by: 'admin_01'
    }
  ],

  // Mock Data
  users: [
    { id: 'admin_01', name: 'مدير المدرسة', email: 'admin@manara.edu.sy', role: UserRole.ADMIN, status: 'active', avatar_url: 'https://ui-avatars.com/api/?name=Admin&background=ef4444&color=fff', phone: '0933111222' },
    { id: 'teach_01', name: 'أ. محمد (رياضيات)', email: 'm.ahmed@manara.edu.sy', role: UserRole.TEACHER, status: 'active', specialization: 'الرياضيات', avatar_url: 'https://ui-avatars.com/api/?name=M+A&background=random', phone: '0944555666' },
    { id: 'teach_02', name: 'أ. سارة (فيزياء)', email: 's.khaled@manara.edu.sy', role: UserRole.TEACHER, status: 'active', specialization: 'العلوم الفيزيائية', avatar_url: 'https://ui-avatars.com/api/?name=S+K&background=random', phone: '0955666777' },
    { id: 'teach_03', name: 'أ. ماهر (هندسة)', email: 'm.maher@manara.edu.sy', role: UserRole.TEACHER, status: 'active', specialization: 'الرياضيات والهندسة', avatar_url: 'https://ui-avatars.com/api/?name=M+M&background=random', phone: '0966777888' },
    { id: 'std_01', name: 'سارة علي', email: 'sara@manara.edu.sy', role: UserRole.STUDENT, status: 'active', avatar_url: 'https://ui-avatars.com/api/?name=Sara&background=3BC9DB&color=fff', phone: '0988999000', classroom_id: 'c_10a' },
    { id: 'parent_01', name: 'ولي أمر سارة', email: 'parent@manara.edu.sy', role: UserRole.PARENT, status: 'active', student_child_id: 'std_01', avatar_url: 'https://ui-avatars.com/api/?name=Parent&background=22c55e&color=fff', phone: '0999000111' },
    { id: 'teach_pending', name: 'أ. جديد (انتظار)', email: 'new@manara.edu.sy', role: UserRole.TEACHER, status: 'pending', specialization: 'تاريخ', avatar_url: 'https://ui-avatars.com/api/?name=New&background=gray', phone: '0911111111' }
  ],
  classrooms: [
    // Cleaned names to contain ONLY Section Name
    { id: 'c_10a', name: 'شعبة 1', grade_level: 10 },
    { id: 'c_10b', name: 'شعبة 2', grade_level: 10 },
    { id: 'c_11s', name: 'علمي', grade_level: 11 },
  ],
  subjects: [
    { id: 'sub_math', name: 'الرياضيات', code: 'MATH' },
    { id: 'sub_phys', name: 'الفيزياء', code: 'PHYS' },
    { id: 'sub_chem', name: 'الكيمياء', code: 'CHEM' },
    { id: 'sub_ar', name: 'اللغة العربية', code: 'ARAB' },
  ],
  curriculum: [
    { id: 'curr_10_math_alg', grade_level: 10, subject_id: 'sub_math', part_name: 'الجبر والتحليل', weight: 3, max_score: 400 },
    { id: 'curr_10_math_geo', grade_level: 10, subject_id: 'sub_math', part_name: 'الهندسة', weight: 2, max_score: 200 },
    { id: 'curr_10_phys', grade_level: 10, subject_id: 'sub_phys', part_name: 'عام', weight: 3, max_score: 400 },
    { id: 'curr_11_math', grade_level: 11, subject_id: 'sub_math', part_name: 'عام', weight: 5, max_score: 600 },
  ],
  assignments: [
    { id: 'asg_1', teacher_id: 'teach_01', classroom_id: 'c_10a', subject_id: 'sub_math', part_name: 'الجبر والتحليل' },
    { id: 'asg_2', teacher_id: 'teach_03', classroom_id: 'c_10a', subject_id: 'sub_math', part_name: 'الهندسة' },
  ],
  timetable: [], // Empty initially
  messages: [
    { 
        id: 'msg_1', 
        sender_id: 'parent_01', 
        receiver_id: 'teach_01', 
        content: 'السلام عليكم، هل يمكنني الاستفسار عن مستوى سارة في الجبر؟', 
        timestamp: new Date(Date.now() - 86400000).toISOString(), 
        type: 'text', 
        read: true 
    },
    { 
        id: 'msg_2', 
        sender_id: 'teach_01', 
        receiver_id: 'parent_01', 
        content: 'وعليكم السلام. سارة ممتازة لكنها تحتاج قليلاً من التركيز في المعادلات.', 
        timestamp: new Date(Date.now() - 80000000).toISOString(), 
        type: 'text', 
        read: false 
    }
  ],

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
  
  setOnlineStatus: (status) => set({ isOnline: status }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSyncStatus: (status) => set({ syncStatus: status }),

  updateSchoolProfile: (profile) => set((state) => ({ 
      schoolProfile: profile,
      auditLogs: [...state.auditLogs, createLog(state, 'UPDATE_SETTINGS', 'School profile updated')] 
  })),
  
  addClassroom: (c) => set((state) => ({ classrooms: [...state.classrooms, c] })),
  addSubject: (s) => set((state) => ({ subjects: [...state.subjects, s] })),
  
  addCurriculumPart: (c) => set((state) => ({ curriculum: [...state.curriculum, c] })),
  removeCurriculumPart: (id) => set((state) => ({ curriculum: state.curriculum.filter(c => c.id !== id) })),
  
  assignTeacher: (a) => set((state) => ({ 
      assignments: [...state.assignments, a],
      auditLogs: [...state.auditLogs, createLog(state, 'ASSIGN_TEACHER', `Assigned teacher ${a.teacher_id} to class ${a.classroom_id}`)] 
  })),
  deleteAssignment: (id) => set((state) => ({ 
      assignments: state.assignments.filter(a => a.id !== id),
      auditLogs: [...state.auditLogs, createLog(state, 'DELETE_ASSIGNMENT', `Deleted assignment ${id}`)] 
  })),

  // Timetable
  addTimetableEntry: (entry) => set((state) => {
      // Remove any existing entry for this slot (overwrite)
      const cleanList = state.timetable.filter(t => !(t.classroom_id === entry.classroom_id && t.day === entry.day && t.period === entry.period));
      return { 
          timetable: [...cleanList, entry],
          auditLogs: [...state.auditLogs, createLog(state, 'UPDATE_TIMETABLE', `Set timetable for ${entry.classroom_id} Day ${entry.day} P${entry.period}`)]
      };
  }),
  removeTimetableEntry: (id) => set((state) => ({
      timetable: state.timetable.filter(t => t.id !== id)
  })),

  addUser: (u) => set((state) => ({ 
      users: [...state.users, u],
      auditLogs: [...state.auditLogs, createLog(state, 'ADD_USER', `Added new user: ${u.name} (${u.role})`)] 
  })),
  updateUser: (updatedUser) => set((state) => ({
      users: state.users.map(u => u.id === updatedUser.id ? updatedUser : u),
      auditLogs: [...state.auditLogs, createLog(state, 'UPDATE_USER', `Updated user: ${updatedUser.name} (${updatedUser.role})`)]
  })),
  deleteUser: (id) => set((state) => ({ 
      users: state.users.filter(u => u.id !== id),
      auditLogs: [...state.auditLogs, createLog(state, 'DELETE_USER', `Deleted user with ID ${id}`)] 
  })),
  
  approveUser: (id) => set((state) => ({ 
    users: state.users.map(u => u.id === id ? { ...u, status: 'active' } : u),
    auditLogs: [...state.auditLogs, createLog(state, 'APPROVE_USER', `Approved user registration: ${id}`)] 
  })),
  
  rejectUser: (id) => set((state) => ({ 
    users: state.users.filter(u => u.id !== id),
    auditLogs: [...state.auditLogs, createLog(state, 'REJECT_USER', `Rejected user registration: ${id}`)] 
  })),

  sendMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  markMessageRead: (id) => set((state) => ({
    messages: state.messages.map(m => m.id === id ? { ...m, read: true } : m)
  })),

  // Enterprise Actions
  addAuditLog: (action, details) => set((state) => ({
      auditLogs: [...state.auditLogs, createLog(state, action, details)]
  })),

  addAnnouncement: (announcement) => set((state) => ({
      announcements: [announcement, ...state.announcements],
      auditLogs: [...state.auditLogs, createLog(state, 'PUBLISH_ANNOUNCEMENT', `Published: ${announcement.title}`)]
  })),

  deleteAnnouncement: (id) => set((state) => ({
      announcements: state.announcements.filter(a => a.id !== id),
      auditLogs: [...state.auditLogs, createLog(state, 'DELETE_ANNOUNCEMENT', `Deleted announcement ${id}`)]
  }))
}));

window.addEventListener('online', () => useStore.getState().setOnlineStatus(true));
window.addEventListener('offline', () => useStore.getState().setOnlineStatus(false));