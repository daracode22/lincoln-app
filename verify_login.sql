-- 1. Asegurar extensión
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Forzar actualización de contraseña Admin (para estar 100% seguros)
-- Usuario: PACIC
-- Pass: Julieta26
INSERT INTO public.users (username, password_hash, nombre, role, active)
VALUES (
    'PACIC', 
    crypt('Julieta26', gen_salt('bf')), 
    'CARLOS PACI', 
    'ADMIN',
    true
)
ON CONFLICT (username) 
DO UPDATE SET 
    password_hash = crypt('Julieta26', gen_salt('bf')),
    active = true;

-- 3. PROBAR la función directamente (Simulando lo que hace la App)
-- Si esto devuelve "success: true", la base de datos está perfecta.
SELECT login_user('PACIC', 'Julieta26') as resultado_prueba;
