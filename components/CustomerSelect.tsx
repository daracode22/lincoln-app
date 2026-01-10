import * as React from 'react';
import { Customer, User, Order, OrderStatus } from '../types';

interface CustomerSelectProps {
  customers: Customer[];
  user: User;
  orders: Order[];
  availableUsers: User[];
  onSelect: (customer: Customer) => void;
  onGoToHistory: () => void;
  onViewCustomerHistory: (customer: Customer) => void;
  onSync: () => void;
  onViewCatalog: () => void;
  onViewBilling: () => void;
  onViewUsers: () => void;
  onAddCustomer: (customer: Customer) => Promise<void>;
}

const CustomerSelect: React.FC<CustomerSelectProps> = ({
  customers,
  user,
  orders,
  availableUsers,
  onSelect,
  onGoToHistory,
  onViewCustomerHistory,
  onSync,
  onViewCatalog,
  onViewBilling,
  onViewUsers,
  onAddCustomer
}) => {
  const [search, setSearch] = React.useState('');
  const [showAddCustomer, setShowAddCustomer] = React.useState(false);
  const [newCustomer, setNewCustomer] = React.useState<Partial<Customer>>({
    cliente_nombre: '',
    direccion: '',
    telefono: '',
    email: '',
    cuit: ''
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [selectedCustomerView, setSelectedCustomerView] = React.useState<Customer | null>(null);

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomer.cliente_nombre) return;

    setIsSubmitting(true);
    try {
      const customer: Customer = {
        cliente_id: `N${Date.now().toString().slice(-6)}`, // Temporary ID generation
        cliente_nombre: newCustomer.cliente_nombre,
        direccion: newCustomer.direccion || '',
        telefono: newCustomer.telefono || '',
        email: newCustomer.email || '',
        cuit: newCustomer.cuit || ''
      };
      await onAddCustomer(customer);
      setShowAddCustomer(false);
      setNewCustomer({ cliente_nombre: '', direccion: '', telefono: '', email: '', cuit: '' });
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };


  const getInitials = (name: string) => {
    return name
      .split(' ')
      .slice(0, 2)
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRandomColor = (id: string) => {
    const colors = ['bg-emerald-100 text-emerald-600', 'bg-blue-100 text-blue-600', 'bg-amber-100 text-amber-600', 'bg-purple-100 text-purple-600', 'bg-rose-100 text-rose-600', 'bg-cyan-100 text-cyan-600'];
    const index = id.charCodeAt(id.length - 1) % colors.length;
    return colors[index];
  };

  const filtered = React.useMemo(() => {
    return customers.filter(c =>
      c.cliente_nombre.toLowerCase().includes(search.toLowerCase()) ||
      c.cliente_id.toLowerCase().includes(search.toLowerCase())
    ).sort((a, b) => a.cliente_id.localeCompare(b.cliente_id, undefined, { numeric: true }));
  }, [customers, search]);

  return (
    <div className="animate-in flex flex-col h-full">
      {/* HEADER */}
      <div className="mb-6">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-1">Clientes</h2>
      </div>

      {/* SEARCH */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
        <input
          type="text"
          placeholder="Buscar cliente por nombre o ID"
          className="w-full h-14 pl-12 pr-4 bg-white rounded-2xl border-none shadow-sm text-slate-900 placeholder-slate-400 font-bold focus:ring-4 focus:ring-indigo-100 transition-all outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* ACTIONS ROW */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 no-scrollbar">
        {user.role === 'ADMIN' && (
          <>
            <>
              <button
                onClick={onSync}
                className="flex-shrink-0 px-4 h-10 bg-indigo-600 text-white rounded-full font-bold text-[11px] uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-200 active:scale-95 transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                Sincronizar
              </button>
              <button
                onClick={onViewCatalog}
                className="flex-shrink-0 px-4 h-10 bg-slate-900 text-white rounded-full font-bold text-[11px] uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-slate-200 active:scale-95 transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 7h-9" /><path d="M14 17H5" /><circle cx="17" cy="17" r="3" /><circle cx="7" cy="7" r="3" /></svg>
                Productos
              </button>
              <button
                onClick={() => setShowAddCustomer(true)}
                className="flex-shrink-0 px-4 h-10 bg-emerald-500 text-white rounded-full font-bold text-[11px] uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-200 active:scale-95 transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                Nuevo Cliente
              </button>
              <button
                onClick={onViewBilling}
                className="flex-shrink-0 px-4 h-10 bg-purple-600 text-white rounded-full font-bold text-[11px] uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-purple-200 active:scale-95 transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                Caja
              </button>
              <button
                onClick={onViewUsers}
                className="flex-shrink-0 px-4 h-10 bg-slate-800 text-white rounded-full font-bold text-[11px] uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-slate-200 active:scale-95 transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                Equipo
              </button>
            </>
          </>
        )}

      </div>



      {/* LIST or DETAIL VIEW */}
      {selectedCustomerView ? (
        <div className="animate-in pb-24 h-full flex flex-col pt-2 relative">
          {/* Back Button */}
          <div className="absolute top-0 left-0 z-10">
            <button
              onClick={() => setSelectedCustomerView(null)}
              className="flex items-center gap-2 pl-2 pr-4 py-2 bg-white/80 backdrop-blur-md rounded-full shadow-sm border border-slate-200 text-slate-500 font-bold text-xs hover:bg-white active:scale-95 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
              Volver al listado
            </button>
          </div>

          {/* Profile Card */}
          <div className="mt-12 bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative">

            {/* Decorative Header */}
            <div className="h-32 bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-600 relative">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
            </div>

            <div className="px-6 pb-8 -mt-16 flex flex-col items-center relative z-10">
              {/* Avatar */}
              <div className="w-32 h-32 bg-white rounded-full p-1.5 shadow-xl shadow-indigo-900/10 mb-4">
                <div className="w-full h-full bg-slate-50 rounded-full flex items-center justify-center text-5xl font-black text-slate-300 border-4 border-white relative">
                  {selectedCustomerView.cliente_nombre.substring(0, 2).toUpperCase()}

                  <div className="absolute bottom-1 right-2 bg-indigo-600 text-white text-xs px-2.5 py-1 rounded-full shadow-lg border-4 border-white font-black">
                    <span className="text-[8px] opacity-75 uppercase mr-1">ID</span>
                    {selectedCustomerView.cliente_id}
                  </div>
                </div>
              </div>

              <h1 className="text-2xl font-black text-slate-900 text-center leading-tight mb-2 max-w-sm">{selectedCustomerView.cliente_nombre}</h1>

              <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
                {selectedCustomerView.localidad && (
                  <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-wide border border-slate-200">
                    {selectedCustomerView.localidad}
                  </span>
                )}
                {selectedCustomerView.zona && (
                  <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-wide border border-slate-200">
                    {selectedCustomerView.zona}
                  </span>
                )}
              </div>

              {/* Info Grid */}
              <div className="w-full grid gap-4">
                {/* Address */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-indigo-500 shadow-sm border border-slate-100 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                  </div>
                  <div>
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Dirección</h3>
                    <p className="font-bold text-slate-700 text-sm">{selectedCustomerView.direccion || 'No registrada'}</p>
                  </div>
                </div>

                {/* Phone */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-emerald-500 shadow-sm border border-slate-100 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                  </div>
                  <div>
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Teléfono</h3>
                    {selectedCustomerView.telefono ? (
                      <a href={`tel:${selectedCustomerView.telefono}`} className="font-bold text-slate-700 text-sm hover:text-emerald-600 underline decoration-dotted underline-offset-4">
                        {selectedCustomerView.telefono}
                      </a>
                    ) : (
                      <p className="font-bold text-slate-400 text-sm italic">No registrado</p>
                    )}
                  </div>
                </div>

                {/* CUIT / IVA */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <h3 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">CUIT</h3>
                    <p className="font-bold text-slate-700 text-xs">{selectedCustomerView.cuit || '-'}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <h3 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Cond. IVA</h3>
                    <p className="font-bold text-slate-700 text-xs">{selectedCustomerView.iva || 'Cons. Final'}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-4 w-full mt-8">
                <button
                  onClick={() => onSelect(selectedCustomerView)}
                  className="h-14 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-2 hover:bg-indigo-700"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                  CREAR PEDIDO
                </button>
                <button
                  onClick={() => onViewCustomerHistory(selectedCustomerView)}
                  className="h-14 bg-white text-slate-600 border-2 border-slate-100 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all flex items-center justify-center gap-2 hover:bg-slate-50 hover:text-indigo-600 hover:border-indigo-100"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20v-6M6 20V10M18 20V4" /></svg>
                  VER HISTORIAL
                </button>
              </div>

            </div>
          </div>
        </div>
      ) : (
        /* LIST COMPONENT */
        <div className="flex flex-col gap-3 pb-20">
          <div className="grid gap-3 content-start">
            {filtered.length === 0 ? (
              <div className="text-center py-12 opacity-50">
                <p className="font-bold text-slate-400 text-sm">No se encontraron clientes</p>
              </div>
            ) : filtered.slice(0, 50).map(c => {
              const initials = getInitials(c.cliente_nombre);
              const colorClass = getRandomColor(c.cliente_id);

              return <div
                key={c.cliente_id}
                className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between shrink-0 active:scale-[0.98] transition-all cursor-pointer hover:border-indigo-200 group relative overflow-hidden"
                onClick={() => setSelectedCustomerView(c)}
              >
                {/* Hover Effect */}
                <div className="absolute inset-0 bg-indigo-50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                <div className="flex items-center gap-4 min-w-0 flex-1 relative z-10">
                  <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-xs font-black text-slate-500 shrink-0 border-2 border-slate-100 group-hover:border-indigo-200 group-hover:bg-white group-hover:text-indigo-600 transition-all">
                    {c.cliente_nombre.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-bold text-slate-900 text-sm leading-tight truncate group-hover:text-indigo-700 transition-colors uppercase">{c.cliente_nombre}</h3>
                    </div>
                    <p className="text-[11px] text-slate-400 font-bold truncate flex items-center gap-1 uppercase">
                      {c.direccion || 'SIN DIRECCIÓN'}
                      {c.localidad && <span className="text-slate-300 mx-1">•</span>}
                      {c.localidad}
                    </p>
                  </div>
                </div>

                <div className="w-8 h-8 flex items-center justify-center text-slate-300 group-hover:text-indigo-500 relative z-10 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                </div>
              </div>
            }
            )}
          </div>
        </div>
      )}


      {/* ADD CUSTOMER MODAL */}
      {showAddCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-slate-900">Nuevo Cliente</h3>
                <button
                  onClick={() => setShowAddCustomer(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <form onSubmit={handleCreateCustomer} className="flex flex-col gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Nombre / Razón Social <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    className="w-full h-12 px-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    value={newCustomer.cliente_nombre}
                    onChange={(e) => setNewCustomer({ ...newCustomer, cliente_nombre: e.target.value })}
                    placeholder="Ej: Kiosco El Paso"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Dirección</label>
                  <input
                    type="text"
                    className="w-full h-12 px-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    value={newCustomer.direccion}
                    onChange={(e) => setNewCustomer({ ...newCustomer, direccion: e.target.value })}
                    placeholder="Ej: Av. San Martín 1234"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Teléfono</label>
                    <input
                      type="tel"
                      className="w-full h-12 px-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                      value={newCustomer.telefono}
                      onChange={(e) => setNewCustomer({ ...newCustomer, telefono: e.target.value })}
                      placeholder="Cod. Area + Num"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">CUIT / DNI</label>
                    <input
                      type="text"
                      className="w-full h-12 px-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                      value={newCustomer.cuit}
                      onChange={(e) => setNewCustomer({ ...newCustomer, cuit: e.target.value })}
                      placeholder="Sin guiones"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Email</label>
                  <input
                    type="email"
                    className="w-full h-12 px-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    value={newCustomer.email}
                    onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                    placeholder="cliente@email.com"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-14 mt-2 bg-indigo-600 text-white rounded-xl font-black text-sm uppercase tracking-widest shadow-lg shadow-indigo-200 active:scale-95 transition-all disabled:opacity-70 disabled:active:scale-100 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      Guardar Cliente
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* DETAIL VIEW BOTTOM SHEET */}
      {selectedCustomerView && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedCustomerView(null)} />

          {/* Modal Content */}
          <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-300 max-h-[90vh] flex flex-col">

            {/* Top Decorative & Close Button */}
            <div className="h-28 bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-600 relative shrink-0">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
              <div className="absolute top-4 right-4 z-20">
                <button
                  onClick={() => setSelectedCustomerView(null)}
                  className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/30 transition-colors border border-white/20 shadow-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex flex-col items-center px-6 pb-8 -mt-16 overflow-y-auto relative z-10">

              {/* Avatar */}
              <div className="w-32 h-32 bg-white rounded-full p-2 shadow-xl shadow-indigo-900/10 mb-3 shrink-0">
                <div className="w-full h-full bg-slate-50 rounded-full flex items-center justify-center text-4xl font-black text-slate-300 border-4 border-slate-50">
                  {selectedCustomerView.cliente_nombre.substring(0, 2).toUpperCase()}
                </div>
              </div>

              {/* Name */}
              <h2 className="text-2xl font-black text-slate-900 text-center leading-tight mb-2 uppercase max-w-xs">{selectedCustomerView.cliente_nombre.toUpperCase()}</h2>

              {/* ID Pill (Below Name) */}
              <div className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-black mb-8 border border-indigo-100">
                {selectedCustomerView.cliente_id}
              </div>

              {/* Details Grid */}
              <div className="w-full grid gap-3 mb-8">

                {/* Dirección */}
                <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-4 border border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-indigo-500 shadow-sm border border-slate-50 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">Dirección</p>
                    <p className="text-sm font-bold text-slate-800 leading-tight">{selectedCustomerView.direccion || 'Sin dirección'}</p>
                  </div>
                </div>

                {/* Localidad (Field below Address) */}
                <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-4 border border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-indigo-500 shadow-sm border border-slate-50 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" /></svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">Localidad</p>
                    <p className="text-sm font-bold text-slate-800 leading-tight">{selectedCustomerView.localidad || 'LINCOLN'}</p>
                  </div>
                </div>

                {/* CUIT / IVA row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">CUIT</p>
                    <p className="text-sm font-mono font-bold text-slate-700 truncate">{selectedCustomerView.cuit || '-'}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Cond. IVA</p>
                    <p className="text-sm font-bold text-slate-700 truncate">{selectedCustomerView.iva || 'Consumidor Final'}</p>
                  </div>
                </div>

                {/* Phone */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-emerald-500 shadow-sm border border-slate-50">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Teléfono</p>
                      <p className="text-sm font-bold text-slate-800">{selectedCustomerView.telefono || 'No registrado'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Buttons: Armar Pedido & Ver Historial */}
              <div className="grid grid-cols-2 gap-4 w-full">
                <button
                  onClick={() => onSelect(selectedCustomerView)}
                  className="bg-slate-900 text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-lg shadow-slate-900/20 active:scale-95 transition-all"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                  <span className="text-xs font-black uppercase tracking-wider">Armar pedido</span>
                </button>
                <button
                  onClick={() => onViewCustomerHistory(selectedCustomerView)}
                  className="bg-white text-slate-700 border-2 border-slate-100 p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-sm active:bg-slate-50 active:scale-95 transition-all"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                  <span className="text-xs font-black uppercase tracking-wider">Ver historial</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CustomerSelect;
