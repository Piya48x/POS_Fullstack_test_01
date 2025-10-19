-- Storage policies for bucket `product-images`
drop policy if exists "product-images public read" on storage.objects;
create policy "product-images public read" on storage.objects for select to public using (bucket_id='product-images');
drop policy if exists "product-images anon upload" on storage.objects;
create policy "product-images anon upload" on storage.objects for insert to anon with check (bucket_id='product-images');
drop policy if exists "product-images auth upload" on storage.objects;
create policy "product-images auth upload" on storage.objects for insert to authenticated with check (bucket_id='product-images');
