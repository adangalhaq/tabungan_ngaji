import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Member, Transaction, SystemState, CurrentUser, AppSettings } from '../types';
import { supabase } from '../lib/supabase';

interface AppContextType extends SystemState {
  isLoading: boolean;
  errorMsg: string | null;
  addMember: (member: Omit<Member, 'id'>) => Promise<void>;
  updateMember: (id: string, memberData: Partial<Omit<Member, 'id'>>) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  resetData: () => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  getMemberBalance: (memberId: string) => number;
  getTotalBalance: () => number;
  login: (user: CurrentUser) => void;
  logout: () => void;
  updateSettings: (newSettings: Partial<AppSettings>) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [settings, setSettings] = useState<AppSettings>({
    adminUsername: 'admin',
    adminPin: 'admin123',
    appLogo: '',
    appName: 'SI Tabungan',
    organizationName: 'Majelis Taklim Darul Ilmi'
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      
      const { data: membersData, error: membersError } = await supabase.from('members').select('*');
      if (membersError) throw membersError;
      
      const { data: txnsData, error: txnsError } = await supabase.from('transactions').select('*').order('date', { ascending: false });
      if (txnsError) throw txnsError;
      
      const { data: settingsData, error: settingsError } = await supabase.from('settings').select('*').eq('id', 1).single();
      if (!settingsError && settingsData) {
        setSettings({
          adminUsername: settingsData.adminUsername,
          adminPin: settingsData.adminPin,
          appLogo: settingsData.appLogo,
          appName: settingsData.appName || 'SI Tabungan',
          organizationName: settingsData.organizationName || 'Majelis Taklim Darul Ilmi'
        });
      }

      setMembers(membersData || []);
      setTransactions(txnsData || []);
    } catch (error: any) {
      console.error('Error fetching data from Supabase:', error);
      setErrorMsg(error?.message || 'Gagal terhubung ke database. Pastikan Anda sudah menjalankan script SQL di Supabase.');
    } finally {
      setIsLoading(false);
    }
  };

  const updateSettings = async (newSettings: Partial<AppSettings>) => {
    try {
      const merged = { ...settings, ...newSettings };
      
      // Update local first for optimistic UI
      setSettings(merged);
      
      // Upsert to Supabase
      const requestData: any = {
        id: 1,
        adminUsername: merged.adminUsername,
        adminPin: merged.adminPin,
        appLogo: merged.appLogo
      };
      
      if (merged.appName !== undefined) {
        requestData.appName = merged.appName;
      }
      
      if (merged.organizationName !== undefined) {
        requestData.organizationName = merged.organizationName;
      }

      const { error } = await supabase.from('settings').upsert(requestData);
      
      if (error) {
         // Silently fail if column doesn't exist, to prevent breaking UI if user hasn't run the ALTER TABLE
         console.warn('Upsert settings might have failed due to missing column (e.g. appName).', error);
      }
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  };

  const login = (user: CurrentUser) => {
    setCurrentUser(user);
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const addMember = async (memberData: Omit<Member, 'id'>) => {
    try {
      const { data, error } = await supabase.from('members').insert([memberData]).select().single();
      if (error) {
        console.error('Supabase error inserting member:', error);
        alert(`Gagal menambah anggota: ${error.message}`);
        throw error;
      }
      if (data) setMembers(prev => [...prev, data]);
    } catch (error: any) {
      console.error('Error adding member:', error);
      if (!error?.message) {
         alert('Gagal menambah anggota. Periksa koneksi.');
      }
    }
  };

  const updateMember = async (id: string, memberData: Partial<Omit<Member, 'id'>>) => {
    try {
      // Optimistic update
      setMembers(prev => prev.map(m => m.id === id ? { ...m, ...memberData } : m));
      
      const { error } = await supabase.from('members').update(memberData).eq('id', id);
      if (error) {
        alert(`Gagal mengupdate anggota: ${error.message}`);
        throw error;
      }
    } catch (error) {
      console.error('Error updating member:', error);
    }
  };

  const deleteMember = async (id: string) => {
    try {
      // Optimistic delete
      setMembers(prev => prev.filter(m => m.id !== id));
      // Also optimistic delete for transactions belonging to this member is handled via cascade in SQL,
      // but let's clear them in UI too:
      setTransactions(prev => prev.filter(t => t.memberId !== id));

      const { error } = await supabase.from('members').delete().eq('id', id);
      if (error) {
         alert(`Gagal menghapus anggota: ${error.message}`);
         throw error;
      }
    } catch (error) {
      console.error('Error deleting member:', error);
    }
  };

  const resetData = async () => {
    try {
      // Optimistic layout
      setMembers([]);
      setTransactions([]);

      // Delete all transactions and members
      const { error: txnError } = await supabase.from('transactions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (txnError) throw txnError;
      
      const { error: memberError } = await supabase.from('members').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (memberError) throw memberError;
    } catch (error: any) {
      console.error('Error resetting data:', error);
      alert(`Gagal mereset data: ${error.message}`);
      // Re-fetch data on failure
      fetchInitialData();
    }
  };

  const addTransaction = async (txnData: Omit<Transaction, 'id'>) => {
    try {
      const { data, error } = await supabase.from('transactions').insert([txnData]).select().single();
      if (error) {
         alert(`Gagal menambah transaksi: ${error.message}`);
         throw error;
      }
      if (data) setTransactions(prev => [data, ...prev]);
    } catch (error) {
      console.error('Error adding transaction:', error);
    }
  };

  const getMemberBalance = (memberId: string) => {
    return transactions
      .filter(t => t.memberId === memberId)
      .reduce((acc, t) => {
        if (t.type === 'DEPOSIT') return acc + Number(t.amount);
        if (t.type === 'WITHDRAWAL') return acc - Number(t.amount);
        return acc;
      }, 0);
  };

  const getTotalBalance = () => {
    return transactions.reduce((acc, t) => {
      if (t.type === 'DEPOSIT') return acc + Number(t.amount);
      if (t.type === 'WITHDRAWAL') return acc - Number(t.amount);
      return acc;
    }, 0);
  };

  return (
    <AppContext.Provider value={{
      isLoading,
      errorMsg,
      currentUser,
      settings,
      members,
      transactions,
      addMember,
      updateMember,
      deleteMember,
      resetData,
      addTransaction,
      getMemberBalance,
      getTotalBalance,
      login,
      logout,
      updateSettings
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
}
