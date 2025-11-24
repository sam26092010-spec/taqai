
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { AnnouncementPriority } from '../types';
import { 
  LayoutDashboard, 
  BrainCircuit, 
  User, 
  Settings, 
  LogOut, 
  Menu, 
  Wifi, 
  WifiOff,
  MessageSquare,
  Users,
  ShieldCheck,
  Baby,
  BookOpen,
  Library,
  Building2,
  Mail,
  Bell,
  RefreshCw,
  Cloud,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { APP_NAME } from '../constants';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isSidebarOpen, toggleSidebar, currentUser, logout, isOnline, schoolProfile, messages, announcements, sync, syncStatus, lastSyncTime } = useStore();
  const location = useLocation();

  // Calculate unread messages
  const unreadCount = messages.filter(m => m.receiver_id === currentUser?.id && !m.read).length;

  // Filter Announcements for current user
  const relevantAnnouncements = announcements.filter(a => 
    a.target_role === 'all' || a.target_role === currentUser?.role
  );

  const navItems = [
    // Common
    { icon: LayoutDashboard, label: 'لوحة القيادة', path: '/', role: 'all' },
    
    // Admin Only
    { icon: ShieldCheck, label: 'إحصائيات الإدارة', path: '/admin', role: 'admin' },
    { icon: Building2, label: 'إعدادات المدرسة', path: '/admin/settings', role: 'admin' },
    { icon: Library, label: 'الهيكل الأكاديمي', path: '/admin/academic', role: 'admin' },
    { icon: Users, label: 'إدارة المستخدمين', path: '/admin/users', role: 'admin' },
    
    // Teacher Only
    { icon: User, label: 'قائمة الطلاب', path: '/students', role: 'teacher' },
    { icon: BrainCircuit, label: 'تشغيل التحليل', path: '/run-analysis', role: 'teacher' }, 
    { icon: Mail, label: 'الرسائل', path: '/messages', role: 'teacher', badge: unreadCount },
    
    // Student Only
    { icon: BrainCircuit, label: 'نتائجي', path: '/analysis', role: 'student' }, 
    { icon: MessageSquare, label: 'المساعد الذكي', path: '/chat', role: 'student' },
    
    // Parent Only
    { icon: Baby, label: 'متابعة الأبناء', path: '/analysis', role: 'parent' },
    { icon: Mail, label: 'تواصل مع المعلمين', path: '/messages', role: 'parent', badge: unreadCount },
  ];

  const filteredNav = navItems.filter(item => {
    if (item.role === 'all') return true;
    if (currentUser?.role === 'admin') return true; 
    return item.role === currentUser?.role;
  });

  const getPriorityBadge = (priority: AnnouncementPriority) => {
      switch(priority) {
          case 'critical': return <span className="bg-red-600 text-white px-2 py-0.5 rounded text-[10px] font-bold ml-2 animate-pulse">بالسرعة القصوى</span>;
          case 'urgent': return <span className="bg-orange-500 text-white px-2 py-0.5 rounded text-[10px] font-bold ml-2">عاجل</span>;
          case 'important': return <span className="bg-blue-500 text-white px-2 py-0.5 rounded text-[10px] font-bold ml-2">هام</span>;
          default: return null;
      }
  };

  return (
    <div className="flex h-screen bg-navy-900 text-white overflow-hidden font-sans">
      {/* Sidebar */}
      <aside 
        className={`
          ${isSidebarOpen ? 'w-64' : 'w-20'} 
          bg-navy-800 border-l border-navy-700 transition-all duration-300 flex flex-col z-20
        `}
      >
        <div className="p-4 flex items-center justify-between border-b border-navy-700 h-16">
          {isSidebarOpen && (
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-accent-blue tracking-wider">{APP_NAME}</h1>
              <span className="text-[10px] text-gray-400">للتقييم الذكي</span>
            </div>
          )}
          <button onClick={toggleSidebar} className="p-2 hover:bg-navy-700 rounded-lg">
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 py-6 space-y-2 px-2 overflow-y-auto custom-scrollbar">
          {filteredNav.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.label} 
                to={item.path}
                className={`
                  flex items-center p-3 rounded-xl transition-colors relative
                  ${isActive ? 'bg-accent-blue text-white shadow-lg shadow-blue-900/20' : 'text-gray-400 hover:bg-navy-700 hover:text-white'}
                `}
              >
                <item.icon size={24} className={isSidebarOpen ? 'ml-3' : 'mx-auto'} />
                {isSidebarOpen && <span className="font-medium">{item.label}</span>}
                
                {/* Badge for messages */}
                {item.badge && item.badge > 0 && (
                   <div className={`absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center ${!isSidebarOpen && 'top-0 right-0'}`}>
                     {item.badge}
                   </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sync Status Button in Sidebar */}
        <div className="px-4 pb-2">
            <button
                onClick={() => sync()}
                disabled={syncStatus === 'syncing'}
                className={`
                    w-full flex items-center justify-center gap-2 p-3 rounded-xl border transition-all relative overflow-hidden group
                    ${syncStatus === 'syncing' ? 'bg-navy-700 border-yellow-500/50 text-yellow-500' : 
                      syncStatus === 'success' ? 'bg-navy-700 border-green-500/50 text-green-500' : 
                      syncStatus === 'error' ? 'bg-navy-700 border-red-500/50 text-red-500' :
                      'bg-navy-900 border-navy-700 hover:border-accent-blue text-gray-400 hover:text-white'}
                `}
            >
                {syncStatus === 'syncing' && <RefreshCw size={18} className="animate-spin" />}
                {syncStatus === 'success' && <CheckCircle size={18} />}
                {syncStatus === 'error' && <AlertTriangle size={18} />}
                {syncStatus === 'idle' && <Cloud size={18} />}
                
                {isSidebarOpen && (
                    <div className="flex flex-col items-start">
                        <span className="text-sm font-bold">
                            {syncStatus === 'syncing' ? 'جاري المزامنة...' : 
                             syncStatus === 'success' ? 'تمت المزامنة' : 
                             syncStatus === 'error' ? 'خطأ في الاتصال' : 'مزامنة السحابة'}
                        </span>
                        {lastSyncTime && syncStatus !== 'syncing' && (
                            <span className="text-[9px] opacity-70">آخر تحديث: {lastSyncTime}</span>
                        )}
                    </div>
                )}
            </button>
        </div>

        <div className="p-4 border-t border-navy-700">
          {isSidebarOpen ? (
            <div className="flex items-center gap-3">
              <img src={currentUser?.avatar_url} alt="Avatar" className="w-10 h-10 rounded-full border-2 border-accent-blue" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{currentUser?.name}</p>
                <p className="text-xs text-gray-400 truncate capitalize">{
                  currentUser?.role === 'admin' ? 'مدير النظام' :
                  currentUser?.role === 'teacher' ? 'معلم' :
                  currentUser?.role === 'parent' ? 'ولي أمر' : 'طالب'
                }</p>
              </div>
              <button onClick={logout} className="text-red-400 hover:text-red-300"><LogOut size={18}/></button>
            </div>
          ) : (
            <button onClick={logout} className="w-full flex justify-center text-red-400"><LogOut size={24}/></button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-navy-900 relative">
        {/* Top Bar with School Info */}
        <header className="h-16 bg-navy-900/80 backdrop-blur-md border-b border-navy-700 flex items-center justify-between px-6 z-10 sticky top-0">
          <div className="flex items-center gap-4">
            {schoolProfile.logo_url ? (
                <img src={schoolProfile.logo_url} alt="Logo" className="h-10 w-10 object-contain" />
            ) : (
                <div className="h-10 w-10 bg-accent-blue/20 rounded-lg flex items-center justify-center text-accent-blue">
                    <Building2 size={20} />
                </div>
            )}
            <div>
                <h2 className="text-lg font-bold text-white leading-tight">{schoolProfile.name}</h2>
                <p className="text-xs text-gray-400 flex items-center gap-1">
                    {schoolProfile.governorate} - {schoolProfile.educational_zone}
                </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${isOnline ? 'bg-green-900/30 text-accent-green' : 'bg-red-900/30 text-red-500'}`}>
              {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
              <span>{isOnline ? 'متصل' : 'غير متصل'}</span>
            </div>
          </div>
        </header>

        {/* Announcements Ticker */}
        {relevantAnnouncements.length > 0 && (
          <div className="bg-navy-800 border-b border-navy-700 h-10 flex items-center overflow-hidden relative group cursor-default">
            <div className="absolute right-0 top-0 h-full bg-navy-700 px-3 flex items-center z-10 text-xs font-bold text-accent-cyan shadow-lg shadow-navy-900/50">
              <Bell size={14} className="ml-2" />
              تحديثات
            </div>
            <div className="whitespace-nowrap animate-ticker flex items-center">
              {relevantAnnouncements.map((ann, idx) => (
                <span key={ann.id} className="mx-8 text-sm text-gray-300 inline-flex items-center">
                   {getPriorityBadge(ann.priority)}
                   <span className="font-bold text-white mx-1">[{ann.title}]</span> 
                   {ann.content}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
};
