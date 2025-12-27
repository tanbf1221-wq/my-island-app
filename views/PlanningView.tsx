import React, { useState, useMemo, useRef, useEffect } from 'react';
import Card from '../components/Card';
import { 
  CheckSquare, 
  Package, 
  ShoppingCart, 
  Plus, 
  Check, 
  X, 
  Trash2, 
  Edit3, 
  User, 
  Tag, 
  MapPin, 
  Image as ImageIcon,
  StickyNote,
  Upload,
  RefreshCw,
  Utensils
} from 'lucide-react';
import { PlanningItem, Trip } from '../types';
import { MOCK_MEMBERS } from '../constants';

interface PlanningViewProps {
  trip: Trip;
}

const INITIAL_ITEMS: PlanningItem[] = [
  { id: 'p1', title: '換日幣 (預計換 10 萬)', completed: true, type: 'todo', assigneeId: '1', note: '台銀匯率比較划算' },
  { id: 'p2', title: '影印護照副本', completed: false, type: 'todo', assigneeId: '2' },
  { id: 'p3', title: '購買網卡', completed: false, type: 'todo', assigneeId: '3' },
  { id: 'p4', title: '行動電源 2 顆', completed: false, type: 'packing' },
  { id: 'p5', title: '牙刷牙膏組', completed: true, type: 'packing', note: 'APA 飯店有提供但比較硬' },
  { id: 'p6', title: '合利他命 EX', completed: false, type: 'shopping', amount: 5500, location: '新宿大國藥妝', note: '幫阿嬤買的' },
  { id: 'p7', title: 'Blue Bottle 咖啡豆', completed: false, type: 'shopping', amount: 1800, location: '清澄白河', note: '一定要限定款' },
  { id: 'p8', title: '一蘭拉麵', completed: false, type: 'food', amount: 1200, location: '新宿東口', note: '宵夜首選' },
];

