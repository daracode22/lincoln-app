import * as React from 'react';
import { Order } from '../types';

interface ConfirmationProps {
  order: Order;
  onNewOrder: () => void;
  onHandlePDF: (order: Order, mode: 'download' | 'share') => void;
}

const Confirmation: React.FC<ConfirmationProps> = ({ order, onNewOrder, onHandlePDF }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] animate-in px-6 text-center pb-24">

      <div className="w-24 h-24 bg-emerald-500 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-emerald-200 mb-8 rotate-3">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
      </div>

      <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">¡Pedido Enviado!</h1>
      <p className="text-slate-400 font-medium mb-10 max-w-xs mx-auto">
        La orden <span className="text-slate-900 font-black">#{order.pedido_id}</span> se registró correctamente.
      </p>

      <div className="w-full max-w-xs space-y-3">
        <button
          onClick={() => onHandlePDF(order, 'share')}
          className="w-full bg-indigo-600 text-white h-16 rounded-full font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-3"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></svg>
          Compartir Pedido
        </button>

        <button
          onClick={() => onHandlePDF(order, 'download')}
          className="w-full bg-white text-slate-700 h-16 rounded-full font-black text-xs uppercase tracking-widest shadow-sm border border-slate-200 active:scale-95 transition-all flex items-center justify-center gap-3"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
          Descargar PDF
        </button>

        <button
          onClick={onNewOrder}
          className="w-full h-16 rounded-full font-black text-xs uppercase tracking-widest text-slate-400 hover:text-indigo-600 active:scale-95 transition-all"
        >
          Volver al Inicio
        </button>
      </div>

    </div>
  );
};

export default Confirmation;
