export type CategoryKey = 'gut' | 'fiber' | 'microbiome' | 'nutrition';

export interface AnswerOption {
  label: string;
  /** Điểm 0-5, 5 là tốt nhất */
  score: number;
  /** Đánh dấu dấu hiệu báo động cần bác sĩ chú ý */
  redFlag?: boolean;
}

export interface AssessmentQuestion {
  id: string;
  category: CategoryKey;
  /** Tên ngắn dùng trong tin nhắn gửi bác sĩ */
  short: string;
  question: string;
  hint?: string;
  options: AnswerOption[];
}

/** questionId -> chỉ số phương án đã chọn */
export type AnswerMap = Record<string, number>;

export interface CustomerInfo {
  fullName: string;
  phone: string;
  zalo: string;
  age: string;
  gender: 'Nam' | 'Nữ' | 'Khác' | '';
  mainConcern: string;
}

export interface ScoreResult {
  gutHealthIndex: number;
  fiberScore: number;
  microbiomeScore: number;
  nutritionalRiskIndex: number;
  overallScore: number;
  redFlags: string[];
}
