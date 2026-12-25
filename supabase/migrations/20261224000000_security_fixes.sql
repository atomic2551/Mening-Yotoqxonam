-- Xavfsizlik tuzatishlari: rol, ariza va davomatni brauzerdan soxtalashtirib bo'lmasin

-- 1. Foydalanuvchi o'z rolini o'zgartira olmasin
drop policy if exists "profiles_insert_own" on public.profiles; -- profilni trigger yaratadi
revoke insert, update on public.profiles from anon, authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- 2. Arizani faqat admin tasdiqlasin
drop policy if exists "applications_insert_own" on public.applications;
create policy "applications_insert_own" on public.applications for insert
  with check (auth.uid() = user_id and status = 'pending' and admin_note is null);
drop policy if exists "applications_update_own_or_admin" on public.applications;
drop policy if exists "applications_update_admin" on public.applications;
create policy "applications_update_admin" on public.applications for update
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- 3. Davomatni brauzerdan to'g'ridan-to'g'ri yozib bo'lmasin
-- (keyin server funksiyasi orqali yoziladi)
drop policy if exists "attendance_insert_own" on public.attendance;
drop policy if exists "attendance_update_own" on public.attendance;

