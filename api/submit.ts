/**
 * Vercel Serverless Function: POST /api/submit
 * Nhận thông tin khách + câu trả lời, tính điểm lại phía máy chủ,
 * lưu vào Supabase và gửi bản đầy đủ tới Telegram của bác sĩ.
 *
 * Biến môi trường (đặt trong Vercel > Settings > Environment Variables):
 *   TELEGRAM_BOT_TOKEN         token bot do @BotFather cấp
 *   TELEGRAM_CHAT_ID           id chat/nhóm nhận kết quả (nhiều id cách nhau bởi dấu phẩy)
 *   SUPABASE_URL               https://xxxx.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY  service_role key (chỉ dùng ở máy chủ, KHÔNG để lộ ra web)
 */
import type { AnswerMap, CustomerInfo } from '../src/types/assessment';
import { calculateScores, missingAnswers } from '../src/lib/scoring';
import { validateCustomer } from '../src/lib/validate';
import { answerDetails, buildTelegramReport, splitMessage } from '../src/lib/report';

type Req = { method?: string; body?: unknown };
type Res = {
  status: (code: number) => Res;
  json: (body: unknown) => void;
  setHeader: (k: string, v: string) => void;
};

function str(v: unknown, max = 200): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}

function parseBody(body: unknown): { customer: CustomerInfo; answers: AnswerMap } | null {
  const b = (typeof body === 'string' ? safeJson(body) : body) as Record<string, any> | null;
  if (!b || typeof b !== 'object') return null;
  const c = b.customer ?? {};
  const customer: CustomerInfo = {
    fullName: str(c.fullName),
    phone: str(c.phone, 30),
    zalo: str(c.zalo, 30),
    age: str(c.age, 3),
    gender: str(c.gender, 5) as CustomerInfo['gender'],
    mainConcern: str(c.mainConcern, 1000),
  };
  const answers: AnswerMap = {};
  if (b.answers && typeof b.answers === 'object') {
    for (const [k, v] of Object.entries(b.answers)) {
      if (/^q\d{1,2}$/.test(k) && Number.isInteger(v)) answers[k] = v as number;
    }
  }
  return { customer, answers };
}

function safeJson(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

async function saveToSupabase(row: Record<string, unknown>): Promise<string | null> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Thiếu SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY');
  const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/gut_assessments`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { id?: string }[];
  return data[0]?.id ?? null;
}

async function markTelegramSent(id: string): Promise<void> {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  await fetch(`${url.replace(/\/$/, '')}/rest/v1/gut_assessments?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ telegram_sent: true }),
  });
}

async function sendTelegram(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatIds = (process.env.TELEGRAM_CHAT_ID || '').split(',').map((s: string) => s.trim()).filter(Boolean);
  if (!token || chatIds.length === 0) throw new Error('Thiếu TELEGRAM_BOT_TOKEN hoặc TELEGRAM_CHAT_ID');
  for (const chatId of chatIds) {
    for (const part of splitMessage(text)) {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: part, parse_mode: 'HTML', disable_web_page_preview: true }),
      });
      if (!res.ok) throw new Error(`Telegram ${res.status}: ${await res.text()}`);
    }
  }
}

export default async function handler(req: Req, res: Res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const parsed = parseBody(req.body);
  if (!parsed) {
    res.status(400).json({ ok: false, error: 'Dữ liệu không hợp lệ' });
    return;
  }
  const { customer, answers } = parsed;
  const invalid = validateCustomer(customer) ?? (missingAnswers(answers).length ? 'Chưa trả lời đủ câu hỏi' : null);
  if (invalid) {
    res.status(400).json({ ok: false, error: invalid });
    return;
  }

  const scores = calculateScores(answers);
  const now = new Date();

  // Lưu database trước để không mất dữ liệu nếu Telegram lỗi
  let savedId: string | null = null;
  let dbError: string | null = null;
  try {
    savedId = await saveToSupabase({
      full_name: customer.fullName.trim(),
      phone: customer.phone.trim(),
      zalo: customer.zalo.trim() || null,
      age: Number(customer.age),
      gender: customer.gender,
      main_concern: customer.mainConcern.trim(),
      overall_score: scores.overallScore,
      gut_symptom_score: scores.gutHealthIndex,
      fiber_score: scores.fiberScore,
      microbiome_score: scores.microbiomeScore,
      nutrition_score: scores.nutritionalRiskIndex,
      red_flags: scores.redFlags,
      answers: answerDetails(answers),
    });
  } catch (e) {
    dbError = String(e);
    console.error('Lưu Supabase lỗi:', e);
  }

  let tgError: string | null = null;
  try {
    let text = buildTelegramReport(customer, answers, scores, now);
    if (dbError) text += '\n\n⚠️ Lưu database thất bại, hãy lưu lại tin nhắn này.';
    await sendTelegram(text);
    if (savedId) await markTelegramSent(savedId).catch(() => {});
  } catch (e) {
    tgError = String(e);
    console.error('Gửi Telegram lỗi:', e);
  }

  // Chỉ báo lỗi cho khách khi cả hai kênh đều thất bại (dữ liệu bị mất)
  if (dbError && tgError) {
    res.status(502).json({ ok: false, error: 'Không lưu được kết quả' });
    return;
  }
  res.status(200).json({ ok: true, score: scores.overallScore });
}
