import { Users, WalletCards, ArrowUpRight, ArrowDownRight, ArrowLeftRight } from 'lucide-react';
import { useAppStore } from '../store/AppContext';
import { formatRupiah, formatDate } from '../lib/utils';
import { motion } from 'motion/react';

interface DashboardViewProps {
  onNavigate: (tab: 'home' | 'members' | 'transactions' | 'reports') => void;
}

export default function DashboardView({ onNavigate }: DashboardViewProps) {
  const { members, transactions, getTotalBalance } = useAppStore();

  const totalBalance = getTotalBalance();
  const recentTransactions = transactions.slice(0, 5); // top 5 most recent
  
  // Calculate this month's stats
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const thisMonthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });
  
  const incomeThisMonth = thisMonthTransactions
    .filter(t => t.type === 'DEPOSIT')
    .reduce((acc, t) => acc + t.amount, 0);

  const expenseThisMonth = thisMonthTransactions
    .filter(t => t.type === 'WITHDRAWAL')
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="p-4 space-y-6"
    >
      {/* Balance Card */}
      <div className="bg-gradient-to-br from-emerald-600 to-teal-800 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-20">
          <WalletCards size={80} />
        </div>
        <p className="text-emerald-100 text-sm font-medium mb-1">Total Saldo Kas</p>
        <h2 className="text-3xl font-bold tracking-tight mb-4">{formatRupiah(totalBalance)}</h2>
        
        <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-emerald-500/30">
          <div className="flex flex-col">
            <span className="text-emerald-100 text-xs mb-1 flex items-center">
              <ArrowDownRight size={14} className="mr-1 text-emerald-300" />
              Pemasukan Bulan Ini
            </span>
            <span className="font-semibold text-sm">{formatRupiah(incomeThisMonth)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-emerald-100 text-xs mb-1 flex items-center">
              <ArrowUpRight size={14} className="mr-1 text-rose-300" />
              Pengeluaran Bulan Ini
            </span>
            <span className="font-semibold text-sm">{formatRupiah(expenseThisMonth)}</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => onNavigate('transactions')}
          className="bg-white p-4 rounded-2xl shadow-sm border border-neutral-100 flex flex-col items-center justify-center text-center hover:bg-neutral-50 active:scale-95 transition-all"
        >
          <div className="bg-emerald-100 text-emerald-700 p-3 rounded-full mb-2">
            <ArrowLeftRight size={24} />
          </div>
          <span className="text-sm font-semibold text-neutral-800">Catat Transaksi</span>
        </button>
        <button 
          onClick={() => onNavigate('members')}
          className="bg-white p-4 rounded-2xl shadow-sm border border-neutral-100 flex flex-col items-center justify-center text-center hover:bg-neutral-50 active:scale-95 transition-all"
        >
          <div className="bg-blue-100 text-blue-700 p-3 rounded-full mb-2">
            <Users size={24} />
          </div>
          <span className="text-sm font-semibold text-neutral-800">Data Anggota</span>
          <span className="text-xs text-neutral-500 mt-1">{members.length} Orang</span>
        </button>
      </div>

      {/* Recent Transactions List */}
      <div>
        <div className="flex justify-between items-end mb-4">
          <h3 className="font-bold text-neutral-800 text-lg">Transaksi Terakhir</h3>
          <button 
            onClick={() => onNavigate('transactions')}
            className="text-emerald-600 text-sm font-medium hover:underline"
          >
            Lihat Semua
          </button>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden">
          {recentTransactions.length === 0 ? (
            <div className="p-8 text-center text-neutral-500 text-sm">Belum ada transaksi.</div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {recentTransactions.map((t) => {
                const member = members.find(m => m.id === t.memberId);
                const isDeposit = t.type === 'DEPOSIT';
                
                return (
                  <div key={t.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${isDeposit ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                        {isDeposit ? <ArrowDownRight size={18} /> : <ArrowUpRight size={18} />}
                      </div>
                      <div>
                        <p className="font-medium text-neutral-800 text-sm">{member?.name || 'Unknown'}</p>
                        <p className="text-neutral-500 text-xs">{formatDate(t.date)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold text-sm ${isDeposit ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {isDeposit ? '+' : '-'}{formatRupiah(t.amount)}
                      </p>
                      <p className="text-neutral-400 text-[10px] uppercase">{t.notes || t.type}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <div className="h-4"></div>
    </motion.div>
  );
}
