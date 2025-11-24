import React, { useState } from 'react';
import { runAIAnalysis } from '../../ai/psychometrics';
import { generateRecommendations } from '../../ai/recommendations';
import { dbAdapter } from '../../api/dbAdapter';
import { useStore } from '../../store/useStore';
import { Play, CheckCircle, Loader2 } from 'lucide-react';
import { StudentAnalysis } from '../../types';
import { useNavigate } from 'react-router-dom';

export const RunAnalysis: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'processing' | 'done'>('idle');
  const { currentUser } = useStore();
  const navigate = useNavigate();

  const handleRun = async () => {
    setStatus('processing');
    
    // Mocking data fetch from an assessment
    const mockAnswers = Array(20).fill(null).map((_, i) => ({
      question_id: `q_${i}`,
      is_correct: Math.random() > 0.3, // 70% chance correct
      selected_option: 'A',
      response_time_ms: 2000 + Math.random() * 5000,
      category: i % 3 === 0 ? 'hard' : 'medium'
    }));

    // 1. Run AI Engine
    const aiResults = await runAIAnalysis(mockAnswers, []);
    
    // 2. Generate Recommendations
    const recs = generateRecommendations(aiResults);

    // 3. Construct Record
    const analysisRecord: StudentAnalysis = {
      id: crypto.randomUUID(),
      student_id: currentUser?.id || 'std_12345',
      analysis_type: 'post',
      created_at: new Date().toISOString(),
      ...aiResults,
      explanation: 'تم إنشاء التحليل تلقائياً بناءً على التفاعل الأخير.',
      recommendations: recs
    };

    // 4. Save to DB (Offline/Online)
    await dbAdapter.saveAnalysis(analysisRecord);
    
    setStatus('done');
    setTimeout(() => navigate('/analysis'), 1500);
  };

  return (
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-white">محرك التحليل العميق TAQ</h1>
        <p className="text-gray-400 max-w-md mx-auto">
          قم بتشغيل نماذج الذكاء الاصطناعي لاستخراج المؤشرات السيكومترية، ومؤشرات المخاطر، وتوليد خطط علاجية للطلاب.
        </p>
      </div>

      <div className="relative">
        {status === 'processing' && (
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="w-32 h-32 border-4 border-accent-blue border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        
        <button
          onClick={handleRun}
          disabled={status !== 'idle'}
          className={`
            w-48 h-48 rounded-full flex flex-col items-center justify-center
            transition-all duration-500 shadow-[0_0_50px_rgba(36,107,253,0.2)]
            ${status === 'idle' ? 'bg-accent-blue hover:bg-blue-600 hover:scale-105 cursor-pointer' : 
              status === 'processing' ? 'bg-navy-800 scale-90 cursor-wait' : 'bg-green-500 scale-105'}
          `}
        >
          {status === 'idle' && (
            <>
              <Play size={48} className="mb-2 ml-2" />
              <span className="font-bold text-lg">بدء التحليل</span>
            </>
          )}
          
          {status === 'processing' && (
            <span className="text-accent-blue font-mono text-sm animate-pulse">
              Processing...
            </span>
          )}

          {status === 'done' && (
             <CheckCircle size={64} className="text-white" />
          )}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-8 text-center text-sm text-gray-500">
        <div>
            <span className="block font-bold text-gray-300">MLP Model</span>
            Local Inference
        </div>
        <div>
            <span className="block font-bold text-gray-300">Features</span>
            24 Metrics
        </div>
        <div>
            <span className="block font-bold text-gray-300">Sync</span>
            Auto-Upload
        </div>
      </div>
    </div>
  );
};