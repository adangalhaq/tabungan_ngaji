import { useState, useRef } from 'react';
import { useAppStore } from '../store/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Save, Image as ImageIcon, Shield, AlertTriangle } from 'lucide-react';

export default function SettingsView() {
  const { settings, updateSettings, resetData } = useAppStore();
  const [adminUsername, setAdminUsername] = useState(settings.adminUsername);
  const [adminPin, setAdminPin] = useState(settings.adminPin);
  const [appName, setAppName] = useState(settings.appName || 'SI Tabungan');
  const [organizationName, setOrganizationName] = useState(settings.organizationName || 'Majelis Taklim Darul Ilmi');
  const [logoBase64, setLogoBase64] = useState(settings.appLogo || '');
  const [isSaved, setIsSaved] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        alert('File terlalu besar. Maksimal 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogoBase64('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      adminUsername,
      adminPin,
      appLogo: logoBase64,
      appName: appName,
      organizationName: organizationName,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleResetData = async () => {
    await resetData();
    setShowResetConfirm(false);
    alert('Seluruh data anggota dan transaksi berhasil dihapus.');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-4 space-y-4"
    >
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-neutral-100 mb-2">
        <h2 className="text-lg font-bold text-neutral-800">Pengaturan Sistem</h2>
        <p className="text-xs text-neutral-500">Konfigurasi admin dan tampilan</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* App Info Section */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-neutral-100">
          <h3 className="font-semibold text-neutral-800 mb-4 pb-2 border-b border-neutral-100 flex items-center gap-2 pl-1">
            <ImageIcon size={18} className="text-emerald-600" /> Informasi & Logo Aplikasi
          </h3>

          <div className="mb-4">
            <label className="block text-xs font-medium text-neutral-500 mb-1 ml-1">
              Nama Aplikasi
            </label>
            <input 
              type="text" 
              required
              value={appName}
              onChange={e => setAppName(e.target.value)}
              className="w-full border border-neutral-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-neutral-50"
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs font-medium text-neutral-500 mb-1 ml-1">
              Nama Organisasi (misal: Majelis Taklim)
            </label>
            <input 
              type="text" 
              required
              value={organizationName}
              onChange={e => setOrganizationName(e.target.value)}
              className="w-full border border-neutral-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-neutral-50"
            />
          </div>
          
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="w-24 h-24 bg-neutral-100 rounded-2xl flex items-center justify-center border-2 border-dashed border-neutral-300 overflow-hidden relative">
              {logoBase64 ? (
                <img src={logoBase64} alt="Logo" className="w-full h-full object-contain bg-white" />
              ) : (
                <span className="text-xs font-semibold text-neutral-400">Tidak ada</span>
              )}
            </div>
            
            <div className="flex gap-2 w-full max-w-[200px]">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 bg-emerald-50 text-emerald-700 text-xs font-bold py-2 px-3 rounded-xl transition-colors hover:bg-emerald-100"
              >
                Pilih Foto
              </button>
              {logoBase64 && (
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="bg-rose-50 text-rose-700 text-xs font-bold py-2 px-3 rounded-xl transition-colors hover:bg-rose-100"
                >
                  Hapus
                </button>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>
        </div>

        {/* Admin Account Section */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-neutral-100 space-y-4">
          <h3 className="font-semibold text-neutral-800 mb-2 pb-2 border-b border-neutral-100 flex items-center gap-2 pl-1">
            <Shield size={18} className="text-emerald-600" /> Akun Administrator
          </h3>
          
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1 ml-1">
              Username Admin
            </label>
            <input 
              type="text" 
              required
              value={adminUsername}
              onChange={e => setAdminUsername(e.target.value)}
              className="w-full border border-neutral-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-neutral-50"
            />
          </div>
          
          <div>
            <label className="block text-xs font-medium text-neutral-500 mb-1 ml-1">
              PIN / Password Admin
            </label>
            <input 
              type="password" 
              required
              value={adminPin}
              onChange={e => setAdminPin(e.target.value)}
              className="w-full border border-neutral-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-neutral-50 font-mono"
            />
          </div>
        </div>

        <button 
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm"
        >
          {isSaved ? (
            <>Tersimpan ✔</>
          ) : (
            <><Save size={18} /> Simpan Pengaturan</>
          )}
        </button>
      </form>

      {/* Danger Zone */}
      <div className="bg-rose-50 p-5 rounded-2xl border border-rose-100 space-y-3 mt-8">
        <h3 className="font-bold text-rose-800 flex items-center gap-2">
          <AlertTriangle size={18} /> Zona Berbahaya
        </h3>
        <p className="text-xs text-rose-600">
          Tindakan ini akan menghapus seluruh data anggota dan riwayat transaksi secara permanen. Data yang sudah dihapus tidak dapat dikembalikan.
        </p>
        <button 
          onClick={() => setShowResetConfirm(true)}
          className="w-full bg-white border border-rose-200 text-rose-600 hover:bg-rose-100 font-bold py-3 rounded-xl transition-colors shadow-sm text-sm"
        >
          Kosongkan Semua Data
        </button>
      </div>
      
      {/* Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetConfirm && (
          <div className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl"
            >
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-4 mx-auto">
                <AlertTriangle size={24} />
              </div>
              <h3 className="text-xl font-bold text-center text-neutral-800 mb-2">Peringatan!</h3>
              <p className="text-center text-neutral-600 text-sm mb-6">
                Apakah Anda benar-benar yakin ingin menghapus <strong>seluruh anggota dan transaksi</strong>? Tindakan ini tidak bisa dibatalkan.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 bg-neutral-100 text-neutral-700 font-bold py-3 rounded-xl active:scale-[0.98] transition-transform"
                >
                  Batal
                </button>
                <button 
                  onClick={handleResetData}
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 rounded-xl active:scale-[0.98] transition-transform"
                >
                  Hapus
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="h-10"></div>
    </motion.div>
  );
}
