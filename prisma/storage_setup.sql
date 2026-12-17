-- Run in Supabase SQL editor after creating bucket in Dashboard (Storage → New bucket: court-files, private)

insert into storage.buckets (id, name, public)
values ('court-files', 'court-files', false)
on conflict (id) do nothing;

CREATE POLICY "court_files_staff_select" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'court-files' AND public.is_staff());
CREATE POLICY "court_files_staff_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'court-files' AND public.is_staff());
CREATE POLICY "court_files_staff_update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'court-files' AND public.is_staff())
  WITH CHECK (bucket_id = 'court-files' AND public.is_staff());
CREATE POLICY "court_files_staff_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'court-files' AND public.is_staff());