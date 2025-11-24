
import React, { useEffect, useState } from 'react';
import { useStore } from '../../store/useStore';
import { dbAdapter } from '../../api/dbAdapter';
import { StudentAnalysis as AnalysisType, UserRole } from '../../types';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line
} from 'recharts';
import { Brain, Activity, AlertTriangle, Trophy, Building2, Printer, Send, Mail } from 'lucide-react';
import { useLocation } from 'react-router-dom';

export const StudentAnalysis: React.FC = () => {
  const { currentUser, schoolProfile, users, sendMessage } = useStore();
  const location = useLocation();
  
  // Logic: Use studentId passed via navigation (Teacher View) OR fallback to current user ID (Student/Parent View)
  const targetStudentId = location.state?.studentId || currentUser?.id;
  
  const [data, setData] = useState<AnalysisType | null>(null);
  const [loading, setLoading] = useState(true);

  // If a teacher views this page but without selecting a student (e.g. via direct link), handle gracefully
  const viewingSelfAsTeacher = currentUser?.role === UserRole.TEACHER && !location.state?.studentId;

  useEffect(() => {
    const loadData = async () => {
      if (!targetStudentId) return;
      const records = await dbAdapter.getStudentAnalysis(targetStudentId);
      if (records && records.length > 0) {
        setData(records[records.length - 1]);
      }
      setLoading(false);
    };
    loadData();
  }, [targetStudentId]);

  if (viewingSelfAsTeacher) {
      return (
          <div className="p-10 text-center bg-navy-800 rounded-xl border border-navy-700">
              <Brain size={48} className="mx-auto text-accent-blue mb-4" />
              <h3 className="text-xl font-bold mb-2">بوابة التحليل الذكي</h3>
              <p className="text-gray-400 mb-4">يرجى الذهاب إلى قائمة الطلاب واختيار طالب لعرض تقريره، أو تشغيل تحليل جديد.</p>
          </div>
      );
  }

  if (loading) return <div className="p-10 text-center text-gray-400 flex flex-col items-center gap-2"><div className="animate-spin w-6 h-6 border-2 border-accent-blue border-t-transparent rounded-full"></div>جاري تحميل البيانات التحليلية...</div>;
  
  if (!data) return (
    <div className="p-10 text-center bg-navy-800 rounded-xl border border-navy-700">
      <h3 className="text-xl font-bold mb-2">لا توجد تحليلات متاحة لهذا الطالب</h3>
      <p className="text-gray-400">لم يتم إجراء أي تقييم أو تحليل لهذا الطالب بعد.</p>
    </div>
  );

  const psychometricChartData = [
    { subject: 'الإتقان', A: data.mastery_score * 100, fullMark: 100 },
    { subject: 'الثقة', A: data.confidence_estimate * 100, fullMark: 100 },
    { subject: 'المشاركة', A: data.engagement_score * 100, fullMark: 100 },
    { subject: 'الاستقرار النفسي', A: (1 - data.anxiety_estimate) * 100, fullMark: 100 },
    { subject: 'الدقة', A: (1 - data.raw_metrics.error_rate) * 100, fullMark: 100 },
  ];

  const printReport = () => {
    window.print();
  };

  const handleSendToParent = () => {
    if (!currentUser) return;

    // Find parent of this student (Linked via student_child_id)
    const parent = users.find(u => u.role === UserRole.PARENT && u.student_child_id === targetStudentId);
    const student = users.find(u => u.id === targetStudentId);

    if (parent) {
        const studentName = student ? student.name : 'الطالب';
        const riskLevel = data.risk_score > 0.6 ? '⚠️ يحتاج متابعة' : data.risk_score > 0.3 ? 'متوسط' : '✅ جيد جداً';
        
        sendMessage({
            id: `rep_${Date.now()}`,
            sender_id: currentUser.id,
            receiver_id: parent.id,
            content: `تقرير أداء الطالب (${studentName}):\n- نسبة الإتقان: ${(data.mastery_score * 100).toFixed(0)}%\n- حالة الخطر: ${riskLevel}\n- التوصية: ${data.recommendations[0]?.text || 'متابعة الدروس بانتظام'}.`,
            timestamp: new Date().toISOString(),
            type: 'report',
            read: false,
            related_student_id: targetStudentId,
            report_link: `/analysis` // In a real app, this would be a permalink with ID
        });
        alert(`تم إرسال التقرير بنجاح إلى ولي الأمر: ${parent.name}`);
    } else {
        alert('عذراً، لم يتم العثور على حساب ولي أمر مرتبط بهذا الطالب في النظام.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fade-in pb-12">
      {/* Header Actions */}
      <div className="flex justify-between items-center no-print flex-wrap gap-4">
        <div>
            <h2 className="text-2xl font-bold">تقرير التحليل النفسي والأكاديمي</h2>
            <p className="text-gray-400 text-sm">
                الطالب: <span className="text-white font-bold">{users.find(u => u.id === targetStudentId)?.name || targetStudentId}</span>
            </p>
        </div>
        <div className="flex gap-2">
            {currentUser?.role === UserRole.TEACHER && (
                <button 
                  onClick={handleSendToParent}
                  className="bg-accent-blue hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-blue-900/20"
                >
                  <Mail size={18} />
                  إرسال لولي الأمر
                </button>
            )}
            <button 
              onClick={printReport}
              className="bg-navy-700 hover:bg-navy-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Printer size={18} />
              طباعة التقرير
            </button>
        </div>
      </div>

      {/* Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="مؤشر المخاطر" 
          value={`${(data.risk_score * 100).toFixed(0)}%`} 
          color={data.risk_score > 0.5 ? 'text-red-500' : 'text-green-500'}
          icon={AlertTriangle}
        />
        <StatCard 
          title="مؤشر الإتقان" 
          value={`${(data.mastery_score * 100).toFixed(0)}%`} 
          color="text-accent-blue"
          icon={Trophy}
        />
        <StatCard 
          title="تقدير القلق" 
          value={data.anxiety_estimate > 0.6 ? 'مرتفع' : 'طبيعي'} 
          color={data.anxiety_estimate > 0.6 ? 'text-yellow-500' : 'text-gray-300'}
          icon={Activity}
        />
        <StatCard 
          title="ألفا كرونباخ (ثبات)" 
          value={data.psychometrics.cronbach_alpha.toFixed(2)} 
          color="text-accent-cyan"
          icon={Brain}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-navy-800 p-6 rounded-2xl border border-navy-700 shadow-lg">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Brain className="text-accent-blue" size={20}/>
            البصمة السيكومترية
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={psychometricChartData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#334155"/>
                <Radar name="Student" dataKey="A" stroke="#246BFD" fill="#246BFD" fillOpacity={0.4} />
                <Tooltip contentStyle={{ backgroundColor: '#0A2540', borderColor: '#1B395C', color: '#fff' }}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-navy-800 p-6 rounded-2xl border border-navy-700 shadow-lg">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <AlertTriangle className="text-red-400" size={20}/>
            تحليل نمط الأخطاء
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'إهمال', value: data.error_profile.careless_errors },
                { name: 'فجوات معرفية', value: data.error_profile.knowledge_gaps },
                { name: 'مفاهيم خاطئة', value: data.error_profile.misconceptions },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip cursor={{fill: '#1B395C'}} contentStyle={{ backgroundColor: '#0A2540', borderColor: '#1B395C', color: '#fff' }}/>
                <Bar dataKey="value" fill="#FF4d4F" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-navy-800 p-6 rounded-2xl border border-navy-700">
        <h3 className="text-lg font-bold mb-4">التوصيات والتدخلات المقترحة</h3>
        <div className="grid gap-3">
          {data.recommendations.map((rec, idx) => (
            <div key={idx} className={`p-4 rounded-lg border-r-4 flex justify-between items-center bg-navy-900 ${
              rec.type === 'urgent' ? 'border-red-500' : 
              rec.type === 'enrichment' ? 'border-green-500' : 'border-accent-blue'
            }`}>
              <div>
                <span className="text-xs font-bold opacity-70 uppercase mb-1 block">{rec.type}</span>
                <p className="text-gray-200">{rec.text}</p>
              </div>
              {rec.resource_link && (
                <button className="px-4 py-2 bg-navy-700 hover:bg-navy-600 text-sm rounded-lg text-accent-blue">
                  فتح المورد
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Official Footer with School & Principal Info */}
      <div className="mt-12 pt-8 border-t-2 border-navy-700 flex flex-col md:flex-row justify-between items-end text-gray-400 gap-8 print:flex-row">
        <div className="text-right">
            {schoolProfile.logo_url ? (
                <img src={schoolProfile.logo_url} className="h-16 mb-3 object-contain" alt="School Logo" />
            ) : (
                <div className="flex items-center gap-2 text-accent-blue mb-2">
                    <Building2 size={24} />
                    <span className="font-bold text-lg">{schoolProfile.name}</span>
                </div>
            )}
            <p className="text-sm">{schoolProfile.country} - {schoolProfile.governorate}</p>
            <p className="text-sm">{schoolProfile.educational_zone} - {schoolProfile.address}</p>
            <p className="text-sm mt-1 dir-ltr text-right">هاتف: {schoolProfile.phone}</p>
        </div>

        <div className="text-center min-w-[200px]">
            <p className="text-sm mb-6 font-bold text-white border-b border-navy-600 pb-2">
                {schoolProfile.principal_gender === 'male' ? 'مدير المدرسة' : 'مديرة المدرسة'}
            </p>
            <p className="font-serif text-lg text-white">{schoolProfile.principal_name}</p>
            <div className="mt-2 text-[10px] text-gray-500">توقيع وختم المدرسة</div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, color, icon: Icon }: any) => (
  <div className="bg-navy-800 p-5 rounded-2xl border border-navy-700 flex items-center gap-4">
    <div className={`p-3 rounded-xl bg-navy-900 ${color.replace('text-', 'bg-').replace('500', '900')}/30`}>
      <Icon className={color} size={24} />
    </div>
    <div>
      <p className="text-gray-400 text-sm font-medium">{title}</p>
      <p className="text-2xl font-bold text-white mt-1">{value}</p>
    </div>
  </div>
);
