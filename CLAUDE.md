# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Gutscore is a no-login gut health assessment web app (Expo SDK 55 + expo-router, deployed on Vercel). The doctor shares one link; the client enters contact info, answers 21 questions in 4 categories, and sees an overall score (0-100) with short advice. The full answer sheet is saved to Supabase and sent to the doctor's Telegram by a Vercel serverless function. There is no AI analysis, login or premium tier.

## Common Commands

```bash
npm install          # Install dependencies
npx expo start --web # Start web dev server
npm run build        # Static web export to dist/ (used by Vercel)
npx tsc --noEmit     # Type check (errors under example/ are pre-existing and unrelated)
```

## Environment Setup

Server-side only, set in Vercel > Settings > Environment Variables (see `.env.example`):
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (comma-separated ids allowed; a group id starts with -100)
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`

Run `supabase/gut_assessments.sql` once in the Supabase SQL editor to create the table (RLS on, no policies; only the service role writes).

## Architecture

```
api/submit.ts                # Vercel function: validate, re-score, save to Supabase, send Telegram
src/app/
├── _layout.tsx              # Root stack (phone frame on wide web screens)
├── index.tsx                # Welcome + client info form
├── assessment.tsx           # 21 questions, one category per page
└── result.tsx               # Score, short advice, send status/retry
src/constants/questions.ts   # 21 questions + categories/weights
src/lib/scoring.ts           # Scores, labels, short advice (shared with api/)
src/lib/report.ts            # Telegram report formatting (shared with api/)
src/lib/validate.ts          # Client info validation (shared with api/)
src/store/assessment-store.ts# Zustand state
```

Files imported by `api/` must use relative imports (no `@/` alias).

## Gut Health Scoring

Each option scores 0-5 (5 = best). 4 sub-scores (0-100): Triệu chứng tiêu hóa 35% (7 questions), Chất xơ & thực vật 25% (5), Hệ vi sinh & lối sống 20% (6), Thói quen ăn uống 20% (3). Overall = weighted average. Labels: ≥80 "Xuất sắc", ≥60 "Tốt", ≥40 "Trung bình", ≥20 "Yếu", <20 "Cần cải thiện". Options with `redFlag` (blood in stool, weight loss) are flagged at the top of the Telegram message.

## Expo-Specific Notes

- **Read Expo v55.0.0 docs** at https://docs.expo.dev/versions/v55.0.0/ before writing code
- Deep links use scheme `gutscoreapp://`
- Splash screen: backgroundColor `#208AEF`