import * as React from 'react';
import { User, Customer } from '../types';

interface AdminDashboardProps {
    user: User;
    customers: Customer[];
    onSync: () => void;
    onViewUsers: () => void;
    onViewValues: () => void; // For billing/values
    onViewHistory: () => void; // Global history
    onLogout: () => void;
    onSelectCustomer: (c: Customer) => void;
    onCustomerHistory: (c: Customer) => void;
    onUpdateCustomer: (c: Customer) => Promise<void>;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({
    user,
    customers,
    onSync,
    onViewUsers,
    onViewValues,
    onViewHistory,
    onLogout,
    onSelectCustomer,
    onCustomerHistory,
    onUpdateCustomer
}) => {
    const [showCustomerList, setShowCustomerList] = React.useState(false);
    const [selectedCustomerView, setSelectedCustomerView] = React.useState<Customer | null>(null);
    const [searchTerm, setSearchTerm] = React.useState('');

    // Editing state
    const [isEditingPhone, setIsEditingPhone] = React.useState(false);
    const [editedPhone, setEditedPhone] = React.useState('');
    const [isSaving, setIsSaving] = React.useState(false);

    // Reset edit state when viewing a new customer
    React.useEffect(() => {
        if (selectedCustomerView) {
            setEditedPhone(selectedCustomerView.telefono || '');
            setIsEditingPhone(false);
        }
    }, [selectedCustomerView]);

    const handleSavePhone = async () => {
        if (!selectedCustomerView) return;
        setIsSaving(true);
        const updated = { ...selectedCustomerView, telefono: editedPhone };
        await onUpdateCustomer(updated);
        setSelectedCustomerView(updated); // Update local view
        setIsEditingPhone(false);
        setIsSaving(false);
    };

    const filteredCustomers = customers.filter(c =>
        c.cliente_nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.direccion && c.direccion.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.cliente_id && c.cliente_id.toString().includes(searchTerm))
    );

