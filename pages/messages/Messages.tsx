
import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { UserRole } from '../../types';
import { Send, User, Check, CheckCheck, Search } from 'lucide-react';

export const Messages: React.FC = () => {
  const { currentUser, users, messages, sendMessage, markMessageRead } = useStore();
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');

  // Determine contacts based on role
  // Teacher sees Parents
  // Parent sees Teachers
  const contacts = users.filter(u => {
    if (currentUser?.role === UserRole.TEACHER) return u.role === UserRole.PARENT;
    if (currentUser?.role === UserRole.PARENT) return u.role === UserRole.TEACHER;
    return false;
  });

  const activeContact = users.find(u => u.id === selectedContactId);

  // Filter messages between current user and selected contact
  const conversation = messages.filter(m => 
    (m.sender_id === currentUser?.id && m.receiver_id === selectedContactId) ||
    (m.sender_id === selectedContactId && m.receiver_id === currentUser?.id)
  ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const handleSend = () => {
    if (!inputText.trim() || !selectedContactId || !currentUser) return;

    sendMessage({
        id: `msg_${Date.now()}`,
        sender_id: currentUser.id,
        receiver_id: selectedContactId,
        content: inputText,
        timestamp: new Date().toISOString(),
        type: 'text',
        read: false
    });
    setInputText('');
  };

  const handleSelectContact = (id: string) => {
    setSelectedContactId(id);
    // Mark incoming messages as read
    messages.forEach(m => {
        if (m.sender_id === id && m.receiver_id === currentUser?.id && !m.read) {
            markMessageRead(m.id);
        }
    });
  };

  return (
    <div className="flex h-[calc(100vh-140px)] bg-navy-800 rounded-2xl border border-navy-700 overflow-hidden shadow-2xl animate-fade-in">
      
      {/* Sidebar / Contacts List */}
      <div className="w-80 border-l border-navy-700 flex flex-col bg-navy-800">
        <div className="p-4 border-b border-navy-700">
            <h2 className="font-bold text-white mb-3">الرسائل</h2>
            <div className="relative">
                <input 
                    type="text" 
                    placeholder="بحث..." 
                    className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 pr-8 text-sm text-white focus:border-accent-blue outline-none"
                />
                <Search size={14} className="absolute right-3 top-3 text-gray-500" />
            </div>
        </div>
        <div className="flex-1 overflow-y-auto">
            {contacts.map(user => {
                // Get last message info
                const lastMsg = messages
                    .filter(m => (m.sender_id === user.id && m.receiver_id === currentUser?.id) || (m.sender_id === currentUser?.id && m.receiver_id === user.id))
                    .sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
                
                const unread = messages.filter(m => m.sender_id === user.id && m.receiver_id === currentUser?.id && !m.read).length;

                return (
                    <div 
                        key={user.id}
                        onClick={() => handleSelectContact(user.id)}
                        className={`p-4 flex items-center gap-3 cursor-pointer hover:bg-navy-700 transition-colors ${selectedContactId === user.id ? 'bg-navy-700' : ''}`}
                    >
                        <div className="relative">
                            <img src={user.avatar_url} alt="" className="w-10 h-10 rounded-full border border-navy-600" />
                            {unread > 0 && <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white">{unread}</div>}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-center mb-1">
                                <h4 className="font-bold text-sm text-white truncate">{user.name}</h4>
                                {lastMsg && <span className="text-[10px] text-gray-500">{new Date(lastMsg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>}
                            </div>
                            <p className="text-xs text-gray-400 truncate">
                                {lastMsg ? lastMsg.content : <span className="italic opacity-50">بدء محادثة جديدة</span>}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-navy-900/50">
        {activeContact ? (
            <>
                {/* Chat Header */}
                <div className="p-4 border-b border-navy-700 flex items-center gap-3 bg-navy-800">
                    <img src={activeContact.avatar_url} alt="" className="w-10 h-10 rounded-full" />
                    <div>
                        <h3 className="font-bold text-white">{activeContact.name}</h3>
                        <p className="text-xs text-gray-400">
                            {activeContact.role === UserRole.PARENT ? `ولي أمر الطالب: ${activeContact.student_child_id || 'غير محدد'}` : activeContact.phone || 'غير متصل'}
                        </p>
                    </div>
                </div>

                {/* Messages Feed */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {conversation.map(msg => {
                        const isMe = msg.sender_id === currentUser?.id;
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[70%] rounded-2xl p-3 ${isMe ? 'bg-accent-blue text-white rounded-br-none' : 'bg-navy-700 text-gray-200 rounded-bl-none'}`}>
                                    {msg.type === 'report' ? (
                                        <div className="border border-white/20 rounded bg-black/10 p-2 mb-1">
                                            <p className="font-bold text-xs mb-1">📄 تقرير حالة طالب</p>
                                            <p>{msg.content}</p>
                                            {msg.report_link && <button className="text-xs underline mt-1">عرض التقرير</button>}
                                        </div>
                                    ) : (
                                        <p className="text-sm">{msg.content}</p>
                                    )}
                                    <div className="flex items-center justify-end gap-1 mt-1 opacity-70">
                                        <span className="text-[10px]">{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                        {isMe && (msg.read ? <CheckCheck size={12}/> : <Check size={12}/>)}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Input Area */}
                <div className="p-4 bg-navy-800 border-t border-navy-700 flex gap-2">
                    <input 
                        type="text" 
                        value={inputText}
                        onChange={e => setInputText(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                        placeholder="اكتب رسالتك هنا..." 
                        className="flex-1 bg-navy-900 border border-navy-600 rounded-xl p-3 text-white focus:border-accent-blue outline-none"
                    />
                    <button 
                        onClick={handleSend}
                        className="bg-accent-blue hover:bg-blue-600 text-white p-3 rounded-xl transition-colors"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </>
        ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <div className="w-16 h-16 bg-navy-800 rounded-full flex items-center justify-center mb-4">
                    <User size={32} />
                </div>
                <p>اختر جهة اتصال للبدء في المراسلة</p>
            </div>
        )}
      </div>
    </div>
  );
};
