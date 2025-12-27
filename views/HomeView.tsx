
import React, { useState, useRef, useEffect } from 'react';
import Card from '../components/Card';
import { CURRENCIES } from '../constants';
import { Trip } from '../types';
import { Plus, Calendar, MapPin, Edit3, X, Check, Trash2, User, Upload, RefreshCw, Image as ImageIcon } from 'lucide-react';

interface HomeViewProps {
  trips: Trip[];
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>;
  onSelectTrip: (trip: Trip) => void;
}

const HomeView: React.FC<HomeViewProps> = ({ trips, setTrips, onSelectTrip }) => {
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [tripToDelete, setTripToDelete] = useState<Trip | null>(null);
  
  // 標題編輯狀態
  const [headerTitle, setHeaderTitle] = useState('我的小島旅行');
  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const headerInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditingHeader && headerInputRef.current) {
      headerInputRef.current.focus();
    }
  }, [isEditingHeader]);

  const handleEditClick = (e: React.MouseEvent, trip: Trip) => {
    e.stopPropagation();
    setEditingTrip({ ...trip });
  };

  const handleAddTripClick = () => {
    const newTrip: Trip = {
      id: Math.random().toString(36).substr(2, 9),
      title: '',
      destination: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      coverImage: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80',
      status: 'planning',
      baseCurrency: 'TWD',
      targetCurrency: 'JPY',
      isSoloTrip: false
    };
    setEditingTrip(newTrip);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingTrip) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingTrip({
          ...editingTrip,
          coverImage: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteTrigger = (trip: Trip) => {
    setTripToDelete(trip);
    setEditingTrip(null); 
  };

  const handleSaveEdit = () => {
    if (!editingTrip) return;
    setTrips(prev => {
      const exists = prev.find(t => t.id === editingTrip.id);
      if (exists) {
        return prev.map(t => t.id === editingTrip.id ? editingTrip : t);
      }
      return [editingTrip, ...prev];
    });
    setEditingTrip(null);
  };

  const handleConfirmDelete = () => {
    if (tripToDelete) {
      setTrips(prev => prev.filter(t => t.id !== tripToDelete.id));
      setTripToDelete(null);
    }
  };

  return (
    <div className="space-y-8 py-6">
      <div className="flex justify-between items-center px-2">
        <div className="flex-1">
          {isEditingHeader ? (
            <input
              ref={headerInputRef}
              type="text"
              value={headerTitle}
              onChange={(e) => setHeaderTitle(e.target.value)}
              onBlur={() => setIsEditingHeader(false)}
              onKeyDown={(e) => e.key === 'Enter' && setIsEditingHeader(false)}
              className="text-3xl font-black text-[#5D534A] bg-transparent border-b-2 border-[#6B99C3] outline-none w-full animate-in fade-in duration-200"
            />
          ) : (
            <h1 
              onClick={() => setIsEditingHeader(true)}
              className="text-3xl font-black text-[#5D534A] cursor-pointer hover:text-[#6B99C3] transition-colors"
            >
              {headerTitle}
            </h1>
          )}
          <p className="text-sm text-gray-400 font-bold mt-1">今天想去哪裡冒險呢？</p>
        </div>
      </div>

      <div className="grid gap-6">
        {trips.map((trip) => (
          <Card 
            key={trip.id} 
            className="p-0 overflow-hidden group active:scale-95 transition-all relative"
            onClick={() => onSelectTrip(trip)}
          >
            <div className="relative h-44 overflow-hidden">
              <img src={trip.coverImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={trip.title} />
              
              <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
                <button 
                  onClick={(e) => handleEditClick(e, trip)}
                  className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/40 active:scale-90 transition-all hover:bg-white/40 shadow-lg touch-manipulation"
                  aria-label="編輯旅程"
                >
                  <Edit3 size={20} />
                </button>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              
              <div className="absolute bottom-4 left-5 text-white">
                <div className="flex items-center gap-1.5 text-[10px] opacity-90 font-black mb-1.5 bg-black/20 backdrop-blur-sm w-fit px-2 py-0.5 rounded-lg">
                  <MapPin size={10} className="text-[#E6A15C]" /> {trip.destination}
                </div>
                <h3 className="text-2xl font-black drop-shadow-md">{trip.title}</h3>
                {trip.isSoloTrip && (
                  <div className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#E6A15C] text-white rounded text-[8px] font-black uppercase tracking-tighter shadow-sm">
                    Solo Adventure
                  </div>
                )}
              </div>
            </div>
            
            <div className="p-4 flex justify-between items-center bg-white">
              <div className="flex items-center gap-2 text-xs text-gray-400 font-black">
                <Calendar size={14} className="text-[#6B99C3]" />
                {trip.startDate} - {trip.endDate}
              </div>
              <div className="bg-[#F7F4EB] px-2 py-1 rounded-lg text-[10px] font-black text-[#6B99C3]">
                {trip.baseCurrency} → {trip.targetCurrency}
              </div>
            </div>
          </Card>
        ))}

        <button 
          onClick={handleAddTripClick}
          className="border-2 border-dashed border-[#E0E5D5] rounded-[2.5rem] py-12 flex flex-col items-center justify-center gap-3 text-gray-300 hover:bg-white hover:text-[#6B99C3] transition-all group"
        >
          <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center border-2 border-dashed border-[#E0E5D5] group-hover:border-[#6B99C3] transition-colors">
            <Plus size={28} />
          </div>
          <span className="font-black text-sm tracking-wide">開始新的旅程規劃</span>
        </button>
      </div>

      {/* 編輯/新增旅程彈窗 */}
      {editingTrip && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-md animate-in fade-in duration-200">
          <Card className="w-full max-w-sm !mb-0 shadow-2xl border-none max-h-[90vh] overflow-y-auto !rounded-[2.5rem] no-scrollbar">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-[#5D534A]">
                {trips.find(t => t.id === editingTrip.id) ? '編輯旅程資訊' : '開啟新旅程'}
              </h2>
              <button onClick={() => setEditingTrip(null)} className="text-gray-300 hover:text-red-400 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Cover Image Upload Area */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1">封面照片</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                />
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="relative h-32 w-full bg-gray-50 border-2 border-dashed border-[#E0E5D5] rounded-2xl overflow-hidden cursor-pointer group hover:border-[#6B99C3] transition-all"
                >
                  <img src={editingTrip.coverImage} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" alt="Preview" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-[#5D534A] gap-1">
                    <div className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center shadow-sm">
                      <Upload size={18} className="text-[#6B99C3]" />
                    </div>
                    <span className="text-[10px] font-black bg-white/50 px-2 py-0.5 rounded-full">點擊上傳照片</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1">旅程名稱</label>
                <input 
                  type="text" 
                  value={editingTrip.title} 
                  onChange={(e) => setEditingTrip({...editingTrip, title: e.target.value})} 
                  placeholder="例如: 東京冒險之旅"
                  className="w-full bg-[#F7F4EB] border-2 border-[#E0E5D5] rounded-2xl px-4 py-3 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1">目的地</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                  <input 
                    type="text" 
                    value={editingTrip.destination} 
                    onChange={(e) => setEditingTrip({...editingTrip, destination: e.target.value})} 
                    placeholder="例如: 東京, 日本"
                    className="w-full bg-[#F7F4EB] border-2 border-[#E0E5D5] rounded-2xl pl-10 pr-4 py-3 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none transition-all"
                  />
                </div>
              </div>

              {/* 獨旅模式切換 */}
              <div className="bg-[#F7F4EB] rounded-2xl p-4 border-2 border-[#E0E5D5] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${editingTrip.isSoloTrip ? 'bg-[#6B99C3] text-white' : 'bg-white text-gray-300'}`}>
                    <User size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#5D534A]">獨旅模式</p>
                    <p className="text-[9px] text-gray-400 font-bold">開啟後將隱藏成員分頁</p>
                  </div>
                </div>
                <button 
                  onClick={() => setEditingTrip({...editingTrip, isSoloTrip: !editingTrip.isSoloTrip})}
                  className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${editingTrip.isSoloTrip ? 'bg-[#6B99C3]' : 'bg-gray-200'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${editingTrip.isSoloTrip ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1">起點幣別</label>
                  <select 
                    value={editingTrip.baseCurrency} 
                    onChange={(e) => setEditingTrip({...editingTrip, baseCurrency: e.target.value})}
                    className="w-full bg-[#F7F4EB] border-2 border-[#E0E5D5] rounded-2xl px-4 py-3 font-bold text-[#5D534A] outline-none appearance-none cursor-pointer"
                  >
                    {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} ({c.name})</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1">旅行幣別</label>
                  <select 
                    value={editingTrip.targetCurrency} 
                    onChange={(e) => setEditingTrip({...editingTrip, targetCurrency: e.target.value})}
                    className="w-full bg-[#F7F4EB] border-2 border-[#E0E5D5] rounded-2xl px-4 py-3 font-bold text-[#5D534A] outline-none appearance-none cursor-pointer"
                  >
                    {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} ({c.name})</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1">開始日期</label>
                  <input 
                    type="date" 
                    value={editingTrip.startDate} 
                    onChange={(e) => setEditingTrip({...editingTrip, startDate: e.target.value})} 
                    className="w-full bg-[#F7F4EB] border-2 border-[#E0E5D5] rounded-2xl px-3 py-3 text-xs font-bold text-[#5D534A] outline-none cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1">結束日期</label>
                  <input 
                    type="date" 
                    value={editingTrip.endDate} 
                    onChange={(e) => setEditingTrip({...editingTrip, endDate: e.target.value})} 
                    className="w-full bg-[#F7F4EB] border-2 border-[#E0E5D5] rounded-2xl px-3 py-3 text-xs font-bold text-[#5D534A] outline-none cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  onClick={() => setEditingTrip(null)} 
                  className="flex-1 py-3.5 bg-gray-100 rounded-2xl font-black text-gray-400 active:scale-95 transition-all"
                >
                  取消
                </button>
                <button 
                  onClick={handleSaveEdit} 
                  className="flex-1 py-3.5 bg-[#6B99C3] text-white rounded-2xl font-black soft-shadow flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  <Check size={18} strokeWidth={3} /> 儲存
                </button>
              </div>

              {trips.find(t => t.id === editingTrip.id) && (
                <button 
                  onClick={() => handleDeleteTrigger(editingTrip)}
                  className="w-full py-2 mt-2 text-red-400 font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 size={12} /> 刪除此旅程
                </button>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* 刪除確認彈窗 */}
      {tripToDelete && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <Card className="w-full max-w-xs !mb-0 shadow-2xl border-none text-center p-8 !rounded-[2.5rem] animate-in zoom-in duration-200">
            <div className="w-16 h-16 bg-red-50 text-red-400 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-red-100 shadow-inner">
              <Trash2 size={32} />
            </div>
            <h2 className="text-xl font-black text-[#5D534A] mb-2 tracking-tight">確定要刪除嗎？</h2>
            <p className="text-[11px] text-gray-400 font-bold mb-8 leading-relaxed">
              刪除後旅程「{tripToDelete.title}」的<br/>行程與所有記帳資料將無法復原。
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setTripToDelete(null)} 
                className="flex-1 py-3.5 bg-gray-50 rounded-2xl font-black text-gray-400 text-xs active:scale-95 transition-all border border-gray-100"
              >
                取消
              </button>
              <button 
                onClick={handleConfirmDelete} 
                className="flex-1 py-3.5 bg-red-400 text-white rounded-2xl font-black soft-shadow text-xs active:scale-95 transition-all"
              >
                確認刪除
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default HomeView;
