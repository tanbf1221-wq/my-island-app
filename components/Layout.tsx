
import React from 'react';
import { 
  Calendar, 
  Ticket, 
  Wallet, 
  BookOpen, 
  CheckSquare, 
  Users,
  Home
} from 'lucide-react';
import { Trip } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedTrip: Trip;
  onGoHome: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, selectedTrip, onGoHome }) => {
  const allNavItems = [
    { id: 'schedule', label: '行程', icon: Calendar },
    { id: 'bookings', label: '預訂', icon: Ticket },
    { id: 'expense', label: '記帳', icon: Wallet },
    { id: 'journal', label: '日誌', icon: BookOpen },
    { id: 'planning', label: '準備', icon: CheckSquare },
    { id: 'members', label: '成員', icon: Users },
  ];

  // 如果是獨旅，隱藏成員分頁
  const navItems = selectedTrip.isSoloTrip 
    ? allNavItems.filter(item => item.id !== 'members')
    : allNavItems;

  return (
    <div className="flex flex-col min-h-screen pb-24 text-[#5D534A]">
      {/* Top Header for context */}
      <header className="px-4 py-3 flex justify-between items-center max-w-md mx-auto w-full">
        <button 
          onClick={onGoHome}
          className="w-10 h-10 bg-white rounded-2xl border border-[#E0E5D5] soft-shadow flex items-center justify-center text-[#6B99C3] active:scale-90"
        >
          <Home size={20} />
        </button>
        <div className="text-center">
          <h2 className="text-sm font-black">{selectedTrip.title}</h2>
          <p className="text-[10px] text-gray-400 font-bold">{selectedTrip.destination}</p>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </header>

      <main className="flex-1 p-4 max-w-md mx-auto w-full">
        {children}
      </main>

      <nav className="fixed bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md rounded-3xl soft-shadow border border-[#E0E5D5] flex justify-around items-center p-3 z-50">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${
              activeTab === item.id ? 'text-[#6B99C3] scale-110' : 'text-gray-400'
            }`}
          >
            <item.icon size={22} strokeWidth={activeTab === item.id ? 2.5 : 2} />
            <span className="text-[10px] font-bold">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