    // If viewing a specific customer detail
    if (selectedCustomerView) {
        const c = selectedCustomerView;
        return (
            <div className="animate-in pb-24 h-full flex flex-col pt-2 relative">

                {/* Back Button (Floating or Integrated) */}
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

                    {/* Decorative Header Background */}
                    <div className="h-32 bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-600 relative">
                        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
                    </div>

                    <div className="px-6 pb-8 -mt-16 flex flex-col items-center relative z-10">
                        {/* Avatar */}
                        <div className="w-32 h-32 bg-white rounded-full p-1.5 shadow-xl shadow-indigo-900/10 mb-4">
                            <div className="w-full h-full bg-slate-50 rounded-full flex items-center justify-center text-4xl font-black text-slate-300 border-4 border-white relative">
                                {c.cliente_nombre.substring(0, 2).toUpperCase()}
                                <div className="absolute bottom-1 right-2 bg-indigo-600 text-white text-xs px-2.5 py-1 rounded-full font-black border-4 border-white shadow-sm flex flex-col items-center leading-none">
                                    <span className="text-[8px] opacity-75 uppercase">ID</span>
                                    {c.cliente_id}
                                </div>
                            </div>
                        </div>

                        {/* Name & Localidad */}
                        <h1 className="text-2xl font-black text-slate-900 text-center leading-tight mb-2 max-w-sm">{c.cliente_nombre}</h1>

                        <div className="flex items-center justify-center gap-2 mb-8">
                            {c.localidad && <span className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-wider rounded-full">{c.localidad}</span>}
                            {c.zona && <span className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-wider rounded-full">{c.zona}</span>}
                        </div>

                        {/* Details Grid */}
                        <div className="w-full grid gap-4">

                            {/* Address */}
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-indigo-500 shadow-sm shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Dirección</p>
                                    <p className="text-sm font-bold text-slate-800 leading-snug">{c.direccion || 'Sin dirección registrada'}</p>
                                </div>
                            </div>

                            {/* TAX INFO */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">CUIT</p>
                                    <p className="text-sm font-mono font-bold text-slate-700 truncate">{c.cuit || '-'}</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Cond. IVA</p>
                                    <p className="text-sm font-bold text-slate-700 truncate">{c.iva || '-'}</p>
                                </div>
                            </div>

                            {/* Phone & Contact */}
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-emerald-500 shadow-sm">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Teléfono</p>

                                        {isEditingPhone ? (
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="tel"
                                                    value={editedPhone}
                                                    onChange={(e) => setEditedPhone(e.target.value)}
                                                    className="w-32 bg-white border border-slate-300 rounded px-2 py-0.5 text-sm font-bold outline-none ring-2 ring-indigo-500/20"
                                                    autoFocus
                                                />
                                                <button onClick={handleSavePhone} disabled={isSaving} className="text-emerald-600 p-1 hover:bg-emerald-50 rounded">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                                                </button>
                                            </div>
                                        ) : (
                                            <p className="text-sm font-bold text-slate-800">{c.telefono || 'No registrado'}</p>
                                        )}
                                    </div>
                                </div>
                                {!isEditingPhone && (
                                    <button onClick={() => setIsEditingPhone(true)} className="p-2 text-slate-300 hover:text-indigo-500 transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
                                    </button>
                                )}
                            </div>

                        </div>

                        {/* Actions */}
                        <div className="grid grid-cols-2 gap-4 w-full mt-8">
                            <button
                                onClick={() => onSelectCustomer(c)}
                                className="bg-slate-900 text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-lg shadow-slate-900/20 active:scale-95 transition-all"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                                <span className="text-xs font-black uppercase tracking-wider">Nuevo Pedido</span>
                            </button>
                            <button
                                onClick={() => onCustomerHistory(c)}
                                className="bg-white text-slate-700 border-2 border-slate-100 p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-sm active:bg-slate-50 active:scale-95 transition-all"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                                <span className="text-xs font-black uppercase tracking-wider">Historial</span>
                            </button>
                        </div>

                    </div>
                </div>
            </div>
        );
    }

    // If showing customer list, render that view
    if (showCustomerList) {
        return (
            <div className="animate-in pb-24 h-full flex flex-col pt-2 relative">

                {/* Back Button */}
                <div className="absolute top-0 left-0 z-10">
                    <button
                        onClick={() => setShowCustomerList(false)}
                        className="flex items-center gap-2 pl-2 pr-4 py-2 bg-white/80 backdrop-blur-md rounded-full shadow-sm border border-slate-200 text-slate-500 font-bold text-xs hover:bg-white active:scale-95 transition-all"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                        Volver
                    </button>
                </div>

                <div className="flex-1 flex flex-col items-center">

                    {/* Header with Search */}
                    <div className="w-full max-w-md pt-12 pb-6 px-4 bg-gradient-to-b from-slate-50 to-transparent z-0">
                        <h1 className="text-2xl font-black text-slate-900 text-center mb-1">Clientes</h1>
                        <p className="text-xs font-bold text-slate-400 text-center mb-6 uppercase tracking-wider">{customers.length} REGISTRADOS</p>

                        <div className="bg-white p-2 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 flex items-center gap-3 transition-all focus-within:ring-4 focus-within:ring-indigo-100 focus-within:border-indigo-300">
                            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                            </div>
                            <input
                                type="text"
                                placeholder="Buscar por nombre, dirección o ID..."
                                className="w-full outline-none text-base font-bold text-slate-700 placeholder:text-slate-300 bg-transparent h-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                autoFocus
                            />
                            {searchTerm && (
                                <button onClick={() => setSearchTerm('')} className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-slate-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Results List */}
                    <div className="w-full max-w-md grow px-3 pb-4 overflow-y-auto">
                        <div className="grid gap-3 content-start">
                            {filteredCustomers.length === 0 ? (
                                <div className="text-center py-10 opacity-50">
                                    <p className="text-sm font-bold text-slate-400">No se encontraron resultados</p>
                                </div>
                            ) : (
                                filteredCustomers.slice(0, 100).map(c => (
                                    <div
                                        key={c.cliente_id}
                                        className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between shrink-0 active:scale-[0.98] transition-all cursor-pointer hover:border-indigo-200 group relative overflow-hidden"
                                        onClick={() => setSelectedCustomerView(c)}
                                    >
                                        {/* Hover Effect */}
                                        <div className="absolute inset-0 bg-indigo-50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                                        <div className="flex items-center gap-4 min-w-0 flex-1 relative z-10">
                                            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-xs font-black text-slate-500 shrink-0 border-2 border-slate-100 group-hover:border-indigo-200 group-hover:bg-white group-hover:text-indigo-600 transition-all">
                                                {c.cliente_id}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    <h3 className="font-bold text-slate-900 text-sm leading-tight truncate group-hover:text-indigo-700 transition-colors">{c.cliente_nombre}</h3>
                                                </div>
                                                <p className="text-[11px] text-slate-400 font-bold truncate flex items-center gap-1">
                                                    {c.direccion || 'Sin dirección'}
                                                    {c.localidad && <span className="text-slate-300 font-normal border-l border-slate-200 pl-1 ml-1 group-hover:text-indigo-400/70 group-hover:border-indigo-200">{c.localidad}</span>}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="w-8 h-8 flex items-center justify-center text-slate-300 group-hover:text-indigo-500 relative z-10 transition-colors">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                                        </div>
                                    </div>
                                ))
                            )}
                            {filteredCustomers.length > 100 && (
                                <p className="text-center text-[10px] text-slate-300 font-bold uppercase tracking-widest pt-4 pb-8">
                                    Mostrando primeros 100 de {filteredCustomers.length}
                                </p>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        );
    }

    // Dashboard Grid
    return (
        <div className="animate-in pb-24">
            <div className="mb-6 flex justify-between items-end">
                <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Panel de Control</p>
                    <h1 className="text-2xl font-black text-slate-900">{user.nombre.split(' ')[0]}</h1>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-3">

                {/* 1. Clientes */}
                <button
                    onClick={() => setShowCustomerList(true)}
                    className="aspect-square bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-indigo-400"
                >
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-2 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                    </div>
                    <span className="text-xs font-bold text-slate-700">Clientes</span>
                </button>

                {/* 2. Vendedores */}
                <button
                    onClick={onViewUsers}
                    className="aspect-square bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-emerald-400"
                >
                    <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-2 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>
                    </div>
                    <span className="text-xs font-bold text-slate-700">Vendedores</span>
                </button>

                {/* 3. Historial */}
                <button
                    onClick={onViewHistory}
                    className="aspect-square bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-violet-400"
                >
                    <div className="w-10 h-10 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center mb-2 group-hover:bg-violet-500 group-hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                    </div>
                    <span className="text-xs font-bold text-slate-700">Historial</span>
                </button>

                {/* 4. Valores */}
                <button
                    onClick={onViewValues}
                    className="aspect-square bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-amber-400"
                >
                    <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-2 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                    </div>
                    <span className="text-xs font-bold text-slate-700">Valores</span>
                </button>

                {/* 5. Sync */}
                <button
                    onClick={onSync}
                    className="aspect-square bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-cyan-400"
                >
                    <div className="w-10 h-10 bg-cyan-50 text-cyan-600 rounded-xl flex items-center justify-center mb-2 group-active:rotate-180 transition-all duration-700 group-hover:bg-cyan-500 group-hover:text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" /></svg>
                    </div>
                    <span className="text-xs font-bold text-slate-700">Sync</span>
                </button>

                {/* 6. Logout */}
                <button
                    onClick={onLogout}
                    className="aspect-square bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-red-400"
                >
                    <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center mb-2 group-hover:bg-red-50 group-hover:text-red-500 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></svg>
                    </div>
                    <span className="text-xs font-bold text-slate-700">Salir</span>
                </button>

            </div>
        </div>
    );
};

export default AdminDashboard;
