-- شغّل هذا الملف مرة واحدة في Supabase: SQL Editor > New query > Run

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (phone ~ '^\+[0-9]{9,15}$'),
  district text check (district is null or char_length(district) <= 100),
  service text not null check (char_length(service) <= 100),
  tank_type text not null check (char_length(tank_type) <= 50),
  capacity text check (capacity is null or char_length(capacity) <= 100),
  preferred_date date,
  notes text check (notes is null or char_length(notes) <= 1000),
  status text not null default 'new' check (status in ('new','confirmed','done','cancelled'))
);

create index if not exists bookings_user_idx on public.bookings(user_id, created_at desc);

alter table public.bookings enable row level security;

-- أي زائر (بدون حساب) يستطيع إرسال حجز، ولا يستطيع قراءة أي شيء
drop policy if exists "anyone can create booking" on public.bookings;
create policy "anyone can create booking" on public.bookings
  for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

-- العميل المسجّل يرى حجوزاته فقط
drop policy if exists "users read own bookings" on public.bookings;
create policy "users read own bookings" on public.bookings
  for select to authenticated
  using (user_id = auth.uid());

-- صاحب الشركة يرى كل الحجوزات ويغيّر حالتها من: Table Editor في لوحة Supabase
-- (لوحة Supabase تتجاوز هذه القيود لأنك المالك).