const PlanningView: React.FC<PlanningViewProps> = ({ trip }) => {
  const [activeSubTab, setActiveSubTab] = useState<'todo' | 'packing' | 'shopping' | 'food'>('todo');
  
  // Load planning items from localStorage
  const [items, setItems] = useState<PlanningItem[]>(() => {
    const saved = localStorage.getItem(`planning_${trip.id}`);
    return saved ? JSON.parse(saved) : INITIAL_ITEMS;
  });

  // Persist planning items
  useEffect(() => {
    localStorage.setItem(`planning_${trip.id}`, JSON.stringify(items));
  }, [items, trip.id]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<PlanningItem> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const subTabs = [
    { id: 'todo', label: '待辦', icon: CheckSquare },
    { id: 'packing', label: '行李', icon: Package },
    { id: 'shopping', label: '購物', icon: ShoppingCart },
    { id: 'food', label: '美食', icon: Utensils },
  ] as const;

  const filteredItems = useMemo(() => {
    return items.filter(item => item.type === activeSubTab);
  }, [items, activeSubTab]);

  const handleToggleComplete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const handleOpenModal = (item?: PlanningItem) => {
    if (item) {
      setEditingItem({ ...item });
    } else {
      setEditingItem({
        id: Math.random().toString(36).substr(2, 9),
        title: '',
        completed: false,
        type: activeSubTab,
        assigneeId: trip.isSoloTrip ? undefined : '1',
        note: '',
        amount: undefined,
        location: '',
        image: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingItem(prev => ({
          ...prev,
          image: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveItem = () => {
    if (!editingItem || !editingItem.title) return;
    setItems(prev => {
      const exists = prev.find(i => i.id === editingItem.id);
      if (exists) return prev.map(i => i.id === editingItem.id ? (editingItem as PlanningItem) : i);
      return [...prev, editingItem as PlanningItem];
    });
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleDeleteItem = (id: string) => {
    if (confirm('確定要刪除這個準備項目嗎？')) {
      setItems(prev => prev.filter(i => i.id !== id));
      setIsModalOpen(false);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-black text-[#5D534A]">準備清單</h1>
        </div>
        <div className="bg-white/50 px-3 py-1 rounded-full border border-gray-100 text-[10px] font-black text-[#6B99C3] uppercase tracking-widest">
          {filteredItems.filter(i => i.completed).length} / {filteredItems.length} Done
        </div>
      </div>

      <div className="flex p-1.5 bg-white/80 backdrop-blur-sm rounded-[1.75rem] soft-shadow border border-[#E0E5D5] sticky top-0 z-10 overflow-x-auto no-scrollbar">
        {subTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl transition-all font-black text-xs whitespace-nowrap ${
              activeSubTab === tab.id ? 'bg-[#6B99C3] text-white shadow-md' : 'text-gray-400 hover:text-gray-500'
            }`}
          >
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-4 px-1 min-h-[400px]">
        {filteredItems.length > 0 ? (
          <>
            {filteredItems.map((item) => {
              const assignee = MOCK_MEMBERS.find(m => m.id === item.assigneeId);
              const isShoppingLike = item.type === 'shopping' || item.type === 'food';
              return (
                <div 
                  key={item.id} 
                  onClick={() => handleOpenModal(item)}
                  className={`group bg-white rounded-[2rem] flex border border-[#E0E5D5]/50 soft-shadow transition-all active:scale-[0.98] cursor-pointer overflow-hidden ${item.completed ? 'opacity-60' : ''}`}
                >
                  {isShoppingLike && item.image && (
                    <div className="w-28 h-auto shrink-0 relative overflow-hidden bg-gray-50 border-r border-gray-100">
                      <img src={item.image} className="w-full h-full object-cover" alt="item" />
                      <div className="absolute inset-0 bg-black/5" />
                    </div>
                  )}
                  
                  <div className="flex-1 p-4 flex gap-4 items-center min-w-0">
                    <button 
                      onClick={(e) => handleToggleComplete(e, item.id)}
                      className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-all shrink-0 ${
                        item.completed ? 'bg-[#6B99C3] border-[#6B99C3] text-white' : 'border-[#E0E5D5] bg-gray-50'
                      }`}
                    >
                      {item.completed && <Check size={18} strokeWidth={4} />}
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className={`font-black text-sm truncate ${item.completed ? 'line-through text-gray-400' : 'text-[#374151]'}`}>
                        {item.title}
                      </h4>
                      
                      {item.note && (
                        <p className="text-[10px] font-bold text-gray-400 italic mt-1 line-clamp-1">
                          "{item.note}"
                        </p>
                      )}
                      
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {isShoppingLike && item.amount && (
                          <span className="text-[10px] font-black text-[#E6A15C] bg-[#E6A15C]/10 px-2 py-0.5 rounded-lg flex items-center gap-1">
                            <Tag size={10} /> ¥ {item.amount.toLocaleString()}
                          </span>
                        )}
                        {isShoppingLike && item.location && (
                          <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1 max-w-[120px] truncate">
                            <MapPin size={10} /> {item.location}
                          </span>
                        )}

                        {!trip.isSoloTrip && item.assigneeId && (
                          <div className="flex items-center gap-1.5 bg-[#F7F4EB] px-2 py-0.5 rounded-lg border border-[#E0E5D5]/50">
                            {assignee && (
                              <img src={assignee.avatar} className="w-3.5 h-3.5 rounded-full" alt="avatar" />
                            )}
                            <span className="text-[10px] font-black text-[#6B99C3]">{assignee?.name || '未指派'}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <Edit3 size={14} className="text-gray-300" />
                    </div>
                  </div>
                </div>
              );
            })}
            
            <button 
              onClick={() => handleOpenModal()}
              className="w-full py-4 bg-white/40 border-2 border-dashed border-[#E0E5D5] rounded-[1.5rem] flex items-center justify-center gap-2 text-[#94A3B8] hover:bg-white hover:text-[#E6A15C] transition-all group active:scale-[0.98] mt-2"
            >
              <Plus size={16} className="group-hover:scale-125 transition-transform" />
              <span className="font-black text-[11px] tracking-widest uppercase">新增 {subTabs.find(t => t.id === activeSubTab)?.label} 項目</span>
            </button>
          </>
        ) : (
          <div className="text-center py-24 animate-in fade-in zoom-in duration-700">
            <div className="w-24 h-24 bg-white/60 rounded-[3rem] flex items-center justify-center mx-auto mb-6 border-2 border-dashed border-[#E0E5D5] text-[#D1D5DB]">
              {activeSubTab === 'todo' && <CheckSquare size={48} strokeWidth={1.2} />}
              {activeSubTab === 'packing' && <Package size={48} strokeWidth={1.2} />}
              {activeSubTab === 'shopping' && <ShoppingCart size={48} strokeWidth={1.2} />}
              {activeSubTab === 'food' && <Utensils size={48} strokeWidth={1.2} />}
            </div>
            <h3 className="text-[#5D534A] font-black text-sm tracking-widest uppercase opacity-70">
              {activeSubTab === 'todo' ? '沒有待辦事項' : activeSubTab === 'packing' ? '尚未整理清單' : activeSubTab === 'shopping' ? '願望清單空空如也' : '還沒想好要吃什麼'}
            </h3>
            <p className="text-[#94A3B8] text-[11px] font-bold mt-2">點擊上方或下方的按鈕，<br/>紀錄你的行前準備吧！⛺</p>
            
            <button 
              onClick={() => handleOpenModal()}
              className="mt-6 bg-[#E6A15C] text-white px-6 py-2.5 rounded-2xl text-xs font-black soft-shadow active:scale-95 transition-all"
            >
              立刻新增項目
            </button>
          </div>
        )}
      </div>

      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl p-8 relative animate-in zoom-in duration-200 max-h-[90vh] overflow-y-auto no-scrollbar">
            <button 
              onClick={() => setIsModalOpen(false)} 
              className="absolute top-6 right-6 text-gray-300 hover:text-red-400 transition-colors"
            >
              <X size={24} />
            </button>
            
            <h2 className="text-2xl font-black text-[#5D534A] mb-8 flex items-center gap-3">
              <div className="w-10 h-10 bg-[#E6A15C]/10 rounded-xl flex items-center justify-center text-[#E6A15C]">
                {editingItem.type === 'todo' && <CheckSquare size={20} />}
                {editingItem.type === 'packing' && <Package size={20} />}
                {editingItem.type === 'shopping' && <ShoppingCart size={20} />}
                {editingItem.type === 'food' && <Utensils size={20} />}
              </div>
              {items.find(i => i.id === editingItem.id) ? '編輯項目' : '新增準備'}
            </h2>

            <div className="space-y-6">
              {(editingItem.type === 'shopping' || editingItem.type === 'food') && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 flex items-center gap-1.5 tracking-widest">
                    <ImageIcon size={10} /> 參考照片
                  </label>
                  <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full aspect-video bg-gray-50 border-2 border-dashed border-gray-100 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-white transition-all overflow-hidden"
                  >
                    {editingItem.image ? (
                      <div className="w-full h-full relative group">
                        <img src={editingItem.image} className="w-full h-full object-cover" alt="Preview" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white font-black text-[10px] transition-opacity">
                           <RefreshCw size={18} className="mr-2" /> 更換照片
                        </div>
                      </div>
                    ) : (
                      <>
                        <Upload size={24} className="text-gray-300 mb-1" />
                        <span className="text-[9px] font-black text-gray-300">點擊上傳物品照片</span>
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest flex items-center gap-1.5">
                   準備什麼呢？
                </label>
                <input 
                  type="text" 
                  autoFocus
                  placeholder="例: 換日幣、帶雨傘..."
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({...editingItem, title: e.target.value})}
                  className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-5 py-4 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none transition-all text-sm shadow-inner"
                />
              </div>

              {!trip.isSoloTrip && (editingItem.type === 'todo' || editingItem.type === 'shopping' || editingItem.type === 'food') && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest flex items-center gap-1.5">
                    <User size={10} /> 誰來負責？
                  </label>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {MOCK_MEMBERS.map(member => (
                      <button
                        key={member.id}
                        onClick={() => setEditingItem({...editingItem, assigneeId: member.id})}
                        className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl transition-all border-2 ${
                          editingItem.assigneeId === member.id ? 'bg-[#6B99C3] border-[#6B99C3] text-white shadow-md scale-105' : 'bg-gray-50 border-gray-100 text-gray-400'
                        }`}
                      >
                        <img src={member.avatar} className="w-5 h-5 rounded-full" alt="avatar" />
                        <span className="text-[10px] font-black">{member.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(editingItem.type === 'shopping' || editingItem.type === 'food') && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest flex items-center gap-1.5">
                      <Tag size={10} /> 預計金額
                    </label>
                    <input 
                      type="number" 
                      placeholder="¥"
                      value={editingItem.amount || ''}
                      onChange={(e) => setEditingItem({...editingItem, amount: Number(e.target.value)})}
                      className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 font-bold text-[#5D534A] outline-none text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest flex items-center gap-1.5">
                      <MapPin size={10} /> 地址 / 店名
                    </label>
                    <input 
                      type="text" 
                      placeholder="哪裡買？"
                      value={editingItem.location || ''}
                      onChange={(e) => setEditingItem({...editingItem, location: e.target.value})}
                      className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 font-bold text-[#5D534A] outline-none text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest flex items-center gap-1.5">
                   <StickyNote size={10} /> 備註欄位
                </label>
                <textarea 
                  rows={2} 
                  placeholder="補充說明或細節..."
                  value={editingItem.note || ''}
                  onChange={(e) => setEditingItem({...editingItem, note: e.target.value})}
                  className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-5 py-4 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none transition-all text-xs resize-none shadow-inner"
                />
              </div>

              <div className="pt-4 space-y-3">
                <div className="flex gap-3">
                  <button 
                    onClick={() => setIsModalOpen(false)} 
                    className="flex-1 py-4 bg-gray-100 rounded-2xl font-black text-gray-400 text-sm active:scale-95 transition-all"
                  >
                    取消
                  </button>
                  <button 
                    onClick={handleSaveItem} 
                    disabled={!editingItem.title}
                    className="flex-1 py-4 bg-[#6B99C3] text-white rounded-2xl font-black text-sm soft-shadow flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
                  >
                    <Check size={18} strokeWidth={4} /> 完成
                  </button>
                </div>
                {items.find(i => i.id === editingItem.id) && (
                  <button 
                    onClick={() => handleDeleteItem(editingItem.id!)} 
                    className="w-full py-2 text-red-400 font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 size={12} /> 刪除此項目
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

export default PlanningView;