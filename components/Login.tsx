import * as React from 'react';
import { User } from '../types';
import { supabase } from '../src/lib/supabase';

interface LoginProps {
  onLogin: (user: User) => void;
  availableUsers: User[];
  debugInfo?: string;
}

const Login: React.FC<LoginProps> = ({ onLogin, availableUsers, debugInfo }) => {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('CAMPOS INCOMPLETOS');
      return;
    }

    setError(null);
    setLoading(true);

    const cleanUser = username.trim().toUpperCase();
    const cleanPass = password.trim();

    try {
      const { data, error } = await supabase.rpc('login_user', {
        p_username: cleanUser,
        p_plain_password: cleanPass
      });

      if (error) throw error;

      if (data && data.success) {
        onLogin({
          uid: data.user.id, // Store the UUID
          vendedor_id: data.user.username,
          nombre: data.user.nombre,
          role: data.user.role,
          activo: true,
          pin: '',
          telefono: ''
        });
      } else {
        setError('DATOS INCORRECTOS');
        setPassword('');
      }
    } catch (err: any) {
      console.error('Login RPC Error:', err);
      // DEBUG: Show specific error to user to identify connection issues
      alert(`Error de Conexión: ${err.message || JSON.stringify(err)}`);
      setError('ERROR DE CONEXIÓN');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] animate-in px-6 bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="w-full max-w-[340px] p-8 card-premium rounded-[2rem] relative overflow-hidden">

        {/* Decorative background blur */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

        <div className="mb-8 text-center relative z-10">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-white rounded-2xl shadow-soft p-4">
            {/* Fallback icon if clear logo not present, but using img tag as before */}
            <img src="/login_logo.png" alt="Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight mb-2">Proveeduría de Alimentos Lincoln</h1>
        </div>

        <form onSubmit={handleLogin} className="space-y-5 relative z-10">
          <div className="space-y-4">
            <div>
              <input
                type="text"
                value={username}
                onChange={e => { setUsername(e.target.value); setError(null); }}
                className={`w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold text-slate-700 text-center transition-all focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 ${error ? 'border-red-200 bg-red-50 text-red-600' : ''}`}
                placeholder="Usuario"
              />
            </div>
            <div>
              <input
                type="password"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(null); }}
                className={`w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold text-slate-700 text-center transition-all focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 ${error ? 'border-red-200 bg-red-50' : ''}`}
                placeholder="Contraseña"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-gradient-to-r from-brand-600 to-accent-600 text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-brand-500/30 active:scale-95 transition-all hover:shadow-brand-500/50 disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {loading ? 'Verificando...' : 'Iniciar Sesión'}
          </button>

          <div className="h-14 text-center mt-2 flex items-center justify-center">
            {error && (
              <div className="bg-red-50 px-4 py-2 rounded-lg border border-red-100 flex items-center gap-2 animate-in fade-in zoom-in duration-200">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>
                <span className="text-[10px] font-bold text-red-600 uppercase tracking-tight">{error}</span>
              </div>
            )}
          </div>
        </form>
      </div>

      <div className="mt-8 text-[9px] text-slate-300 font-medium text-center tracking-widest uppercase">
        Lincoln App v2.0.2 Security<br />
        {debugInfo && <span className="text-red-300 opacity-50 lowercase">{debugInfo}</span>}
      </div>
    </div>
  );
};

export default Login;
