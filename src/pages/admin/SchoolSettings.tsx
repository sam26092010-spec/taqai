
import React, { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { SYRIA_GOVERNORATES } from '../../constants';
import { Save, Building2, MapPin, Upload, Phone, UserCheck, Database, Download, RefreshCw, Eye } from 'lucide-react';
import { dbAdapter } from '../../api/dbAdapter';

export const SchoolSettings: React.FC = () => {
  const { schoolProfile, updateSchoolProfile } = useStore();
  const [formData, setFormData] = useState(schoolProfile);
  const [msg, setMsg] = useState('');
  
  // Debug / Inspector State
  const [dbStats, setDbStats] = useState<any[]>([]);
  const [showInspector, setShowInspector] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, logo_url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolProfile(formData);
    setMsg('تم حفظ بيانات المدرسة بنجاح!');
    setTimeout(() => setMsg(''), 3000);
  };

  const loadDbStats = async () => {
      const stats = await dbAdapter.getTableStats();
      setDbStats(stats);
  };

  const handleDownloadDB = async () => {
      const blob = await dbAdapter.exportDB();
      if(blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `manara_local_backup_${new Date().toISOString().split('T')[0]}.db`;
          a.click();
      }
  };

  useEffect(() => {
      if(showInspector) loadDbStats();
  }, [showInspector]);

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-navy-800 rounded-xl text-accent-blue">
             <Building2 size={32} />
        </div>
        <div>
            <h1 className="text-2xl font-bold text-white">إعدادات المدرسة</h1>
            <p className="text-gray-400">تعريف بيانات الهوية، الإدارة، والشعار لمنصة المنارة</p>
        </div>
      </div>

      <div className="bg-navy-800 border border-navy-700 rounded-2xl p-8 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Identity Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">اسم المدرسة</label>
                        <input 
                            name="name" 
                            value={formData.name} 
                            onChange={handleChange}
                            className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                            placeholder="مثال: مدرسة المتفوقين الثانية"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">الدولة</label>
                        <input 
                            name="country" 
                            value={formData.country} 
                            readOnly
                            className="w-full bg-navy-900/50 border border-navy-600 rounded-lg p-3 text-gray-400 cursor-not-allowed"
                        />
                    </div>
                </div>
                
                {/* Logo Upload */}
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-navy-600 rounded-xl p-6 hover:bg-navy-700/30 transition-colors">
                    {formData.logo_url ? (
                        <div className="relative group">
                            <img src={formData.logo_url} alt="Logo Preview" className="h-24 w-24 object-contain mb-2" />
                            <button 
                                type="button"
                                onClick={() => setFormData({...formData, logo_url: undefined})}
                                className="absolute top-0 right-0 bg-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >X</button>
                        </div>
                    ) : (
                        <div className="text-center text-gray-500 mb-2">
                            <Upload size={32} className="mx-auto mb-2" />
                            <span>رفع الشعار (PNG, JPG)</span>
                        </div>
                    )}
                    <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleLogoUpload}
                        className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-accent-blue file:text-white hover:file:bg-blue-600"
                    />
                </div>
            </div>

            <hr className="border-navy-700" />

            {/* Administration & Contact Section */}
            <div className="space-y-4">
                 <h3 className="font-bold flex items-center gap-2 text-accent-cyan">
                    <UserCheck size={20} />
                    الإدارة والتواصل
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">اسم المدير/ة</label>
                        <input 
                            name="principal_name" 
                            value={formData.principal_name} 
                            onChange={handleChange}
                            className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                            placeholder="الاسم الثلاثي"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">الجنس (للألقاب)</label>
                        <select 
                            name="principal_gender" 
                            value={formData.principal_gender}
                            onChange={handleChange}
                            className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                        >
                            <option value="male">ذكر (مدير)</option>
                            <option value="female">أنثى (مديرة)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">هاتف المدرسة</label>
                        <div className="relative">
                            <input 
                                name="phone" 
                                value={formData.phone} 
                                onChange={handleChange}
                                className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 pl-10 text-white focus:border-accent-blue outline-none"
                                placeholder="011-XXXXXX"
                            />
                            <Phone size={18} className="absolute left-3 top-3.5 text-gray-500" />
                        </div>
                    </div>
                 </div>
            </div>

            <hr className="border-navy-700" />

            {/* Location Section */}
            <div className="space-y-4">
                 <h3 className="font-bold flex items-center gap-2 text-accent-cyan">
                    <MapPin size={20} />
                    الموقع الجغرافي والإداري
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">المحافظة</label>
                        <select 
                            name="governorate" 
                            value={formData.governorate}
                            onChange={handleChange}
                            className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                        >
                            {SYRIA_GOVERNORATES.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">المنطقة التعليمية</label>
                        <input 
                            name="educational_zone" 
                            value={formData.educational_zone} 
                            onChange={handleChange}
                            className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                            placeholder="مثال: المزة"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">العنوان التفصيلي</label>
                        <input 
                            name="address" 
                            value={formData.address} 
                            onChange={handleChange}
                            className="w-full bg-navy-900 border border-navy-600 rounded-lg p-3 text-white focus:border-accent-blue outline-none"
                            placeholder="الشارع، البناء.."
                        />
                    </div>
                 </div>
            </div>

            <div className="pt-6 flex items-center justify-between">
                <p className="text-green-400 text-sm font-bold animate-pulse">{msg}</p>
                <button 
                    type="submit"
                    className="bg-accent-blue hover:bg-blue-600 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-900/20 transition-all hover:scale-105"
                >
                    <Save size={20} />
                    حفظ التعديلات
                </button>
            </div>
        </form>
      </div>

      {/* Database Inspector */}
      <div className="mt-8 bg-navy-900 border border-navy-700 rounded-2xl overflow-hidden">
          <button 
            onClick={() => setShowInspector(!showInspector)}
            className="w-full p-4 flex items-center justify-between bg-navy-800 hover:bg-navy-700 transition-colors"
          >
              <div className="flex items-center gap-3">
                  <Database size={24} className="text-yellow-500" />
                  <div className="text-right">
                    <h3 className="font-bold text-white">فاحص قاعدة البيانات المحلية (Offline DB)</h3>
                    <p className="text-xs text-gray-400">للمطورين: معاينة البيانات المحفوظة محلياً قبل المزامنة</p>
                  </div>
              </div>
              <Eye size={20} className="text-gray-500" />
          </button>
          
          {showInspector && (
              <div className="p-6 space-y-4">
                   <div className="flex gap-4 mb-4">
                       <button onClick={loadDbStats} className="px-4 py-2 bg-navy-700 rounded-lg text-sm flex items-center gap-2 hover:bg-navy-600">
                           <RefreshCw size={16} /> تحديث البيانات
                       </button>
                       <button onClick={handleDownloadDB} className="px-4 py-2 bg-green-700 rounded-lg text-sm flex items-center gap-2 hover:bg-green-600 text-white">
                           <Download size={16} /> تحميل ملف .db
                       </button>
                   </div>
                   
                   <div className="overflow-x-auto">
                       <table className="w-full text-right text-xs">
                           <thead className="bg-navy-800 text-gray-400 font-bold uppercase">
                               <tr>
                                   <th className="p-3">اسم الجدول</th>
                                   <th className="p-3 text-center">إجمالي السجلات</th>
                                   <th className="p-3 text-center text-yellow-500">غير متزامن (Pending)</th>
                                   <th className="p-3">عينة بيانات (أحدث 5)</th>
                               </tr>
                           </thead>
                           <tbody className="divide-y divide-navy-700">
                               {dbStats.map((stat) => (
                                   <tr key={stat.table} className="hover:bg-navy-800/50">
                                       <td className="p-3 font-mono text-accent-blue">{stat.table}</td>
                                       <td className="p-3 text-center font-bold">{stat.count}</td>
                                       <td className={`p-3 text-center font-bold ${stat.unsynced > 0 ? 'text-yellow-500 bg-yellow-500/10 rounded' : 'text-gray-600'}`}>
                                           {stat.unsynced}
                                       </td>
                                       <td className="p-3 max-w-md overflow-hidden text-ellipsis whitespace-nowrap font-mono text-gray-500">
                                           {JSON.stringify(stat.sample)}
                                       </td>
                                   </tr>
                               ))}
                           </tbody>
                       </table>
                   </div>
              </div>
          )}
      </div>
    </div>
  );
};
