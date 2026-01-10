-- RPC: Get All Orders with Details (Secure)
CREATE OR REPLACE FUNCTION get_orders_rpc()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_data JSONB;
BEGIN
    SELECT jsonb_agg(
        jsonb_build_object(
            'id', o.id,
            'created_at', o.created_at,
            'total', o.total,
            'status', o.status,
            'observacion', o.observacion,
            'customer_id', o.customer_id,
            'customer_name', COALESCE(c.name, 'Cliente Desconocido'),
            'seller_name', COALESCE(u.nombre, 'Vendedor'),
            'items', (
                SELECT COALESCE(jsonb_agg(
                    jsonb_build_object(
                        'product_code', oi.product_code,
                        'name_snapshot', oi.name_snapshot,
                        'price_snapshot', oi.price_snapshot,
                        'quantity', oi.quantity,
                        'subtotal', oi.subtotal
                    )
                ), '[]'::jsonb)
                FROM public.order_items oi
                WHERE oi.order_id = o.id
            )
        ) ORDER BY o.created_at DESC
    ) INTO v_data
    FROM public.orders o
    LEFT JOIN public.users u ON o.seller_id = u.id
    LEFT JOIN public.customers c ON o.customer_id = c.id;

    RETURN jsonb_build_object('success', true, 'data', COALESCE(v_data, '[]'::jsonb));
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'message', SQLERRM);
END;
$$;
