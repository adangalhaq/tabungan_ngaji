import { useState, FormEvent } from 'react';
import { useAppStore } from '../store/AppContext';
import { formatRupiah, formatDate } from '../lib/utils';
import { motion } from 'motion/react';
import { Search, UserPlus, Phone, MapPin, X, Pencil, Trash2, Key, Download, Upload } from 'lucide-react';
import { Member } from '../types';
import * as XLSX from 'xlsx';

export default function MembersView() {
  const { members, getMemberBalance, addMember, updateMember, deleteMember } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<{id: string, name: string} | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pin, setPin] = useState('');

  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.phone.includes(searchTerm)
  );

  const openAddModal = () => {
    setEditId(null);
    setName('');
    setPhone('');
    setAddress('');
    setPin('123456'); // Default PIN
    setIsAdding(true);
  };

  const openEditModal = (member: Member) => {
    setEditId(member.id);
    setName(member.name);
    setPhone(member.phone);
    setAddress(member.address);
    setPin(member.pin || '');
    setIsAdding(true);
  };

  const handleDelete = (id: string, name: string) => {
    setMemberToDelete({ id, name });
  };

  const confirmDelete = () => {
    if (memberToDelete) {
      deleteMember(memberToDelete.id);
      setMemberToDelete(null);
    }
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    if (editId) {
      updateMember(editId, {
        name,
        phone,
        address,
        pin
      });
    } else {
      addMember({
        name,
        phone,
        address,
        joinedDate: new Date().toISOString(),
        pin: pin || '123456'
      });
    }
    
    // reset
    setName('');
    setPhone('');
    setAddress('');
    setPin('');
    setEditId(null);
    setIsAdding(false);
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'Nama Lengkap': 'John Doe',
        'No. Handphone': '081234567890',
        'Alamat': 'Jl. Kebenaran No 1',
        'PIN': '123456'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template Anggota');
    
    worksheet['!cols'] = [ { wch: 20 }, { wch: 15 }, { wch: 30 }, { wch: 10 } ];

    XLSX.writeFile(workbook, 'Template_Upload_Anggota.xlsx');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<any>(worksheet);

        let successCount = 0;
        for (const row of jsonData) {
          const rawName = row['Nama Lengkap'] || row['Nama'] || row['name'];
          if (!rawName) continue;

          const name = String(rawName).trim();
          const phone = row['No. Handphone'] || row['No_HP'] || row['phone'] || '';
          const address = row['Alamat'] || row['address'] || '';
          const pin = row['PIN'] || row['pin'] || '123456';

          await addMember({
            name,
            phone: String(phone),
            address: String(address),
            joinedDate: new Date().toISOString(),
            pin: String(pin)
          });
          successCount++;
        }

        alert(`Berhasil mengunggah ${successCount} anggota!`);
        e.target.value = '';
      } catch (error) {
        console.error('Error parsing Excel:', error);
        alert('Gagal membaca file Excel. Pastikan format sesuai dengan template.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-4 space-y-4"
    >
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-neutral-100">
        <div>
          <h2 className="text-lg font-bold text-neutral-800">Daftar Anggota</h2>
          <p className="text-xs text-neutral-500">Total {members.length} anggota</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-xl flex items-center justify-center transition-colors"
        >
          <UserPlus size={20} />
        </button>
      </div>

      <div className="flex gap-2">
        <button 
          onClick={handleDownloadTemplate}
          className="flex-1 bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50 py-2.5 rounded-xl text-sm font-semibold flex justify-center items-center gap-2 shadow-sm transition-colors"
        >
          <Download size={16} /> Template
        </button>

        <label className="flex-1 bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 py-2.5 rounded-xl text-sm font-bold flex justify-center items-center gap-2 cursor-pointer shadow-sm transition-colors">
          <Upload size={16} /> Upload Excel
          <input 
            type="file" 
            accept=".xlsx, .xls"
            className="hidden"
            onChange={handleFileUpload}
          />
        </label>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
        <input 
          type="text"
          placeholder="Cari nama atau no telepon..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white border border-neutral-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-shadow"
        />
      </div>

      <div className="space-y-3">
        {filteredMembers.map(member => (
          <div key={member.id} className="bg-white border border-neutral-100 rounded-2xl p-4 shadow-sm flex flex-col gap-3 group relative overflow-hidden">
            
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-100 text-emerald-700 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-neutral-800 pr-16">{member.name}</h3>
                  <div className="text-xs text-neutral-500 mt-0.5 flex items-center gap-1">
                    Bergabung {formatDate(member.joinedDate)}
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <span className="text-[10px] text-neutral-500 uppercase font-semibold">Total Tabungan</span>
                <p className="font-bold text-emerald-600">{formatRupiah(getMemberBalance(member.id))}</p>
              </div>
            </div>
            
            <div className="flex justify-between items-center pt-3 border-t border-neutral-100">
              <div className="flex flex-wrap gap-4 text-xs text-neutral-600">
                {member.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone size={14} className="text-neutral-400" />
                    {member.phone}
                  </div>
                )}
                {member.address && (
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-neutral-400" />
                    <span className="truncate max-w-[150px]">{member.address}</span>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2 opacity-100">
                <button 
                  onClick={() => openEditModal(member)}
                  className="p-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 rounded-lg transition-colors border border-neutral-200"
                >
                  <Pencil size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(member.id, member.name)}
                  className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors border border-rose-100"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredMembers.length === 0 && (
          <div className="text-center py-8 text-neutral-500 text-sm bg-white rounded-2xl border border-neutral-100">
            Tidak ada anggota ditemukan.
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      {isAdding && (
        <div className="fixed inset-0 bg-neutral-900/50 z-50 flex items-end justify-center sm:items-center">
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="bg-white w-full max-w-md max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6 shrink-0">
              <h3 className="text-lg font-bold text-neutral-800">{editId ? 'Edit Anggota' : 'Tambah Anggota Baru'}</h3>
              <button onClick={() => setIsAdding(false)} className="text-neutral-400 hover:text-neutral-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="space-y-4 overflow-y-auto pr-2 pb-2 -mr-2 shrink">
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 flex gap-3 items-center mb-4">
                <div className="bg-emerald-200 text-emerald-800 p-2 rounded-full">
                  <Key size={18} />
                </div>
                <div className="text-xs text-emerald-800">
                  <p className="font-semibold mb-0.5">Akun Login Anggota</p>
                  <p>Username otomatis menggunakan <span className="font-bold">Nama Lengkap</span></p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Nama Lengkap *</label>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full border border-neutral-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  placeholder="Masukkan nama"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">No. Handphone</label>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full border border-neutral-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  placeholder="08xxxxxxxx"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Alamat</label>
                <textarea 
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full border border-neutral-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  placeholder="Alamat lengkap"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">PIN / Password *</label>
                <input 
                  type="text" 
                  required
                  value={pin}
                  onChange={e => setPin(e.target.value)}
                  className="w-full border border-neutral-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-mono"
                  placeholder="123456"
                />
              </div>
              
              <button 
                type="submit"
                className="w-full bg-emerald-600 text-white font-bold py-3.5 rounded-xl mt-6 active:scale-[0.98] transition-transform"
              >
                {editId ? 'Simpan Perubahan' : 'Simpan Anggota'}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {memberToDelete && (
        <div className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl"
          >
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-4 mx-auto">
              <Trash2 size={24} />
            </div>
            <h3 className="text-xl font-bold text-center text-neutral-800 mb-2">Hapus Anggota</h3>
            <p className="text-center text-neutral-600 mb-6">
              Apakah Anda yakin ingin menghapus <strong>{memberToDelete.name}</strong>? Semua data transaksi anggota ini juga akan terhapus.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setMemberToDelete(null)}
                className="flex-1 bg-neutral-100 text-neutral-700 font-bold py-3 rounded-xl active:scale-[0.98] transition-transform"
              >
                Batal
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 bg-rose-600 text-white font-bold py-3 rounded-xl active:scale-[0.98] transition-transform"
              >
                Hapus
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
