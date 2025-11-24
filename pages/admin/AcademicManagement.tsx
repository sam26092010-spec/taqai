

import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Plus, Trash2, BookOpen, Users, GraduationCap, Save, Layers, Settings2, AlertTriangle, ArrowLeft, Calendar, Clock, AlertCircle } from 'lucide-react';
import { GradeCurriculum } from '../../types';

export const AcademicManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'classes' | 'curriculum' | 'assignments' | 'timetable'>('classes');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
            <h1 className="text-2xl font-bold text-white">الهيكل الأكاديمي</h1>
            <p className="text-gray-400">إدارة الصفوف، المناهج، وتوزيع المعلمين</p>
        </div>
        <div className="flex bg-navy-800 p-1 rounded-lg border border-navy-700 overflow-x-auto">
          <TabButton active={activeTab === 'classes'} onClick={() => setActiveTab('classes')} icon={GraduationCap} label="الصفوف والشعب" />
          <TabButton active={activeTab === 'curriculum'} onClick={() => setActiveTab('curriculum')} icon={BookOpen} label="المواد والمناهج" />
          <TabButton active={activeTab === 'assignments'} onClick={() => setActiveTab('assignments')} icon={Users} label="توزيع المعلمين" />
          <TabButton active={activeTab === 'timetable'} onClick={() => setActiveTab('timetable')} icon={Calendar} label="الجدول المدرسي" />
        </div>
      </div>

      <div className="bg-navy-800 rounded-2xl border border-navy-700 min-h-[500px] p-6">
        {activeTab === 'classes' && <ClassesManager />}
        {activeTab === 'curriculum' && <CurriculumManager />}
        {activeTab === 'assignments' && <AssignmentsManager />}
        {activeTab === 'timetable' && <TimetableManager />}
      </div>
    </div>
  );
};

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

