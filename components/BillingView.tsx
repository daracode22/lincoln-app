
// Fix: Use namespace import for React.
import * as React from 'react';
import { Order } from '../types';

interface BillingViewProps {
  orders: Order[];
  onBack: () => void;
}

const BillingView: React.FC<BillingViewProps> = ({ orders, onBack }) => {
  // Fix: Access React hooks from the React namespace.
  const [selectedDate, setSelectedDate] = React.useState(new Date().toISOString().split('T')[0]);

  const stats = React.useMemo(() => {
    const dailyOrders = orders.filter(o => o.fecha_iso.startsWith(selectedDate));
    const total = dailyOrders.reduce((sum, o) => sum + o.total, 0);
    const count = dailyOrders.length;
    const average = count > 0 ? total / count : 0;

    // Agrupar por vendedor
    const sellersMap: Record<string, number> = {};
    dailyOrders.forEach(o => {
      sellersMap[o.vendedor] = (sellersMap[o.vendedor] || 0) + o.total;
    });
    
    const sellersRank = Object.entries(sellersMap)
      .map(([name, val]) => ({ name, val }))
      .sort((a, b) => b.val - a.val);

    // Agrupar por cliente
    const customersMap: Record<string, {name: string, total: number}> = {};
    dailyOrders.forEach(o => {
      if (!customersMap[o.cliente_id]) customersMap[o.cliente_id] = { name: o.cliente_nombre, total: 0 };
      customersMap[o.cliente_id].total += o.total;
    });

    const customersRank = Object.values(customersMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    return { total, count, average, sellersRank, customersRank, dailyOrders };
  }, [orders, selectedDate]);

  return (
    <div className="animate-in pb-20">
      {/* Header & Date Picker */}
      <div className="mb-8 space-y-4 px-1">
        <div className="flex items-center gap-4 bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>
          </div>
          <div className="flex-1">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Fecha de Auditoría</p>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-transparent font-black text-slate-900 focus:outline-none uppercase text-sm"
            />
          </div>
        </div>
      </div>

      {/* Main Stats Bento */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="col-span-2 bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden">
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/20 rounded-full -ml-10 -mb-10 blur-3xl"></div>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-2">Total Facturado</p>
          <h3 className="text-4xl font-black tabular-nums tracking-tighter">${stats.total.toLocaleString('es-AR')}</h3>
          <div className="mt-6 pt-6 border-t border-white/10 flex justify-between">
            <div>
              <p className="text-[8px] font-black uppercase tracking-widest text-slate-500 mb-1">Promedio</p>
              <p className="text-lg font-black">${stats.average.toLocaleString('es-AR', { maximumFractionDigits: 0 })}</p>
            </div>
            <div className="text-right">
              <p className="text-[8px] font-black uppercase tracking-widest text-slate-500 mb-1">Pedidos</p>
              <p className="text-lg font-black">{stats.count}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Ránkings */}
      <div className="space-y-8">
        {/* Vendedores */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest px-1">Facturación por Vendedor</h3>
          <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm space-y-6">
            {stats.sellersRank.length > 0 ? stats.sellersRank.map(seller => (
              <div key={seller.name} className="space-y-2">
                <div className="flex justify-between items-end">
                  <p className="text-xs font-black text-slate-700">{seller.name}</p>
                  <p className="text-sm font-black text-slate-900">${seller.val.toLocaleString('es-AR')}</p>
                </div>
                <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-600 rounded-full transition-all duration-1000"
                    style={{ width: `${(seller.val / stats.total) * 100}%` }}
                  />
                </div>
              </div>
            )) : (
              <p className="text-center py-4 text-xs font-bold text-slate-300 uppercase tracking-widest">Sin actividad este día</p>
            )}
          </div>
        </div>

        {/* Mejores Clientes */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest px-1">Top Clientes del Día</h3>
          <div className="space-y-3">
            {stats.customersRank.map((c, i) => (
              <div key={i} className="bg-white p-5 rounded-[1.8rem] border border-slate-100 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-slate-50 rounded-full flex items-center justify-center text-[10px] font-black text-slate-400">
                    {i + 1}
                  </div>
                  <p className="text-xs font-black text-slate-800">{c.name}</p>
                </div>
                <p className="text-sm font-black text-indigo-600 tabular-nums">${c.total.toLocaleString('es-AR')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingView;
