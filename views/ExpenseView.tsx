
import React, { useState, useMemo, useEffect } from 'react';
import Card from '../components/Card';
import { 
  Plus, 
  Utensils, 
  Car, 
  ShoppingBag, 
  Ticket,
  MapPin,
  X,
  Check,
  Trash2,
  Wallet,
  CreditCard,
  ChevronRight,
  Coins,
  Banknote,
  ReceiptText,
  Calendar as CalendarIcon,
  StickyNote
} from 'lucide-react';
import { Expense, Category, Trip } from '../types';
import { CATEGORY_MAP, CURRENCIES } from '../constants';

const CATEGORY_LABELS: Record<Category, string> = {
  food: '美食',
  transport: '交通',
  shopping: '購物',
  attraction: '票券',
  hotel: '住宿',
  other: '其他'
};

interface ExpenseViewProps {
  trip: Trip;
}

const ExpenseView: React.FC<ExpenseViewProps> = ({ trip }) => {
  const INITIAL_EXPENSES: Expense[] = [
    { id: '1', description: '第一頓大餐', amount: 3000, currency: trip.targetCurrency, category: 'food', method: 'cash', paidBy: '1', splitWith: ['1', '2'], date: '2025-04-10', location: '當地知名餐廳', note: '這家海膽飯真的必吃！' },
    { id: '2', description: '交通套票', amount: 15000, currency: trip.targetCurrency, category: 'transport', method: 'card', paidBy: '1', splitWith: ['1', '2'], date: '2025-04-10', location: '車站服務櫃檯' },
  ];

  // Load expenses from localStorage
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem(`expenses_${trip.id}`);
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const getInitialRate = () => {
    if (trip.targetCurrency === 'JPY') return 0.215;
    if (trip.targetCurrency === 'KRW') return 0.024;
    return 32.5; 
  };

  // Load exchange rate from localStorage
  const [exchangeRate, setExchangeRate] = useState(() => {
    const saved = localStorage.getItem(`rate_${trip.id}`);
    return saved ? parseFloat(saved) : getInitialRate();
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Partial<Expense> | null>(null);
  const [isEditingRate, setIsEditingRate] = useState(false);
  const [tempRate, setTempRate] = useState(exchangeRate.toString());

  // Persist expenses and rate
  useEffect(() => {
    localStorage.setItem(`expenses_${trip.id}`, JSON.stringify(expenses));
  }, [expenses, trip.id]);

  useEffect(() => {
    localStorage.setItem(`rate_${trip.id}`, exchangeRate.toString());
  }, [exchangeRate, trip.id]);

  const stats = useMemo(() => {
    const total = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const cash = expenses.filter(e => e.method === 'cash').reduce((acc, curr) => acc + curr.amount, 0);
    const card = expenses.filter(e => e.method === 'card').reduce((acc, curr) => acc + curr.amount, 0);
    
    const categories = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);

    return { total, cash, card, categories };
  }, [expenses]);

  const targetCurrencyInfo = CURRENCIES.find(c => c.code === trip.targetCurrency);

  const handleOpenModal = (expense?: Expense) => {
    if (expense) {
      setEditingExpense({ ...expense });
    } else {
      setEditingExpense({
        id: Math.random().toString(36).substr(2, 9),
        description: '',
        amount: 0,
        currency: trip.targetCurrency,
        category: 'food',
        method: 'cash',
        date: new Date().toISOString().split('T')[0],
        location: '',
        note: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!editingExpense || !editingExpense.description || editingExpense.amount === undefined) return;
    setExpenses(prev => {
      const exists = prev.find(e => e.id === editingExpense.id);
      if (exists) return prev.map(e => e.id === editingExpense.id ? (editingExpense as Expense) : e);
      return [editingExpense as Expense, ...prev];
    });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-24 px-1">
      <h1 className="text-3xl font-black text-[#374151]">記帳本</h1>

      <div className="bg-[#7E69AB] rounded-[2.2rem] p-6 text-white soft-shadow relative overflow-hidden">
        <div className="absolute top-[-10px] right-[-10px] opacity-[0.07] pointer-events-none transform rotate-12">
          <Wallet size={100} strokeWidth={1} />
        </div>
        <div className="absolute bottom-[-20px] left-[-20px] opacity-[0.07] pointer-events-none transform -rotate-12">
          <Coins size={120} strokeWidth={1} />
        </div>

        <div className="flex justify-between items-center mb-4 relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#E9C46A]" />
            <span className="text-[9px] font-black opacity-80 tracking-widest uppercase">Total Expenses</span>
          </div>
          
          <div className="relative z-20">
            {isEditingRate ? (
              <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/20">
                <input 
                  autoFocus
                  type="number" 
                  step="0.001"
                  value={tempRate}
                  onChange={(e) => setTempRate(e.target.value)}
                  onBlur={() => {
                    setExchangeRate(parseFloat(tempRate) || exchangeRate);
                    setIsEditingRate(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setExchangeRate(parseFloat(tempRate) || exchangeRate);
                      setIsEditingRate(false);
                    }
                  }}
                  className="bg-transparent text-[10px] font-black w-14 outline-none text-white placeholder:text-white/50"
                />
                <Check size={10} className="text-[#E9C46A]" strokeWidth={4} />
              </div>
            ) : (
              <button 
                onClick={() => {
                  setTempRate(exchangeRate.toString());
                  setIsEditingRate(true);
                }}
                className="bg-black/20 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-2 border border-white/10 hover:bg-black/30 transition-all active:scale-95"
              >
                <span className="text-[8px] font-bold opacity-60 uppercase">Rate</span>
                <span className="text-[10px] font-black">{exchangeRate}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-end justify-between mb-6 relative z-10">
          <div className="flex items-baseline gap-1.5">
             <span className="text-xl font-black opacity-90">{targetCurrencyInfo?.symbol || '$'}</span>
             <span className="text-3xl font-black tracking-tighter">{stats.total.toLocaleString()}</span>
             <span className="text-[10px] font-black opacity-50 ml-0.5">{trip.targetCurrency}</span>
          </div>
          <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-1.5 border border-white/20 shadow-sm">
             <span className="text-[10px] font-bold opacity-80">≈</span>
             <span className="text-sm font-black tracking-tight">{(stats.total * exchangeRate).toFixed(0)}</span>
             <span className="text-[8px] font-black opacity-70">{trip.baseCurrency}</span>
          </div>
        </div>

        <div className="space-y-2.5 relative z-10">
          <div className="flex justify-between items-center text-[9px] font-black">
            <div className="flex items-center gap-1 opacity-80">
              <Wallet size={10} /> {stats.total > 0 ? Math.round((Number(stats.cash) / Number(stats.total)) * 100) : 0}%
            </div>
            <div className="flex items-center gap-1 opacity-80">
              {stats.total > 0 ? Math.round((Number(stats.card) / Number(stats.total)) * 100) : 0}% <CreditCard size={10} />
            </div>
          </div>
          <div className="h-1.5 bg-black/20 rounded-full overflow-hidden flex">
            <div className="h-full bg-white transition-all duration-500" style={{ width: `${stats.total > 0 ? (Number(stats.cash) / Number(stats.total)) * 100 : 0}%` }} />
            <div className="h-full bg-[#FF89A3] transition-all duration-500" style={{ width: `${stats.total > 0 ? (Number(stats.card) / Number(stats.total)) * 100 : 0}%` }} />
          </div>
        </div>
      </div>

      <Card className="p-4 py-3 flex items-center justify-between min-h-[90px]">
        <div className="flex flex-col gap-2 flex-1">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-[#6B99C3]/20 text-[#6B99C3] rounded-full flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current"><path d="M12,2A10,10,0,1,0,22,12,10,10,0,0,0,12,2Zm1,17.93V13h6.93A8,8,0,0,1,13,19.93ZM11,19.93A8,8,0,0,1,4.07,13H11ZM4.07,11A8,8,0,0,1,11,4.07V11ZM13,4.07A8,8,0,0,1,19.93,11H13Z"/></svg>
            </div>
            <h3 className="font-black text-[#374151] text-sm">消費分析</h3>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {Object.entries(stats.categories).map(([cat, amount]) => (
              <div key={cat} className="flex items-center gap-1.5 whitespace-nowrap">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: CATEGORY_MAP[cat as Category].color }} />
                <span className="text-[10px] font-bold text-gray-400">{CATEGORY_LABELS[cat as Category]}</span>
                <span className="text-[10px] font-black text-[#374151]">{stats.total > 0 ? Math.round((Number(amount) / Number(stats.total)) * 100) : 0}%</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="relative w-16 h-16 flex-shrink-0 ml-4">
             <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#F8FAFC" strokeWidth="4.5" />
                {Object.entries(stats.categories).reduce((acc, [cat, amount]) => {
                  const percent = stats.total > 0 ? (Number(amount) / Number(stats.total)) * 100 : 0;
                  const offset = acc.currentOffset;
                  acc.currentOffset += percent;
                  acc.elements.push(
                    <circle 
                      key={cat}
                      cx="18" cy="18" r="15.915" 
                      fill="transparent" 
                      stroke={CATEGORY_MAP[cat as Category].color} 
                      strokeWidth="4.5" 
                      strokeDasharray={`${percent} ${100 - percent}`} 
                      strokeDashoffset={-offset}
                      className="transition-all duration-700"
                    />
                  );
                  return acc;
                }, { currentOffset: 0, elements: [] as any[] }).elements}
             </svg>
             <div className="absolute inset-0 flex items-center justify-center pointer-events-none scale-75">
                <div className="w-6 h-6 bg-white/40 backdrop-blur-[2px] rounded-full flex items-center justify-center shadow-sm border border-white/50">
                  <Coins size={10} className="text-gray-300 opacity-60" />
                </div>
             </div>
        </div>
      </Card>

      <div className="flex justify-between items-center pt-2">
        <div className="flex items-baseline gap-2">
           <h3 className="text-xl font-black text-[#374151]">近期明細</h3>
           <span className="text-xs font-bold text-gray-300">{expenses.length} 筆</span>
        </div>
        <button onClick={() => handleOpenModal()} className="bg-[#6B99C3]/80 hover:bg-[#6B99C3] text-white px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 soft-shadow transition-all active:scale-95">
          <Plus size={14} strokeWidth={3} /> 新增
        </button>
      </div>

      <div className="space-y-3">
        {expenses.map((expense) => {
          const catInfo = CATEGORY_MAP[expense.category];
          const expenseCurrencyInfo = CURRENCIES.find(c => c.code === expense.currency);
          return (
            <Card key={expense.id} onClick={() => handleOpenModal(expense)} className="p-4 flex flex-col gap-3 bg-white border border-[#E0E5D5]/50 soft-shadow active:scale-[0.98] transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-inner" style={{ backgroundColor: `${catInfo.color}15`, color: catInfo.color }}>
                    {catInfo.icon}
                  </div>
                  <div>
                    <h4 className="font-black text-[#374151] text-base">{expense.description}</h4>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-gray-300 mt-0.5">
                      <span style={{ color: expense.method === 'cash' ? '#E6A15C' : '#6B99C3' }}>{expense.method === 'cash' ? '現金' : '信用卡'}</span>
                      <span>•</span>
                      <span>{expense.date.split('-').slice(1).join('/')}</span>
                      {expense.location && (
                        <>
                          <span>•</span>
                          <MapPin size={10} className="inline opacity-50" />
                          <span className="truncate max-w-[100px]">{expense.location}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-0.5 font-black text-[#374151]">
                    <span className="text-xs">{expenseCurrencyInfo?.symbol || '$'}</span>
                    <span className="text-lg">{expense.amount.toLocaleString()}</span>
                  </div>
                  <div className="text-[10px] font-bold text-gray-300">≈ {(expense.amount * exchangeRate).toFixed(0)} {trip.baseCurrency}</div>
                </div>
              </div>
              
              {expense.note && (
                <div className="pt-2 border-t border-gray-50 flex items-start gap-1.5 opacity-60">
                  <StickyNote size={10} className="mt-0.5 shrink-0 text-gray-400" />
                  <p className="text-[9px] font-bold text-gray-500 italic line-clamp-2">{expense.note}</p>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {isModalOpen && editingExpense && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="w-full max-w-sm bg-[#F9F9F7] rounded-[2rem] shadow-2xl p-7 relative animate-in zoom-in duration-200 max-h-[95vh] overflow-y-auto no-scrollbar">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-[#374151]">
                  {expenses.find(e => e.id === editingExpense.id) ? '編輯支出' : '新增支出'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:text-red-400 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-5">
                <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                   <p className="text-[10px] font-bold text-gray-400 mb-2">金額 ({editingExpense.currency})</p>
                   <div className="flex items-center gap-2">
                     <span className="text-2xl font-black text-[#374151]">{targetCurrencyInfo?.symbol || '$'}</span>
                     <input 
                       type="number" autoFocus
                       value={editingExpense.amount === 0 ? '' : editingExpense.amount} 
                       onChange={(e) => setEditingExpense({...editingExpense, amount: Number(e.target.value)})}
                       placeholder="0"
                       className="bg-transparent text-4xl font-black text-[#374151] outline-none w-full placeholder:text-gray-200"
                     />
                   </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 ml-1">項目名稱</label>
                  <input 
                    type="text" 
                    value={editingExpense.description || ''} 
                    onChange={(e) => setEditingExpense({...editingExpense, description: e.target.value})} 
                    placeholder="例: 便利商店" 
                    className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-sm outline-none focus:border-[#6B99C3] shadow-sm transition-all" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 ml-1">地點 / 店家名稱 (選填)</label>
                  <div className="relative group">
                    <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 transition-colors group-focus-within:text-[#6B99C3]" />
                    <input 
                      type="text" 
                      value={editingExpense.location || ''} 
                      onChange={(e) => setEditingExpense({...editingExpense, location: e.target.value})} 
                      placeholder="例: 景點門口商鋪" 
                      className="w-full bg-white border border-gray-100 rounded-2xl pl-11 pr-5 py-4 font-bold text-sm outline-none focus:border-[#6B99C3] shadow-sm transition-all" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 ml-1">類別</label>
                    <div className="relative">
                      <select 
                        value={editingExpense.category} 
                        onChange={(e) => setEditingExpense({...editingExpense, category: e.target.value as Category})}
                        className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-4 font-bold text-sm outline-none appearance-none cursor-pointer shadow-sm"
                      >
                        {(Object.keys(CATEGORY_MAP) as Category[]).map(cat => (
                          <option key={cat} value={cat}>{CATEGORY_LABELS[cat]}</option>
                        ))}
                      </select>
                      <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none rotate-90" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 ml-1">日期</label>
                    <div className="relative">
                      <input 
                        type="date" 
                        value={editingExpense.date || ''} 
                        onChange={(e) => setEditingExpense({...editingExpense, date: e.target.value})} 
                        className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-4 font-bold text-sm outline-none shadow-sm cursor-pointer"
                      />
                      <CalendarIcon size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 ml-1">付款方式</label>
                  <div className="flex bg-white rounded-2xl p-1.5 border border-gray-100 shadow-sm">
                    <button 
                      onClick={() => setEditingExpense({...editingExpense, method: 'cash'})}
                      className={`flex-1 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${editingExpense.method === 'cash' ? 'bg-[#6B99C3]/10 text-[#6B99C3]' : 'text-gray-300'}`}
                    >
                      <Wallet size={14} /> 現金
                    </button>
                    <button 
                      onClick={() => setEditingExpense({...editingExpense, method: 'card'})}
                      className={`flex-1 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${editingExpense.method === 'card' ? 'bg-[#6B99C3]/10 text-[#6B99C3]' : 'text-gray-300'}`}
                    >
                      <CreditCard size={14} /> 信用卡
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 ml-1">備註 (選填)</label>
                  <div className="relative group">
                    <StickyNote size={18} className="absolute left-4 top-4 text-gray-300 transition-colors group-focus-within:text-[#6B99C3]" />
                    <textarea 
                      rows={2} 
                      value={editingExpense.note || ''} 
                      onChange={(e) => setEditingExpense({...editingExpense, note: e.target.value})} 
                      placeholder="例: 這餐真的超划算、或是記得要拿收據..." 
                      className="w-full bg-white border border-gray-100 rounded-2xl pl-11 pr-5 py-4 font-bold text-xs outline-none focus:border-[#6B99C3] shadow-sm resize-none transition-all" 
                    />
                  </div>
                </div>

                <div className="pt-4 space-y-3">
                  <button 
                    onClick={handleSave} 
                    className="w-full py-4 bg-[#6B99C3] text-white rounded-[1.2rem] font-black text-base soft-shadow active:scale-95 transition-all"
                  >
                    {expenses.find(e => e.id === editingExpense.id) ? '儲存變更' : '新增支出'}
                  </button>
                  
                  {expenses.find(e => e.id === editingExpense.id) && (
                    <button 
                      onClick={() => {
                        setExpenses(prev => prev.filter(e => e.id !== editingExpense.id));
                        setIsModalOpen(false);
                      }} 
                      className="w-full py-2 text-red-400 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-red-50 rounded-xl transition-all"
                    >
                      <Trash2 size={14} /> 刪除此筆記錄
                    </button>
                  )}
                </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseView;
