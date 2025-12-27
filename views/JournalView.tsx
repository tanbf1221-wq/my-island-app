
import React, { useState, useRef, useEffect } from 'react';
import Card from '../components/Card';
import { 
  Camera, 
  Heart, 
  MessageCircle, 
  MapPin, 
  Share2, 
  Plus, 
  X, 
  Check, 
  Trash2, 
  Edit3,
  Image as ImageIcon,
  Type,
  Calendar as CalendarIcon,
  Upload
} from 'lucide-react';
import { MOCK_MEMBERS } from '../constants';
import { JournalEntry, Trip } from '../types';

const INITIAL_JOURNALS: JournalEntry[] = [
  { 
    id: 'j1',
    authorId: '1',
    date: '2024-05-20', 
    location: '新宿御苑',
    content: '天氣超好！這裡的草皮好舒服 🌳 跟朋友在這邊野餐了好久，真的不想離開。',
    images: ['https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80']
  },
  { 
    id: 'j2',
    authorId: '2',
    date: '2024-05-21', 
    location: '築地市場',
    content: '海膽拌飯真的太神了... 大家一定要來試試看！😭🍣 鮮甜的味道現在想起來還在流口水。',
    images: ['https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80']
  }
];

interface JournalViewProps {
  trip: Trip;
}

