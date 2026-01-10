
// Fix: Use namespace import for React.
import * as React from 'react';
import { User } from '../types';

interface UserManagementViewProps {
  users: User[];
  onUpdateUser: (updatedUser: User) => void;
  onAddUser: (newUser: User) => void;
  onBack: () => void;
  onRefresh: () => void; // New prop
  currentUser: User;     // To show debug info
}

const UserManagementView: React.FC<UserManagementViewProps> = ({ users, onUpdateUser, onAddUser, onBack, onRefresh, currentUser }) => {
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [showPinModal, setShowPinModal] = React.useState<User | null>(null);
  const [newName, setNewName] = React.useState('');
  const [newPhone, setNewPhone] = React.useState('');
  const [newPin, setNewPin] = React.useState('');
  const [newUsername, setNewUsername] = React.useState('');

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName && newPin && newUsername) {
      onAddUser({
        vendedor_id: newUsername.trim(),
        nombre: newName.trim(),
        pin: newPin.trim(),
        role: 'VENDEDOR',
        activo: true,
        telefono: newPhone
      });
      setNewName('');
      setNewPhone('');
      setNewPin('');
      setNewUsername('');
      setShowAddModal(false);
    }
  };

  const handlePinReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (showPinModal && newPin.length > 0) {
      onUpdateUser({ ...showPinModal, pin: newPin });
      setNewPin('');
      setShowPinModal(null);
    }
  };

  return (
    <div className="animate-in pb-20">
      <div className="flex items-center justify-between mb-8 px-1">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none">Equipo</h2>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 text-white p-4 rounded-full shadow-lg shadow-indigo-100 active:scale-95 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
        </button>
      </div>

      {users.length === 0 ? (
        <div className="text-center py-12 bg-slate-100 rounded-[2.5rem] border border-slate-200 border-dashed">
          <p className="text-sm font-bold text-slate-400 mb-2">No se encontraron usuarios.</p>
          <button onClick={onRefresh} className="px-4 py-2 bg-white text-indigo-600 rounded-full text-xs font-black shadow-sm border border-slate-200">Probar Cargar Nuevamente</button>
        </div>
      ) : (
        <div className="space-y-4">
          {users.sort((a, b) => (b.role === 'ADMIN' ? 1 : 0) - (a.role === 'ADMIN' ? 1 : 0)).map((user) => (
            <div key={user.nombre} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center justify-between animate-in">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-black ${user.activo ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'
                  }`}>
                  {user.nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-black text-slate-900 leading-none mb-1.5">{user.nombre}</p>
                  {user.telefono && (
                    <p className="text-[10px] font-bold text-slate-400 mb-1.5">{user.telefono}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${user.activo ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${user.activo ? 'text-emerald-600' : 'text-red-500'}`}>
                      {user.activo ? 'Activo' : 'Bloqueado'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowPinModal(user)}
                  className="px-4 py-2 flex items-center gap-2 bg-slate-50 text-slate-500 rounded-xl border border-slate-200 font-bold text-[10px] uppercase tracking-wider hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                  Clave
                </button>
                <button
                  disabled={user.role === 'ADMIN'}
                  onClick={() => onUpdateUser({ ...user, activo: !user.activo })}
                  className={`px-4 py-2 flex items-center gap-2 rounded-xl border font-bold text-[10px] uppercase tracking-wider transition-all 
                  ${user.role === 'ADMIN' ? 'opacity-30 cursor-not-allowed bg-slate-50 border-slate-200 text-slate-400' :
                      user.activo ? 'bg-red-50 text-red-600 border-red-100 hover:bg-red-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'
                    }`}
                >
                  {user.role === 'ADMIN' ? (
                    <span>Admin</span>
                  ) : user.activo ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                      Bloquear
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                      Activar
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in">
          <form onSubmit={handleAddUser} className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl border border-white/20">
            <h3 className="text-2xl font-black text-slate-900 mb-6 tracking-tight">Nuevo Vendedor</h3>
            <div className="space-y-4 mb-8">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Nombre Completo</label>
                <input
                  autoFocus
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-50 outline-none font-bold"
                  placeholder="Ej: Roberto Gomez"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Usuario (ID)</label>
                  <input
                    type="text"
                    value={newUsername}
                    onChange={e => setNewUsername(e.target.value.toUpperCase())}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-50 outline-none font-black uppercase"
                    placeholder="Ej: GOMEZR"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Contraseña</label>
                  <input
                    type="text"
                    value={newPin}
                    onChange={e => setNewPin(e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-50 outline-none font-bold"
                    placeholder="Clave"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Teléfono</label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={e => setNewPhone(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-50 outline-none font-bold"
                  placeholder="Ej: 3555 123456"
                />
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <button className="w-full bg-indigo-600 text-white py-5 rounded-full font-black text-[11px] uppercase tracking-[0.2em] shadow-lg shadow-indigo-100 active:scale-95 transition-all">GUARDAR VENDEDOR</button>
              <button type="button" onClick={() => setShowAddModal(false)} className="w-full bg-slate-100 text-slate-400 py-4 rounded-full font-black text-[11px] uppercase tracking-[0.2em] active:scale-95 transition-all">CANCELAR</button>
            </div>
          </form>
        </div>
      )}

      {showPinModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in">
          <form onSubmit={handlePinReset} className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl border border-white/20 text-center">
            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-indigo-100">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Cambiar contraseña</h3>
            <p className="text-slate-500 text-sm font-medium mb-8">Asignar nueva clave para <br /><strong className="text-slate-900">{showPinModal.nombre}</strong></p>
            <input
              autoFocus
              type="text"
              value={newPin}
              onChange={e => setNewPin(e.target.value)}
              className="w-full p-5 bg-slate-50 border border-slate-100 rounded-full focus:ring-4 focus:ring-indigo-50 outline-none font-medium text-center text-xl mb-8 placeholder:font-normal placeholder:text-slate-400"
              placeholder="Nueva contraseña"
            />
            <div className="flex flex-col gap-3">
              <button className="w-full bg-slate-900 text-white py-5 rounded-full font-black text-[11px] uppercase tracking-[0.2em] active:scale-95 transition-all shadow-lg">ACTUALIZAR CONTRASEÑA</button>
              <button type="button" onClick={() => setShowPinModal(null)} className="w-full bg-slate-100 text-slate-400 py-4 rounded-full font-black text-[11px] uppercase tracking-[0.2em] active:scale-95 transition-all">CANCELAR</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default UserManagementView;
