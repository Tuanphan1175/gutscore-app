-- Bảng lưu kết quả đánh giá đường ruột của khách (không cần đăng nhập).
-- Chạy 1 lần trong Supabase > SQL Editor.
-- Chỉ máy chủ (Vercel function dùng service_role key) được đọc/ghi; trình duyệt không truy cập trực tiếp.

create table if not exists public.gut_assessments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  phone text not null,
  zalo text,
  age int check (age between 1 and 120),
  gender text,
  main_concern text,
  overall_score int not null check (overall_score between 0 and 100),
  gut_symptom_score int not null check (gut_symptom_score between 0 and 100),
  fiber_score int not null check (fiber_score between 0 and 100),
  microbiome_score int not null check (microbiome_score between 0 and 100),
  nutrition_score int not null check (nutrition_score between 0 and 100),
  red_flags text[] not null default '{}',
  answers jsonb not null,
  telegram_sent boolean not null default false,
  -- Cột dành cho đội ngũ theo dõi khách
  status text not null default 'moi',
  note text
);

create index if not exists gut_assessments_created_at_idx on public.gut_assessments (created_at desc);
create index if not exists gut_assessments_phone_idx on public.gut_assessments (phone);

-- Bật RLS và KHÔNG tạo policy nào: anon/authenticated không đọc/ghi được.
-- service_role (dùng trong api/submit.ts) bỏ qua RLS.
alter table public.gut_assessments enable row level security;
