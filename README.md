# Just-iD POS — Final (Mobile-First)
1) `npm i`  2) คัดลอก `.env.example` → `.env` และใส่ VITE_SUPABASE_URL/ANON
3) Supabase → SQL Editor → รัน `supabase/schema.sql`
4) Storage → สร้าง bucket `product-images` (Public) แล้วรัน `supabase/storage_policies.sql`
5) `npm run dev -- --host` เพื่อให้มือถือสแกนใช้งานได้
