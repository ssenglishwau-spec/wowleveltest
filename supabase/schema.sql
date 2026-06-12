-- 와우학원 영어 레벨테스트 스키마
-- Supabase SQL Editor에 붙여넣고 실행하세요.

create extension if not exists "pgcrypto";

-- 문항 은행
create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  band int not null check (band between 1 and 8),
  domain text not null check (domain in ('vocab','grammar','reading','writing')),
  prompt text not null,
  passage text,
  options jsonb not null,          -- ["보기1","보기2","보기3","보기4"]
  answer int not null,             -- 정답 인덱스 (0~3)
  explanation text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 응시 기록
create table if not exists test_sessions (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  student_grade int not null check (student_grade between 1 and 12), -- 1=초1 ... 12=고3
  phone text,
  started_at timestamptz,
  finished_at timestamptz,
  final_band int,
  ge numeric(4,1),                 -- 학년 환산 점수 (Grade Equivalent)
  domain_ge jsonb,                 -- {"vocab":7.2,"grammar":6.8,...}
  percentile numeric(4,1),         -- 전국 추정 백분위 (상위 X%)
  responses jsonb,                 -- 응답 로그
  created_at timestamptz not null default now()
);

-- RLS
alter table questions enable row level security;
alter table test_sessions enable row level security;

-- 문항: 누구나 읽기(응시용), 쓰기는 관리자(로그인)만
create policy "questions_read_all" on questions
  for select using (true);
create policy "questions_admin_insert" on questions
  for insert to authenticated with check (true);
create policy "questions_admin_update" on questions
  for update to authenticated using (true);
create policy "questions_admin_delete" on questions
  for delete to authenticated using (true);

-- 응시 기록: 누구나 제출 가능, 조회는 관리자만
create policy "sessions_insert_anyone" on test_sessions
  for insert with check (true);
create policy "sessions_admin_read" on test_sessions
  for select to authenticated using (true);
create policy "sessions_admin_delete" on test_sessions
  for delete to authenticated using (true);
