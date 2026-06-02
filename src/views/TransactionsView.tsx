import { useState, FormEvent } from 'react';
import { useAppStore } from '../store/AppContext';
import { formatRupiah, formatDate } from '../lib/utils';
import { motion } from 'motion/react';
import { Plus, ArrowDownRight, ArrowUpRight, Search } from 'lucide-react';
import { TransactionType } from '../types';

export default function TransactionsView() {
  const { transactions, members, addTransaction, getMemberBalance } = useAppStore();
  const [activeTab, setActiveTab] = useState<'ALL' | 'DEPOSIT' | 'WITHDRAWAL'>('ALL');
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [memberId, setMemberId] = useState('');
  const [type, setType] = useState<TransactionType>('DEPOSIT');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');

  const currentBalance = memberId ? getMemberBalance(memberId) : 0;
  const numAmount = Number(amount) || 0;
  const newBalance = type === 'DEPOSIT' ? currentBalance + numAmount : currentBalance - numAmount;

  const filteredTransactions = transactions.filter(t => 
    activeTab === 'ALL' ? true : t.type === activeTab
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!memberId || !amount || isNaN(Number(amount))) return;

    addTransaction({
      memberId,
      type,
      amount: Number(amount),
      notes,
      date: new Date(date).toISOString()
    });

    // Reset
    setIsAdding(false);
    setDate(new Date().toISOString().split('T')[0]);
    setMemberId('');
    setAmount('');
    setNotes('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-4 space-y-4"
    >
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-neutral-100">
        <h2 className="text-lg font-bold text-neutral-800">Riwayat Transaksi</h2>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl flex items-center justify-center transition-colors text-sm font-semibold gap-1"
        >
          <Plus size={18} />
          Catat
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 bg-white p-1 rounded-xl shadow-sm border border-neutral-100">
        <button 
          onClick={() => setActiveTab('ALL')}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === 'ALL' ? 'bg-emerald-50 text-emerald-700' : 'text-neutral-500'}`}
        >
          Semua
        </button>
        <button 
          onClick={() => setActiveTab('DEPOSIT')}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === 'DEPOSIT' ? 'bg-emerald-50 text-emerald-700' : 'text-neutral-500'}`}
        >
          Setoran
        </button>
        <button 
          onClick={() => setActiveTab('WITHDRAWAL')}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === 'WITHDRAWAL' ? 'bg-emerald-50 text-emerald-700' : 'text-neutral-500'}`}
        >
          Penarikan
        </button>
      </div>

      <div className="space-y-3">
        {filteredTransactions.map((t) => {
          const member = members.find(m => m.id === t.memberId);
          const isDeposit = t.type === 'DEPOSIT';
          
          return (
            <div key={t.id} className="bg-white border border-neutral-100 rounded-2xl p-4 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-full ${isDeposit ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                  {isDeposit ? <ArrowDownRight size={20} /> : <ArrowUpRight size={20} />}
                </div>
                <div>
                  <p className="font-semibold text-neutral-800">{member?.name || 'Unknown'}</p>
                  <p className="text-neutral-500 text-xs mt-0.5">{formatDate(t.date)}</p>
                  <p className="text-neutral-400 text-[10px] mt-1">{t.notes || t.type}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-bold ${isDeposit ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {isDeposit ? '+' : '-'}{formatRupiah(t.amount)}
                </p>
              </div>
            </div>
          );
        })}

        {filteredTransactions.length === 0 && (
          <div className="text-center py-10 text-neutral-500 text-sm bg-white rounded-2xl border border-neutral-100">
            Tidak ada transaksi ditemukan.
          </div>
        )}
      </div>

      {/* Add Transaction Form Modal */}
      {isAdding && (
        <div className="fixed inset-0 bg-neutral-900/50 z-50 flex items-end justify-center sm:items-center">
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="flex justify-between items-center p-6 border-b border-neutral-100">
              <h3 className="text-lg font-bold text-neutral-800">Catat Transaksi</h3>
              <button onClick={() => setIsAdding(false)} className="text-neutral-400 hover:text-neutral-600">
                ×
              </button>
            </div>
            
            <div className="overflow-y-auto p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Type toggle */}
                <div className="flex bg-neutral-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setType('DEPOSIT')}
                    className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${type === 'DEPOSIT' ? 'bg-white text-emerald-600 shadow-sm' : 'text-neutral-500'}`}
                  >
                    Setoran
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('WITHDRAWAL')}
                    className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${type === 'WITHDRAWAL' ? 'bg-white text-rose-600 shadow-sm' : 'text-neutral-500'}`}
                  >
                    Penarikan
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Tanggal Transaksi *</label>
                  <input 
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full border border-neutral-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Anggota *</label>
                  <select 
                    required
                    value={memberId}
                    onChange={(e) => setMemberId(e.target.value)}
                    className="w-full border border-neutral-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    <option value="" disabled>Pilih Anggota</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Nominal (Rp) *</label>
                  <input 
                    type="number" 
                    required
                    min="1000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full border border-neutral-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Contoh: 50000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Keterangan</label>
                  <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full border border-neutral-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Catatan transaksi..."
                    rows={2}
                  />
                </div>

                {memberId && (
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 flex flex-col gap-2 shadow-inner">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-neutral-500">Saldo Sebelum</span>
                      <span className="font-medium text-neutral-700">{formatRupiah(currentBalance)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-neutral-500">Nominal Transaksi</span>
                      <span className={`font-medium ${type === 'DEPOSIT' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {type === 'DEPOSIT' ? '+' : '-'}{formatRupiah(numAmount)}
                      </span>
                    </div>
                    <div className="border-t border-neutral-200 pt-2 flex justify-between items-center bg-white p-2 rounded-lg mt-1 border">
                      <span className="text-neutral-700 font-semibold text-xs">Saldo Sesudah</span>
                      <span className={`font-bold ${newBalance < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {formatRupiah(newBalance)}
                      </span>
                    </div>
                  </div>
                )}
                
                <button 
                  type="submit"
                  className="w-full bg-emerald-600 text-white font-bold py-3.5 rounded-xl mt-6 active:scale-[0.98] transition-transform"
                >
                  Simpan Transaksi
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