const JournalView: React.FC<JournalViewProps> = ({ trip }) => {
  // Load journals from localStorage
  const [journals, setJournals] = useState<JournalEntry[]>(() => {
    const saved = localStorage.getItem(`journals_${trip.id}`);
    return saved ? JSON.parse(saved) : INITIAL_JOURNALS;
  });

  // Persist journals
  useEffect(() => {
    localStorage.setItem(`journals_${trip.id}`, JSON.stringify(journals));
  }, [journals, trip.id]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<Partial<JournalEntry> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenModal = (entry?: JournalEntry) => {
    if (entry) {
      setEditingEntry(entry);
    } else {
      setEditingEntry({
        id: Math.random().toString(36).substr(2, 9),
        authorId: '1',
        date: new Date().toISOString().split('T')[0],
        location: '',
        content: '',
        images: [],
      });
    }
    setIsModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingEntry(prev => ({
          ...prev,
          images: [reader.result as string]
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!editingEntry || !editingEntry.content) return;

    setJournals(prev => {
      const exists = prev.find(j => j.id === editingEntry.id);
      if (exists) {
        return prev.map(j => j.id === editingEntry.id ? (editingEntry as JournalEntry) : j);
      }
      return [editingEntry as JournalEntry, ...prev];
    });
    setIsModalOpen(false);
    setEditingEntry(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('確定要刪除這篇珍貴的回憶嗎？刪除後無法復原喔！')) {
      setJournals(prev => prev.filter(j => j.id !== id));
      setIsModalOpen(false);
    }
  };

  return (
    <div className="space-y-5 pb-24">
      <div className="flex justify-between items-center px-1">
        <div>
          <h1 className="text-3xl font-black text-[#5D534A]">旅行日誌</h1>
          <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-widest">Capture every moment</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-[#6B99C3] text-white p-3 rounded-2xl soft-shadow active:scale-90 transition-all"
        >
          <Camera size={22} strokeWidth={2.5} />
        </button>
      </div>

      <div className="space-y-6">
        {journals.map((post) => {
          const user = MOCK_MEMBERS.find(m => m.id === post.authorId) || MOCK_MEMBERS[0];
          return (
            <div key={post.id} className="animate-in fade-in slide-in-from-bottom-3 duration-500">
              <Card className="p-0 overflow-hidden !rounded-[1.75rem] bg-white border-none relative group soft-shadow-lg">
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img src={user.avatar} className="w-8 h-8 rounded-full border-2 border-[#E0E5D5]" alt="User" />
                    <div>
                      <h4 className="font-black text-xs text-[#5D534A]">{user.name}</h4>
                      <div className="flex items-center gap-1 text-[8px] text-gray-300 font-black uppercase tracking-widest">
                        <CalendarIcon size={8} /> {post.date}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleOpenModal(post)}
                    className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center text-gray-300 hover:text-[#6B99C3] transition-colors active:scale-90"
                  >
                    <Edit3 size={14} />
                  </button>
                </div>

                <div className="px-4">
                   <div className="bg-white p-2 pb-5 rounded-lg shadow-sm border border-gray-100 transform -rotate-[0.5deg] group-hover:rotate-0 transition-transform duration-500">
                     <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-gray-50">
                        {post.images && post.images.length > 0 ? (
                          <img 
                            src={post.images[0]} 
                            className="w-full h-full object-cover" 
                            alt="Journal" 
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-gray-200">
                            <ImageIcon size={32} strokeWidth={1} />
                            <span className="text-[8px] font-black mt-1">NO PHOTO</span>
                          </div>
                        )}
                     </div>
                     {post.location && (
                       <div className="mt-2.5 flex items-center gap-1 text-[#6B99C3]">
                         <MapPin size={10} strokeWidth={3} />
                         <span className="text-[9px] font-black tracking-tight">{post.location}</span>
                       </div>
                     )}
                   </div>
                </div>

                <div className="p-4">
                  <p className="text-[#5D534A] text-sm leading-snug font-bold mb-4">
                    {post.content}
                  </p>
                  
                  <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                    <div className="flex gap-4">
                      <button className="flex items-center gap-1.5 text-gray-200 hover:text-red-400 transition-colors group/heart">
                        <Heart size={18} className="group-active/heart:scale-125 transition-transform" /> <span className="text-[10px] font-black">12</span>
                      </button>
                      <button className="flex items-center gap-1.5 text-gray-200 hover:text-[#6B99C3] transition-colors">
                        <MessageCircle size={18} /> <span className="text-[10px] font-black">3</span>
                      </button>
                    </div>
                    <button className="text-gray-200 hover:text-gray-400 transition-colors">
                      <Share2 size={18} />
                    </button>
                  </div>
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      {journals.length === 0 && (
        <div className="text-center py-24 opacity-20">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-gray-300">
            <Camera size={32} />
          </div>
          <p className="font-black text-xs text-[#5D534A]">還沒有任何紀錄...<br/>快拍下第一張冒險照片吧！</p>
        </div>
      )}

      {isModalOpen && editingEntry && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
           <div className="w-full max-w-sm bg-white rounded-[2rem] shadow-2xl p-6 relative animate-in zoom-in duration-300 max-h-[90vh] overflow-y-auto no-scrollbar">
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="absolute top-5 right-5 text-gray-300 hover:text-red-400 transition-colors"
              >
                <X size={22} />
              </button>
              
              <h2 className="text-xl font-black text-[#5D534A] mb-6 flex items-center gap-3">
                <div className="w-9 h-9 bg-[#6B99C3]/10 rounded-xl flex items-center justify-center text-[#6B99C3]">
                  <Camera size={18} />
                </div>
                {journals.find(j => j.id === editingEntry.id) ? '編輯紀錄' : '寫下冒險'}
              </h2>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#6B99C3] uppercase ml-1 flex items-center gap-1.5 tracking-widest">
                    <ImageIcon size={10} /> 冒險瞬間
                  </label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleFileChange}
                  />
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full aspect-video bg-gray-50 border-2 border-dashed border-gray-100 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-white hover:border-[#6B99C3] transition-all group overflow-hidden"
                  >
                    {editingEntry.images?.[0] ? (
                      <div className="w-full h-full relative group">
                        <img src={editingEntry.images[0]} className="w-full h-full object-cover" alt="Preview" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white font-black text-[10px] transition-opacity">
                           <RefreshCw size={18} className="mr-2" /> 更換照片
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                          <Upload size={18} className="text-gray-300 group-hover:text-[#6B99C3]" />
                        </div>
                        <span className="text-[9px] font-black text-gray-300 group-hover:text-[#6B99C3]">點擊選擇或拍攝相片</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#6B99C3] uppercase ml-1 flex items-center gap-1.5 tracking-widest">
                      <CalendarIcon size={10} /> 日期
                    </label>
                    <input 
                      type="date" 
                      value={editingEntry.date || ''} 
                      onChange={(e) => setEditingEntry({...editingEntry, date: e.target.value})} 
                      className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-3 py-3 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none text-[11px]" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#6B99C3] uppercase ml-1 flex items-center gap-1.5 tracking-widest">
                      <MapPin size={10} /> 地點
                    </label>
                    <input 
                      type="text" 
                      value={editingEntry.location || ''} 
                      onChange={(e) => setEditingEntry({...editingEntry, location: e.target.value})} 
                      placeholder="標記這在哪裡..." 
                      className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-3 py-3 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none text-[11px] shadow-inner" 
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#6B99C3] uppercase ml-1 flex items-center gap-1.5 tracking-widest">
                    <Type size={10} /> 當時的心情
                  </label>
                  <textarea 
                    rows={3} 
                    value={editingEntry.content || ''} 
                    onChange={(e) => setEditingEntry({...editingEntry, content: e.target.value})} 
                    placeholder="寫下你的心情筆記..." 
                    className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-4 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none text-xs resize-none shadow-inner leading-relaxed" 
                  />
                </div>

                <div className="pt-3 space-y-2">
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setIsModalOpen(false)} 
                      className="flex-1 py-3.5 bg-gray-100 rounded-xl font-black text-gray-400 text-xs active:scale-95 transition-all"
                    >
                      取消
                    </button>
                    <button 
                      onClick={handleSave} 
                      disabled={!editingEntry.content}
                      className="flex-1 py-3.5 bg-[#6B99C3] text-white rounded-xl font-black text-xs soft-shadow flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
                    >
                      <Check size={16} strokeWidth={4} /> 儲存回憶
                    </button>
                  </div>
                  
                  {journals.find(j => j.id === editingEntry.id) && (
                    <button 
                      onClick={() => handleDelete(editingEntry.id!)} 
                      className="w-full py-2 text-red-400 font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={10} /> 刪除這篇回憶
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

export default JournalView;

const RefreshCw = ({ size, className }: { size?: number, className?: string }) => (
  <svg 
    width={size || 24} 
    height={size || 24} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
    <path d="M3 21v-5h5" />
  </svg>
);
