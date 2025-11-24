import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, Bot, User as UserIcon, Loader2, WifiOff } from 'lucide-react';
import { useStore } from '../store/useStore';

export const ChatAI: React.FC = () => {
  const { isOnline } = useStore();
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: 'أهلاً بك! أنا مساعدك الذكي في منصة TAQ. كيف يمكنني مساعدتك في دراستك اليوم؟' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !isOnline || !process.env.API_KEY) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const model = 'gemini-2.5-flash';
      const systemInstruction = `
        أنت مساعد تعليمي ذكي للطلاب في منصة TAQ.
        دورك هو شرح المفاهيم الصعبة، تقديم نصائح للمذاكرة، وتحليل الأخطاء.
        تحدث باللغة العربية وبأسلوب مشجع وداعم.
        لا تقم بحل الواجبات بدلاً من الطالب، بل ساعده على الفهم.
      `;

      const chat = ai.chats.create({
        model: model,
        config: { systemInstruction }
      });

      // Replay history context (simplified for demo)
      // In a real app, you'd maintain the chat session object properly
      
      const result = await chat.sendMessage({ message: userMsg });
      const text = result.text;

      setMessages(prev => [...prev, { role: 'model', text: text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: 'عذراً، حدث خطأ في الاتصال بالخادم.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOnline) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400">
        <WifiOff size={48} className="mb-4" />
        <p>خدمة المحادثة الذكية تتطلب اتصالاً بالإنترنت.</p>
      </div>
    );
  }

  if (!process.env.API_KEY) {
     return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400">
        <Bot size={48} className="mb-4" />
        <p>لم يتم إعداد مفتاح API الخاص بـ Gemini.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-navy-800 rounded-2xl border border-navy-700 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-4 bg-navy-700 border-b border-navy-600 flex items-center gap-3">
        <div className="p-2 bg-accent-blue/20 rounded-full text-accent-blue">
            <Bot size={24} />
        </div>
        <div>
            <h3 className="font-bold text-white">المعلم الذكي</h3>
            <p className="text-xs text-gray-400">مدعوم بواسطة Gemini 2.5</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center shrink-0
              ${msg.role === 'user' ? 'bg-accent-cyan text-navy-900' : 'bg-accent-blue text-white'}
            `}>
              {msg.role === 'user' ? <UserIcon size={16} /> : <Bot size={16} />}
            </div>
            <div className={`
              max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed
              ${msg.role === 'user' 
                ? 'bg-navy-600 text-white rounded-tl-none' 
                : 'bg-navy-700 text-gray-200 rounded-tr-none border border-navy-600'}
            `}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-gray-400 text-sm mr-12">
            <Loader2 size={14} className="animate-spin" />
            جاري التحليل...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-navy-800 border-t border-navy-700">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="اسأل المعلم الذكي..."
            className="w-full bg-navy-900 border border-navy-600 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-accent-blue text-white placeholder-gray-500"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="absolute left-2 p-2 bg-accent-blue text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:hover:bg-accent-blue transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};