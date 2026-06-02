import { Member, Transaction } from '../types';

export const initialMembers: Member[] = [
  { id: 'm1', name: 'Ahmad Fauzi', phone: '081234567890', address: 'Jl. Melati No. 10', joinedDate: '2025-01-15T00:00:00Z', pin: '123456' },
  { id: 'm2', name: 'Siti Aminah', phone: '081298765432', address: 'Jl. Mawar No. 5', joinedDate: '2025-02-01T00:00:00Z', pin: '123456' },
  { id: 'm3', name: 'Budi Santoso', phone: '081333444555', address: 'Jl. Kenanga No. 12', joinedDate: '2025-03-10T00:00:00Z', pin: '123456' },
  { id: 'm4', name: 'Nurul Huda', phone: '081999888777', address: 'Jl. Cempaka No. 8', joinedDate: '2025-04-05T00:00:00Z', pin: '123456' },
];

export const initialTransactions: Transaction[] = [
  { id: 't1', memberId: 'm1', type: 'DEPOSIT', amount: 50000, date: '2025-01-15T10:00:00Z', notes: 'Setoran awal' },
  { id: 't2', memberId: 'm2', type: 'DEPOSIT', amount: 100000, date: '2025-02-01T09:30:00Z', notes: 'Setoran awal' },
  { id: 't3', memberId: 'm1', type: 'DEPOSIT', amount: 20000, date: '2025-02-15T10:00:00Z', notes: 'Rutinan Februari' },
  { id: 't4', memberId: 'm3', type: 'DEPOSIT', amount: 150000, date: '2025-03-10T08:00:00Z', notes: 'Setoran awal' },
  { id: 't5', memberId: 'm2', type: 'WITHDRAWAL', amount: 50000, date: '2025-03-20T14:00:00Z', notes: 'Keperluan mendesak' },
  { id: 't6', memberId: 'm4', type: 'DEPOSIT', amount: 50000, date: '2025-04-05T13:00:00Z', notes: 'Setoran awal' },
  { id: 't7', memberId: 'm1', type: 'DEPOSIT', amount: 30000, date: '2025-05-15T10:00:00Z', notes: 'Rutinan Mei' },
  { id: 't8', memberId: 'm3', type: 'DEPOSIT', amount: 50000, date: '2025-06-01T09:00:00Z', notes: 'Rutinan Juni' },
];
