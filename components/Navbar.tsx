import * as React from 'react';
import { User, AppState } from '../types';

interface NavbarProps {
  user: User;
  step: AppState['currentStep'];
  cartTotal?: number;
  cartCount?: number;
  onLogout: () => void;
  onBack: () => void;
  onGoToHistory: () => void;
  onGoToCart?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, step, cartTotal = 0, cartCount = 0, onLogout, onBack, onGoToHistory, onGoToCart }) => {
  const showBack = step !== 'customer' && step !== 'catalog' && step !== 'login' && step !== 'adminDashboard'; // Logic updated to hide back button on Admin Dashboard
  // Actually catalog has "Back" to CustomerSelect.
  // Let's keep existing logic: showBack if step !== 'customer'.

  // Determine title based on step
  const getTitle = () => {
    switch (step) {
      case 'catalog': return 'Productos';
      case 'cart': return 'Mi Pedido';
      case 'confirm': return 'Confirmar';
      case 'history': return 'Historial';
      case 'billing': return 'Auditoría';
      case 'userManagement': return 'Usuarios';
      default: return '';
    }
  };

  const title = getTitle();

  return (
    <>
      {/* Top Bar spacing */}
      <div className="h-20" />

      <div className="fixed top-0 left-0 right-0 z-50 px-4 pb-2 bg-gradient-to-b from-slate-50/95 to-slate-50/90 backdrop-blur-md border-b border-slate-200/50"
        style={{ paddingTop: 'max(env(safe-area-inset-top), 35px)' }}>
        <div className="max-w-md mx-auto relative flex items-center justify-between h-14">

          <div className="flex items-center gap-3">
            {/* Back Button logic: Show on all steps except main menus (Customer Select, Login, Admin Dashboard) */}
            {(step !== 'customer' && step !== 'login' && step !== 'adminDashboard') && (
              <button
                onClick={onBack}
                className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 rounded-full shadow-sm text-slate-700 active:scale-90 transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
              </button>
            )}

            {/* Avatar - Always Show */}
            <div className="w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-2xl text-white font-bold text-lg shadow-lg shadow-indigo-200">
              {user.nombre[0]}
            </div>

            <div className="flex flex-col">
              {title ? (
                <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none animate-in fade-in slide-in-from-left-2">{title}</h1>
              ) : (
                <>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hola,</span>
                  <span className="text-sm font-black text-slate-900 leading-none">{user.nombre.split(' ')[0]}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {step === 'catalog' && cartCount > 0 && onGoToCart && (
              <button
                onClick={onGoToCart}
                className="pl-3 pr-1 py-1 bg-white border-2 border-indigo-600 rounded-full flex items-center gap-2 shadow-lg shadow-indigo-100 active:scale-95 transition-all animate-in slide-in-from-right-4"
              >
                <div className="flex flex-col items-end leading-none">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight">Total</span>
                  <span className="text-sm font-black text-indigo-700">${cartTotal.toLocaleString('es-AR')}</span>
                </div>
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white relative">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                    {cartCount}
                  </span>
                </div>
              </button>
            )}

            <button
              onClick={onLogout}
              className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all active:scale-90"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
            </button>
          </div>

        </div>
      </div>
    </>
  );
};

export default Navbar;
