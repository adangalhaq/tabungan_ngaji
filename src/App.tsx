/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, ReactNode } from 'react';
import { Home, Users, ArrowLeftRight, BarChart3, Wallet, LogOut, FileText, User, Settings } from 'lucide-react';
import { AppProvider, useAppStore } from './store/AppContext';
import DashboardView from './views/DashboardView';
import MembersView from './views/MembersView';
import TransactionsView from './views/TransactionsView';
import ReportsView from './views/ReportsView';
import LoginView from './views/LoginView';
import MemberPassbookView from './views/MemberPassbookView';
import MemberProfileView from './views/MemberProfileView';
import SettingsView from './views/SettingsView';
import { cn } from './lib/utils';

type AdminTab = 'home' | 'members' | 'transactions' | 'reports' | 'settings';
type MemberTab = 'passbook' | 'profile';
type Tab = AdminTab | MemberTab;

function MainApp() {
  const { currentUser, logout } = useAppStore();
  const [activeTab, setActiveTab] = useState<Tab>('home'); // or 'passbook' if member

  if (!currentUser) {
    return <LoginView />;
  }

  const isAdmin = currentUser.role === 'ADMIN';

  // Ensure appropriate starting tab based on role
  if (isAdmin && (activeTab === 'passbook' || activeTab === 'profile')) {
    setActiveTab('home');
  } else if (!isAdmin && (activeTab === 'home' || activeTab === 'members' || activeTab === 'transactions' || activeTab === 'reports' || activeTab === 'settings')) {
    setActiveTab('passbook');
  }

  return (
    <div className="flex flex-col h-screen bg-neutral-50 font-sans text-neutral-900 overflow-hidden max-w-md mx-auto shadow-2xl relative">
      {/* App Bar */}
      <Header isAdmin={isAdmin} logout={logout} activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20 scroll-smooth">
        {isAdmin && activeTab === 'home' && <DashboardView onNavigate={setActiveTab} />}
        {isAdmin && activeTab === 'members' && <MembersView />}
        {isAdmin && activeTab === 'transactions' && <TransactionsView />}
        {isAdmin && activeTab === 'reports' && <ReportsView />}
        {isAdmin && activeTab === 'settings' && <SettingsView />}

        {!isAdmin && activeTab === 'passbook' && <MemberPassbookView />}
        {!isAdmin && activeTab === 'profile' && <MemberProfileView />}
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 w-full bg-white border-t border-neutral-200 flex justify-around items-center pb-safe pt-2 px-2 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] z-20">
        {isAdmin ? (
          <>
            <NavItem 
              icon={<Home size={24} />} 
              label="Beranda" 
              isActive={activeTab === 'home'} 
              onClick={() => setActiveTab('home')} 
            />
            <NavItem 
              icon={<Users size={24} />} 
              label="Anggota" 
              isActive={activeTab === 'members'} 
              onClick={() => setActiveTab('members')} 
            />
            <NavItem 
              icon={<ArrowLeftRight size={24} />} 
              label="Transaksi" 
              isActive={activeTab === 'transactions'} 
              onClick={() => setActiveTab('transactions')} 
            />
            <NavItem 
              icon={<BarChart3 size={24} />} 
              label="Laporan" 
              isActive={activeTab === 'reports'} 
              onClick={() => setActiveTab('reports')} 
            />
          </>
        ) : (
          <>
            <NavItem 
              icon={<FileText size={24} />} 
              label="Buku Tabungan" 
              isActive={activeTab === 'passbook'} 
              onClick={() => setActiveTab('passbook')} 
            />
            <NavItem 
              icon={<User size={24} />} 
              label="Profil Saya" 
              isActive={activeTab === 'profile'} 
              onClick={() => setActiveTab('profile')} 
            />
          </>
        )}
      </nav>
    </div>
  );
}

function Header({ isAdmin, logout, activeTab, setActiveTab }: { isAdmin: boolean, logout: () => void, activeTab: Tab, setActiveTab: (tab: Tab) => void }) {
  const { settings } = useAppStore();

  return (
    <header className="bg-emerald-700 text-white p-4 shadow-md z-10 flex-shrink-0 flex justify-between items-center">
      <div className="flex items-center gap-3">
        {settings.appLogo ? (
          <div className="bg-white rounded-lg p-0.5 shadow-sm overflow-hidden flex-shrink-0 w-10 h-10 flex items-center justify-center">
            <img src={settings.appLogo} alt="Logo" className="w-full h-full object-contain" />
          </div>
        ) : null}
        <div>
          <h1 className="text-xl font-bold tracking-tight">{settings.appName || 'SI Tabungan'}</h1>
          <p className="text-emerald-100 text-[10px] font-medium opacity-90">Majelis Taklim Darul Ilmi</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {isAdmin && (
          <button 
            onClick={() => setActiveTab('settings')}
            className={cn(
              "p-2 rounded-xl transition-colors flex items-center justify-center text-xs",
              activeTab === 'settings' ? "bg-emerald-600 shadow-inner" : "bg-emerald-800/50 hover:bg-emerald-800"
            )}
          >
            <Settings size={18} />
          </button>
        )}
        <button 
          onClick={logout}
          className="bg-emerald-800/50 hover:bg-emerald-800 p-2 rounded-xl transition-colors flex items-center justify-center text-xs"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

function NavItem({ icon, label, isActive, onClick }: { icon: ReactNode, label: string, isActive: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center p-2 rounded-xl transition-all w-16 mb-2",
        isActive ? "text-emerald-700 font-semibold" : "text-neutral-500 hover:text-emerald-600 focus:outline-none"
      )}
    >
      <div className={cn(
        "p-1.5 rounded-full transition-all duration-300",
        isActive ? "bg-emerald-100 mb-0.5" : "bg-transparent mb-0.5"
      )}>
        {icon}
      </div>
      <span className="text-[10px] leading-tight mt-0.5">{label}</span>
    </button>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}

