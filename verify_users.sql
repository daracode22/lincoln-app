-- DIAGNOSTIC SCRIPT --
-- Run this in Supabase SQL Editor to see what's wrong.

-- 1. Check if there are users
SELECT count(*) as "Total Users in DB" FROM public.users;

-- 2. Check if columns exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' 
ORDER BY ordinal_position;

-- 3. Test the RPC manually to see what it returns
SELECT get_users_rpc();

-- 4. Check if there are users with NULL role/active/etc (which might break frontend)
SELECT id, username, role, active FROM public.users LIMIT 5;
