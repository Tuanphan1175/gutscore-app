import type { AnswerMap, CategoryKey, ScoreResult } from '../types/assessment';
import { ASSESSMENT_QUESTIONS, CATEGORIES } from '../constants/questions';

function categoryScore(answers: AnswerMap, category: CategoryKey): number {
  let total = 0;
  let max = 0;
  for (const q of ASSESSMENT_QUESTIONS.filter((x) => x.category === category)) {
    const option = q.options[answers[q.id]];
    if (!option) continue;
    total += option.score;
    max += Math.max(...q.options.map((o) => o.score));
  }
  return max > 0 ? Math.round((total / max) * 100) : 0;
}

/** Trả về danh sách câu chưa trả lời (rỗng nếu đủ). */
export function missingAnswers(answers: AnswerMap): string[] {
  return ASSESSMENT_QUESTIONS.filter((q) => !q.options[answers[q.id]]).map((q) => q.id);
}

export function calculateScores(answers: AnswerMap): ScoreResult {
  const byCat: Record<CategoryKey, number> = {
    gut: categoryScore(answers, 'gut'),
    fiber: categoryScore(answers, 'fiber'),
    microbiome: categoryScore(answers, 'microbiome'),
    nutrition: categoryScore(answers, 'nutrition'),
  };
  const overallScore = Math.round(
    CATEGORIES.reduce((sum, c) => sum + byCat[c.key] * c.weight, 0)
  );

  const redFlags: string[] = [];
  for (const q of ASSESSMENT_QUESTIONS) {
    const option = q.options[answers[q.id]];
    if (option?.redFlag) redFlags.push(option.label);
  }

  return {
    gutHealthIndex: byCat.gut,
    fiberScore: byCat.fiber,
    microbiomeScore: byCat.microbiome,
    nutritionalRiskIndex: byCat.nutrition,
    overallScore,
    redFlags,
  };
}

export function categoryScores(s: ScoreResult): Record<CategoryKey, number> {
  return {
    gut: s.gutHealthIndex,
    fiber: s.fiberScore,
    microbiome: s.microbiomeScore,
    nutrition: s.nutritionalRiskIndex,
  };
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return 'Xuất sắc';
  if (score >= 60) return 'Tốt';
  if (score >= 40) return 'Trung bình';
  if (score >= 20) return 'Yếu';
  return 'Cần cải thiện';
}

export function getScoreColor(score: number): string {
  if (score >= 80) return '#34C759';
  if (score >= 60) return '#208AEF';
  if (score >= 40) return '#FF9500';
  return '#FF3B30';
}

const CATEGORY_ADVICE: Record<CategoryKey, string> = {
  gut: 'Hệ tiêu hóa của bạn đang có nhiều triệu chứng. Hãy ăn chậm, nhai kỹ, ăn đúng giờ và ghi lại thực phẩm khiến bạn khó chịu.',
  fiber: 'Bạn cần thêm chất xơ: tăng rau xanh, đậu, khoai củ, ngũ cốc nguyên hạt và cố gắng ăn đa dạng 30 loại thực vật mỗi tuần.',
  microbiome: 'Hãy chăm sóc hệ vi sinh: thêm thực phẩm lên men, ngủ đủ 7-8 tiếng, vận động đều đặn và giảm căng thẳng.',
  nutrition: 'Hãy giảm đồ chế biến sẵn, chiên rán, đồ ngọt và rượu bia vì chúng nuôi vi khuẩn có hại trong ruột.',
};

/** Lời khuyên ngắn cho khách: tập trung vào 2 nhóm điểm thấp nhất. */
export function getShortAdvice(s: ScoreResult): string[] {
  const scores = categoryScores(s);
  const advice: string[] = [];
  if (s.redFlags.length > 0) {
    advice.push('Bạn có dấu hiệu cần được bác sĩ thăm khám sớm. Đội ngũ của bác sĩ sẽ liên hệ với bạn.');
  }
  const weakest = (Object.keys(scores) as CategoryKey[])
    .sort((a, b) => scores[a] - scores[b])
    .filter((k) => scores[k] < 80)
    .slice(0, 2);
  for (const k of weakest) advice.push(CATEGORY_ADVICE[k]);
  if (weakest.length === 0) {
    advice.push('Đường ruột của bạn đang rất tốt. Hãy duy trì chế độ ăn nhiều thực vật và lối sống lành mạnh hiện tại.');
  }
  return advice;
}
