import type { AnswerMap, CustomerInfo, ScoreResult } from '../types/assessment';
import { ASSESSMENT_QUESTIONS, CATEGORIES } from '../constants/questions';
import { categoryScores, getScoreLabel } from './scoring';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Chi tiết từng câu trả lời, dùng để lưu database. */
export function answerDetails(answers: AnswerMap) {
  return ASSESSMENT_QUESTIONS.map((q, i) => {
    const o = q.options[answers[q.id]];
    return { no: i + 1, id: q.id, question: q.question, answer: o?.label ?? '', score: o?.score ?? null };
  });
}

/** Tin nhắn Telegram (HTML) đầy đủ cho bác sĩ. */
export function buildTelegramReport(c: CustomerInfo, answers: AnswerMap, s: ScoreResult, when: Date): string {
  const scores = categoryScores(s);
  const time = when.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });
  const zalo = c.zalo.trim() || c.phone.trim();
  const lines: string[] = [];

  if (s.redFlags.length) {
    lines.push(`🚩 <b>DẤU HIỆU BÁO ĐỘNG:</b> ${esc(s.redFlags.join('; '))}`, '');
  }
  lines.push(
    '🧪 <b>KẾT QUẢ ĐÁNH GIÁ ĐƯỜNG RUỘT</b>',
    `🕒 ${time}`,
    '',
    `👤 <b>${esc(c.fullName.trim())}</b> · ${esc(c.gender)} · ${esc(c.age)} tuổi`,
    `📞 SĐT: ${esc(c.phone.trim())}`,
    `💬 Zalo: ${esc(zalo)}`,
    '',
    `❤️ <b>Nỗi đau / mong muốn:</b> ${esc(c.mainConcern.trim())}`,
    '',
    `📊 <b>Tổng điểm: ${s.overallScore}/100 (${getScoreLabel(s.overallScore)})</b>`,
    ...CATEGORIES.map((cat) => `• ${cat.title}: ${scores[cat.key]}`),
  );

  for (const cat of CATEGORIES) {
    lines.push('', `<b>${cat.title.toUpperCase()}</b>`);
    for (const q of ASSESSMENT_QUESTIONS.filter((x) => x.category === cat.key)) {
      const o = q.options[answers[q.id]];
      const mark = o ? (o.redFlag ? '🚩' : o.score >= 4 ? '🟢' : o.score >= 2 ? '🟡' : '🔴') : '⚪';
      lines.push(`${mark} ${ASSESSMENT_QUESTIONS.indexOf(q) + 1}. ${q.short}: ${esc(o?.label ?? '(chưa trả lời)')}`);
    }
  }
  return lines.join('\n');
}

/** Chia tin nhắn dài thành nhiều phần (Telegram giới hạn 4096 ký tự). */
export function splitMessage(text: string, limit = 3900): string[] {
  const parts: string[] = [];
  let current = '';
  for (const line of text.split('\n')) {
    const piece = line.length > limit ? line.slice(0, limit) : line;
    if (current.length + piece.length + 1 > limit) {
      parts.push(current);
      current = '';
    }
    current += (current ? '\n' : '') + piece;
  }
  if (current) parts.push(current);
  return parts;
}
