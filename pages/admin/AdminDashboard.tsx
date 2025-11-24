
import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Users, BookOpen, GraduationCap, Activity, ArrowUpRight, ShieldAlert, Megaphone, Trash2, Plus, Upload, Image as ImageIcon, FileText, X, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { UserRole, AnnouncementPriority } from '../../types';

export const AdminDashboard: React.FC = () => {
  const { classrooms, subjects, users, assignments, auditLogs, announcements, addAnnouncement, deleteAnnouncement } = useStore();
  const teachersCount = users.filter(u => u.role === 'teacher').length;
  
  const [newAnnounce, setNewAnnounce] = useState<{
      title: string; 
      content: string; 
      priority: AnnouncementPriority;
      attachment_url?: string;
      attachment_type?: 'image' | 'pdf';
  }>({ title: '', content: '', priority: 'normal' });

  const stats = [
    { title: 'عدد الفصول', value: classrooms.length, icon: GraduationCap, color: '#246BFD' },
    { title: 'المواد الدراسية', value: subjects.length, icon: BookOpen, color: '#3BC9DB' },
    { title: 'المعلمين النشطين', value: teachersCount, icon: Users, color: '#52C41A' },
    { title: 'نسبة التعيين', value: `${assignments.length}%`, icon: Activity, color: '#FAAD14' },
  ];

  const handlePostAnnouncement = () => {
    if(!newAnnounce.title || !newAnnounce.content) return;
    addAnnouncement({
        id: `ann_${Date.now()}`,
        title: newAnnounce.title,
        content: newAnnounce.content,
        target_role: 'all',
        priority: newAnnounce.priority,
        created_at: new Date().toISOString(),
        created_by: 'admin',
        attachment_url: newAnnounce.attachment_url,
        attachment_type: newAnnounce.attachment_type
    });
    setNewAnnounce({ title: '', content: '', priority: 'normal' });
  };

  const handleAttachmentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const type = file.type.includes('pdf') ? 'pdf' : 'image';
        setNewAnnounce({ 
            ...newAnnounce, 
            attachment_url: reader.result as string,
            attachment_type: type
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeAttachment = () => {
      setNewAnnounce({ ...newAnnounce, attachment_url: undefined, attachment_type: undefined });
  };

  const mockActivityData = [
    { name: 'Sat', value: 40 },
    { name: 'Sun', value: 80 },
    { name: 'Mon', value: 65 },
    { name: 'Tue', value: 90 },
    { name: 'Wed', value: 70 },
  ];

  const getPriorityColor = (p: AnnouncementPriority) => {
      switch(p) {
          case 'critical': return 'text-red-500 bg-red-500/10 border-red-500/30';
          case 'urgent': return 'text-orange-500 bg-orange-500/10 border-orange-500/30';
          case 'important': return 'text-blue-500 bg-blue-500/10 border-blue-500/30';
          default: return 'text-gray-300 bg-navy-900 border-navy-700';
      }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-navy-800 p-5 rounded-2xl border border-navy-700 hover:border-navy-600 transition-colors">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-400 text-sm font-medium">{stat.title}</p>
                <h3 className="text-3xl font-bold text-white mt-2">{stat.value}</h3>
              </div>
              <div className="p-3 rounded-xl bg-navy-900/50" style={{ color: stat.color }}>
                <stat.icon size={24} />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-green-400">
              <ArrowUpRight size={14} className="mr-1" />
              <span>+2.5% مقارنة بالأسبوع الماضي</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart Section */}
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-navy-800 p-6 rounded-2xl border border-navy-700">
                <h3 className="text-lg font-bold mb-6 text-white">نشاط التقييمات الأسبوعي</h3>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={mockActivityData}>
                        <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                        <Tooltip 
                            cursor={{fill: '#1B395C'}} 
                            contentStyle={{ backgroundColor: '#0A2540', border: 'none', borderRadius: '8px', color: '#fff' }}
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                            {mockActivityData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#246BFD' : '#1B395C'} />
                            ))}
                        </Bar>
                    </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Announcements Manager */}
            <div className="bg-navy-800 p-6 rounded-2xl border border-navy-700">
                <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
                    <Megaphone size={20} className="text-accent-cyan" />
                    لوحة التعاميم والإعلانات
                </h3>
                
                <div className="bg-navy-900/50 p-4 rounded-xl mb-4 border border-navy-700">
                    <div className="flex gap-2 mb-2">
                        <input 
                            className="flex-[2] bg-navy-900 border border-navy-600 rounded-lg p-2 text-sm text-white focus:border-accent-blue outline-none"
                            placeholder="عنوان الإعلان"
                            value={newAnnounce.title}
                            onChange={e => setNewAnnounce({...newAnnounce, title: e.target.value})}
                        />
                        <select 
                             className="bg-navy-900 border border-navy-600 rounded-lg p-2 text-sm text-white focus:border-accent-blue outline-none"
                             value={newAnnounce.priority}
                             onChange={e => setNewAnnounce({...newAnnounce, priority: e.target.value as AnnouncementPriority})}
                        >
                            <option value="normal">عادي</option>
                            <option value="important">هام</option>
                            <option value="urgent">عاجل</option>
                            <option value="critical">بالسرعة القصوى</option>
                        </select>
                        <label className="bg-navy-700 hover:bg-navy-600 text-gray-300 p-2 rounded-lg cursor-pointer flex items-center justify-center border border-navy-600" title="إرفاق صورة أو PDF">
                            <Upload size={20} />
                            <input type="file" onChange={handleAttachmentUpload} accept="image/*,application/pdf" className="hidden" />
                        </label>
                        <button 
                            onClick={handlePostAnnouncement}
                            className="bg-accent-blue hover:bg-blue-600 text-white p-2 rounded-lg"
                        >
                            <Plus size={20} />
                        </button>
                    </div>
                    <input 
                            className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-sm text-white focus:border-accent-blue outline-none"
                            placeholder="نص الإعلان المختصر..."
                            value={newAnnounce.content}
                            onChange={e => setNewAnnounce({...newAnnounce, content: e.target.value})}
                        />
                    
                    {/* Attachment Preview (Enhanced) */}
                    {newAnnounce.attachment_url && (
                        <div className="flex items-center gap-3 bg-navy-800 p-2 rounded-lg w-fit mt-3 border border-navy-700 pr-3">
                            {newAnnounce.attachment_type === 'image' ? (
                                <img src={newAnnounce.attachment_url} alt="Preview" className="w-10 h-10 object-cover rounded border border-navy-600" />
                            ) : (
                                <div className="w-10 h-10 bg-red-500/10 rounded flex items-center justify-center border border-red-500/20">
                                    <FileText size={20} className="text-red-400"/>
                                </div>
                            )}
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-gray-200">
                                    {newAnnounce.attachment_type === 'image' ? 'صورة مرفقة' : 'ملف PDF'}
                                </span>
                                <span className="text-[10px] text-gray-500">جاهز للنشر</span>
                            </div>
                            <button onClick={removeAttachment} className="text-gray-500 hover:text-red-400 mr-2"><X size={16}/></button>
                        </div>
                    )}
                </div>

                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {announcements.map(ann => (
                        <div key={ann.id} className={`p-3 rounded-lg border relative group ${getPriorityColor(ann.priority)}`}>
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <div className="flex items-center gap-2">
                                        {ann.priority === 'critical' && <ShieldAlert size={16} className="animate-pulse" />}
                                        <p className="font-bold text-sm">{ann.title}</p>
                                    </div>
                                    <p className="text-xs opacity-80 mt-1">{ann.content}</p>
                                </div>
                                <button onClick={() => deleteAnnouncement(ann.id)} className="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            
                            {/* Display Attachment (Inline Preview or Download) */}
                            {ann.attachment_url && (
                                <div className="mt-3 border-t border-black/10 pt-2">
                                    {ann.attachment_type === 'image' ? (
                                        <div className="relative w-full h-40 rounded-lg overflow-hidden border border-white/10 bg-black/20 group/img">
                                            <img src={ann.attachment_url} alt="Attachment" className="w-full h-full object-cover transition-transform group-hover/img:scale-105" />
                                        </div>
                                    ) : (
                                        <a 
                                            href={ann.attachment_url} 
                                            download={`document-${ann.id}.pdf`}
                                            className="flex items-center gap-3 p-3 bg-navy-900/50 hover:bg-navy-900 rounded-lg border border-white/10 transition-colors group/file"
                                        >
                                            <div className="p-2 bg-red-500/10 rounded text-red-400">
                                                <FileText size={20} />
                                            </div>
                                            <div className="flex-1">
                                                <span className="block text-xs font-bold text-gray-300 group-hover/file:text-white">تحميل المستند المرفق (PDF)</span>
                                                <span className="text-[10px] text-gray-500">اضغط للتحميل</span>
                                            </div>
                                            <Download size={16} className="text-gray-500 group-hover/file:text-accent-blue" />
                                        </a>
                                    )}
                                </div>
                            )}
                            
                            <div className="mt-2 text-[10px] opacity-50 flex justify-between">
                                <span>{new Date(ann.created_at).toLocaleDateString('ar-EG')}</span>
                                <span>بواسطة: {ann.created_by}</span>
                            </div>
                        </div>
                    ))}
                    {announcements.length === 0 && <p className="text-center text-xs text-gray-500 py-2">لا توجد تعاميم نشطة</p>}
                </div>
            </div>
        </div>

        {/* Right Column: Quick Links & Audit Log */}
        <div className="space-y-6">
            <div className="bg-navy-800 p-6 rounded-2xl border border-navy-700">
                <h3 className="text-lg font-bold mb-4 text-white">إجراءات سريعة</h3>
                <div className="space-y-3">
                    <button className="w-full p-3 rounded-xl bg-navy-700 hover:bg-navy-600 text-right transition-colors flex items-center justify-between group">
                    <span className="text-gray-300 group-hover:text-white">إنشاء صف دراسي جديد</span>
                    <ArrowUpRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                    <button className="w-full p-3 rounded-xl bg-navy-700 hover:bg-navy-600 text-right transition-colors flex items-center justify-between group">
                    <span className="text-gray-300 group-hover:text-white">إضافة مادة وتعيين الوزن</span>
                    <ArrowUpRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                    <button className="w-full p-3 rounded-xl bg-navy-700 hover:bg-navy-600 text-right transition-colors flex items-center justify-between group">
                    <span className="text-gray-300 group-hover:text-white">تصدير التقارير النفسية</span>
                    <ArrowUpRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                </div>

                <div className="mt-8 pt-6 border-t border-navy-700">
                    <h4 className="text-sm font-bold text-gray-400 mb-3">حالة النظام</h4>
                    <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">مزامنة السحابة</span>
                        <span className="text-green-500">نشط</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">محرك الذكاء الاصطناعي</span>
                        <span className="text-accent-blue">جاهز (v2.5)</span>
                    </div>
                    </div>
                </div>
            </div>

            {/* Audit Log Widget */}
            <div className="bg-navy-800 p-6 rounded-2xl border border-navy-700 max-h-[400px] overflow-hidden flex flex-col">
                <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
                    <ShieldAlert size={20} className="text-yellow-500" />
                    سجل المراقبة (Audit Log)
                </h3>
                <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                    {auditLogs.slice().reverse().map(log => (
                        <div key={log.id} className="text-xs border-r-2 border-navy-600 pr-3 relative">
                            <div className="absolute -right-[5px] top-0 w-2 h-2 rounded-full bg-navy-500"></div>
                            <p className="text-gray-300 font-bold mb-0.5">{log.action}</p>
                            <p className="text-gray-500 truncate">{log.details}</p>
                            <p className="text-[10px] text-gray-600 mt-1">{new Date(log.timestamp).toLocaleTimeString()}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
