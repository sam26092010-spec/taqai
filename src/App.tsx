
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { useStore } from './store/useStore';
import { RunAnalysis } from './pages/analysis/RunAnalysis';
import { StudentAnalysis } from './pages/analysis/StudentAnalysis';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AcademicManagement } from './pages/admin/AcademicManagement';
import { UserManagement } from './pages/admin/UserManagement';
import { SchoolSettings } from './pages/admin/SchoolSettings';
import { ChatAI } from './components/ChatAI';
import { Messages } from './pages/messages/Messages';
import { UserRole, User } from './types';
import { ShieldCheck, Users, GraduationCap, User as UserIcon, Lock, ChevronDown, LogIn, UserPlus, Briefcase, Baby, Loader2 } from 'lucide-react';
import { APP_NAME } from './constants';

// Enhanced Login Page with Auth Form & Registration
const Login = () => {
  const { login, schoolProfile, users, addUser } = useStore();
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // Mock password check
  const [loginError, setLoginError] = useState('');
  
  // Registration State
  const [regRole, setRegRole] = useState<UserRole>(UserRole.TEACHER);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regSpec, setRegSpec] = useState('');
  const [regChildId, setRegChildId] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);

  const [showDemo, setShowDemo] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.email === email);
    if (user) {
        // Mock password check passed
        const result = login(user);
        if (!result.success) {
            setLoginError(result.message || 'خطأ في الدخول');
        }
    } else {
        setLoginError('البريد الإلكتروني غير مسجل في النظام');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic Validation
    if(!regName || !regEmail || !regPhone) {
        setLoginError('يرجى ملء كافة الحقول المطلوبة');
        return;
    }

    // Create User with Pending Status
    const newUser: User = {
        id: `${regRole}_${Date.now()}`,
        name: regName,
        email: regEmail,
        phone: regPhone,
        role: regRole,
        status: 'pending', // PENDING APPROVAL
        specialization: regRole === UserRole.TEACHER ? regSpec : undefined,
        student_child_id: regRole === UserRole.PARENT ? regChildId : undefined,
        avatar_url: `https://ui-avatars.com/api/?name=${regName.replace(' ', '+')}&background=random`
    };

    addUser(newUser);
    setRegSuccess(true);
    // Reset form
    setRegName(''); setRegEmail(''); setRegPhone('');
  };

  const handleDemoLogin = (role: UserRole) => {
    const demoUser = users.find(u => u.role === role && u.status === 'active');
    if (demoUser) login(demoUser);
  };

  return (
    <div className="min-h-screen bg-navy-900 flex relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[800px] h-[800px] bg-accent-blue/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-accent-cyan/5 rounded-full blur-3xl"></div>
      </div>

      {/* Left Side: Branding */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center items-center p-12 relative z-10 border-l border-navy-700 bg-navy-900/50 backdrop-blur-sm">
        <div className="text-center">
            <div className="w-24 h-24 bg-accent-blue/10 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-accent-blue/20">
                <ShieldCheck size={48} className="text-accent-blue"/>
            </div>
            <h1 className="text-5xl font-bold text-white mb-4 tracking-tight font-sans">
            {APP_NAME}
            </h1>
            <p className="text-gray-400 text-lg max-w-md mx-auto leading-relaxed">
            منصة المنارة السورية للتقييم الذكي. نظام متكامل لإدارة العملية التعليمية وتحليل الأداء باستخدام الذكاء الاصطناعي.
            </p>
            {schoolProfile.name && (
                <div className="mt-8 inline-block px-6 py-2 rounded-full bg-navy-800 border border-navy-700 text-accent-cyan text-sm font-bold">
                    {schoolProfile.name}
                </div>
            )}
        </div>
      </div>

      {/* Right Side: Forms */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 z-10">
        <div className="w-full max-w-md bg-navy-800 border border-navy-700 rounded-2xl p-8 shadow-2xl">
            
            {/* Toggle Login/Register */}
            <div className="flex mb-6 bg-navy-900 p-1 rounded-lg">
                <button 
                    onClick={() => { setIsRegistering(false); setRegSuccess(false); setLoginError(''); }}
                    className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${!isRegistering ? 'bg-navy-700 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    تسجيل الدخول
                </button>
                <button 
                    onClick={() => { setIsRegistering(true); setLoginError(''); }}
                    className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${isRegistering ? 'bg-accent-blue text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    حساب جديد
                </button>
            </div>

            {isRegistering ? (
                // --- Registration Form ---
                regSuccess ? (
                    <div className="text-center py-8 animate-fade-in">
                        <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <UserPlus size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">تم استلام طلبك!</h3>
                        <p className="text-gray-400 text-sm mb-6">
                            تم إرسال طلب تسجيلك إلى إدارة المدرسة.
                            <br/>
                            يرجى الانتظار حتى تتم الموافقة على حسابك وتفعيله.
                        </p>
                        <button 
                            onClick={() => { setIsRegistering(false); setRegSuccess(false); }}
                            className="text-accent-blue hover:underline"
                        >
                            العودة لتسجيل الدخول
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleRegister} className="space-y-4 animate-fade-in">
                        <div>
                            <label className="block text-xs text-gray-400 mb-2">نوع الحساب</label>
                            <div className="grid grid-cols-2 gap-3">
                                <button 
                                    type="button"
                                    onClick={() => setRegRole(UserRole.TEACHER)}
                                    className={`p-3 border rounded-xl flex items-center justify-center gap-2 ${regRole === UserRole.TEACHER ? 'border-accent-blue bg-accent-blue/10 text-accent-blue' : 'border-navy-600 bg-navy-900 text-gray-400'}`}
                                >
                                    <Briefcase size={16} /> معلم
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => setRegRole(UserRole.PARENT)}
                                    className={`p-3 border rounded-xl flex items-center justify-center gap-2 ${regRole === UserRole.PARENT ? 'border-green-500 bg-green-500/10 text-green-500' : 'border-navy-600 bg-navy-900 text-gray-400'}`}
                                >
                                    <Baby size={16} /> ولي أمر
                                </button>
                            </div>
                            <p className="text-[10px] text-gray-500 mt-1 mr-1">* الطلاب لا يمكنهم التسجيل ذاتياً، راجع الإدارة.</p>
                        </div>

                        <div>
                            <input 
                                type="text" 
                                placeholder="الاسم الكامل"
                                value={regName} onChange={e => setRegName(e.target.value)}
                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                            />
                        </div>
                        <div>
                            <input 
                                type="email" 
                                placeholder="البريد الإلكتروني"
                                value={regEmail} onChange={e => setRegEmail(e.target.value)}
                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                            />
                        </div>
                        <div>
                            <input 
                                type="text" 
                                placeholder="رقم الهاتف"
                                value={regPhone} onChange={e => setRegPhone(e.target.value)}
                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                            />
                        </div>

                        {/* Role Specific Fields */}
                        {regRole === UserRole.TEACHER && (
                             <div>
                                <input 
                                    type="text" 
                                    placeholder="التخصص (مثال: رياضيات)"
                                    value={regSpec} onChange={e => setRegSpec(e.target.value)}
                                    className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                                />
                            </div>
                        )}
                        {regRole === UserRole.PARENT && (
                             <div>
                                <input 
                                    type="text" 
                                    placeholder="معرف الطالب (الابن)"
                                    value={regChildId} onChange={e => setRegChildId(e.target.value)}
                                    className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                                />
                                <p className="text-[10px] text-gray-500 mt-1">يجب أن يطابق المعرف الموجود في سجلات المدرسة.</p>
                            </div>
                        )}

                        {loginError && <p className="text-red-500 text-sm text-center">{loginError}</p>}

                        <button 
                            type="submit"
                            className="w-full bg-accent-blue hover:bg-blue-600 text-white font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
                        >
                            إرسال طلب الانضمام
                        </button>
                    </form>
                )
            ) : (
                // --- Login Form ---
                <form onSubmit={handleLogin} className="space-y-4 animate-fade-in">
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">البريد الإلكتروني</label>
                        <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none transition-colors"
                            placeholder="example@manara.edu.sy"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">كلمة المرور</label>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none transition-colors"
                            placeholder="••••••••"
                        />
                    </div>
                    
                    {loginError && <p className="text-red-500 text-sm text-center">{loginError}</p>}

                    <button 
                        type="submit"
                        className="w-full bg-accent-blue hover:bg-blue-600 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
                    >
                        <LogIn size={20} />
                        دخول آمن
                    </button>
                </form>
            )}

            {/* Demo Login Shortcuts */}
            {!isRegistering && !regSuccess && (
                <div className="mt-6 pt-6 border-t border-navy-700">
                    <button 
                        onClick={() => setShowDemo(!showDemo)}
                        className="w-full flex items-center justify-between text-gray-400 hover:text-white text-sm"
                    >
                        <span>دخول تجريبي سريع (Demo)</span>
                        <ChevronDown size={16} className={`transform transition-transform ${showDemo ? 'rotate-180' : ''}`}/>
                    </button>
                    
                    {showDemo && (
                        <div className="grid grid-cols-2 gap-3 mt-4 animate-fade-in">
                            <button onClick={() => handleDemoLogin(UserRole.ADMIN)} className="p-2 bg-navy-900 rounded-lg text-xs hover:bg-navy-700 border border-navy-700 text-red-400">مدير النظام</button>
                            <button onClick={() => handleDemoLogin(UserRole.TEACHER)} className="p-2 bg-navy-900 rounded-lg text-xs hover:bg-navy-700 border border-navy-700 text-accent-blue">معلم</button>
                            <button onClick={() => handleDemoLogin(UserRole.STUDENT)} className="p-2 bg-navy-900 rounded-lg text-xs hover:bg-navy-700 border border-navy-700 text-accent-cyan">طالب</button>
                            <button onClick={() => handleDemoLogin(UserRole.PARENT)} className="p-2 bg-navy-900 rounded-lg text-xs hover:bg-navy-700 border border-navy-700 text-green-500">ولي أمر</button>
                        </div>
                    )}
                </div>
            )}
        </div>
        
        <footer className="mt-8 text-gray-500 text-xs text-center">
            © {new Date().getFullYear()} Manara-Sy Educational Systems. دمشق، سوريا.
        </footer>
      </div>
    </div>
  );
};

const DashboardWelcome = () => {
  const { currentUser, schoolProfile } = useStore();
  
  if (currentUser?.role === UserRole.ADMIN) {
    return <AdminDashboard />;
  }
  
  return (
    <div className="text-center mt-20 animate-fade-in">
      <div className="inline-block p-4 rounded-full bg-navy-800 border border-navy-700 mb-6">
        <img 
          src={currentUser?.avatar_url} 
          alt="Profile" 
          className="w-24 h-24 rounded-full border-4 border-navy-900"
        />
      </div>
      <h1 className="text-4xl font-bold text-white mb-4">
        مرحباً بك، {currentUser?.name}
      </h1>
      <p className="text-xl text-accent-blue mb-2">
        {currentUser?.role === UserRole.TEACHER && 'بوابة المعلم'}
        {currentUser?.role === UserRole.STUDENT && 'بوابة الطالب'}
        {currentUser?.role === UserRole.PARENT && 'بوابة ولي الأمر'}
      </p>
      <div className="mt-8 p-6 bg-navy-800 rounded-2xl max-w-lg mx-auto border border-navy-700">
        <h3 className="text-gray-400 text-sm mb-2">أنت الآن متصل بـ</h3>
        <p className="text-xl font-bold text-white">{schoolProfile.name}</p>
        <p className="text-gray-400 text-sm">{schoolProfile.governorate}</p>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const { currentUser, initialize, isInitialized } = useStore();

  useEffect(() => {
    initialize();
  }, []);

  if (!isInitialized) {
      return (
          <div className="min-h-screen bg-navy-900 flex items-center justify-center text-accent-blue">
              <div className="flex flex-col items-center gap-4">
                 <Loader2 size={48} className="animate-spin" />
                 <p className="text-lg font-bold">جاري تحميل قاعدة البيانات المحلية...</p>
                 <span className="text-xs text-gray-500">Manara-Sy Offline Database Engine</span>
              </div>
          </div>
      );
  }

  if (!currentUser) {
    return <Login />;
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardWelcome />} />
          <Route path="/admin" element={currentUser.role === UserRole.ADMIN ? <AdminDashboard /> : <Navigate to="/" />} />
          <Route path="/admin/academic" element={currentUser.role === UserRole.ADMIN ? <AcademicManagement /> : <Navigate to="/" />} />
          <Route path="/admin/users" element={currentUser.role === UserRole.ADMIN ? <UserManagement /> : <Navigate to="/" />} />
          <Route path="/admin/settings" element={currentUser.role === UserRole.ADMIN ? <SchoolSettings /> : <Navigate to="/" />} />
          
          {/* Analysis Routes Separation */}
          <Route path="/run-analysis" element={currentUser.role === UserRole.TEACHER ? <RunAnalysis /> : <Navigate to="/" />} />
          <Route path="/analysis" element={<StudentAnalysis />} />

          <Route path="/messages" element={<Messages />} />
          <Route path="/chat" element={<ChatAI />} />
          <Route path="/students" element={<div>قائمة الطلاب (قيد التطوير)</div>} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
