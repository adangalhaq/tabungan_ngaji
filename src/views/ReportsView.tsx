import { useAppStore } from '../store/AppContext';
import { formatRupiah } from '../lib/utils';
import { motion } from 'motion/react';
import { format, parseISO, isToday, isThisWeek, isThisMonth } from 'date-fns';
import { id } from 'date-fns/locale';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import * as XLSX from 'xlsx';

export default function ReportsView() {
  const { transactions, members, settings } = useAppStore();

  // Aggregate monthly data for the chart
  const monthlyData = transactions.reduce((acc, t) => {
    const monthKey = format(parseISO(t.date), 'MMM yyyy', { locale: id });
    if (!acc[monthKey]) {
      acc[monthKey] = { name: monthKey, deposit: 0, withdrawal: 0 };
    }
    if (t.type === 'DEPOSIT') acc[monthKey].deposit += t.amount;
    if (t.type === 'WITHDRAWAL') acc[monthKey].withdrawal += t.amount;
    return acc;
  }, {} as Record<string, { name: string; deposit: number; withdrawal: number; }>);

  // Convert to array and reverse to chronological order roughly
  let chartData = Object.values(monthlyData).reverse();

  // Summaries
  const todayTransactions = transactions.filter(t => isToday(parseISO(t.date)));
  const thisWeekTransactions = transactions.filter(t => isThisWeek(parseISO(t.date), { weekStartsOn: 1 }));
  const thisMonthTransactions = transactions.filter(t => isThisMonth(parseISO(t.date)));

  const sumTransactions = (txns: typeof transactions) => {
    return {
      deposit: txns.filter(t => t.type === 'DEPOSIT').reduce((acc, t) => acc + t.amount, 0),
      withdrawal: txns.filter(t => t.type === 'WITHDRAWAL').reduce((acc, t) => acc + t.amount, 0)
    };
  };

  const todaySummary = sumTransactions(todayTransactions);
  const thisWeekSummary = sumTransactions(thisWeekTransactions);
  const thisMonthSummary = sumTransactions(thisMonthTransactions);

  const totalDeposit = transactions.filter(t => t.type === 'DEPOSIT').reduce((acc, t) => acc + t.amount, 0);
  const totalWithdrawal = transactions.filter(t => t.type === 'WITHDRAWAL').reduce((acc, t) => acc + t.amount, 0);

  const handleExport = () => {
    const dataRow = transactions.map(t => {
      const member = members.find(m => m.id === t.memberId);
      const type = t.type === 'DEPOSIT' ? 'Setoran' : 'Penarikan';
      const date = new Date(t.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
      
      return {
        'ID Transaksi': t.id,
        'Tanggal': date,
        'Nama Anggota': member?.name || 'Unknown',
        'Jenis Transaksi': type,
        'Nominal': t.amount,
        'Keterangan': t.notes || '-'
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(dataRow);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Riwayat Transaksi');
    
    // Calculate column widths
    const max_width = dataRow.reduce((w, r) => Math.max(w, r['Nama Anggota'].length), 10);
    worksheet['!cols'] = [ { wch: 15 }, { wch: 15 }, { wch: max_width }, { wch: 15 }, { wch: 15 }, { wch: 20 } ];

    XLSX.writeFile(workbook, `Laporan_Tabungan_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-4 space-y-6"
    >
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-neutral-100">
        <h2 className="text-lg font-bold text-neutral-800 mb-1">Laporan Keuangan</h2>
        <p className="text-xs text-neutral-500">Ringkasan aktivitas tabungan {settings.organizationName || 'Majelis Taklim'}</p>
      </div>

      <div className="space-y-4">
        {/* Hari Ini */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-neutral-100">
          <h3 className="text-sm font-bold text-neutral-800 mb-3">Hari Ini</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-50">
              <p className="text-xs font-medium text-emerald-800 mb-1">Setoran</p>
              <p className="text-sm font-bold text-emerald-600">{formatRupiah(todaySummary.deposit)}</p>
            </div>
            <div className="bg-rose-50/50 p-3 rounded-xl border border-rose-50">
              <p className="text-xs font-medium text-rose-800 mb-1">Penarikan</p>
              <p className="text-sm font-bold text-rose-600">{formatRupiah(todaySummary.withdrawal)}</p>
            </div>
          </div>
        </div>

        {/* Minggu Ini */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-neutral-100">
          <h3 className="text-sm font-bold text-neutral-800 mb-3">Minggu Ini</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-50">
              <p className="text-xs font-medium text-emerald-800 mb-1">Setoran</p>
              <p className="text-sm font-bold text-emerald-600">{formatRupiah(thisWeekSummary.deposit)}</p>
            </div>
            <div className="bg-rose-50/50 p-3 rounded-xl border border-rose-50">
              <p className="text-xs font-medium text-rose-800 mb-1">Penarikan</p>
              <p className="text-sm font-bold text-rose-600">{formatRupiah(thisWeekSummary.withdrawal)}</p>
            </div>
          </div>
        </div>

        {/* Bulan Ini */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-neutral-100">
          <h3 className="text-sm font-bold text-neutral-800 mb-3">Bulan Ini</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-50">
              <p className="text-xs font-medium text-emerald-800 mb-1">Setoran</p>
              <p className="text-sm font-bold text-emerald-600">{formatRupiah(thisMonthSummary.deposit)}</p>
            </div>
            <div className="bg-rose-50/50 p-3 rounded-xl border border-rose-50">
              <p className="text-xs font-medium text-rose-800 mb-1">Penarikan</p>
              <p className="text-sm font-bold text-rose-600">{formatRupiah(thisMonthSummary.withdrawal)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-neutral-800 text-white p-4 rounded-2xl shadow-sm">
        <h3 className="text-sm font-bold text-neutral-100 mb-4 whitespace-nowrap">Total Sepanjang Waktu</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-neutral-400 mb-1">Total Setoran</p>
            <p className="text-base font-bold text-emerald-400">{formatRupiah(totalDeposit)}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-400 mb-1">Total Penarikan</p>
            <p className="text-base font-bold text-rose-400">{formatRupiah(totalWithdrawal)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-neutral-100 pb-2">
        <h3 className="font-bold text-neutral-800 mb-6">Grafik Arus Kas Bulanan</h3>
        <div className="h-64 w-full text-xs">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip 
                  formatter={(value: number) => formatRupiah(value)}
                  cursor={{fill: '#F3F4F6'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'}}
                />
                <Legend iconType="circle" wrapperStyle={{fontSize: '12px', paddingTop: '10px'}} />
                <Bar dataKey="deposit" name="Setoran" fill="#10B981" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="withdrawal" name="Penarikan" fill="#F43F5E" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-neutral-400">
              Belum ada data cukup untuk grafik
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-neutral-100 text-center">
        <p className="text-sm text-neutral-600 font-medium mb-3">Unduh Rekapitulasi</p>
        <button 
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-colors text-sm shadow-md flex items-center justify-center gap-2"
          onClick={handleExport}
        >
          Export Data (.xlsx)
        </button>
      </div>
      <div className="h-4"></div>
    </motion.div>
  );
}
