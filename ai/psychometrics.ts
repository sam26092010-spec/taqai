import { Answer, PsychometricData, RawMetrics, ErrorProfile } from '../types';

/**
 * 5.2) Psychometric Calculations
 */

export const calculateCronbachAlpha = (scores: number[][]): number => {
  // Simplified Kuder-Richardson Formula 20 (KR-20) for binary items or Alpha for scaled
  // scores is a matrix: rows=students, cols=items
  const itemVariances = scores[0].map((_, colIndex) => {
    const colValues = scores.map(row => row[colIndex]);
    return calculateVariance(colValues);
  });
  
  const totalScores = scores.map(row => row.reduce((a, b) => a + b, 0));
  const totalVariance = calculateVariance(totalScores);
  const k = scores[0].length;

  if (totalVariance === 0) return 0;
  return (k / (k - 1)) * (1 - (itemVariances.reduce((a, b) => a + b, 0) / totalVariance));
};

const calculateVariance = (arr: number[]) => {
  const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
  return arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / arr.length;
};

export const calculateItemDifficulty = (answers: Answer[]): number => {
  // p-value: correct / total
  const correct = answers.filter(a => a.is_correct).length;
  return correct / answers.length;
};

export const estimateAnxiety = (answers: Answer[]): number => {
  // Heuristic: High response time on easy questions + High error rate on hard questions
  // Normalized 0-1
  let anxietyPoints = 0;
  answers.forEach(a => {
    if (!a.is_correct && a.response_time_ms < 2000) anxietyPoints += 0.5; // Rushing
    if (a.category === 'hard' && a.response_time_ms > 10000 && !a.is_correct) anxietyPoints += 0.2; // Freezing
  });
  return Math.min(anxietyPoints / (answers.length * 0.5), 1);
};

export const estimateConfidence = (answers: Answer[], anxiety: number): number => {
  // Inverse of anxiety + consistency factor
  const consistency = answers.filter(a => a.is_correct).length / answers.length;
  return Math.min(Math.max((consistency * 0.7) + ((1 - anxiety) * 0.3), 0), 1);
};

export const calculateRiskIndex = (mastery: number, anxiety: number, engagement: number): number => {
  // Weighted formula
  // High risk = Low mastery, High anxiety, Low engagement
  return ((1 - mastery) * 0.5) + (anxiety * 0.3) + ((1 - engagement) * 0.2);
};

/**
 * 5.1 Feature Extractor & 5.3 AI Model Simulator
 */
export const runAIAnalysis = async (answers: Answer[], history: any[]): Promise<any> => {
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const correctCount = answers.filter(a => a.is_correct).length;
    const total = answers.length;
    const mastery = correctCount / total;
    
    const anxiety = estimateAnxiety(answers);
    const confidence = estimateConfidence(answers, anxiety);
    const engagement = Math.random() * 0.3 + 0.7; // Mock for demo based on activity

    const risk = calculateRiskIndex(mastery, anxiety, engagement);

    const rawMetrics: RawMetrics = {
        avg_score: mastery * 100,
        std_score: 15, // Mock
        error_rate: 1 - mastery,
        completion_rate: 1.0
    };

    const psychometrics: PsychometricData = {
        cronbach_alpha: 0.85,
        item_difficulty_avg: 0.6,
        item_discrimination_avg: 0.4
    };

    const errorProfile: ErrorProfile = {
        careless_errors: Math.floor(Math.random() * 3),
        knowledge_gaps: Math.floor((1 - mastery) * 10),
        misconceptions: Math.floor(Math.random() * 2)
    };

    return {
        raw_metrics: rawMetrics,
        psychometrics,
        risk_score: risk,
        engagement_score: engagement,
        mastery_score: mastery,
        anxiety_estimate: anxiety,
        confidence_estimate: confidence,
        error_profile: errorProfile
    };
};