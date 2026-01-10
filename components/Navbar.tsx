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
  const showBack = step !== 'customer' && step !== 'login' && step !== 'adminDashboard';

  // Determine title based on step
  const getTitle = () => {
    switch (step) {
      case 'catalog': return 'Lista de precios'; // Or 'Lista de Precios' if in query mode, but mapped from App.tsx logic
      case 'cart': return 'Pedido';
      case 'confirm': return 'Confirmar';
      case 'history': return 'Historial de ventas';
      case 'billing': return 'Datos de facturación';
      case 'userManagement': return 'Gestión de vendedores';
      case 'adminDashboard': return 'Panel de control';
      case 'adminCustomers': return 'Gestión de clientes';
      default: return '';
    }
  };

  const title = getTitle();
  const showLogout = step === 'customer' || step === 'adminDashboard' || step === 'login'; // Valid steps to show logout

  return (
    <>
      <div className="h-24" />

      <div className="fixed top-0 left-0 right-0 z-50 px-4 pb-4 pt- safe-top transition-all duration-300 pointer-events-none">
        {/* Background Blur Wrapper - Pointer events auto to catch clicks */}
        <div className="absolute inset-x-0 top-0 bottom-0 bg-white/80 backdrop-blur-xl border-b border-white/50 shadow-sm pointer-events-auto" style={{ paddingTop: 'max(env(safe-area-inset-top), 35px)' }}></div>

        <div className="max-w-md mx-auto relative flex items-center justify-between h-16 pointer-events-auto" style={{ marginTop: 'max(env(safe-area-inset-top), 20px)' }}>

          <div className="flex items-center gap-3">
            {showBack && (
              <button
                onClick={onBack}
                className="w-10 h-10 flex items-center justify-center bg-white/50 border border-white/60 rounded-full shadow-sm text-slate-600 active:scale-90 transition-all hover:bg-white"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
              </button>
            )}

            {/* App Icon instead of User Initial */}
            {(() => {
              let iconStyles = { bg: 'bg-indigo-600', shadow: 'shadow-indigo-500/30', icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /><line x1="3.27" y1="6.96" x2="12" y2="12.01" /><line x1="20.73" y1="6.96" x2="12" y2="12.01" /></svg> };

              switch (step) {
                case 'cart':
                  iconStyles = {
                    bg: 'bg-indigo-600',
                    shadow: 'shadow-indigo-500/30',
                    icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>
                  };
                  break;
                case 'catalog':
                  iconStyles = {
                    bg: 'bg-pink-600',
                    shadow: 'shadow-pink-500/30',
                    icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
                  };
                  break;
                case 'adminCustomers':
                  iconStyles = {
                    bg: 'bg-indigo-600',
                    shadow: 'shadow-indigo-500/30',
                    icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" /><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" /><path d="M2 7h20" /><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7" /></svg>
                  };
                  break;
                case 'userManagement':
                  iconStyles = {
                    bg: 'bg-emerald-500',
                    shadow: 'shadow-emerald-500/30',
                    icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                  };
                  break;
                case 'history':
                  iconStyles = {
                    bg: 'bg-violet-600',
                    shadow: 'shadow-violet-500/30',
                    icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                  };
                  break;
                case 'billing':
                  iconStyles = {
                    bg: 'bg-amber-500',
                    shadow: 'shadow-amber-500/30',
                    icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                  };
                  break;
              }

              return (
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl text-white font-bold text-lg ring-2 ring-white shadow-lg transition-all duration-300 ${iconStyles.bg} ${iconStyles.shadow}`}>
                  {iconStyles.icon}
                </div>
              );
            })()}

            <div className="flex flex-col justify-center">
              {title ? (
                <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none animate-in fade-in slide-in-from-left-2">{title}</h1>
              ) : (
                <>
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-semibold text-slate-900 tracking-tight leading-none">¡Hola,</span>
                    <span className="text-sm font-semibold text-slate-900 leading-none">
                      {user.nombre.split(' ')[0].charAt(0).toUpperCase() + user.nombre.split(' ')[0].slice(1).toLowerCase()}!
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {step === 'catalog' && cartCount > 0 && onGoToCart && (
              user.role === 'ADMIN' ? (
                /* ADMIN VIEW - No Navigation, just simulation */
                <div
                  className="group relative pl-3 pr-1 py-1 bg-white/90 backdrop-blur-md border border-brand-100 rounded-full flex items-center gap-2 shadow-lg shadow-brand-500/10 animate-in slide-in-from-right-4 cursor-default"
                >
                  <div className="flex flex-col items-end leading-none">
                    <span className="text-[9px] font-bold text-brand-300 uppercase tracking-widest">Total</span>
                    <span className="text-sm font-black text-brand-600">${cartTotal.toLocaleString('es-AR')}</span>
                  </div>
                  <div className="w-9 h-9 bg-brand-600 rounded-full flex items-center justify-center text-white relative shadow-md shadow-brand-600/40">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white shadow-sm">
                      {cartCount}
                    </span>
                  </div>
                </div>
              ) : (
                /* SELLER VIEW - Interactive */
                <button
                  onClick={onGoToCart}
                  className="group relative pl-3 pr-1 py-1 bg-white/90 backdrop-blur-md border border-brand-100 rounded-full flex items-center gap-2 shadow-lg shadow-brand-500/10 active:scale-95 transition-all animate-in slide-in-from-right-4 hover:border-brand-200"
                >
                  <div className="flex flex-col items-end leading-none">
                    <span className="text-[9px] font-bold text-brand-300 uppercase tracking-widest">Total</span>
                    <span className="text-sm font-black text-brand-600">${cartTotal.toLocaleString('es-AR')}</span>
                  </div>
                  <div className="w-9 h-9 bg-brand-600 rounded-full flex items-center justify-center text-white relative shadow-md shadow-brand-600/40 group-hover:scale-105 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white shadow-sm">
                      {cartCount}
                    </span>
                  </div>
                </button>
              )
            )}

            {showLogout && (
              <button
                onClick={onLogout}
                className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all active:scale-90"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
              </button>
            )}
          </div>

        </div>
      </div>
    </>
  );
};


export default Navbar;
