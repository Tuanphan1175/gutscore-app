import type { AnswerMap, CustomerInfo } from '@/types/assessment';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || '';

export async function submitAssessment(customer: CustomerInfo, answers: AnswerMap): Promise<void> {
  const res = await fetch(`${API_BASE}/api/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customer, answers }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
}
