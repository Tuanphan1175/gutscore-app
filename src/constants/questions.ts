import type { AssessmentQuestion, CategoryKey } from '../types/assessment';

/**
 * Bộ 21 câu hỏi đánh giá sức khỏe đường ruột.
 * Mỗi phương án có điểm 0-5 (5 = tốt nhất). Điểm từng nhóm quy về thang 0-100.
 */

const FREQ_GOOD_TO_BAD = (good: string) => [
  { label: good, score: 5 },
  { label: 'Hiếm khi (vài lần/tháng)', score: 4 },
  { label: 'Thỉnh thoảng (1-2 lần/tuần)', score: 2 },
  { label: 'Thường xuyên (gần như mỗi ngày)', score: 0 },
];

export const CATEGORIES: { key: CategoryKey; title: string; shortTitle: string; weight: number }[] = [
  { key: 'gut', title: 'Triệu chứng tiêu hóa', shortTitle: 'Tiêu hóa', weight: 0.35 },
  { key: 'fiber', title: 'Chất xơ & thực vật', shortTitle: 'Chất xơ', weight: 0.25 },
  { key: 'microbiome', title: 'Hệ vi sinh & lối sống', shortTitle: 'Vi sinh & lối sống', weight: 0.2 },
  { key: 'nutrition', title: 'Thói quen ăn uống', shortTitle: 'Ăn uống', weight: 0.2 },
];

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // ===== A. Triệu chứng tiêu hóa (7) =====
  {
    id: 'q1', category: 'gut', short: 'Tần suất đại tiện',
    question: 'Bạn thường đi đại tiện bao nhiêu lần?',
    options: [
      { label: 'Ít hơn 3 lần/tuần', score: 0 },
      { label: '3-6 lần/tuần', score: 3 },
      { label: '1-2 lần/ngày', score: 5 },
      { label: 'Từ 3 lần/ngày trở lên', score: 1 },
    ],
  },
  {
    id: 'q2', category: 'gut', short: 'Hình dạng phân (Bristol)',
    question: 'Phân của bạn thường giống loại nào nhất?',
    hint: 'Theo thang phân Bristol',
    options: [
      { label: 'Loại 1: Viên cứng rời rạc như hạt', score: 0 },
      { label: 'Loại 2: Khuôn dài nhưng lổn nhổn, cứng', score: 2 },
      { label: 'Loại 3: Khuôn dài, có vết nứt trên bề mặt', score: 5 },
      { label: 'Loại 4: Mềm, trơn như quả chuối', score: 5 },
      { label: 'Loại 5: Mẩu mềm, rời, bờ rõ', score: 3 },
      { label: 'Loại 6: Nát, bờ không rõ, sệt', score: 1 },
      { label: 'Loại 7: Lỏng hoàn toàn như nước', score: 0 },
    ],
  },
  {
    id: 'q3', category: 'gut', short: 'Đầy hơi, chướng bụng',
    question: 'Bạn có bị đầy hơi, chướng bụng không?',
    options: FREQ_GOOD_TO_BAD('Không bao giờ'),
  },
  {
    id: 'q4', category: 'gut', short: 'Đau/khó chịu bụng',
    question: 'Bạn có bị đau hoặc khó chịu vùng bụng không?',
    options: FREQ_GOOD_TO_BAD('Không bao giờ'),
  },
  {
    id: 'q5', category: 'gut', short: 'Ợ nóng, trào ngược',
    question: 'Bạn có bị ợ nóng, ợ chua hoặc trào ngược không?',
    options: FREQ_GOOD_TO_BAD('Không bao giờ'),
  },
  {
    id: 'q6', category: 'gut', short: 'Rặn, đau rát, đi chưa hết',
    question: 'Khi đi đại tiện, bạn có phải rặn nhiều, đau rát hoặc cảm giác đi chưa hết không?',
    options: FREQ_GOOD_TO_BAD('Không bao giờ'),
  },
  {
    id: 'q7', category: 'gut', short: 'Dấu hiệu báo động',
    question: 'Trong 3 tháng gần đây, bạn có gặp dấu hiệu nào sau đây không?',
    options: [
      { label: 'Không có dấu hiệu nào', score: 5 },
      { label: 'Có máu trong phân hoặc phân đen', score: 0, redFlag: true },
      { label: 'Sụt cân không rõ lý do', score: 0, redFlag: true },
      { label: 'Cả máu trong phân và sụt cân', score: 0, redFlag: true },
    ],
  },

  // ===== B. Chất xơ & thực vật (5) =====
  {
    id: 'q8', category: 'fiber', short: 'Rau xanh/ngày',
    question: 'Mỗi ngày bạn ăn bao nhiêu rau xanh?',
    hint: '1 phần ≈ 1 chén rau nấu chín hoặc 1 đĩa nhỏ rau sống',
    options: [
      { label: 'Gần như không ăn', score: 0 },
      { label: '1 phần', score: 2 },
      { label: '2-3 phần', score: 4 },
      { label: 'Từ 4 phần trở lên', score: 5 },
    ],
  },
  {
    id: 'q9', category: 'fiber', short: 'Trái cây/ngày',
    question: 'Mỗi ngày bạn ăn bao nhiêu trái cây?',
    options: [
      { label: 'Gần như không ăn', score: 0 },
      { label: '1 phần', score: 3 },
      { label: '2 phần', score: 5 },
      { label: 'Từ 3 phần trở lên', score: 5 },
    ],
  },
  {
    id: 'q10', category: 'fiber', short: 'Ngũ cốc nguyên hạt, khoai củ',
    question: 'Bạn ăn ngũ cốc nguyên hạt hoặc khoai củ (gạo lứt, yến mạch, khoai lang, bắp...) thường xuyên thế nào?',
    options: [
      { label: 'Không bao giờ', score: 0 },
      { label: '1-2 lần/tuần', score: 2 },
      { label: '3-5 lần/tuần', score: 4 },
      { label: 'Hằng ngày', score: 5 },
    ],
  },
  {
    id: 'q11', category: 'fiber', short: 'Đậu, đỗ, hạt',
    question: 'Bạn ăn các loại đậu, đỗ, hạt (đậu xanh, đậu đen, lạc, mè, hạt điều...) thường xuyên thế nào?',
    options: [
      { label: 'Không bao giờ', score: 0 },
      { label: '1-2 lần/tuần', score: 2 },
      { label: '3-5 lần/tuần', score: 4 },
      { label: 'Hằng ngày', score: 5 },
    ],
  },
  {
    id: 'q12', category: 'fiber', short: 'Số loại thực vật/tuần',
    question: 'Trong 1 tuần, bạn ăn khoảng bao nhiêu loại thực vật khác nhau?',
    hint: 'Tính cả rau, củ, quả, đậu, hạt, ngũ cốc, gia vị tươi',
    options: [
      { label: 'Dưới 10 loại', score: 0 },
      { label: '10-19 loại', score: 2 },
      { label: '20-29 loại', score: 4 },
      { label: 'Từ 30 loại trở lên', score: 5 },
    ],
  },

  // ===== C. Hệ vi sinh & lối sống (6) =====
  {
    id: 'q13', category: 'microbiome', short: 'Thực phẩm lên men',
    question: 'Bạn ăn thực phẩm lên men (sữa chua, kim chi, dưa muối, kombucha, kefir...) thường xuyên thế nào?',
    options: [
      { label: 'Không bao giờ', score: 0 },
      { label: 'Vài lần/tháng', score: 2 },
      { label: 'Vài lần/tuần', score: 4 },
      { label: 'Hằng ngày', score: 5 },
    ],
  },
  {
    id: 'q14', category: 'microbiome', short: 'Kháng sinh 12 tháng',
    question: 'Trong 12 tháng qua, bạn đã dùng kháng sinh bao nhiêu đợt?',
    options: [
      { label: 'Không dùng', score: 5 },
      { label: '1 đợt', score: 3 },
      { label: '2-3 đợt', score: 1 },
      { label: 'Trên 3 đợt', score: 0 },
    ],
  },
  {
    id: 'q15', category: 'microbiome', short: 'Giấc ngủ',
    question: 'Bạn thường ngủ bao nhiêu tiếng mỗi đêm?',
    options: [
      { label: 'Dưới 5 tiếng', score: 0 },
      { label: '5-6 tiếng', score: 2 },
      { label: '7-8 tiếng', score: 5 },
      { label: 'Từ 9 tiếng trở lên', score: 3 },
    ],
  },
  {
    id: 'q16', category: 'microbiome', short: 'Căng thẳng',
    question: 'Mức độ căng thẳng, áp lực của bạn gần đây thế nào?',
    options: [
      { label: 'Thấp, thoải mái', score: 5 },
      { label: 'Trung bình', score: 3 },
      { label: 'Cao', score: 1 },
      { label: 'Rất cao, kéo dài', score: 0 },
    ],
  },
  {
    id: 'q17', category: 'microbiome', short: 'Vận động',
    question: 'Bạn vận động hoặc tập thể dục (từ 30 phút trở lên) mấy lần mỗi tuần?',
    options: [
      { label: 'Không tập', score: 0 },
      { label: '1-2 lần', score: 2 },
      { label: '3-4 lần', score: 4 },
      { label: 'Từ 5 lần trở lên', score: 5 },
    ],
  },
  {
    id: 'q18', category: 'microbiome', short: 'Nước lọc/ngày',
    question: 'Mỗi ngày bạn uống bao nhiêu nước lọc?',
    options: [
      { label: 'Dưới 1 lít', score: 0 },
      { label: '1-1,5 lít', score: 3 },
      { label: '1,5-2,5 lít', score: 5 },
      { label: 'Trên 2,5 lít', score: 4 },
    ],
  },

  // ===== D. Thói quen ăn uống (3) =====
  {
    id: 'q19', category: 'nutrition', short: 'Đồ chế biến sẵn, chiên rán',
    question: 'Bạn ăn đồ chế biến sẵn, chiên rán, đồ ăn nhanh (mì gói, xúc xích, thịt nguội, gà rán...) thường xuyên thế nào?',
    options: [
      { label: 'Hiếm khi hoặc không', score: 5 },
      { label: '1-2 lần/tuần', score: 3 },
      { label: '3-5 lần/tuần', score: 1 },
      { label: 'Hằng ngày', score: 0 },
    ],
  },
  {
    id: 'q20', category: 'nutrition', short: 'Đồ ngọt, nước ngọt',
    question: 'Bạn ăn đồ ngọt hoặc uống nước ngọt, trà sữa thường xuyên thế nào?',
    options: [
      { label: 'Hiếm khi hoặc không', score: 5 },
      { label: '1-2 lần/tuần', score: 3 },
      { label: '3-5 lần/tuần', score: 1 },
      { label: 'Hằng ngày', score: 0 },
    ],
  },
  {
    id: 'q21', category: 'nutrition', short: 'Rượu bia',
    question: 'Bạn uống rượu bia thường xuyên thế nào?',
    options: [
      { label: 'Không uống', score: 5 },
      { label: 'Vài lần/tháng', score: 4 },
      { label: '1-3 lần/tuần', score: 2 },
      { label: 'Trên 3 lần/tuần', score: 0 },
    ],
  },
];

export const TOTAL_QUESTIONS = ASSESSMENT_QUESTIONS.length; // 21
