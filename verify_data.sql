-- Verificar si llegaron datos desde Google Sheets

SELECT 'Productos' as tabla, count(*) as cantidad FROM public.products
UNION ALL
SELECT 'Clientes' as tabla, count(*) as cantidad FROM public.customers;

-- Si cantidad es 0, el script de Google no envió nada.
-- Si cantidad > 0, la App no está leyendo bien.
