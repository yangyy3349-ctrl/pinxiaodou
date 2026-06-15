-- Storage bucket for original + AI-enhanced project images.
-- Replaces the previous Cloudflare R2 storage.
--
-- The bucket is public so thumbnails can be served via getPublicUrl().
-- Uploads are authorized through one-time signed upload tokens created
-- server-side with the service role, so no extra storage.objects policies
-- are required for the app's flow.

insert into storage.buckets (id, name, public)
values ('project-uploads', 'project-uploads', true)
on conflict (id) do update set public = true;
