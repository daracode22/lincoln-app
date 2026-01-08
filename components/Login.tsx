import * as React from 'react';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  availableUsers: User[];
  debugInfo?: string;
}

const Login: React.FC<LoginProps> = ({ onLogin, availableUsers, debugInfo }) => {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);

    const cleanUser = username.trim().toUpperCase();
    const cleanPass = password.trim();

    // 1. Seller/Admin Check (from Sheet)
    // Sheet Map: Username = VENDEDOR_ID (Col A), Password = PIN (Col D)
    const validUser = availableUsers.find(u =>
      u.vendedor_id.trim().toUpperCase() === cleanUser &&
      u.pin.trim() === cleanPass &&
      u.activo
    );

    if (validUser) {
      onLogin(validUser);
    } else {
      setError(true);
      setPassword('');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] animate-in px-6">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-24 h-24 mb-6">
          <img src="/login_logo.png" alt="Logo" className="w-full h-full object-contain drop-shadow-xl" />
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Bienvenido</h1>
        <p className="text-sm font-medium text-slate-400">Ingrese sus credenciales para continuar</p>
      </div>

      <form onSubmit={handleLogin} className="w-full max-w-[320px] space-y-4">
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block ml-1">Usuario</label>
            <input
              type="text"
              value={username}
              onChange={e => { setUsername(e.target.value); setError(false); }}
              className={`w-full p-4 bg-white border rounded-2xl outline-none font-bold text-slate-700 transition-all placeholder:text-slate-300 focus:ring-4 focus:ring-indigo-50 ${error ? 'border-red-200 bg-red-50 text-red-600' : 'border-slate-200 focus:border-indigo-300'}`}
              placeholder="Ej: PEREZH"
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block ml-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(false); }}
              className={`w-full p-4 bg-white border rounded-2xl outline-none font-bold text-slate-700 transition-all placeholder:text-slate-300 focus:ring-4 focus:ring-indigo-50 ${error ? 'border-red-200 bg-red-50' : 'border-slate-200 focus:border-indigo-300'}`}
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 active:shadow-sm transition-all mt-4 hover:bg-indigo-700"
        >
          Ingresar
        </button>

        <div className="h-14 text-center mt-2">
          {error && (
            <div className="bg-red-50 p-3 rounded-xl border border-red-100 flex items-start gap-2 animate-in fade-in slide-in-from-top-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-red-500 shrink-0 mt-0.5"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>
              <p className="text-[10px] font-bold text-red-600 text-left leading-tight">
                Credenciales incorrectas.<br />
                Contacte a su administrador.
              </p>
            </div>
          )}
        </div>
      </form>

      <div className="mt-8 text-[10px] text-slate-300 font-mono text-center">
        Lincoln App v2.0 <br />
        {debugInfo && <span className="text-red-300 opacity-50">{debugInfo}</span>}
      </div>
    </div>
  );
};

export default Login;
