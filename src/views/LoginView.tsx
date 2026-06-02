import { useState, FormEvent } from 'react';
import { useAppStore } from '../store/AppContext';
import { motion } from 'motion/react';
import { Lock, User, Loader2 } from 'lucide-react';

export default function LoginView() {
  const { members, login, settings, isLoading, errorMsg } = useAppStore();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    // Admin login
    if (userId.toLowerCase() === settings.adminUsername.toLowerCase() && password === settings.adminPin) {
      login({
        id: 'admin',
        role: 'ADMIN',
        name: 'Administrator'
      });
      return;
    }

    // Member login (using name or id)
    const member = members.find(m => 
      (m.name.toLowerCase() === userId.toLowerCase() || m.id === userId) && m.pin === password
    );

    if (member) {
      login({
        id: `user-${member.id}`,
        role: 'MEMBER',
        name: member.name,
        memberId: member.id
      });
      return;
    }

    setError('ID/Nama atau Password/PIN salah. (Cek kembali username / PIN Anda)');
  };

  if (isLoading) {
    return (
      <div className="flex flex-col h-screen bg-emerald-700 text-white items-center justify-center p-6">
        <Loader2 className="w-12 h-12 animate-spin text-emerald-200" />
        <p className="mt-4 font-medium text-emerald-100">Memuat Sistem...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="flex flex-col h-screen bg-emerald-700 text-white items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white text-neutral-800 rounded-3xl p-8 shadow-2xl max-w-sm w-full"
        >
          <div className="bg-rose-100 text-rose-700 p-4 rounded-xl mb-4 font-medium text-sm">
            {errorMsg}
          </div>
          <p className="text-sm text-neutral-600 mb-6">
            Pastikan Anda sudah menjalankan script <code>supabase-setup.sql</code> di SQL Editor Dashboard Supabase Anda.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all"
          >
            Coba Lagi
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-emerald-700 text-white items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm bg-white text-neutral-800 rounded-3xl p-8 shadow-2xl"
      >
        <div className="text-center mb-8 flex flex-col items-center">
          {settings.appLogo ? (
            <img src={settings.appLogo} alt="Logo" className="h-20 object-contain mb-4 rounded-xl" />
          ) : (
             <div className="h-20 w-20 bg-emerald-100 rounded-xl mb-4 flex items-center justify-center text-emerald-600 font-bold text-2xl shadow-inner">SI</div>
          )}
          <h1 className="text-2xl font-bold text-emerald-800 mb-1">{settings.appName || 'SI Tabungan'}</h1>
          <p className="text-sm text-neutral-500">Majelis Taklim Darul Ilmi</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {error && (
            <div className="bg-rose-50 text-rose-600 text-xs p-3 rounded-lg border border-rose-100">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-xs font-semibold text-neutral-500 uppercase mb-1.5 pl-1">ID / Nama Pengguna</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
              <input 
                type="text" 
                required
                value={userId}
                onChange={e => setUserId(e.target.value)}
                className="w-full border border-neutral-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="admin atau nama anggota"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-neutral-500 uppercase mb-1.5 pl-1">Password / PIN</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full border border-neutral-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="••••••"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl mt-4 transition-colors shadow-md"
          >
            Masuk
          </button>
        </form>
      </motion.div>
      <div className="mt-8 text-emerald-200 text-xs text-center opacity-80">
        <p>Login Admin: {settings.adminUsername} / (PIN Anda)</p>
        <p>Login Anggota: (nama anggota) / (PIN Anda)</p>
      </div>
    </div>
  );
}