// --- 1. Classes Manager ---
const ClassesManager = () => {
  const { classrooms, addClassroom } = useStore();
  // Strictly separated state
  const [newGrade, setNewGrade] = useState<number>(10);
  const [newSectionName, setNewSectionName] = useState('');

  const handleAdd = () => {
    if (!newSectionName.trim()) return;
    
    // Check duplication (Same Grade + Same Section Name)
    const exists = classrooms.find(c => c.grade_level === newGrade && c.name === newSectionName.trim());
    if (exists) {
        alert('هذه الشعبة موجودة مسبقاً لهذا الصف!');
        return;
    }

    addClassroom({
      id: `c_${Date.now()}`,
      name: newSectionName.trim(), // Storing ONLY the section name (e.g., "A", "Oula")
      grade_level: newGrade
    });
    setNewSectionName('');
  };

  return (
    <div>
      <div className="bg-navy-900/50 p-6 rounded-xl border border-navy-700 mb-8">
        <h3 className="font-bold text-white mb-4 flex items-center gap-2">
            <Plus size={20} className="text-accent-blue"/>
            إضافة شعبة صفية جديدة
        </h3>
        <div className="flex gap-4 items-end flex-wrap">
            <div className="w-48">
                <label className="block text-xs text-gray-400 mb-2 font-bold">المستوى الدراسي (الصف)</label>
                <div className="relative">
                    <select 
                        value={newGrade}
                        onChange={e => setNewGrade(Number(e.target.value))}
                        className="w-full bg-navy-800 border border-navy-600 rounded-lg p-3 text-white outline-none focus:border-accent-blue appearance-none font-bold"
                    >
                        {[1,2,3,4,5,6,7,8,9,10,11,12].map(g => <option key={g} value={g}>الصف {g}</option>)}
                    </select>
                    <ArrowLeft size={14} className="absolute left-3 top-4 text-gray-500 -rotate-90 pointer-events-none"/>
                </div>
            </div>
            
            <div className="flex-1 min-w-[250px]">
                <label className="block text-xs text-gray-400 mb-2 font-bold">اسم الشعبة (فقط)</label>
                <input 
                    type="text" 
                    value={newSectionName}
                    onChange={e => setNewSectionName(e.target.value)}
                    placeholder="مثال: الأولى، أ، اليرموك، 1..." 
                    className="w-full bg-navy-800 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                />
            </div>
            
            <button 
                onClick={handleAdd} 
                disabled={!newSectionName}
                className="bg-accent-blue hover:bg-blue-600 text-white p-3 rounded-lg flex items-center gap-2 px-6 h-[48px] font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
                <Plus size={18} /> حفظ الشعبة
            </button>
        </div>
      </div>

      <h3 className="font-bold text-gray-300 mb-4 flex items-center gap-2">
          <Layers size={20} />
          سجل الشعب الدراسية
      </h3>

      <div className="overflow-hidden border border-navy-700 rounded-xl">
        <table className="w-full text-right bg-navy-800">
          <thead className="bg-navy-900 text-gray-400 text-sm">
            <tr>
              <th className="p-4 w-1/4">المستوى الدراسي</th>
              <th className="p-4 w-1/4">اسم الشعبة</th>
              <th className="p-4 w-1/4">المعرف الفريد (ID)</th>
              <th className="p-4 text-left">إجراءات</th>
            </tr>
          </thead>
          <tbody className="text-gray-200 divide-y divide-navy-700">
            {classrooms.sort((a,b) => a.grade_level - b.grade_level).map((c) => (
              <tr key={c.id} className="hover:bg-navy-700/50 transition-colors group">
                <td className="p-4">
                    <span className="bg-navy-900 border border-navy-600 px-3 py-1 rounded-full text-xs font-bold text-accent-cyan">
                        الصف {c.grade_level}
                    </span>
                </td>
                <td className="p-4 font-bold text-lg">{c.name}</td>
                <td className="p-4 font-mono text-xs text-gray-500 select-all">{c.id}</td>
                <td className="p-4 text-left">
                    <button className="text-red-400 hover:text-red-300 p-2 hover:bg-navy-900 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                        <Trash2 size={18} />
                    </button>
                </td>
              </tr>
            ))}
            {classrooms.length === 0 && (
                <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-500">لا توجد شعب دراسية مضافة بعد.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- 2. Curriculum Manager (Split Subjects) ---
const CurriculumManager = () => {
  const { subjects, curriculum, addSubject, addCurriculumPart, removeCurriculumPart } = useStore();
  const [view, setView] = useState<'subjects' | 'plan'>('plan');
  const [selectedGrade, setSelectedGrade] = useState<number>(10);
  
  const [newSub, setNewSub] = useState({ name: '', code: '' });
  const [newPart, setNewPart] = useState({ subjectId: '', name: 'عام', weight: 2, max: 100 });

  const handleAddSubject = () => {
    if (!newSub.name) return;
    addSubject({
      id: `sub_${Date.now()}`,
      name: newSub.name,
      code: newSub.code
    });
    setNewSub({ name: '', code: '' });
  };

  const handleAddPart = () => {
    if (!newPart.subjectId) return;
    addCurriculumPart({
        id: `curr_${selectedGrade}_${newPart.subjectId}_${Date.now()}`,
        grade_level: selectedGrade,
        subject_id: newPart.subjectId,
        part_name: newPart.name,
        weight: Number(newPart.weight),
        max_score: Number(newPart.max)
    });
  };

  const gradeCurriculum = curriculum.filter(c => c.grade_level === selectedGrade);

  return (
    <div>
      <div className="flex gap-4 mb-6 border-b border-navy-700 pb-4">
         <button 
            onClick={() => setView('plan')}
            className={`text-sm font-bold px-4 py-2 rounded-lg transition-colors ${view === 'plan' ? 'bg-navy-700 text-white' : 'text-gray-400 hover:text-white'}`}
         >
            تخصيص المناهج (للصفوف)
         </button>
         <button 
            onClick={() => setView('subjects')}
            className={`text-sm font-bold px-4 py-2 rounded-lg transition-colors ${view === 'subjects' ? 'bg-navy-700 text-white' : 'text-gray-400 hover:text-white'}`}
         >
            مكتبة المواد (الأساسية)
         </button>
      </div>

      {view === 'subjects' && (
        <div className="animate-fade-in">
            <div className="flex gap-4 mb-6 items-end bg-navy-900/50 p-4 rounded-xl border border-navy-700 flex-wrap">
                <div className="flex-[2] min-w-[200px]">
                    <label className="block text-xs text-gray-400 mb-1">اسم المادة</label>
                    <input 
                        type="text" 
                        value={newSub.name}
                        onChange={e => setNewSub({...newSub, name: e.target.value})}
                        placeholder="مثال: الجيولوجيا" 
                        className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-white focus:border-accent-blue outline-none"
                    />
                </div>
                <div className="flex-1 min-w-[120px]">
                    <label className="block text-xs text-gray-400 mb-1">الرمز (Code)</label>
                    <input 
                        type="text" 
                        value={newSub.code}
                        onChange={e => setNewSub({...newSub, code: e.target.value})}
                        placeholder="GEO" 
                        className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-white uppercase outline-none"
                    />
                </div>
                <button onClick={handleAddSubject} className="bg-accent-blue hover:bg-blue-600 text-white p-2 rounded-lg flex items-center gap-2 px-4 h-[42px]">
                    <Plus size={18} /> إضافة
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {subjects.map(s => (
                    <div key={s.id} className="bg-navy-700/30 border border-navy-600 p-3 rounded-lg flex justify-between items-center">
                        <div>
                            <span className="block font-bold text-white">{s.name}</span>
                            <span className="text-xs text-gray-400 font-mono">{s.code}</span>
                        </div>
                        <div className="p-2 bg-navy-800 rounded-lg text-gray-400">
                            <BookOpen size={16} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
      )}

      {view === 'plan' && (
         <div className="animate-fade-in">
            <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-accent-blue/10 rounded-xl text-accent-blue">
                    <Settings2 size={24} />
                </div>
                <div>
                    <label className="block text-xs text-gray-400 mb-1">اختر الصف لتعديل الخطة</label>
                    <select 
                        value={selectedGrade}
                        onChange={(e) => setSelectedGrade(Number(e.target.value))}
                        className="min-w-[200px] bg-navy-900 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue font-bold text-lg"
                    >
                        {[1,2,3,4,5,6,7,8,9,10,11,12].map(g => <option key={g} value={g}>الصف {g}</option>)}
                    </select>
                </div>
            </div>

            {/* Add Part Form */}
            <div className="bg-navy-900/30 p-4 rounded-xl border border-navy-700 mb-6 flex flex-wrap gap-4 items-end">
                <div className="w-full md:w-1/4">
                    <label className="block text-xs text-gray-400 mb-1">المادة</label>
                    <select 
                        value={newPart.subjectId}
                        onChange={(e) => setNewPart({...newPart, subjectId: e.target.value})}
                        className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none"
                    >
                        <option value="">-- اختر المادة --</option>
                        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                <div className="flex-1 min-w-[150px]">
                    <label className="block text-xs text-gray-400 mb-1">القسم / التخصص (اختياري)</label>
                    <input 
                        type="text"
                        value={newPart.name}
                        onChange={(e) => setNewPart({...newPart, name: e.target.value})}
                        className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none"
                        placeholder="عام، جبر، هندسة.."
                    />
                </div>
                <div className="w-[100px]">
                     <label className="block text-xs text-gray-400 mb-1">عدد الحصص</label>
                     <input 
                        type="number"
                        value={newPart.weight}
                        onChange={(e) => setNewPart({...newPart, weight: Number(e.target.value)})}
                        className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none text-center"
                    />
                </div>
                <div className="w-[100px]">
                     <label className="block text-xs text-gray-400 mb-1">درجة عظمى</label>
                     <input 
                        type="number"
                        value={newPart.max}
                        onChange={(e) => setNewPart({...newPart, max: Number(e.target.value)})}
                        className="w-full bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none text-center"
                    />
                </div>
                <button onClick={handleAddPart} className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg h-[42px]">
                    <Plus size={18} />
                </button>
            </div>

            <div className="overflow-x-auto border border-navy-700 rounded-xl">
                <table className="w-full text-right">
                <thead className="bg-navy-900 text-gray-400 text-sm">
                    <tr>
                        <th className="p-4">المادة</th>
                        <th className="p-4">القسم/التخصص</th>
                        <th className="p-4 text-center">الحصص</th>
                        <th className="p-4 text-center">الدرجة</th>
                        <th className="p-4">حذف</th>
                    </tr>
                </thead>
                <tbody className="text-gray-200 divide-y divide-navy-700">
                    {gradeCurriculum.map((curr) => {
                        const sub = subjects.find(s => s.id === curr.subject_id);
                        return (
                            <tr key={curr.id} className="hover:bg-navy-700/30 transition-colors">
                                <td className="p-4 font-bold">{sub?.name}</td>
                                <td className="p-4 text-accent-cyan">{curr.part_name}</td>
                                <td className="p-4 text-center font-mono">{curr.weight}</td>
                                <td className="p-4 text-center font-mono">{curr.max_score}</td>
                                <td className="p-4">
                                    <button onClick={() => removeCurriculumPart(curr.id)} className="text-red-400 hover:text-red-300">
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                    {gradeCurriculum.length === 0 && (
                        <tr><td colSpan={5} className="p-8 text-center text-gray-500">لم يتم إضافة مواد لهذا الصف بعد</td></tr>
                    )}
                </tbody>
                </table>
            </div>
         </div>
      )}
    </div>
  );
};

// --- 3. Assignments Manager (Conflict Detection) ---
const AssignmentsManager = () => {
  const { classrooms, subjects, users, assignments, curriculum, assignTeacher, deleteAssignment } = useStore();
  const teachers = users.filter(u => u.role === 'teacher');

  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedPart, setSelectedPart] = useState(''); // For split subjects
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [conflictMsg, setConflictMsg] = useState('');

  // Get Classroom Object to know Grade
  const classroomObj = classrooms.find(c => c.id === selectedClass);
  const grade = classroomObj?.grade_level;

  // Get available parts for this Grade + Subject
  const availableParts = curriculum.filter(c => c.grade_level === grade && c.subject_id === selectedSubject);

  const handleAssign = () => {
    if (!selectedClass || !selectedSubject || !selectedTeacher) return;
    
    // Determine Part Name: If only 1 part exists in curriculum, pick it automatically. 
    // If multiple, user must select. If none defined, default to 'General' or error.
    let finalPart = selectedPart;
    if (availableParts.length === 1) {
        finalPart = availableParts[0].part_name;
    } else if (availableParts.length > 1 && !finalPart) {
        setConflictMsg('الرجاء اختيار التخصص الدقيق للمادة');
        return;
    } else if (availableParts.length === 0) {
        // Allow fallback if curriculum not set strictly? Let's enforce curriculum.
        setConflictMsg('هذه المادة غير مدرجة في خطة هذا الصف');
        return;
    }

    // Conflict Check
    const duplicate = assignments.find(
        a => a.classroom_id === selectedClass && 
             a.subject_id === selectedSubject &&
             a.part_name === finalPart
    );

    if (duplicate) {
        const teacherName = users.find(u => u.id === duplicate.teacher_id)?.name;
        setConflictMsg(`تنبيه: هذا الجزء (${finalPart}) مسند بالفعل للمعلم ${teacherName}!`);
        return;
    }

    assignTeacher({
        id: `asg_${Date.now()}`,
        classroom_id: selectedClass,
        subject_id: selectedSubject,
        teacher_id: selectedTeacher,
        part_name: finalPart
    });
    
    setConflictMsg('');
    setSelectedPart('');
  };

  return (
    <div>
      {/* Assignment Form */}
      <div className="bg-navy-900/50 p-4 rounded-xl border border-navy-700 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
                <label className="block text-xs text-gray-400 mb-2">الشعبة / الصف</label>
                <select 
                    className="w-full bg-navy-800 border border-navy-600 p-3 rounded-lg text-white outline-none focus:border-accent-blue"
                    onChange={(e) => { setSelectedClass(e.target.value); setSelectedPart(''); setConflictMsg(''); }}
                    value={selectedClass}
                >
                    <option value="">-- اختر الصف --</option>
                    {classrooms.map(c => <option key={c.id} value={c.id}>الصف {c.grade_level} - {c.name}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-xs text-gray-400 mb-2">المادة</label>
                <select 
                    className="w-full bg-navy-800 border border-navy-600 p-3 rounded-lg text-white outline-none focus:border-accent-blue"
                    onChange={(e) => { setSelectedSubject(e.target.value); setSelectedPart(''); setConflictMsg(''); }}
                    value={selectedSubject}
                    disabled={!selectedClass}
                >
                    <option value="">-- اختر المادة --</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </div>
            
            {/* Dynamic Part Selection if Multiple */}
            <div>
                <label className="block text-xs text-gray-400 mb-2">التخصص / القسم</label>
                {availableParts.length > 1 ? (
                    <select 
                        className="w-full bg-navy-800 border border-navy-600 p-3 rounded-lg text-white outline-none focus:border-accent-blue"
                        onChange={(e) => setSelectedPart(e.target.value)}
                        value={selectedPart}
                    >
                        <option value="">-- اختر القسم --</option>
                        {availableParts.map(p => <option key={p.id} value={p.part_name}>{p.part_name}</option>)}
                    </select>
                ) : (
                     <div className="w-full bg-navy-900/50 border border-navy-700 p-3 rounded-lg text-gray-400 text-sm">
                        {availableParts.length === 1 ? availableParts[0].part_name : 'حدد المادة أولاً'}
                     </div>
                )}
            </div>

            <div>
                <label className="block text-xs text-gray-400 mb-2">المعلم</label>
                <select 
                    className="w-full bg-navy-800 border border-navy-600 p-3 rounded-lg text-white outline-none focus:border-accent-blue"
                    onChange={(e) => setSelectedTeacher(e.target.value)}
                    value={selectedTeacher}
                >
                    <option value="">-- اختر المعلم --</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
            </div>
        </div>

        {conflictMsg && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded-lg mb-4 flex items-center gap-2 animate-pulse">
                <AlertTriangle size={18} />
                {conflictMsg}
            </div>
        )}

        <button onClick={handleAssign} className="w-full bg-green-600 hover:bg-green-700 text-white p-3 rounded-lg flex items-center justify-center gap-2 font-bold h-[50px] transition-colors">
            <Save size={18} /> حفظ التعيين
        </button>
      </div>

      <h3 className="font-bold text-white mb-4 flex items-center gap-2">
          <Layers className="text-accent-blue" size={20}/>
          جدول التوزيع الحالي
      </h3>

      <div className="grid gap-3">
        {assignments.map(asg => {
            const c = classrooms.find(x => x.id === asg.classroom_id);
            const s = subjects.find(x => x.id === asg.subject_id);
            const t = teachers.find(x => x.id === asg.teacher_id);
            
            if (!c || !s || !t) return null;

            return (
                <div key={asg.id} className="flex flex-col md:flex-row md:items-center justify-between bg-navy-700/30 border border-navy-700 p-4 rounded-xl hover:bg-navy-700/60 transition-colors gap-4">
                    <div className="flex items-center gap-6 flex-wrap">
                        <div className="min-w-[150px]">
                            <span className="text-xs text-gray-400 block">الشعبة</span>
                            <span className="font-bold text-white text-lg">الصف {c.grade_level} - {c.name}</span>
                        </div>
                        <div className="min-w-[150px]">
                            <span className="text-xs text-gray-400 block">المادة والاختصاص</span>
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-accent-blue">{s.name}</span>
                                <span className="bg-accent-cyan/20 text-accent-cyan px-2 py-0.5 rounded text-xs border border-accent-cyan/30">
                                    {asg.part_name}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 min-w-[200px]">
                             <img src={t.avatar_url} className="w-10 h-10 rounded-full border border-navy-600" alt="" />
                             <div>
                                <span className="text-xs text-gray-400 block">المعلم المسؤول</span>
                                <span className="font-medium text-white">{t.name}</span>
                             </div>
                        </div>
                    </div>
                    <button onClick={() => deleteAssignment(asg.id)} className="text-red-400 hover:text-red-300 bg-navy-800 p-2 rounded-lg self-end md:self-center">
                        <Trash2 size={18} />
                    </button>
                </div>
            );
        })}
        {assignments.length === 0 && (
            <p className="text-center text-gray-500 py-8">لا توجد تعيينات حالياً. قم بإضافة تعيين جديد أعلاه.</p>
        )}
      </div>
    </div>
  );
};

// --- 4. Timetable Builder (Drag & Drop) ---
const TimetableManager = () => {
    const { classrooms, subjects, assignments, users, timetable, addTimetableEntry, removeTimetableEntry } = useStore();
    const [selectedClassId, setSelectedClassId] = useState<string>('');
    const [dragData, setDragData] = useState<any>(null);
    const [conflictWarning, setConflictWarning] = useState<string>('');

    // --- Configuration ---
    const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
    const periods = [1, 2, 3, 4, 5, 6, 7];

    const currentClassAssignments = assignments.filter(a => a.classroom_id === selectedClassId);

    // Filter assignments to get list of "draggables" (Subject + Teacher combo)
    const draggableItems = currentClassAssignments.map(a => {
        const sub = subjects.find(s => s.id === a.subject_id);
        const teach = users.find(u => u.id === a.teacher_id);
        return {
            id: a.id,
            subjectName: sub?.name || 'Unknown',
            teacherName: teach?.name || 'Unknown',
            teacherId: a.teacher_id,
            subjectId: a.subject_id,
            partName: a.part_name
        };
    });

    // Helper: Check if Teacher is busy at a specific slot in ANOTHER class
    const checkTeacherConflict = (teacherId: string, day: string, period: number) => {
        const busySlot = timetable.find(t => 
            t.teacher_id === teacherId && 
            t.day === day && 
            t.period === period && 
            t.classroom_id !== selectedClassId // Conflict is only if busy in *another* class
        );
        return busySlot;
    };

    const handleDragStart = (e: React.DragEvent, item: any) => {
        setDragData(item);
        e.dataTransfer.setData('text/plain', JSON.stringify(item));
        e.dataTransfer.effectAllowed = 'copy';
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault(); // Allow dropping
        e.dataTransfer.dropEffect = 'copy';
    };

    const handleDrop = (e: React.DragEvent, day: string, period: number) => {
        e.preventDefault();
        const itemStr = e.dataTransfer.getData('text/plain');
        if (!itemStr) return;
        const item = JSON.parse(itemStr);

        // 1. Check Conflicts
        const conflict = checkTeacherConflict(item.teacherId, day, period);
        if (conflict) {
            const busyClass = classrooms.find(c => c.id === conflict.classroom_id);
            setConflictWarning(`تنبيه: المعلم ${item.teacherName} مشغول في الحصة ${period} يوم ${day} مع ${busyClass?.name} (الصف ${busyClass?.grade_level})`);
            return; // Block the drop? Or just warn? Let's Block for "Intelligent" behavior.
        }

        // 2. Add to Timetable
        addTimetableEntry({
            id: `tt_${Date.now()}`,
            classroom_id: selectedClassId,
            day,
            period,
            subject_id: item.subjectId,
            teacher_id: item.teacherId,
            part_name: item.partName
        });
        setConflictWarning('');
    };

    const getSlotContent = (day: string, period: number) => {
        const entry = timetable.find(t => t.classroom_id === selectedClassId && t.day === day && t.period === period);
        if (!entry) return null;

        const sub = subjects.find(s => s.id === entry.subject_id);
        const teach = users.find(u => u.id === entry.teacher_id);

        return (
            <div className="relative group w-full h-full bg-accent-blue/20 rounded-lg p-1 flex flex-col justify-center items-center border border-accent-blue/30 text-center">
                <span className="text-xs font-bold text-accent-cyan truncate w-full">{sub?.name}</span>
                <span className="text-[10px] text-gray-400 truncate w-full">{entry.part_name}</span>
                <span className="text-[9px] text-gray-500 truncate w-full">{teach?.name}</span>
                <button 
                    onClick={() => removeTimetableEntry(entry.id)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <Trash2 size={10} />
                </button>
            </div>
        );
    };

    return (
        <div className="animate-fade-in">
             <div className="flex items-center gap-4 mb-6 bg-navy-900/50 p-4 rounded-xl border border-navy-700">
                <div className="p-3 bg-accent-blue/10 rounded-xl text-accent-blue">
                    <Calendar size={24} />
                </div>
                <div className="flex-1">
                    <label className="block text-xs text-gray-400 mb-1">اختر الشعبة لبناء الجدول</label>
                    <select 
                        value={selectedClassId}
                        onChange={(e) => { setSelectedClassId(e.target.value); setConflictWarning(''); }}
                        className="w-full md:w-1/3 bg-navy-800 border border-navy-600 rounded-lg p-2 text-white outline-none focus:border-accent-blue font-bold"
                    >
                        <option value="">-- اختر الصف --</option>
                        {classrooms.map(c => <option key={c.id} value={c.id}>الصف {c.grade_level} - {c.name}</option>)}
                    </select>
                </div>
            </div>

            {selectedClassId ? (
                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Left: Draggable Subjects */}
                    <div className="w-full lg:w-64 flex-shrink-0">
                        <div className="bg-navy-800 border border-navy-700 rounded-xl p-4 sticky top-4">
                            <h3 className="text-sm font-bold text-gray-300 mb-3 flex items-center gap-2">
                                <Layers size={16} /> المواد المتاحة
                            </h3>
                            <p className="text-[10px] text-gray-500 mb-4">اسحب المادة وأفلتها في الجدول</p>
                            
                            <div className="space-y-2">
                                {draggableItems.map(item => (
                                    <div 
                                        key={item.id}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, item)}
                                        className="bg-navy-700 hover:bg-navy-600 p-3 rounded-lg border border-navy-600 cursor-grab active:cursor-grabbing shadow-sm"
                                    >
                                        <div className="font-bold text-sm text-white">{item.subjectName}</div>
                                        <div className="text-xs text-accent-cyan">{item.partName}</div>
                                        <div className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                                            <Users size={10}/> {item.teacherName}
                                        </div>
                                    </div>
                                ))}
                                {draggableItems.length === 0 && (
                                    <p className="text-xs text-red-400 text-center py-4">
                                        لا يوجد معلمين معينين لهذا الصف. يرجى تعيين المعلمين أولاً.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right: The Grid */}
                    <div className="flex-1 overflow-x-auto">
                        {conflictWarning && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 flex items-center gap-2 animate-pulse">
                                <AlertCircle size={18} />
                                {conflictWarning}
                            </div>
                        )}

                        <div className="min-w-[800px] border border-navy-700 rounded-xl overflow-hidden">
                            {/* Header Row (Days) */}
                            <div className="grid grid-cols-8 bg-navy-900 border-b border-navy-700">
                                <div className="p-3 text-center text-gray-500 text-xs font-bold border-l border-navy-700 flex items-center justify-center bg-navy-950">
                                    <Clock size={16} />
                                </div>
                                {periods.map(p => (
                                    <div key={p} className="p-3 text-center text-gray-300 text-sm font-bold border-l border-navy-700 last:border-0">
                                        الحصة {p}
                                    </div>
                                ))}
                            </div>

                            {/* Body Rows (Periods as Cols, Days as Rows) - Wait, standard is Days as Cols usually, or Days as Rows? 
                                Let's do: Rows = Days, Cols = Periods. It's better for width.
                            */}
                            {days.map(day => (
                                <div key={day} className="grid grid-cols-8 border-b border-navy-700 last:border-0 h-24">
                                    {/* Day Name */}
                                    <div className="bg-navy-800 p-2 flex items-center justify-center text-sm font-bold text-accent-blue border-l border-navy-700">
                                        {day}
                                    </div>
                                    
                                    {/* Periods Drop Zones */}
                                    {periods.map(p => (
                                        <div 
                                            key={`${day}-${p}`}
                                            onDragOver={handleDragOver}
                                            onDrop={(e) => handleDrop(e, day, p)}
                                            className="border-l border-navy-700 last:border-0 bg-navy-900/30 hover:bg-navy-800/50 transition-colors p-1 relative"
                                        >
                                            {getSlotContent(day, p)}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center py-20 bg-navy-800/50 rounded-2xl border border-navy-700 border-dashed">
                    <Calendar size={48} className="mx-auto text-gray-600 mb-4" />
                    <p className="text-gray-400">يرجى اختيار الشعبة الصفية للبدء في بناء الجدول</p>
                </div>
            )}
        </div>
    );
};