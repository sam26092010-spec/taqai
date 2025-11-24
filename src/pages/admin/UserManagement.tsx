

import React, { useState, useRef, useMemo } from 'react';
import { useStore } from '../../store/useStore';
import { UserRole, User } from '../../types';
import { Plus, Trash2, Users, GraduationCap, Baby, Briefcase, Search, BarChart2, AlertTriangle, X, Phone, UserPlus, Check, XCircle, FileSpreadsheet, ArrowRight, Loader2, CreditCard, Printer, Download, Filter, HelpCircle, ChevronRight, Layers, School, Pencil, RefreshCw, MessageCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { QRCodeSVG } from 'qrcode.react';

export const UserManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'teachers' | 'students' | 'parents' | 'requests'>('teachers');
  const [showImport, setShowImport] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
            <h1 className="text-2xl font-bold text-white">إدارة المستخدمين</h1>
            <p className="text-gray-400">سجل المعلمين، الطلاب، وأولياء الأمور</p>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={() => setShowImport(true)}
                className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold text-sm shadow-lg shadow-green-900/20"
            >
                <FileSpreadsheet size={18} />
                استيراد من Excel
            </button>
            <div className="flex bg-navy-800 p-1 rounded-lg border border-navy-700 overflow-x-auto">
                <TabButton active={activeTab === 'teachers'} onClick={() => setActiveTab('teachers')} icon={Briefcase} label="الهيئة التدريسية" />
                <TabButton active={activeTab === 'students'} onClick={() => setActiveTab('students')} icon={GraduationCap} label="الطلاب" />
                <TabButton active={activeTab === 'parents'} onClick={() => setActiveTab('parents')} icon={Baby} label="أولياء الأمور" />
                <TabButton active={activeTab === 'requests'} onClick={() => setActiveTab('requests')} icon={UserPlus} label="طلبات الانضمام" />
            </div>
        </div>
      </div>

      {showImport && <ImportWizard onClose={() => setShowImport(false)} />}

      <div className="bg-navy-800 rounded-2xl border border-navy-700 min-h-[500px] p-6">
        {activeTab === 'requests' ? (
             <RequestsManager />
        ) : (
             <UserList role={
                 activeTab === 'teachers' ? UserRole.TEACHER : 
                 activeTab === 'students' ? UserRole.STUDENT : UserRole.PARENT
             } />
        )}
      </div>
    </div>
  );
};

