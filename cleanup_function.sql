-- Script para eliminar la función accidental get_prediction_state

DROP FUNCTION IF EXISTS public.get_prediction_state(UUID, UUID, UUID, UUID);

-- Confirmación visual (opcional, depende de donde se ejecute)
-- SELECT 'Función eliminada correctamente' as resultado;
