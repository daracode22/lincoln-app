import * as React from 'react';
import { User, Customer } from '../types';

interface AdminDashboardProps {
    user: User;
    customers: Customer[];
    onSync: () => void;
    onViewUsers: () => void;
    onViewValues: () => void; // For billing/values
    onViewHistory: () => void; // Global history
    onViewCustomers: () => void; // New prop to switch to customers view
    onLogout: () => void;
    onSelectCustomer: (c: Customer) => void;
    onCustomerHistory: (c: Customer) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({
    user,
    customers,
    onSync,
    onViewUsers,
    onViewValues,
    onViewHistory,
    onViewCustomers,
    onLogout,
    onSelectCustomer,
    onCustomerHistory
}) => {

    // Dashboard Grid
    return (
        <div className="animate-in pb-24">
            <div className="mb-6 flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">¡Hola, {user.nombre.split(' ')[0]}!</h1>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">

                {/* 1. Gestión de clientes */}
                <button
                    onClick={onViewCustomers}
                    className="aspect-[3/2] bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-indigo-400"
                >
                    <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-2 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                        {/* Store Icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" /><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" /><path d="M2 7h20" /><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7" /></svg>
                    </div>
                    <span className="text-xs font-extrabold text-slate-700 text-center leading-tight">Gestión de<br />clientes</span>
                </button>

                {/* 2. Gestión de vendedores */}
                <button
                    onClick={onViewUsers}
                    className="aspect-[3/2] bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-emerald-400"
                >
                    <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-2 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                        {/* Briefcase/ID Icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                    </div>
                    <span className="text-xs font-extrabold text-slate-700 text-center leading-tight">Gestión de<br />vendedores</span>
                </button>

                {/* 3. Historial de ventas */}
                <button
                    onClick={onViewHistory}
                    className="aspect-[3/2] bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-violet-400"
                >
                    <div className="w-14 h-14 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center mb-2 group-hover:bg-violet-500 group-hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                    </div>
                    <span className="text-xs font-extrabold text-slate-700 text-center leading-tight">Historial de<br />ventas</span>
                </button>

                {/* 4. Datos de facturación */}
                <button
                    onClick={onViewValues}
                    className="aspect-[3/2] bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-amber-400"
                >
                    <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-2 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                    </div>
                    <span className="text-xs font-extrabold text-slate-700 text-center leading-tight">Datos de<br />facturación</span>
                </button>

                {/* 5. Actualización de productos */}
                <button
                    onClick={onSync}
                    className="aspect-[3/2] bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-cyan-400"
                >
                    <div className="w-14 h-14 bg-cyan-50 text-cyan-600 rounded-xl flex items-center justify-center mb-2 group-active:rotate-180 transition-all duration-700 group-hover:bg-cyan-500 group-hover:text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" /></svg>
                    </div>
                    <span className="text-xs font-extrabold text-slate-700 text-center leading-tight">Actualización<br />de productos</span>
                </button>

                {/* 6. Lista de precios */}
                <button
                    onClick={() => onSelectCustomer({ cliente_id: 'CONSULTA', cliente_nombre: 'MODO CONSULTA' } as Customer)}
                    className="aspect-[3/2] bg-white rounded-2xl border-2 border-slate-300 shadow-sm active:scale-95 transition-all flex flex-col items-center justify-center p-2 group hover:border-pink-400"
                >
                    <div className="w-14 h-14 bg-pink-50 text-pink-600 rounded-xl flex items-center justify-center mb-2 group-hover:bg-pink-500 group-hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
                    </div>
                    <span className="text-xs font-extrabold text-slate-700 text-center leading-tight">Lista de<br />precios</span>
                </button>

            </div>
        </div>
    );
};

export default AdminDashboard;
