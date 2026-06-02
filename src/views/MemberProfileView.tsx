import { useState, useEffect, useRef, FormEvent } from 'react';
import { useAppStore } from '../store/AppContext';
import { motion } from 'motion/react';
import { User, Phone, MapPin, Lock, Save, Camera } from 'lucide-react';

export default function MemberProfileView() {
  const { currentUser, members, updateMember } = useAppStore();
  const memberId = currentUser?.memberId;
  const member = members.find(m => m.id === memberId);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pin, setPin] = useState('');
  const [avatarBase64, setAvatarBase64] = useState('');

  const [isSaved, setIsSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (member) {
      setName(member.name);
      setPhone(member.phone);
      setAddress(member.address);
      setPin(member.pin || '');
      setAvatarBase64(member.avatar || '');
    }
  }, [member]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        alert('File terlalu besar. Maksimal 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!memberId) return;

    updateMember(memberId, {
      name,
      phone,
      address,
      pin,
      avatar: avatarBase64
    });
    
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  if (!member) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-4 space-y-4 pt-6"
    >
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100 flex flex-col items-center justify-center text-center mb-4 relative">
        <div className="relative">
          <div className="w-24 h-24 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-3xl font-bold mb-3 shadow-inner overflow-hidden border-4 border-white">
            {avatarBase64 ? (
              <img src={avatarBase64} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              member.name.charAt(0).toUpperCase()
            )}
          </div>
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-3 right-0 bg-emerald-600 text-white p-2 rounded-full shadow-md hover:bg-emerald-700 transition-colors"
          >
            <Camera size={16} />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
        </div>
        <h2 className="text-lg font-bold text-neutral-800 mt-2">{member.name}</h2>
        <p className="text-xs text-neutral-500">Anggota aktif</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl shadow-sm border border-neutral-100 space-y-4">
        <h3 className="font-semibold text-neutral-800 mb-2 border-b border-neutral-100 pb-2 pl-1">Informasi Pribadi</h3>
        
        <div>
          <label className="block text-xs font-medium text-neutral-500 mb-1 ml-1 flex items-center gap-1">
            <User size={12} /> Nama Lengkap
          </label>
          <input 
            type="text" 
            required
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full border border-neutral-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-neutral-50"
          />
        </div>
        
        <div>
          <label className="block text-xs font-medium text-neutral-500 mb-1 ml-1 flex items-center gap-1">
            <Phone size={12} /> No. Handphone
          </label>
          <input 
            type="tel" 
            value={phone}
            onChange={e => setPhone(e.target.value)}
            className="w-full border border-neutral-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-neutral-50"
          />
        </div>
        
        <div>
          <label className="block text-xs font-medium text-neutral-500 mb-1 ml-1 flex items-center gap-1">
            <MapPin size={12} /> Alamat
          </label>
          <textarea 
            value={address}
            onChange={e => setAddress(e.target.value)}
            className="w-full border border-neutral-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-neutral-50"
            rows={2}
          />
        </div>

        <h3 className="font-semibold text-neutral-800 mt-6 mb-2 border-b border-neutral-100 pb-2 pl-1">Keamanan</h3>
        
        <div>
          <label className="block text-xs font-medium text-neutral-500 mb-1 ml-1 flex items-center gap-1">
            <Lock size={12} /> PIN Tabungan
          </label>
          <input 
            type="password" 
            required
            value={pin}
            onChange={e => setPin(e.target.value)}
            className="w-full border border-neutral-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-neutral-50"
            placeholder="Ganti PIN"
          />
        </div>

        <button 
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl mt-6 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm"
        >
          {isSaved ? (
            <>Disimpan ✔</>
          ) : (
            <><Save size={18} /> Simpan Profil</>
          )}
        </button>
      </form>
      <div className="h-4"></div>
    </motion.div>
  );
}
