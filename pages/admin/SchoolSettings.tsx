
import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { SYRIA_GOVERNORATES } from '../../constants';
import { Save, Building2, MapPin, Upload, Phone, UserCheck } from 'lucide-react';

export const SchoolSettings: React.FC = () => {
  const { schoolProfile, updateSchoolProfile } = useStore();
  const [formData, setFormData] = useState(schoolProfile);
  const [msg, setMsg] = useState('');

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

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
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
    </div>
  );
};