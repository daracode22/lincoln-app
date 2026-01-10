
// Fix: Use namespace import for React.
import * as React from 'react';
import { Order, Customer } from '../types';
import SearchBar from './SearchBar';

interface OrderHistoryProps {
  orders: Order[];
  onBack: () => void;
  isAdmin: boolean;
  customerContext?: Customer | null;
  isSyncing?: boolean;
  onSync?: () => void;
  onRepeatOrder: (order: Order) => void;
  onHandlePDF: (order: Order, mode: 'download' | 'share') => void;
}

const OrderHistory: React.FC<OrderHistoryProps> = ({ orders, onBack, isAdmin, customerContext, isSyncing, onSync, onRepeatOrder, onHandlePDF }) => {
  const [expandedOrder, setExpandedOrder] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState('');
  const [dateFilter, setDateFilter] = React.useState('');
  const [orderToRepeat, setOrderToRepeat] = React.useState<Order | null>(null);

  const filteredOrders = React.useMemo(() => {
    const term = search.toLowerCase().trim();
    return orders.filter(order => {
      const matchesCustomer = !customerContext || customerContext.cliente_id === 'CONSULTA' || String(order.cliente_id) === String(customerContext.cliente_id);

      const matchesSearch = !term ||
        (order.cliente_nombre && order.cliente_nombre.toLowerCase().includes(term)) ||
        (order.cliente_id && String(order.cliente_id).toLowerCase().includes(term)) ||
        (order.pedido_id && String(order.pedido_id).toLowerCase().includes(term));

      const orderDate = order.fecha_iso ? order.fecha_iso.split('T')[0] : '';
      const matchesDate = !dateFilter || orderDate === dateFilter;

      return matchesCustomer && matchesSearch && matchesDate;
    });
  }, [orders, search, dateFilter, customerContext]);

  return (
    <div className="animate-in pb-20 max-w-full overflow-x-hidden">
      <div className="flex flex-col mb-6 px-1">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-2">Ventas</h2>
            <div className="flex items-center gap-2">
              {(search || dateFilter) && (
                <div className="animate-in fade-in slide-in-from-left-2">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                    {filteredOrders.length} {filteredOrders.length === 1 ? 'pedido encontrado' : 'pedidos encontrados'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {customerContext && customerContext.cliente_id !== 'CONSULTA' && (
          <div className="mt-4 bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">Filtrado por cliente</p>
              <p className="font-bold text-indigo-900 truncate">{customerContext.cliente_nombre}</p>
            </div>
            <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-[10px] font-black">
              {filteredOrders.length}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3 mb-8 px-1">
        {(!customerContext || customerContext.cliente_id === 'CONSULTA') && (
          <SearchBar value={search} onChange={setSearch} placeholder="Buscar por nombre o ID" />
        )}
        <div className="relative">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            onClick={(e) => e.currentTarget.showPicker()}
            className="w-full p-4 pl-12 rounded-full border-2 border-slate-100 font-black text-xs uppercase bg-white focus:border-indigo-500 outline-none transition-all shadow-sm appearance-none relative z-10 [&::-webkit-calendar-picker-indicator]:hidden selection:bg-transparent"
            style={{ colorScheme: 'light' }}
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-20 pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" /></svg>
          </div>
          {dateFilter && (
            <button onClick={() => setDateFilter('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 active:scale-90 transition-all z-20 bg-white p-1 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
            </button>
          )}
        </div>
      </div>

      {isSyncing && (
        <div className="flex flex-col items-center justify-center py-10 animate-pulse">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Sincronizando con la nube...</p>
        </div>
      )}

      <div className="space-y-5 px-1">
        {filteredOrders.length > 0 ? filteredOrders.map((order) => {
          const isExpanded = expandedOrder === order.pedido_id;
          const date = order.fecha_iso ? new Date(order.fecha_iso) : null;
          return (
            <div key={order.pedido_id} className={`bg-white rounded-[2.5rem] border-2 transition-all overflow-hidden ${isExpanded ? 'border-indigo-600 shadow-xl' : 'border-white shadow-sm'}`}>
              <div className="p-6 cursor-pointer" onClick={() => setExpandedOrder(isExpanded ? null : order.pedido_id)}>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-black text-white bg-slate-900 px-3 py-1 rounded-full uppercase">#{order.pedido_id}</span>
                  <p className="text-[10px] font-bold text-slate-300 uppercase">{date ? date.toLocaleDateString('es-AR') : 'S/D'}</p>
                </div>
                <h3 className="font-extrabold text-slate-900 text-base leading-tight mb-0.5 uppercase truncate">{order.cliente_nombre}</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">ID: {order.cliente_id || 'N/A'}</p>
                <div className="flex justify-between items-center">
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{(order.items || []).length} {(order.items || []).length === 1 ? 'ítem' : 'ítems'}</p>
                  <p className="text-xl font-black text-slate-900 tabular-nums">${(order.total || 0).toLocaleString('es-AR')}</p>
                </div>
              </div>

              {isExpanded && (
                <div className="px-6 pb-6 animate-in border-t border-slate-50 pt-6 space-y-4">
                  {order.observacion && (
                    <div className="bg-indigo-50/50 p-4 rounded-2xl">
                      <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-1">Notas del Vendedor</p>
                      <p className="text-xs font-bold text-slate-600 leading-relaxed italic">"{order.observacion}"</p>
                    </div>
                  )}
                  <div className="space-y-2 mb-4 bg-slate-50 p-4 rounded-2xl">
                    {(order.items || []).map((item, i) => (
                      <div key={i} className="flex justify-between text-[11px] font-bold text-slate-600">
                        <span className="line-clamp-1 flex-1 pr-4 italic">{item.cantidad}x {item.denominacion}</span>
                        <span className="tabular-nums font-black text-slate-900">${(item.cantidad * item.precio).toLocaleString('es-AR')}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2 pt-4 border-t border-slate-50">
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => onHandlePDF(order, 'download')} className="bg-indigo-600 text-white py-4 rounded-full font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md shadow-indigo-100">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                        PDF
                      </button>
                      <button onClick={() => onHandlePDF(order, 'share')} className="bg-emerald-500 text-white py-4 rounded-full font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md shadow-emerald-100">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></svg>
                        ENVIAR
                      </button>
                    </div>
                    <button onClick={() => setOrderToRepeat(order)} className="w-full bg-slate-900 text-white py-4 rounded-full font-black text-[10px] uppercase tracking-widest shadow-sm active:scale-95 transition-all">
                      REPETIR PEDIDO
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        }) : !isSyncing && (
          <div className="py-20 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></svg>
            </div>
            <p className="text-slate-400 font-black text-xs uppercase tracking-widest">No hay pedidos registrados</p>
            {customerContext && <p className="text-slate-300 text-[10px] font-bold mt-1">Para este cliente aún no hay historial.</p>}
          </div>
        )}
      </div>

      {orderToRepeat && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl text-center">
            <h3 className="text-2xl font-black text-slate-900 mb-6 tracking-tight text-center">¿Querés repetir el pedido?</h3>
            <div className="flex flex-col gap-3">
              <button onClick={() => { onRepeatOrder(orderToRepeat); setOrderToRepeat(null); }} className="w-full bg-indigo-600 text-white py-5 rounded-full font-black text-[11px] uppercase tracking-widest active:scale-95 transition-all shadow-lg shadow-indigo-100">CONFIRMAR</button>
              <button onClick={() => setOrderToRepeat(null)} className="w-full bg-slate-100 text-slate-400 py-4 rounded-full font-black text-[11px] uppercase tracking-widest active:scale-95 transition-all">CANCELAR</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
