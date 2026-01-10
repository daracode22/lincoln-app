-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. TABLES

-- USERS (Secured)
CREATE TABLE public.users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    nombre TEXT NOT NULL,
    telefono TEXT,
    role TEXT CHECK (role IN ('ADMIN', 'VENDEDOR')) DEFAULT 'VENDEDOR',
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CUSTOMERS (Legacy ID support)
CREATE TABLE public.customers (
    id TEXT PRIMARY KEY, -- e.g. "1.001"
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    cuit TEXT,
    email TEXT,
    tax_condition TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- PRODUCTS (Legacy Code support)
CREATE TABLE public.products (
    code TEXT PRIMARY KEY, -- e.g. "REV-001"
    name TEXT NOT NULL,
    brand TEXT,
    price NUMERIC(12, 2) NOT NULL DEFAULT 0,
    category TEXT,
    image_url TEXT,
    stock INTEGER DEFAULT 0,
    active BOOLEAN DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ORDERS (Atomic ID)
CREATE TABLE public.orders (
    id TEXT PRIMARY KEY, -- "YYYYMMDD-XXXX"
    seller_id UUID REFERENCES public.users(id),
    customer_id TEXT REFERENCES public.customers(id),
    total NUMERIC(12, 2) NOT NULL DEFAULT 0,
    status TEXT DEFAULT 'PENDIENTE', -- PENDIENTE, ENVIADO
    observacion TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ORDER ITEMS
CREATE TABLE public.order_items (
    id SERIAL PRIMARY KEY,
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    product_code TEXT REFERENCES public.products(code),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price_snapshot NUMERIC(12, 2) NOT NULL, -- Price at moment of purchase
    name_snapshot TEXT, -- Name at moment of purchase
    subtotal NUMERIC(12, 2) GENERATED ALWAYS AS (quantity * price_snapshot) STORED
);

-- 3. INDEXES
CREATE INDEX idx_orders_seller ON public.orders(seller_id);
CREATE INDEX idx_orders_date ON public.orders(created_at);
CREATE INDEX idx_items_order ON public.order_items(order_id);
CREATE INDEX idx_products_name ON public.products(name);

-- 4. RLS (Row Level Security)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Allow public read of everything EXCEPT users (users read only via RPC or Admin)
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read/write for now" ON public.customers FOR ALL USING (true);
CREATE POLICY "Allow public read/write for now" ON public.products FOR ALL USING (true);
CREATE POLICY "Allow public read/write for now" ON public.orders FOR ALL USING (true);
CREATE POLICY "Allow public read/write for now" ON public.order_items FOR ALL USING (true);
-- Users table gets NO public policy. Only accessible via Service Role or RPC.

-- 5. SEQUENCES (For Atomic Order ID)
CREATE SEQUENCE IF NOT EXISTS daily_order_seq;

-- 6. RPC: ATOMIC ORDER CREATION
CREATE OR REPLACE FUNCTION create_order_transaction(
    p_seller_id UUID,
    p_customer_id TEXT,
    p_format_date TEXT, -- 'YYYYMMDD'
    p_observacion TEXT,
    p_items JSONB -- Array of {code, quantity, price, name}
)
RETURNS JSONB
LANGUAGE plpgsql
AS $$
DECLARE
    v_order_id TEXT;
    v_seq_val INT;
    v_total NUMERIC(12,2) := 0;
    v_item JSONB;
    v_subtotal NUMERIC(12,2);
BEGIN
    -- 1. Atomic Sequence Handling
    -- We use a simplified approach: Lock based on date to reset sequence or just increment global?
    -- Better: Append Date.
    
    -- Generate ID
    -- Lock optimization: We can just use a global sequence and reset it via cron, OR just use big sequence
    -- User wants: YYYYMMDD-XXXX. 
    -- Let's check the last order for this date to determine next index? No, race conditions.
    -- We will use the SEQUENCE.
    
    v_seq_val := nextval('daily_order_seq');
    v_order_id := p_format_date || '-' || LPAD(v_seq_val::TEXT, 4, '0');

    -- 2. Insert Order Header
    INSERT INTO public.orders (id, seller_id, customer_id, observacion, status)
    VALUES (v_order_id, p_seller_id, p_customer_id, p_observacion, 'PENDIENTE');

    -- 3. Process Items
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_subtotal := (v_item->>'price')::NUMERIC * (v_item->>'quantity')::INT;
        v_total := v_total + v_subtotal;

        INSERT INTO public.order_items (order_id, product_code, quantity, price_snapshot, name_snapshot)
        VALUES (
            v_order_id,
            v_item->>'code',
            (v_item->>'quantity')::INT,
            (v_item->>'price')::NUMERIC,
            v_item->>'name'
        );
    END LOOP;

    -- 4. Update Total
    UPDATE public.orders SET total = v_total WHERE id = v_order_id;

    RETURN jsonb_build_object('success', true, 'order_id', v_order_id, 'total', v_total);

EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;

-- 7. RPC: SECURE LOGIN
CREATE OR REPLACE FUNCTION login_user(p_username TEXT, p_plain_password TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Runs with elevated privileges to read 'users' table
AS $$
DECLARE
    v_user RECORD;
BEGIN
    SELECT id, username, password_hash, role, nombre, active 
    INTO v_user
    FROM public.users 
    WHERE username = p_username;

    IF v_user IS NULL THEN
        RETURN jsonb_build_object('success', false, 'message', 'Usuario no encontrado');
    END IF;

    IF v_user.active = false THEN
        RETURN jsonb_build_object('success', false, 'message', 'Usuario bloqueado');
    END IF;

    -- Check Password
    IF v_user.password_hash = crypt(p_plain_password, v_user.password_hash) THEN
        RETURN jsonb_build_object(
            'success', true, 
            'user', jsonb_build_object(
                'id', v_user.id,
                'username', v_user.username,
                'role', v_user.role,
                'nombre', v_user.nombre
            )
        );
    ELSE
        RETURN jsonb_build_object('success', false, 'message', 'Contraseña incorrecta');
    END IF;
END;
$$;

-- 8. INITIAL ADMIN USER (Seed)
-- Password 'Julieta26' salted hash
INSERT INTO public.users (username, password_hash, nombre, role)
VALUES (
    'PACIC', 
    crypt('Julieta26', gen_salt('bf')), 
    'CARLOS PACI', 
    'ADMIN'
) ON CONFLICT (username) DO NOTHING;
