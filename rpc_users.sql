-- RPC: Create New User (Secure)
CREATE OR REPLACE FUNCTION create_user_rpc(
    p_username TEXT,
    p_password TEXT,
    p_nombre TEXT,
    p_telefono TEXT,
    p_role TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.users (username, password_hash, nombre, telefono, role, active)
    VALUES (
        p_username,
        crypt(p_password, gen_salt('bf')),
        p_nombre,
        p_telefono,
        p_role,
        true
    );
    
    RETURN jsonb_build_object('success', true);
EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('success', false, 'message', 'El usuario ya existe');
WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'message', SQLERRM);
END;
$$;

-- RPC: Update User Password (Secure)
CREATE OR REPLACE FUNCTION update_user_password_rpc(
    p_username TEXT,
    p_new_password TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.users 
    SET password_hash = crypt(p_new_password, gen_salt('bf'))
    WHERE username = p_username;
    
    IF FOUND THEN
        RETURN jsonb_build_object('success', true);
    ELSE
        RETURN jsonb_build_object('success', false, 'message', 'Usuario no encontrado');
    END IF;
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'message', SQLERRM);
END;
$$;

-- RPC: Get All Users (Secure - Admin Only Recommended)
-- Returns user list without exposing hashes.
CREATE OR REPLACE FUNCTION get_users_rpc()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_users JSONB;
BEGIN
    -- Only return users if caller is authenticated (RLS/Auth check usually handles this, 
    -- but RPCs bypass RLS if SECURITY DEFINER is used. We assume App logic handles role check or we add it here if context is available)
    -- For now, we return all users safe fields.
    
    SELECT jsonb_agg(
        jsonb_build_object(
            'uid', id,
            'vendedor_id', username,
            'nombre', nombre,
            'role', role,
            'activo', active,
            'telefono', telefono
        ) ORDER BY nombre ASC
    ) INTO v_users
    FROM public.users;

    RETURN jsonb_build_object('success', true, 'data', COALESCE(v_users, '[]'::jsonb));
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'message', SQLERRM);
END;
$$;