// --- EDIT / TRANSFER MODAL ---
const EditUserModal = ({ user, onClose }: { user: User; onClose: () => void }) => {
    const { updateUser, classrooms } = useStore();
    const [formData, setFormData] = useState<User>(user);
    
    // Student Transfer specific state
    const currentClass = classrooms.find(c => c.id === user.classroom_id);
    const [selectedGrade, setSelectedGrade] = useState<number>(currentClass?.grade_level || 10);
    const [selectedSectionId, setSelectedSectionId] = useState<string>(user.classroom_id || '');

    const filteredSections = classrooms.filter(c => c.grade_level === Number(selectedGrade));

    const handleSave = () => {
        let updatedUser = { ...formData };
        
        // Handle Transfer Logic
        if (user.role === UserRole.STUDENT) {
            updatedUser.classroom_id = selectedSectionId || undefined;
        }

        updateUser(updatedUser);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6 max-w-lg w-full shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 left-4 text-gray-400 hover:text-white"><X size={20}/></button>
                
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <Pencil size={20} className="text-accent-blue" />
                    تعديل بيانات {user.role === UserRole.STUDENT ? 'الطالب' : user.role === UserRole.TEACHER ? 'المعلم' : 'المستخدم'}
                </h2>

                <div className="space-y-4">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-xs text-gray-400 mb-1">الاسم الكامل</label>
                            <input 
                                type="text" 
                                value={formData.name}
                                onChange={e => setFormData({...formData, name: e.target.value})}
                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue"
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">البريد الإلكتروني</label>
                            <input 
                                type="email" 
                                value={formData.email}
                                onChange={e => setFormData({...formData, email: e.target.value})}
                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue"
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">رقم الهاتف</label>
                            <input 
                                type="text" 
                                value={formData.phone || ''}
                                onChange={e => setFormData({...formData, phone: e.target.value})}
                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue"
                            />
                        </div>
                         <div>
                            <label className="block text-xs text-gray-400 mb-1">واتساب (Whatsapp)</label>
                            <input 
                                type="text" 
                                value={formData.whatsapp || ''}
                                onChange={e => setFormData({...formData, whatsapp: e.target.value})}
                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue"
                                placeholder="اختياري"
                            />
                        </div>
                    </div>

                    {/* Role Specific Fields */}
                    {user.role === UserRole.TEACHER && (
                        <div>
                             <label className="block text-xs text-gray-400 mb-1">التخصص</label>
                             <input 
                                type="text" 
                                value={formData.specialization || ''}
                                onChange={e => setFormData({...formData, specialization: e.target.value})}
                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue"
                            />
                        </div>
                    )}

                    {user.role === UserRole.PARENT && (
                         <div>
                             <label className="block text-xs text-gray-400 mb-1">معرف الابن (للمزامنة)</label>
                             <input 
                                type="text" 
                                value={formData.student_child_id || ''}
                                onChange={e => setFormData({...formData, student_child_id: e.target.value})}
                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue"
                            />
                        </div>
                    )}

                    {/* Student Transfer Section */}
                    {user.role === UserRole.STUDENT && (
                        <div className="bg-navy-900/50 p-4 rounded-xl border border-navy-700 mt-2">
                             <h3 className="text-sm font-bold text-accent-cyan mb-3 flex items-center gap-2">
                                <RefreshCw size={16} /> نقل الطالب (Transfer)
                             </h3>
                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">المرحلة الدراسية</label>
                                    <select 
                                        value={selectedGrade}
                                        onChange={e => { setSelectedGrade(Number(e.target.value)); setSelectedSectionId(''); }}
                                        className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue"
                                    >
                                        {[1,2,3,4,5,6,7,8,9,10,11,12].map(g => <option key={g} value={g}>الصف {g}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">الشعبة الجديدة</label>
                                    <select 
                                        value={selectedSectionId}
                                        onChange={e => setSelectedSectionId(e.target.value)}
                                        className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue"
                                    >
                                        <option value="">-- اختر --</option>
                                        {filteredSections.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                             </div>
                             {user.classroom_id !== selectedSectionId && selectedSectionId && (
                                 <p className="text-xs text-green-500 mt-2">
                                     سيتم نقل الطالب من <span className="font-bold">"{currentClass?.name}"</span> إلى <span className="font-bold">"{classrooms.find(c => c.id === selectedSectionId)?.name}"</span>.
                                 </p>
                             )}
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4">
                        <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">إلغاء</button>
                        <button onClick={handleSave} className="bg-accent-blue hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg">
                            <Check size={18} /> حفظ التغييرات
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- DIGITAL ID CARD MODAL ---
const IDCardModal: React.FC<{ user: User; onClose: () => void }> = ({ user, onClose }) => {
    const { schoolProfile, classrooms } = useStore();
    
    // Find Classroom if student
    const classroomObj = user.classroom_id ? classrooms.find(c => c.id === user.classroom_id) : null;
    const classroomText = classroomObj ? `الصف ${classroomObj.grade_level} - ${classroomObj.name}` : '';

    // Encrypted content for QR (Simulated)
    const qrContent = JSON.stringify({
        id: user.id,
        name: user.name,
        role: user.role,
        class: classroomText,
        valid: true,
        school: schoolProfile.name
    });

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in overflow-y-auto">
            <div className="relative w-full max-w-lg">
                <button onClick={onClose} className="absolute -top-12 left-0 text-white hover:text-gray-300 flex items-center gap-2 no-print">
                    <X size={24} /> إغلاق
                </button>
                
                <div id="printable-card" className="bg-white text-navy-900 rounded-xl overflow-hidden shadow-2xl transform scale-100 md:scale-110">
                    
                    {/* Front of Card */}
                    <div className="relative h-[350px] bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 p-6 flex flex-col items-center justify-between text-white border-b-4 border-yellow-500">
                        {/* Background Pattern */}
                        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#246BFD 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                        
                        {/* Header */}
                        <div className="relative z-10 w-full flex justify-between items-start">
                            {schoolProfile.logo_url ? (
                                <img src={schoolProfile.logo_url} className="h-12 w-12 object-contain bg-white rounded-full p-1" alt="logo" />
                            ) : (
                                <div className="h-12 w-12 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
                                    <GraduationCap size={24} />
                                </div>
                            )}
                            <div className="text-left">
                                <h3 className="font-bold text-sm tracking-wider text-yellow-400">MANARA SYSTEM</h3>
                                <p className="text-[10px] text-gray-300 uppercase">Smart Identity Card</p>
                            </div>
                        </div>

                        {/* User Info */}
                        <div className="relative z-10 flex flex-col items-center mt-4">
                            <div className="w-28 h-28 rounded-full border-4 border-yellow-500 overflow-hidden mb-3 bg-white">
                                <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
                            </div>
                            <h2 className="text-2xl font-bold mb-1">{user.name}</h2>
                            <p className="px-4 py-1 bg-white/10 rounded-full text-sm font-semibold text-yellow-400 border border-white/20">
                                {user.role === UserRole.TEACHER ? 'هيئة تدريسية | Faculty Member' : 'طالب | Student'}
                            </p>
                            {user.role === UserRole.TEACHER && <p className="text-xs text-gray-400 mt-2">{user.specialization}</p>}
                            {user.role === UserRole.STUDENT && classroomText && <p className="text-xs text-accent-cyan mt-2 font-bold">{classroomText}</p>}
                        </div>

                        {/* Footer */}
                        <div className="relative z-10 w-full flex justify-between items-end">
                            <div className="text-xs text-gray-400">
                                <p>ID: <span className="text-white font-mono">{user.id}</span></p>
                                <p>EXP: <span className="text-white">2025/2026</span></p>
                            </div>
                             <div className="bg-white p-1 rounded">
                                <QRCodeSVG value={qrContent} size={48} fgColor="#0A2540" />
                            </div>
                        </div>
                    </div>

                    {/* Back of Card (Info) */}
                    <div className="bg-gray-50 p-4 text-xs text-gray-600 border-t border-gray-200">
                        <div className="flex justify-between items-start">
                            <div className="space-y-1 w-2/3">
                                <p><span className="font-bold">المؤسسة:</span> {schoolProfile.name}</p>
                                <p><span className="font-bold">المنطقة:</span> {schoolProfile.educational_zone}</p>
                                <p><span className="font-bold">للتواصل:</span> {schoolProfile.phone}</p>
                            </div>
                            <div className="w-1/3 text-left">
                                <p className="text-[10px] text-gray-400">هذه البطاقة وثيقة رسمية، يرجى إبرازها عند الطلب.</p>
                            </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-200 text-center text-[10px] text-navy-900 font-bold">
                            Powered by Manara-Sy Educational Platform
                        </div>
                    </div>
                </div>

                <div className="flex justify-center gap-4 mt-6 no-print">
                    <button onClick={handlePrint} className="bg-accent-blue hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg">
                        <Printer size={20} /> طباعة البطاقة
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- UTILS FOR IMPORT ---
const parseGrade = (input: any): number | null => {
    if (!input) return null;
    const s = String(input).trim();
    const n = Number(s);
    if (!isNaN(n)) return n;
    
    // Arabic Grade Words Mapping
    const map: {[key:string]: number} = {
        'الأول': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4, 'الخامس': 5,
        'السادس': 6, 'السابع': 7, 'الثامن': 8, 'التاسع': 9, 'العاشر': 10,
        'الحادي عشر': 11, 'الثاني عشر': 12, 'بكالوريا': 12
    };
    for (const k in map) {
        if (s.includes(k)) return map[k];
    }
    return null;
};

const cleanString = (s: string) => {
    if(!s) return '';
    return s.toString().toLowerCase().trim()
        .replace('شعبة', '')
        .replace('فصل', '')
        .replace('section', '')
        .replace('class', '')
        .trim();
};

// --- IMPORT WIZARD COMPONENT ---
const ImportWizard: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { addUser, classrooms, users } = useStore();
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [fileData, setFileData] = useState<any[]>([]);
    const [headers, setHeaders] = useState<string[]>([]);
    
    // Import Strategies
    const [assignmentStrategy, setAssignmentStrategy] = useState<'manual' | 'dynamic'>('manual');
    
    // Field Mapping
    const [mapping, setMapping] = useState<{ [key: string]: string }>({
        name: '',
        email: '',
        phone: '',
        gradeCol: '', // For dynamic
        sectionCol: '' // For dynamic
    });
    
    // Separate Grade and Section Selection (For Manual Strategy)
    const [targetGrade, setTargetGrade] = useState<number | ''>('');
    const [targetClassId, setTargetClassId] = useState<string>('');
    
    const [importRole, setImportRole] = useState<UserRole>(UserRole.STUDENT);
    const [importStats, setImportStats] = useState({ success: 0, duplicates: 0, unassigned: 0 });
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Filtered classrooms based on selected grade
    const availableSections = classrooms.filter(c => c.grade_level === Number(targetGrade));

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if(!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const bstr = evt.target?.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const data = XLSX.utils.sheet_to_json(ws);
            
            if (data.length > 0) {
                setFileData(data);
                setHeaders(Object.keys(data[0] as object));
                setStep(2); // Go to mapping
            }
        };
        reader.readAsBinaryString(file);
    };

    const executeImport = () => {
        let count = 0;
        let dupes = 0;
        let unassigned = 0;

        fileData.forEach((row) => {
            const name = row[mapping.name];
            if (!name) return; // Skip if no name

            // Check duplicate name
            const exists = users.find(u => u.name === name);
            if (exists) {
                dupes++;
                return;
            }

            // --- Assignment Logic ---
            let studentClassId: string | undefined = undefined;

            if (importRole === UserRole.STUDENT) {
                if (assignmentStrategy === 'manual') {
                    // Strategy 1: All to one class (Target ID from State)
                    studentClassId = targetClassId;
                } else {
                    // Strategy 2: Dynamic lookup
                    const excelGradeVal = row[mapping.gradeCol];
                    const excelSectionVal = row[mapping.sectionCol];

                    if (excelGradeVal && excelSectionVal) {
                        const parsedGrade = parseGrade(excelGradeVal);
                        const cleanSection = cleanString(String(excelSectionVal));
                        
                        // Find matching class in DB
                        // Match grade exactly (after parsing) AND section fuzzy match
                        const matchedClass = classrooms.find(c => 
                            c.grade_level === parsedGrade && 
                            cleanString(c.name) === cleanSection
                        );

                        if (matchedClass) {
                            studentClassId = matchedClass.id;
                        } else {
                            unassigned++;
                        }
                    } else {
                        unassigned++;
                    }
                }
            }

            const email = row[mapping.email] || `std${Date.now()}_${Math.floor(Math.random()*1000)}@manara.edu.sy`;
            const phone = row[mapping.phone] || ''; // Optional Phone
            
            addUser({
                id: `${importRole.charAt(0)}_${Date.now()}_${Math.floor(Math.random()*10000)}`,
                name: name,
                email: email,
                phone: phone,
                role: importRole,
                status: 'active',
                avatar_url: `https://ui-avatars.com/api/?name=${name.replace(' ', '+')}&background=random`,
                classroom_id: studentClassId
            });
            count++;
        });
        
        setImportStats({ success: count, duplicates: dupes, unassigned: unassigned });
        setStep(3); // Success
    };

    const isReadyToImport = () => {
        if (!mapping.name) return false;
        if (importRole === UserRole.STUDENT) {
            if (assignmentStrategy === 'manual') return !!targetClassId;
            if (assignmentStrategy === 'dynamic') return !!mapping.gradeCol && !!mapping.sectionCol;
        }
        return true;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-navy-800 border border-navy-600 rounded-2xl p-8 max-w-2xl w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
                <button onClick={onClose} className="absolute top-4 left-4 text-gray-400 hover:text-white"><X size={24}/></button>
                
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                    <FileSpreadsheet className="text-green-500" /> استيراد البيانات
                </h2>
                
                {step === 1 && (
                    <div className="space-y-6 text-center py-8">
                        <div className="flex justify-center gap-4 mb-4">
                            <button 
                                onClick={() => setImportRole(UserRole.STUDENT)}
                                className={`px-4 py-2 rounded-lg border ${importRole === UserRole.STUDENT ? 'bg-accent-blue border-accent-blue text-white' : 'border-navy-600 text-gray-400'}`}
                            >
                                استيراد طلاب
                            </button>
                            <button 
                                onClick={() => setImportRole(UserRole.TEACHER)}
                                className={`px-4 py-2 rounded-lg border ${importRole === UserRole.TEACHER ? 'bg-accent-blue border-accent-blue text-white' : 'border-navy-600 text-gray-400'}`}
                            >
                                استيراد معلمين
                            </button>
                        </div>
                        
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-navy-600 rounded-xl p-10 cursor-pointer hover:bg-navy-700/50 hover:border-accent-blue transition-all"
                        >
                            <FileSpreadsheet size={48} className="mx-auto text-gray-500 mb-4" />
                            <p className="text-gray-300 font-bold">اضغط لرفع ملف Excel (.xlsx)</p>
                            <p className="text-xs text-gray-500 mt-2">يجب أن يحتوي الملف على عمود للاسم الكامل على الأقل.</p>
                        </div>
                        <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx, .xls" className="hidden" />
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6">
                        <p className="text-sm text-gray-400 bg-navy-900 p-3 rounded-lg border border-navy-700 flex gap-2">
                            <HelpCircle size={16} />
                            قم بربط الأعمدة في الملف مع حقول النظام لضمان الاستيراد الصحيح.
                        </p>
                        
                        {importRole === UserRole.STUDENT && (
                            <div className="bg-accent-blue/10 border border-accent-blue/30 p-4 rounded-xl space-y-4">
                                <h4 className="font-bold text-accent-blue text-sm flex items-center gap-2">
                                    <GraduationCap size={16} /> استراتيجية التوزيع على الصفوف
                                </h4>
                                
                                <div className="flex gap-4 mb-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="strategy" 
                                            checked={assignmentStrategy === 'manual'}
                                            onChange={() => setAssignmentStrategy('manual')}
                                            className="text-accent-blue bg-navy-900 border-navy-600"
                                        />
                                        <span className="text-sm text-white">توزيع يدوي (لكل الملف)</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="strategy" 
                                            checked={assignmentStrategy === 'dynamic'}
                                            onChange={() => setAssignmentStrategy('dynamic')}
                                            className="text-accent-blue bg-navy-900 border-navy-600"
                                        />
                                        <span className="text-sm text-white">توزيع ذكي (من الأعمدة)</span>
                                    </label>
                                </div>

                                {assignmentStrategy === 'manual' ? (
                                    <div className="grid grid-cols-2 gap-4 animate-fade-in">
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1">المرحلة الدراسية (الصف)</label>
                                            <select 
                                                value={targetGrade}
                                                onChange={(e) => { setTargetGrade(Number(e.target.value)); setTargetClassId(''); }}
                                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue"
                                            >
                                                <option value="">-- اختر الصف --</option>
                                                {[1,2,3,4,5,6,7,8,9,10,11,12].map(g => <option key={g} value={g}>الصف {g}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1">الشعبة / الفصل</label>
                                            <select 
                                                value={targetClassId}
                                                onChange={(e) => setTargetClassId(e.target.value)}
                                                disabled={!targetGrade}
                                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue disabled:opacity-50"
                                            >
                                                <option value="">-- اختر الشعبة --</option>
                                                {availableSections.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2 animate-fade-in bg-navy-900/50 p-3 rounded-lg">
                                        <p className="text-[10px] text-gray-400 mb-2">اختر الأعمدة التي تحتوي على رقم الصف واسم الشعبة من ملف Excel</p>
                                        <MappingRow 
                                            label="عمود الصف (مثال: 10 أو العاشر)" 
                                            headers={headers} 
                                            value={mapping.gradeCol} 
                                            onChange={(val) => setMapping({...mapping, gradeCol: val})} 
                                        />
                                        <MappingRow 
                                            label="عمود الشعبة (مثال: أ أو 1)" 
                                            headers={headers} 
                                            value={mapping.sectionCol} 
                                            onChange={(val) => setMapping({...mapping, sectionCol: val})} 
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                        
                        <div className="space-y-4 max-h-[200px] overflow-y-auto pr-2">
                            <MappingRow 
                                label="الاسم الكامل (إجباري)" 
                                headers={headers} 
                                value={mapping.name} 
                                onChange={(val) => setMapping({...mapping, name: val})} 
                            />
                            <MappingRow 
                                label="البريد الإلكتروني (اختياري)" 
                                headers={headers} 
                                value={mapping.email} 
                                onChange={(val) => setMapping({...mapping, email: val})} 
                            />
                            <MappingRow 
                                label="رقم الهاتف (اختياري)" 
                                headers={headers} 
                                value={mapping.phone} 
                                onChange={(val) => setMapping({...mapping, phone: val})} 
                            />
                        </div>

                        <button 
                            onClick={executeImport}
                            disabled={!isReadyToImport()}
                            className="w-full bg-accent-blue hover:bg-blue-600 text-white py-3 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed mt-4 shadow-lg"
                        >
                            بدء الاستيراد ({fileData.length} سجل)
                        </button>
                    </div>
                )}

                {step === 3 && (
                    <div className="text-center py-10">
                        <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Check size={48} />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">اكتملت العملية!</h3>
                        
                        <div className="grid grid-cols-3 gap-4 my-8">
                            <div className="bg-navy-900 p-4 rounded-xl">
                                <p className="text-3xl font-bold text-green-500">{importStats.success}</p>
                                <p className="text-xs text-gray-400 mt-1">تمت إضافتهم بنجاح</p>
                            </div>
                            <div className="bg-navy-900 p-4 rounded-xl">
                                <p className="text-3xl font-bold text-yellow-500">{importStats.duplicates}</p>
                                <p className="text-xs text-gray-400 mt-1">مكرر (تم تخطيه)</p>
                            </div>
                            {importRole === UserRole.STUDENT && assignmentStrategy === 'dynamic' && (
                                <div className="bg-navy-900 p-4 rounded-xl border border-red-500/30">
                                    <p className="text-3xl font-bold text-red-500">{importStats.unassigned}</p>
                                    <p className="text-xs text-gray-400 mt-1">غير موزع (الشعبة غير مطابقة)</p>
                                </div>
                            )}
                        </div>

                        {importStats.unassigned > 0 && (
                            <p className="text-xs text-red-400 mb-6 bg-red-500/10 p-2 rounded">
                                تنبيه: بعض الطلاب لم يتم توزيعهم لأن بيانات الصف/الشعبة في الملف لا تطابق أي صف في النظام. يرجى توزيعهم يدوياً لاحقاً.
                            </p>
                        )}

                        <button onClick={onClose} className="px-8 py-2 bg-navy-700 hover:bg-navy-600 text-white rounded-lg">
                            إغلاق
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

const MappingRow = ({ label, headers, value, onChange }: any) => (
    <div className="flex items-center gap-4">
        <div className="w-1/3 text-sm font-bold text-gray-300">{label}</div>
        <ArrowRight size={16} className="text-gray-500" />
        <select 
            value={value} 
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 bg-navy-900 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue"
        >
            <option value="">-- تخطي / غير محدد --</option>
            {headers.map((h: string) => <option key={h} value={h}>{h}</option>)}
        </select>
    </div>
);

const TabButton = ({ active, onClick, icon: Icon, label }: any) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap
      ${active ? 'bg-accent-blue text-white shadow-md' : 'text-gray-400 hover:text-white hover:bg-navy-700'}
    `}
  >
    <Icon size={16} />
    {label}
  </button>
);

// --- Requests Manager ---
const RequestsManager = () => {
    const { users, approveUser, rejectUser } = useStore();
    const pendingUsers = users.filter(u => u.status === 'pending');
    
    // Deletion Confirmation for Rejects
    const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);

    const handleRejectClick = (id: string) => {
        setConfirmRejectId(id);
    };

    const confirmReject = () => {
        if(confirmRejectId) {
            rejectUser(confirmRejectId);
            setConfirmRejectId(null);
        }
    };

    return (
        <div>
            {/* Reject Confirmation Modal */}
            {confirmRejectId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <AlertTriangle className="text-red-500" size={24} />
                            رفض الطلب
                            </h3>
                            <button onClick={() => setConfirmRejectId(null)} className="text-gray-400 hover:text-white"><X size={20}/></button>
                        </div>
                        <p className="text-gray-300 mb-6 text-sm">
                            هل أنت متأكد من رفض طلب الانضمام هذا؟ سيتم حذف بيانات الطلب نهائياً.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button onClick={() => setConfirmRejectId(null)} className="px-4 py-2 rounded-lg text-gray-300 hover:bg-navy-700">إلغاء</button>
                            <button onClick={confirmReject} className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold">تأكيد الرفض</button>
                        </div>
                    </div>
                </div>
            )}

            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <UserPlus className="text-accent-blue" />
                طلبات الانضمام المعلقة
            </h3>
            
            <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
                <thead className="bg-navy-900 text-gray-400 text-sm">
                    <tr>
                        <th className="p-4 rounded-tr-lg">الاسم</th>
                        <th className="p-4">الدور</th>
                        <th className="p-4">بيانات الاتصال</th>
                        <th className="p-4">معلومات إضافية</th>
                        <th className="p-4 rounded-tl-lg">الإجراء</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-navy-700 text-gray-300">
                    {pendingUsers.map(user => (
                         <tr key={user.id} className="hover:bg-navy-700/30 transition-colors">
                            <td className="p-4 flex items-center gap-3">
                                <img src={user.avatar_url} className="w-8 h-8 rounded-full" alt="avatar" />
                                <span className="font-bold text-white">{user.name}</span>
                            </td>
                            <td className="p-4">
                                <span className={`px-2 py-1 rounded text-xs border ${
                                    user.role === UserRole.TEACHER ? 'border-accent-blue text-accent-blue' : 'border-green-500 text-green-500'
                                }`}>
                                    {user.role === UserRole.TEACHER ? 'معلم' : 'ولي أمر'}
                                </span>
                            </td>
                            <td className="p-4 text-sm">
                                <div className="flex flex-col">
                                    <span>{user.email}</span>
                                    <span className="text-gray-500">{user.phone}</span>
                                </div>
                            </td>
                            <td className="p-4 text-sm">
                                {user.role === UserRole.TEACHER && (
                                    <span className="text-gray-400">تخصص: {user.specialization}</span>
                                )}
                                {user.role === UserRole.PARENT && (
                                    <span className="text-gray-400">معرف الابن: {user.student_child_id}</span>
                                )}
                            </td>
                            <td className="p-4 flex gap-2">
                                <button 
                                    onClick={() => approveUser(user.id)}
                                    className="p-2 bg-green-600/20 text-green-500 hover:bg-green-600 hover:text-white rounded-lg transition-colors"
                                    title="قبول"
                                >
                                    <Check size={18} />
                                </button>
                                <button 
                                    onClick={() => handleRejectClick(user.id)}
                                    className="p-2 bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white rounded-lg transition-colors"
                                    title="رفض"
                                >
                                    <XCircle size={18} />
                                </button>
                            </td>
                         </tr>
                    ))}
                     {pendingUsers.length === 0 && (
                        <tr>
                            <td colSpan={5} className="p-12 text-center text-gray-500 flex flex-col items-center gap-2">
                                <Check size={48} className="text-green-900" />
                                <span>لا توجد طلبات معلقة حالياً</span>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
            </div>
        </div>
    );
};

// --- HIERARCHICAL DRILL-DOWN USER LIST ---
const UserList: React.FC<{ role: UserRole }> = ({ role }) => {
  const { users, addUser, deleteUser, assignments, curriculum, classrooms } = useStore();
  
  // Drill-down State (Only for Students)
  const [viewState, setViewState] = useState<'grades' | 'sections' | 'students'>('grades');
  const [drillGrade, setDrillGrade] = useState<number | null>(null);
  const [drillClassId, setDrillClassId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<User | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showIDCard, setShowIDCard] = useState<User | null>(null);
  const [errMsg, setErrMsg] = useState('');
  
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phone: '',
    specialization: '', // for teachers
    studentId: '', // for parents
  });
  
  // Manual Selection State
  const [selectedGrade, setSelectedGrade] = useState<number | ''>('');
  const [selectedClassId, setSelectedClassId] = useState<string>('');

  // Reset drill-down if switching roles away from student
  const isStudentView = role === UserRole.STUDENT;

  // Filter available sections based on selected grade (Manual Mode)
  const availableSections = classrooms.filter(c => c.grade_level === Number(selectedGrade));

  // --- Filtering Logic ---
  const filteredUsers = useMemo(() => {
    let list = users.filter(u => u.role === role && u.status === 'active');
    
    // Apply Drill-down filters for students
    if (isStudentView) {
        if (viewState === 'students' && drillClassId) {
            list = list.filter(u => u.classroom_id === drillClassId);
        } else if (viewState === 'grades' || viewState === 'sections') {
            // In these views we don't show the table usually, but purely for robustness
            // we could filter by grade if in sections view.
        }
    }

    // Apply Search
    if (search) {
        list = list.filter(u => 
            u.name.toLowerCase().includes(search.toLowerCase()) || 
            u.email.toLowerCase().includes(search.toLowerCase())
        );
    }
    
    return list;
  }, [users, role, search, viewState, drillClassId, isStudentView]);

  const handleAdd = () => {
    if (!newUser.name) {
        setErrMsg('يرجى إدخال الاسم على الأقل');
        return;
    }

    let finalClassId = undefined;
    if (role === UserRole.STUDENT) {
        // If in drill-down student view, force the current class
        if (isStudentView && viewState === 'students' && drillClassId) {
            finalClassId = drillClassId;
        } else {
             if (!selectedClassId) {
                setErrMsg('يرجى تحديد الشعبة للطالب');
                return;
            }
            finalClassId = selectedClassId;
        }
    }

    // Check Duplicate
    const exists = users.find(u => u.name === newUser.name);
    if(exists) {
        setErrMsg('هذا الاسم موجود مسبقاً في النظام!');
        return;
    }

    // Admin adding manually -> Status is ACTIVE immediately
    const user: User = {
      id: `${role.charAt(0)}_${Date.now()}`,
      name: newUser.name,
      email: newUser.email || `user${Date.now()}@manara.edu.sy`,
      phone: newUser.phone,
      role: role,
      status: 'active', 
      avatar_url: `https://ui-avatars.com/api/?name=${newUser.name.replace(' ', '+')}&background=random`,
      specialization: role === UserRole.TEACHER ? newUser.specialization : undefined,
      student_child_id: role === UserRole.PARENT ? newUser.studentId : undefined,
      classroom_id: finalClassId
    };

    addUser(user);
    setNewUser({ name: '', email: '', phone: '', specialization: '', studentId: '' });
    if (!isStudentView) {
        setSelectedGrade('');
        setSelectedClassId('');
    }
    setErrMsg('');
  };

  const handleDeleteClick = (user: User) => {
    setDeleteConfirmUser(user);
  };

  const confirmDelete = () => {
    if (deleteConfirmUser) {
      deleteUser(deleteConfirmUser.id);
      setDeleteConfirmUser(null);
    }
  };

  // --- Workload Calculation Logic ---
  const getTeacherLoad = (teacherId: string) => {
    const teacherAssignments = assignments.filter(a => a.teacher_id === teacherId);
    const totalSessions = teacherAssignments.reduce((total, asg) => {
        const classroom = classrooms.find(c => c.id === asg.classroom_id);
        if (!classroom) return total;
        const curr = curriculum.find(c => 
            c.grade_level === classroom.grade_level && 
            c.subject_id === asg.subject_id &&
            c.part_name === asg.part_name
        );
        return total + (curr?.weight || 0);
    }, 0);
    return { sessions: totalSessions, classesCount: teacherAssignments.length };
  };

  // --- Navigation Helpers ---
  const goToGrades = () => { setViewState('grades'); setDrillGrade(null); setDrillClassId(null); setSearch(''); };
  const goToSections = (grade: number) => { setDrillGrade(grade); setViewState('sections'); setDrillClassId(null); setSearch(''); };
  const goToStudents = (classId: string) => { setDrillClassId(classId); setViewState('students'); setSearch(''); };

  // --- Render Functions ---

  const renderBreadcrumbs = () => {
      if (!isStudentView) return null;
      return (
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-6 bg-navy-900/50 p-3 rounded-lg w-fit">
              <button onClick={goToGrades} className={`hover:text-white ${viewState === 'grades' ? 'text-white font-bold' : ''}`}>المراحل الدراسية</button>
              {drillGrade && (
                  <>
                    <ChevronRight size={14} />
                    <button onClick={() => goToSections(drillGrade)} className={`hover:text-white ${viewState === 'sections' ? 'text-white font-bold' : ''}`}>الصف {drillGrade}</button>
                  </>
              )}
              {drillClassId && (
                   <>
                    <ChevronRight size={14} />
                    <span className="text-accent-cyan font-bold">
                        {classrooms.find(c => c.id === drillClassId)?.name}
                    </span>
                  </>
              )}
          </div>
      );
  };

  const renderGradesGrid = () => {
      // Get unique grades
      const grades: number[] = Array.from<number>(new Set(classrooms.map(c => c.grade_level))).sort((a: number, b: number) => a - b);
      
      if (grades.length === 0) return <div className="text-center text-gray-500 py-10">لا توجد صفوف معرفة في النظام</div>;

      return (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {grades.map((g: number) => {
                  const gradeClasses = classrooms.filter(c => c.grade_level === g);
                  const studentCount = users.filter(u => u.role === UserRole.STUDENT && u.status === 'active' && gradeClasses.find(c => c.id === u.classroom_id)).length;
                  
                  return (
                      <div 
                        key={g} 
                        onClick={() => goToSections(g)}
                        className="bg-navy-700/50 hover:bg-navy-700 border border-navy-600 hover:border-accent-blue p-6 rounded-2xl cursor-pointer transition-all group relative overflow-hidden"
                      >
                          <div className="absolute right-0 top-0 w-24 h-24 bg-accent-blue/5 rounded-full -mr-10 -mt-10 group-hover:scale-150 transition-transform"></div>
                          
                          <div className="flex justify-between items-start mb-4">
                              <div className="p-3 bg-navy-900 rounded-xl text-accent-blue">
                                  <Layers size={24} />
                              </div>
                              <span className="text-xs bg-navy-900 px-2 py-1 rounded text-gray-400">المرحلة {g}</span>
                          </div>
                          
                          <h3 className="text-xl font-bold text-white mb-1">الصف {g}</h3>
                          <div className="flex gap-4 text-sm text-gray-400 mt-4">
                              <span className="flex items-center gap-1"><School size={14}/> {gradeClasses.length} شعب</span>
                              <span className="flex items-center gap-1"><Users size={14}/> {studentCount} طالب</span>
                          </div>
                      </div>
                  )
              })}
          </div>
      );
  };

  const renderSectionsGrid = () => {
      const sections = classrooms.filter(c => c.grade_level === drillGrade);
      
      return (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {sections.map(c => {
                  const studentCount = users.filter(u => u.role === UserRole.STUDENT && u.status === 'active' && u.classroom_id === c.id).length;
                  return (
                    <div 
                        key={c.id} 
                        onClick={() => goToStudents(c.id)}
                        className="bg-navy-700/50 hover:bg-navy-700 border border-navy-600 hover:border-accent-cyan p-6 rounded-2xl cursor-pointer transition-all group"
                    >
                        <div className="flex justify-between items-center mb-2">
                             <h3 className="text-lg font-bold text-white">شعبة: {c.name}</h3>
                             <ArrowRight size={16} className="text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity -ml-2" />
                        </div>
                        <p className="text-sm text-gray-400 flex items-center gap-2">
                            <Users size={14} /> {studentCount} طالب
                        </p>
                    </div>
                  );
              })}
              {sections.length === 0 && <div className="col-span-4 text-center text-gray-500">لا توجد شعب لهذه المرحلة</div>}
          </div>
      );
  };

  const renderUserTable = () => {
    return (
        <div className="animate-fade-in">
             {/* Add New User Form (Context Aware) */}
            <div className="bg-navy-900/50 p-4 rounded-xl border border-navy-700 mb-6">
                <h3 className="text-sm font-bold text-gray-300 mb-3 flex items-center gap-2">
                    <Plus size={16} /> إضافة سجل جديد (تفعيل فوري)
                </h3>
                <div className="flex gap-4 flex-wrap items-end">
                    <div className="flex-1 min-w-[200px]">
                        <input 
                            type="text" 
                            placeholder="الاسم الكامل"
                            value={newUser.name}
                            onChange={e => setNewUser({...newUser, name: e.target.value})}
                            className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue text-sm"
                        />
                    </div>
                    <div className="flex-1 min-w-[200px]">
                        <input 
                            type="email" 
                            placeholder="البريد (اختياري)"
                            value={newUser.email}
                            onChange={e => setNewUser({...newUser, email: e.target.value})}
                            className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue text-sm"
                        />
                    </div>
                    <div className="flex-1 min-w-[150px]">
                        <input 
                            type="text" 
                            placeholder="الهاتف (اختياري)"
                            value={newUser.phone}
                            onChange={e => setNewUser({...newUser, phone: e.target.value})}
                            className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue text-sm"
                        />
                    </div>
                    
                    {role === UserRole.TEACHER && (
                        <div className="flex-1 min-w-[150px]">
                            <input 
                                type="text" 
                                placeholder="التخصص العام"
                                value={newUser.specialization}
                                onChange={e => setNewUser({...newUser, specialization: e.target.value})}
                                className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue text-sm"
                            />
                        </div>
                    )}

                    {role === UserRole.PARENT && (
                        <div className="flex-1 min-w-[150px]">
                            <input 
                                type="text" 
                                placeholder="معرف الطالب (الابن)"
                                value={newUser.studentId}
                                onChange={e => setNewUser({...newUser, studentId: e.target.value})}
                                className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue text-sm"
                            />
                        </div>
                    )}

                    {role === UserRole.STUDENT && !isStudentView && (
                        /* Standard Selection for non-drilldown view (if needed) */
                        <>
                            <div className="flex-1 min-w-[120px]">
                                <select 
                                    value={selectedGrade}
                                    onChange={e => { setSelectedGrade(Number(e.target.value)); setSelectedClassId(''); }}
                                    className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue text-sm"
                                >
                                    <option value="">- الصف -</option>
                                    {[1,2,3,4,5,6,7,8,9,10,11,12].map(g => <option key={g} value={g}>{g}</option>)}
                                </select>
                            </div>
                            <div className="flex-1 min-w-[150px]">
                                <select 
                                    value={selectedClassId}
                                    onChange={e => setSelectedClassId(e.target.value)}
                                    disabled={!selectedGrade}
                                    className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue text-sm disabled:opacity-50"
                                >
                                    <option value="">- الشعبة -</option>
                                    {availableSections.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                        </>
                    )}

                    {role === UserRole.STUDENT && isStudentView && (
                         <div className="flex items-center gap-2 text-sm text-gray-400 bg-navy-900 px-3 py-2 rounded-lg border border-navy-600">
                             <Check size={14} className="text-green-500" />
                             سيتم الإضافة إلى: 
                             <span className="text-accent-cyan font-bold">{classrooms.find(c => c.id === drillClassId)?.name} (الصف {drillGrade})</span>
                         </div>
                    )}

                    <button onClick={handleAdd} className="bg-accent-blue hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">
                        حفظ
                    </button>
                </div>
                {errMsg && <p className="text-red-500 text-xs mt-2">{errMsg}</p>}
            </div>

            {/* Search & Table */}
            <div className="relative mb-4">
                <Search size={18} className="absolute right-3 top-3 text-gray-500" />
                <input 
                    type="text" 
                    placeholder="بحث عن مستخدم..." 
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full md:w-1/3 bg-navy-900 border border-navy-600 rounded-lg p-2 pr-10 text-white outline-none focus:border-accent-blue text-sm"
                />
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                    <thead className="bg-navy-900 text-gray-400 text-sm">
                        <tr>
                            <th className="p-4 rounded-tr-lg">الاسم</th>
                            <th className="p-4">بيانات الاتصال</th>
                            {role === UserRole.TEACHER && <th className="p-4">التخصص</th>}
                            {role === UserRole.TEACHER && <th className="p-4 text-accent-cyan">النصاب التدريسي (أسبوعي)</th>}
                            {role === UserRole.STUDENT && <th className="p-4">الصف والشعبة</th>}
                            {role === UserRole.PARENT && <th className="p-4">الطالب المرتبط</th>}
                            <th className="p-4 rounded-tl-lg">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-navy-700 text-gray-300">
                        {filteredUsers.map(user => {
                            const load = role === UserRole.TEACHER ? getTeacherLoad(user.id) : null;
                            const userClass = role === UserRole.STUDENT && user.classroom_id ? classrooms.find(c => c.id === user.classroom_id) : null;
                            const classroomText = userClass ? `الصف ${userClass.grade_level} - ${userClass.name}` : null;

                            return (
                                <tr key={user.id} className="hover:bg-navy-700/30 transition-colors">
                                    <td className="p-4 flex items-center gap-3">
                                        <img src={user.avatar_url} className="w-8 h-8 rounded-full" alt="avatar" />
                                        <span className="font-bold text-white">{user.name}</span>
                                    </td>
                                    <td className="p-4 font-mono text-sm text-gray-400">
                                        <div className="flex flex-col">
                                            <span>{user.email}</span>
                                            {user.phone && <span className="flex items-center gap-1 text-xs text-gray-500"><Phone size={10} /> {user.phone}</span>}
                                        </div>
                                    </td>
                                    
                                    {role === UserRole.TEACHER && (
                                        <td className="p-4">
                                            <span className="bg-navy-700 px-2 py-1 rounded text-xs text-white border border-navy-600">
                                                {user.specialization || 'عام'}
                                            </span>
                                        </td>
                                    )}

                                    {role === UserRole.TEACHER && load && (
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-white">
                                                <BarChart2 size={16} className="text-accent-cyan" />
                                                <span className="font-bold text-lg">{load.sessions}</span>
                                                <span className="text-xs text-gray-500">حصة</span>
                                                <span className="text-xs text-gray-600 bg-navy-900 px-1 rounded">({load.classesCount} شعب)</span>
                                            </div>
                                        </td>
                                    )}

                                    {role === UserRole.STUDENT && (
                                        <td className="p-4">
                                            {classroomText ? (
                                                <span className="bg-navy-700 px-2 py-1 rounded text-xs text-accent-cyan font-bold">
                                                    {classroomText}
                                                </span>
                                            ) : <span className="text-red-500 text-xs">غير موزع</span>}
                                        </td>
                                    )}

                                    {role === UserRole.PARENT && (
                                        <td className="p-4 text-xs font-mono">{user.student_child_id || '-'}</td>
                                    )}

                                    <td className="p-4 flex items-center gap-2">
                                        <button 
                                            onClick={() => setEditingUser(user)}
                                            className="p-2 text-accent-blue hover:bg-accent-blue/10 rounded-lg transition-colors"
                                            title="تعديل"
                                        >
                                            <Pencil size={18} />
                                        </button>

                                        <button 
                                            onClick={() => handleDeleteClick(user)}
                                            className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                            title="حذف"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                        
                                        {(role === UserRole.STUDENT || role === UserRole.TEACHER) && (
                                            <button 
                                                onClick={() => setShowIDCard(user)}
                                                className="p-2 text-accent-cyan hover:bg-accent-cyan/10 rounded-lg transition-colors"
                                                title="بطاقة الهوية"
                                            >
                                                <CreditCard size={18} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                        {filteredUsers.length === 0 && (
                            <tr>
                                <td colSpan={7} className="p-8 text-center text-gray-500">
                                    لا توجد نتائج مطابقة
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
  };

  return (
    <div>
        {/* Modals */}
        {editingUser && <EditUserModal user={editingUser} onClose={() => setEditingUser(null)} />}
        {showIDCard && <IDCardModal user={showIDCard} onClose={() => setShowIDCard(null)} />}

        {/* Delete Confirmation Modal */}
        {deleteConfirmUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6 max-w-sm w-full shadow-2xl transform scale-100 transition-transform">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="text-red-500" size={24} />
                  تأكيد الحذف
                </h3>
                <button onClick={() => setDeleteConfirmUser(null)} className="text-gray-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>
              <p className="text-gray-300 mb-6 text-sm leading-relaxed">
                هل أنت متأكد من رغبتك في حذف المستخدم: <br/>
                <span className="text-white font-bold text-lg block my-2 text-center">{deleteConfirmUser.name}</span>
                <span className="text-red-400 text-xs block text-center">ملاحظة: سيتم حذف كافة البيانات المرتبطة به نهائياً.</span>
              </p>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setDeleteConfirmUser(null)} className="px-4 py-2 rounded-lg text-gray-300 hover:bg-navy-700 hover:text-white transition-colors text-sm font-medium">إلغاء</button>
                <button onClick={confirmDelete} className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold transition-colors flex items-center gap-2 text-sm shadow-lg shadow-red-900/20"><Trash2 size={16} /> نعم، حذف</button>
              </div>
            </div>
          </div>
        )}

        {/* --- STUDENT DRILL DOWN VIEW VS LIST VIEW --- */}
        {isStudentView ? (
             <div className="min-h-[400px]">
                 {renderBreadcrumbs()}
                 {viewState === 'grades' && renderGradesGrid()}
                 {viewState === 'sections' && renderSectionsGrid()}
                 {viewState === 'students' && renderUserTable()}
             </div>
        ) : (
             /* Teacher / Parent Standard View */
             renderUserTable()
        )}
    </div>
  );
};