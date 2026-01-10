
import * as React from 'react';
import { Customer } from '../types';

interface AdminCustomersViewProps {
    customers: Customer[];
    onBack: () => void;
    onSelectCustomer: (c: Customer) => void;
    onCustomerHistory: (c: Customer) => void;
    onAddCustomer: (c: Customer) => Promise<void>;
    onUpdateCustomer: (c: Customer) => Promise<void>;
}

const AdminCustomersView: React.FC<AdminCustomersViewProps> = ({
    customers,
    onBack,
    onSelectCustomer,
    onCustomerHistory,
    onAddCustomer,
    onUpdateCustomer
}) => {
    const [searchTerm, setSearchTerm] = React.useState('');
    const [selectedCustomerView, setSelectedCustomerView] = React.useState<Customer | null>(null);

    // Editing / Viewing Detail State
    const [isEditingPhone, setIsEditingPhone] = React.useState(false);
    const [editedPhone, setEditedPhone] = React.useState('');
    const [isSaving, setIsSaving] = React.useState(false);

    // Add Customer Modal State
    const [showAddModal, setShowAddModal] = React.useState(false);
    const [newCustomer, setNewCustomer] = React.useState<Partial<Customer>>({
        cliente_nombre: '',
        direccion: '',
        telefono: '',
        email: '',
        cuit: '',
        iva: ''
    });
    const [isSubmittingNew, setIsSubmittingNew] = React.useState(false);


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

    const handleCreateCustomer = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCustomer.cliente_nombre) return;

        setIsSubmittingNew(true);
        try {
            const customer: Customer = {
                cliente_id: newCustomer.cliente_id || `N${Date.now().toString().slice(-6)}`,
                cliente_nombre: newCustomer.cliente_nombre!.toUpperCase(),
                direccion: newCustomer.direccion || '',
                telefono: newCustomer.telefono || '',
                email: newCustomer.email || '',
                cuit: newCustomer.cuit || '',
                iva: newCustomer.iva || 'Consumidor Final',
                localidad: newCustomer.localidad || 'LINCOLN',
                zona: ''
            };
            await onAddCustomer(customer);
            setShowAddModal(false);
            setNewCustomer({ cliente_nombre: '', direccion: '', telefono: '', email: '', cuit: '', iva: '' });
        } catch (error) {
            console.error(error);
            alert('Error al crear cliente');
        } finally {
            setIsSubmittingNew(false);
        }
    };


    const filteredCustomers = customers.filter(c =>
        c.cliente_nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.direccion && c.direccion.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.cliente_id && c.cliente_id.toString().includes(searchTerm))
    ).sort((a, b) => a.cliente_id.localeCompare(b.cliente_id, undefined, { numeric: true }));



    // 2. LIST VIEW
    return (
        <>
            <div className="animate-in pb-24 h-full flex flex-col pt-2 relative">

                <div className="flex-1 flex flex-col items-center">

                    {/* Header with Search and Stats */}
                    <div className="w-full max-w-md pt-6 pb-6 px-4 bg-gradient-to-b from-slate-50 to-transparent z-0">
                        <div className="flex items-center justify-between mb-2 px-2">
                            <div></div>
                            <h1 className="text-2xl font-black text-slate-900 text-center tracking-tight">Listado de clientes</h1>
                            {/* New Customer Button */}
                            <button
                                onClick={() => setShowAddModal(true)}
                                className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200 active:scale-95 transition-all"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                            </button>
                        </div>



                        <div className="bg-white p-2 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 flex items-center gap-3 transition-all focus-within:ring-4 focus-within:ring-indigo-100 focus-within:border-indigo-300">
                            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                            </div>
                            <input
                                type="text"
                                placeholder="Buscar por nombre, dirección o ID"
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
                                                    <h3 className="font-bold text-slate-900 text-sm leading-tight truncate group-hover:text-indigo-700 transition-colors uppercase">{c.cliente_nombre.toUpperCase()}</h3>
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

                {/* ADD CUSTOMER MODAL */}
                {showAddModal && (
                    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-20 animate-in fade-in duration-200">
                        {/* Backdrop */}
                        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />

                        {/* Modal Content */}
                        <div className="relative bg-white w-full max-w-md rounded-t-[2rem] sm:rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-300 flex flex-col max-h-[90vh]">

                            {/* Header */}
                            <div className="p-6 pb-2 flex justify-between items-center shrink-0">
                                <h3 className="text-xl font-black text-slate-900 tracking-tight">Nuevo cliente</h3>
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>

                            {/* Scrollable Form */}
                            <div className="p-6 pt-2 overflow-y-auto">
                                <form onSubmit={handleCreateCustomer} className="flex flex-col gap-4">

                                    {/* ID Field */}
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">ID Cliente <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            required
                                            onInvalid={(e) => (e.target as HTMLInputElement).setCustomValidity('Completá este campo')}
                                            onInput={(e) => (e.target as HTMLInputElement).setCustomValidity('')}
                                            className="w-full h-12 px-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                                            value={newCustomer.cliente_id || ''}
                                            onChange={(e) => setNewCustomer({ ...newCustomer, cliente_id: e.target.value })}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Razón Social <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            required
                                            onInvalid={(e) => (e.target as HTMLInputElement).setCustomValidity('Completá este campo')}
                                            onInput={(e) => (e.target as HTMLInputElement).setCustomValidity('')}
                                            className="w-full h-12 px-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                                            value={newCustomer.cliente_nombre}
                                            onChange={(e) => setNewCustomer({ ...newCustomer, cliente_nombre: e.target.value })}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Dirección</label>
                                        <input
                                            type="text"
                                            className="w-full h-12 px-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                                            value={newCustomer.direccion}
                                            onChange={(e) => setNewCustomer({ ...newCustomer, direccion: e.target.value })}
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
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">CUIT</label>
                                            <input
                                                type="text"
                                                className="w-full h-12 px-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                                                value={newCustomer.cuit}
                                                onChange={(e) => setNewCustomer({ ...newCustomer, cuit: e.target.value })}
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
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Cond. IVA</label>
                                            <input
                                                type="text"
                                                className="w-full h-12 px-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                                                value={newCustomer.iva || ''}
                                                onChange={(e) => setNewCustomer({ ...newCustomer, iva: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Localidad</label>
                                            <input
                                                type="text"
                                                className="w-full h-12 px-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                                                value={newCustomer.localidad || ''}
                                                onChange={(e) => setNewCustomer({ ...newCustomer, localidad: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 pt-4">
                                        <button
                                            type="submit"
                                            disabled={isSubmittingNew}
                                            className="w-full bg-indigo-600 text-white py-5 rounded-full font-black text-[11px] uppercase tracking-[0.2em] shadow-lg shadow-indigo-100 active:scale-95 transition-all disabled:opacity-70 disabled:active:scale-100 flex items-center justify-center gap-2"
                                        >
                                            {isSubmittingNew ? (
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            ) : (
                                                'GUARDAR CLIENTE'
                                            )}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowAddModal(false)}
                                            className="w-full bg-slate-100 text-slate-400 py-4 rounded-full font-black text-[11px] uppercase tracking-[0.2em] active:scale-95 transition-all"
                                        >
                                            CANCELAR
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* DETAIL VIEW BOTTOM SHEET - MOVED OUTSIDE RELATIVE CONTAINER */}
            {
                selectedCustomerView && (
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
                                                    <p className="text-sm font-bold text-slate-800">{selectedCustomerView.telefono || 'No registrado'}</p>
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

                                {/* Buttons: Armar Pedido & Ver Historial */}
                                <div className="grid grid-cols-2 gap-4 w-full">
                                    <button
                                        onClick={() => onSelectCustomer(selectedCustomerView)}
                                        className="bg-slate-900 text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-lg shadow-slate-900/20 active:scale-95 transition-all"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                                        <span className="text-xs font-black uppercase tracking-wider">Armar pedido</span>
                                    </button>
                                    <button
                                        onClick={() => onCustomerHistory(selectedCustomerView)}
                                        className="bg-white text-slate-700 border-2 border-slate-100 p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-sm active:bg-slate-50 active:scale-95 transition-all"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                                        <span className="text-xs font-black uppercase tracking-wider">Ver historial</span>
                                    </button>
                                </div>

                            </div>
                        </div>
                    </div>
                )
            }
        </>
    );
};

export default AdminCustomersView;
