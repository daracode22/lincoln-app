import * as React from 'react';
import { Customer, CartItem } from '../types';

interface CartProps {
  customer: Customer;
  items: CartItem[];
  onUpdateCart: (item: CartItem) => void;
  onConfirm: (obs: string) => void;
  onClearCart: () => void;
  isSyncing: boolean;
  onGoBack: () => void;
}

const Cart: React.FC<CartProps> = ({ customer, items, onUpdateCart, onConfirm, onClearCart, isSyncing, onGoBack }) => {
  const [obs, setObs] = React.useState('');
  const [showClearConfirm, setShowClearConfirm] = React.useState(false);
  const [editingPrice, setEditingPrice] = React.useState<string | null>(null);
  const total = items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  const count = items.reduce((sum, item) => sum + item.cantidad, 0);

  // Focus obs on mount if cart is ready
  const obsRef = React.useRef<HTMLTextAreaElement>(null);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in text-center p-8">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-300"><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></svg>
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Carrito Vacío</h2>
        <p className="text-slate-400 font-medium mb-8">No has agregado productos aún.</p>
        <button onClick={onGoBack} className="bg-indigo-600 text-white px-8 py-4 rounded-full font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all">
          Volver al Catálogo
        </button>
      </div>
    );
  }

  return (
    <div className="animate-in flex flex-col h-full pb-32">

      <div className="bg-slate-950 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden mb-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full -mr-20 -mt-20 blur-3xl"></div>
        <div className="relative z-10 flex flex-col items-center text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500 mb-2">{customer.cliente_nombre}</p>
          <h1 className="text-5xl font-black tracking-tighter mb-4 tabular-nums">${total.toLocaleString('es-AR')}</h1>
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full backdrop-blur-sm border border-white/5">
            <span className="text-xs font-bold">{count} {count === 1 ? 'ítem' : 'ítems'}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {items.map((item) => (
          <div key={item.codigo} className="bg-white p-4 rounded-[1.8rem] border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">#{item.codigo}</p>
              <h3 className="font-bold text-slate-900 leading-tight mb-2 pr-2">{item.denominacion}</h3>

              {/* Price Edit Section */}
              {editingPrice === item.codigo ? (
                <div className="flex items-center gap-1 h-7 animate-in fade-in slide-in-from-left-2">
                  <span className="text-[10px] font-bold text-slate-400">$</span>
                  <input
                    type="number"
                    autoFocus
                    className="w-24 bg-indigo-50 text-indigo-700 font-bold text-lg rounded-lg px-1.5 -ml-1 border border-indigo-200 outline-none focus:ring-4 focus:ring-indigo-500/20"
                    defaultValue={item.precio}
                    onFocus={(e) => e.target.select()}
                    onBlur={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val) && val >= 0) {
                        onUpdateCart({ ...item, precio: val });
                      }
                      setEditingPrice(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur();
                    }}
                  />
                </div>
              ) : (
                <div className="flex items-center gap-1 group cursor-pointer active:scale-95 transition-transform origin-left w-fit" onClick={() => setEditingPrice(item.codigo)} title="Editar precio">
                  <p className="font-black text-emerald-600 text-lg">
                    ${(item.precio * item.cantidad).toLocaleString('es-AR')}
                  </p>

                  {/* Edit Pencil */}
                  <div className="bg-slate-50 p-1 rounded-full text-slate-400 group-hover:text-indigo-500 group-hover:bg-indigo-50 transition-colors opacity-0 group-hover:opacity-100">
                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-0.5 items-center bg-slate-50/50 p-0.5 rounded-xl border border-slate-100 shrink-0">
              <button
                onClick={() => onUpdateCart({ ...item, cantidad: item.cantidad + 1 })}
                className="w-8 h-8 flex items-center justify-center bg-white text-indigo-600 rounded-lg shadow-sm border border-slate-200 active:scale-90 active:bg-indigo-600 active:text-white transition-all hover:border-indigo-300"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14" /></svg>
              </button>

              <div className="relative group cursor-pointer" onClick={(e) => {
                const input = e.currentTarget.querySelector('input');
                if (input) {
                  input.focus();
                  input.select();
                }
              }} title="Editar cantidad">
                <input
                  type="number"
                  inputMode="numeric"
                  className="w-12 h-6 text-center text-base font-black focus:outline-none p-0 bg-transparent text-slate-900"
                  value={item.cantidad}
                  onChange={(e) => onUpdateCart({ ...item, cantidad: parseInt(e.target.value) || 0 })}
                  onClick={(e) => e.stopPropagation()}
                  onFocus={(e) => e.target.select()}
                />
                <div className="absolute top-1/2 -translate-y-1/2 -right-1 opacity-50 group-hover:opacity-100 group-hover:text-indigo-500 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
                </div>
              </div>

              <button
                onClick={() => onUpdateCart({ ...item, cantidad: Math.max(0, item.cantidad - 1) })}
                className="w-8 h-8 flex items-center justify-center rounded-lg transition-all active:scale-90 bg-white text-slate-600 shadow-sm border border-slate-200 hover:text-red-500"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /></svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 mb-4">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 mb-2 block">Observaciones</label>
        <textarea
          ref={obsRef}
          className="w-full bg-white p-5 rounded-[1.8rem] border border-slate-200 outline-none focus:ring-4 focus:ring-indigo-50 font-medium text-slate-700 shadow-sm resize-none"
          rows={3}
          placeholder="Comentario sobre el pedido"
          value={obs}
          onChange={(e) => setObs(e.target.value)}
        />
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t border-slate-100 flex flex-col gap-3 z-50">
        <button
          onClick={() => onConfirm(obs)}
          disabled={isSyncing}
          className="w-full h-16 bg-indigo-600 text-white rounded-full font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:active:scale-100"
        >
          {isSyncing ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Confirmar Pedido</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
            </>
          )}
        </button>
        <button
          onClick={() => setShowClearConfirm(true)}
          className="w-full h-14 bg-slate-100 text-slate-400 rounded-full font-black text-xs uppercase tracking-widest active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          Cancelar
        </button>
      </div>

      {showClearConfirm && (
        <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-6 animate-in">
          <div className="bg-white w-full max-w-xs rounded-3xl p-6 shadow-2xl text-center border border-white">
            <div className="w-14 h-14 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-2">¿Querés vaciar el carrito?</h3>
            <p className="text-slate-500 text-sm font-medium mb-6">Esta acción no se puede deshacer.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 h-11 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs uppercase tracking-wider"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  onClearCart();
                  setShowClearConfirm(false);
                }}
                className="flex-1 h-11 bg-red-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-200"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
