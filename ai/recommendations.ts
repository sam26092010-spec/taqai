import { Recommendation, StudentAnalysis } from "../types";

export const generateRecommendations = (analysis: Partial<StudentAnalysis>): Recommendation[] => {
  const recs: Recommendation[] = [];

  // Urgent Intervention
  if ((analysis.risk_score || 0) > 0.7) {
    recs.push({
      type: 'urgent',
      text: 'تنبيه: الطالب يواجه صعوبة حرجة في المفاهيم الأساسية. يُنصح بجلسة مراجعة فردية فورية.',
      resource_link: '/resources/basics-remedial'
    });
  }

  // Anxiety Support
  if ((analysis.anxiety_estimate || 0) > 0.6) {
    recs.push({
      type: 'supportive',
      text: 'مؤشرات قلق مرتفعة. يُنصح بتمارين "الاختبارات منخفضة المخاطر" لبناء الثقة.',
    });
  }

  // Strategic
  if ((analysis.mastery_score || 0) > 0.5 && (analysis.mastery_score || 0) < 0.8) {
    recs.push({
      type: 'strategic',
      text: 'التركيز على سد الفجوات المعرفية في الأسئلة التحليلية.',
    });
  }

  // Enrichment
  if ((analysis.mastery_score || 0) >= 0.9) {
    recs.push({
      type: 'enrichment',
      text: 'الطالب مستعد لمستوى متقدم. تعيين مشاريع إثرائية.',
      resource_link: '/resources/advanced-projects'
    });
  }

  return recs;
};