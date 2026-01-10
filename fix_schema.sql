-- FIX SCRIPT: Add missing columns to 'users' table if they don't exist
DO $$ 
BEGIN 
    -- 1. Add 'role' column if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='role') THEN 
        ALTER TABLE public.users ADD COLUMN role TEXT CHECK (role IN ('ADMIN', 'VENDEDOR')) DEFAULT 'VENDEDOR';
    END IF;

    -- 2. Add 'active' column if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='active') THEN 
        ALTER TABLE public.users ADD COLUMN active BOOLEAN DEFAULT true;
    END IF;

    -- 3. Add 'telefono' column if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='telefono') THEN 
        ALTER TABLE public.users ADD COLUMN telefono TEXT;
    END IF;
END $$;

-- 4. Re-apply RPCs just in case
CREATE OR REPLACE FUNCTION get_users_rpc()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_users JSONB;
BEGIN
    SELECT jsonb_agg(
        jsonb_build_object(
            'uid', id,
            'vendedor_id', username,
            'nombre', nombre,
            'role', role,
            'activo', active,
            'telefono', telefono
        )
    ) INTO v_users
    FROM public.users
    ORDER BY nombre ASC;

    RETURN jsonb_build_object('success', true, 'data', COALESCE(v_users, '[]'::jsonb));
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'message', SQLERRM);
END;
$$;
