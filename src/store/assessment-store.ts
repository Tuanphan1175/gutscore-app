import { create } from 'zustand';
import type { AnswerMap, CustomerInfo, ScoreResult } from '@/types/assessment';
import { calculateScores } from '@/lib/scoring';
import { submitAssessment } from '@/lib/submit';

export type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

const EMPTY_CUSTOMER: CustomerInfo = {
  fullName: '',
  phone: '',
  zalo: '',
  age: '',
  gender: '',
  mainConcern: '',
};

interface AssessmentState {
  customer: CustomerInfo;
  answers: AnswerMap;
  page: number;
  result: ScoreResult | null;
  sendStatus: SendStatus;

  setCustomer: (c: Partial<CustomerInfo>) => void;
  setAnswer: (questionId: string, optionIndex: number) => void;
  setPage: (page: number) => void;
  finish: () => void;
  send: () => Promise<void>;
  reset: () => void;
}

export const useAssessmentStore = create<AssessmentState>((set, get) => ({
  customer: EMPTY_CUSTOMER,
  answers: {},
  page: 0,
  result: null,
  sendStatus: 'idle',

  setCustomer: (c) => set((s) => ({ customer: { ...s.customer, ...c } })),
  setAnswer: (questionId, optionIndex) =>
    set((s) => ({ answers: { ...s.answers, [questionId]: optionIndex } })),
  setPage: (page) => set({ page }),

  finish: () => {
    set({ result: calculateScores(get().answers), sendStatus: 'idle' });
    void get().send();
  },

  send: async () => {
    const { customer, answers, sendStatus } = get();
    if (sendStatus === 'sending' || sendStatus === 'sent') return;
    set({ sendStatus: 'sending' });
    try {
      await submitAssessment(customer, answers);
      set({ sendStatus: 'sent' });
    } catch (e) {
      console.error('Gửi kết quả thất bại:', e);
      set({ sendStatus: 'error' });
    }
  },

  reset: () => set({ customer: EMPTY_CUSTOMER, answers: {}, page: 0, result: null, sendStatus: 'idle' }),
}));
