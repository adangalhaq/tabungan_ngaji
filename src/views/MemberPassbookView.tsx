import { useAppStore } from '../store/AppContext';
import { formatRupiah, formatDate } from '../lib/utils';
import { motion } from 'motion/react';
import { WalletCards, ArrowDownRight, ArrowUpRight, Printer } from 'lucide-react';
import { Transaction } from '../types';

export default function MemberPassbookView() {
  const { currentUser, transactions, getMemberBalance, settings } = useAppStore();
  const memberId = currentUser?.memberId;

  if (!memberId) return null;

  const memberTransactions = transactions.filter(t => t.memberId === memberId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const balance = getMemberBalance(memberId);

  const handlePrint = (t: Transaction) => {
    const memberName = currentUser?.name || 'Anggota';
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Struk Transaksi - ${t.id}</title>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body { 
                font-family: 'Courier New', Courier, monospace; 
                padding: 15px; 
                max-width: 300px; 
                margin: 0 auto; 
                color: #000;
                font-size: 14px;
              }
              .header { text-align: center; margin-bottom: 20px; border-bottom: 1px dashed #000; padding-bottom: 10px; }
              .detail { margin-bottom: 8px; display: flex; justify-content: space-between; }
              .footer { text-align: center; margin-top: 20px; border-top: 1px dashed #000; padding-top: 10px; font-size: 12px; }
              .bold { font-weight: bold; }
              .title { font-size: 18px; font-weight: bold; margin: 0 0 5px 0; }
              .subtitle { font-size: 12px; margin: 0; }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="title">SI TABUNGAN</div>
              <div class="subtitle">${settings.organizationName || 'Majelis Taklim Darul Ilmi'}</div>
            </div>
            
            <div style="margin-bottom: 15px; text-align: center; font-size: 16px; font-weight: bold; border: 1px solid #000; padding: 5px;">
              BUKTI ${t.type === 'DEPOSIT' ? 'SETORAN' : 'PENARIKAN'}
            </div>

            <div class="detail">
              <span>Tgl:</span>
              <span>${formatDate(t.date)}</span>
            </div>
            <div class="detail">
              <span>ID:</span>
              <span>${t.id.slice(0, 8)}</span>
            </div>
            <div class="detail">
              <span>Nama:</span>
              <span style="wrap: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; text-align: right;">${memberName}</span>
            </div>
            
            <div class="detail bold" style="margin-top: 15px; font-size: 16px;">
              <span>Total:</span>
              <span>${formatRupiah(t.amount)}</span>
            </div>
            
            <div class="footer">
              Terima kasih atas partisipasi Anda.<br>
              Harap simpan struk ini sebagai bukti transaksi yang sah.
            </div>
            <script>
              window.onload = function() { window.print(); setTimeout(function() { window.close(); }, 500); }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } else {
      alert("Browser memblokir popup. Harap izinkan popup untuk mencetak struk.");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-4 space-y-4 pt-6"
    >
      <div className="bg-gradient-to-br from-emerald-600 to-teal-800 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden mb-6">
        <div className="absolute top-0 right-0 p-4 opacity-20">
          <WalletCards size={80} />
        </div>
        <p className="text-emerald-100 text-sm font-medium mb-1">Total Saldo Tabungan Anda</p>
        <h2 className="text-3xl font-bold tracking-tight">{formatRupiah(balance)}</h2>
      </div>

      <h3 className="font-bold text-neutral-800 text-lg mb-2 pl-1">Buku Tabungan</h3>

      <div className="space-y-3">
        {memberTransactions.map((t) => {
          const isDeposit = t.type === 'DEPOSIT';
          return (
            <div key={t.id} className="bg-white border border-neutral-100 rounded-2xl p-4 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-full ${isDeposit ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                  {isDeposit ? <ArrowDownRight size={20} /> : <ArrowUpRight size={20} />}
                </div>
                <div>
                  <p className="font-semibold text-neutral-800">{isDeposit ? 'Setoran' : 'Penarikan'}</p>
                  <p className="text-neutral-500 text-xs mt-0.5">{formatDate(t.date)}</p>
                  <p className="text-neutral-400 text-[10px] mt-1">{t.notes || t.type}</p>
                </div>
              </div>
              <div className="text-right flex flex-col items-end gap-2">
                <p className={`font-bold ${isDeposit ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {isDeposit ? '+' : '-'}{formatRupiah(t.amount)}
                </p>
                {isDeposit && (
                  <button 
                    onClick={() => handlePrint(t)}
                    className="text-xs flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg hover:bg-emerald-100 transition-colors"
                  >
                    <Printer size={12} />
                    Struk
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {memberTransactions.length === 0 && (
          <div className="text-center py-10 text-neutral-500 text-sm bg-white rounded-2xl border border-neutral-100">
            Belum ada transaksi tabungan.
          </div>
        )}
      </div>
      <div className="h-4"></div>
    </motion.div>
  );
}
