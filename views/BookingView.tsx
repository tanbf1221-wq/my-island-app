
import React, { useState, useMemo, useEffect } from 'react';
import Card from '../components/Card';
import { 
  Plane, 
  Hotel, 
  Plus, 
  X, 
  Check, 
  Trash2, 
  Ticket,
  TrainFront,
  Calendar,
  MapPin,
  ChevronRight,
  Tag,
  Clock,
  Lock,
  Eye,
  StickyNote,
  Image as ImageIcon,
  User,
  ArrowRight
} from 'lucide-react';
import { Booking, Trip } from '../types';

const MOCK_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    type: 'flight',
    title: '日本航空 JL802',
    date: '2025-05-20',
    flightNo: 'JL802',
    origin: 'TPE',
    destination: 'NRT',
    departureTime: '10:00',
    arrivalTime: '14:20',
    seat: '12A',
    terminal: 'T2',
    cost: 0,
    currency: 'TWD',
    confirmationNo: 'ABC123XYZ',
    notes: '登機門前 30 分鐘集合'
  },
  {
    id: 'b2',
    type: 'accommodation',
    title: 'APA Hotel Shinjuku',
    date: '2025-05-20',
    checkIn: '2025-05-20',
    checkOut: '2025-05-25',
    address: '新宿區西新宿7-10-5',
    checkInTime: '15:00',
    checkOutTime: '11:00',
    cost: 45000,
    currency: 'JPY',
    confirmationNo: 'RESERV-9988',
    notes: '含早餐，可提早寄放行李。',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80'
  }
];

const CATEGORY_THEMES: Record<string, { color: string, bg: string, icon: any }> = {
  flight: { color: '#6B99C3', bg: 'bg-[#6B99C3]', icon: Plane },
  accommodation: { color: '#FF89A3', bg: 'bg-[#FF89A3]', icon: Hotel },
  ticket: { color: '#A58BFF', bg: 'bg-[#A58BFF]', icon: Ticket },
  transport: { color: '#E6A15C', bg: 'bg-[#E6A15C]', icon: TrainFront }
};

interface BookingViewProps {
  trip: Trip;
}

const BookingView: React.FC<BookingViewProps> = ({ trip }) => {
  // Load bookings from localStorage
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem(`bookings_${trip.id}`);
    return saved ? JSON.parse(saved) : MOCK_BOOKINGS;
  });

  // Persist bookings
  useEffect(() => {
    localStorage.setItem(`bookings_${trip.id}`, JSON.stringify(bookings));
  }, [bookings, trip.id]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Partial<Booking> | null>(null);

  const openModal = (booking?: Booking) => {
    if (booking) {
      setEditingBooking({ ...booking });
    } else {
      setEditingBooking({
        id: Math.random().toString(36).substr(2, 9),
        type: 'flight',
        title: '',
        date: new Date().toISOString().split('T')[0],
        cost: 0,
        currency: 'TWD',
        origin: '',
        destination: '',
        departureTime: '00:00',
        arrivalTime: '00:00',
        seat: '',
        terminal: '',
        notes: '',
        checkIn: new Date().toISOString().split('T')[0],
        checkOut: new Date().toISOString().split('T')[0],
        address: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!editingBooking || !editingBooking.title) return;
    setBookings(prev => {
      const exists = prev.find(b => b.id === editingBooking.id);
      if (exists) return prev.map(b => b.id === editingBooking.id ? (editingBooking as Booking) : b);
      return [...prev, editingBooking as Booking];
    });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-24 px-1">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-3xl font-black text-[#5D534A]">預訂憑證</h1>
          <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-widest">Adventure Documentation</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-[#6B99C3] text-white px-5 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 soft-shadow active:scale-95 transition-all"
        >
          <Plus size={16} strokeWidth={3} /> 新增
        </button>
      </div>

      <div className="space-y-5">
        {bookings.map((booking) => {
          const theme = CATEGORY_THEMES[booking.type] || CATEGORY_THEMES.flight;

          if (booking.type === 'flight') {
            return (
              <div 
                key={booking.id} 
                onClick={() => openModal(booking)}
                className="bg-white rounded-[1.2rem] border border-[#E0E5D5] soft-shadow overflow-hidden group cursor-pointer active:scale-[0.98] transition-all relative"
              >
                <div className="absolute left-[-6px] top-[28%] w-3.5 h-3.5 bg-[#F7F4EB] rounded-full border border-[#E0E5D5] z-10" />
                <div className="absolute right-[-6px] top-[28%] w-3.5 h-3.5 bg-[#F7F4EB] rounded-full border border-[#E0E5D5] z-10" />
                
                <div className="p-2.5 px-5 flex items-center justify-between border-b border-dashed border-gray-100 bg-gray-50/20" style={{ borderBottomColor: `${theme.color}20` }}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white shadow-sm" style={{ backgroundColor: theme.color }}>
                      <Plane size={14} />
                    </div>
                    <div className="flex items-baseline gap-2.5">
                      <h4 className="font-black text-lg text-[#5D534A] leading-none tracking-tight">{booking.flightNo || 'FLIGHT'}</h4>
                      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{booking.date}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 px-6 pt-5 pb-3 flex items-center justify-between relative bg-gradient-to-br from-white to-gray-50/30">
                   <div className="flex-1">
                      <h5 className="text-sm font-black text-[#374151] opacity-40 uppercase tracking-tight leading-none mb-1">{booking.origin || '---'}</h5>
                      <p className="text-xl font-black tracking-tighter leading-none" style={{ color: theme.color }}>{booking.departureTime}</p>
                   </div>
                   
                   <div className="flex flex-col items-center px-6 relative">
                      <div className="absolute top-1/2 left-0 right-0 h-[1.5px] border-t border-dashed border-gray-200 -translate-y-1/2" />
                      <div className="relative z-20 bg-white p-1 rounded-full shadow-sm border border-gray-50">
                        <Plane size={14} style={{ color: theme.color }} className="transform -rotate-45" />
                      </div>
                   </div>

                   <div className="flex-1 text-right">
                      <h5 className="text-sm font-black text-[#374151] opacity-40 uppercase tracking-tight leading-none mb-1">{booking.destination || '---'}</h5>
                      <p className="text-xl font-black tracking-tighter leading-none" style={{ color: theme.color }}>{booking.arrivalTime}</p>
                   </div>
                </div>

                {booking.notes && (
                  <div className="px-6 pb-2 -mt-1">
                     <div className="flex gap-1.5 items-start bg-gray-50/50 p-2 rounded-xl border border-gray-100/50">
                        <StickyNote size={10} className="text-gray-300 mt-0.5 shrink-0" />
                        <p className="text-[9px] font-bold text-gray-400 line-clamp-1 italic">{booking.notes}</p>
                     </div>
                  </div>
                )}

                <div className="px-6 pb-3 pt-2 flex justify-between items-center border-t border-gray-50 bg-gray-50/10">
                   <div className="flex gap-6">
                      <div className="flex flex-col">
                        <span className="text-gray-300 uppercase font-black text-[7px] mb-0.5">Seat</span>
                        <span className="text-[#5D534A] font-black text-lg leading-none">{booking.seat || '--'}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-300 uppercase font-black text-[7px] mb-0.5">Terminal</span>
                        <span className="text-[#5D534A] font-black text-lg leading-none">{booking.terminal || '--'}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-300 uppercase font-black text-[7px] mb-0.5">Conf.</span>
                        <span className="text-[#5D534A] font-black text-lg leading-none uppercase tracking-tighter">{booking.confirmationNo?.slice(0,6) || '--'}</span>
                      </div>
                   </div>
                </div>
              </div>
            );
          }

          if (booking.type === 'accommodation') {
            return (
              <Card 
                key={booking.id} 
                onClick={() => openModal(booking)}
                className="p-0 overflow-hidden group border border-[#E0E5D5] soft-shadow"
              >
                <div className="flex h-40">
                   <div className="w-32 bg-gray-100 shrink-0 relative overflow-hidden">
                      {booking.image ? (
                        <img src={booking.image} className="w-full h-full object-cover" alt="Hotel" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <Hotel size={24} />
                        </div>
                      )}
                      <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-md p-1.5 rounded-lg shadow-sm border border-white/20">
                        <Hotel size={14} style={{ color: theme.color }} />
                      </div>
                   </div>
                   <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="font-black text-[#374151] text-sm truncate">{booking.title}</h3>
                          <ChevronRight size={14} className="text-gray-200 shrink-0" />
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-black mt-1.5 w-fit px-2 py-0.5 rounded-md" style={{ backgroundColor: `${theme.color}15`, color: theme.color }}>
                          <Calendar size={10} />
                          <span>{booking.checkIn} ～ {booking.checkOut}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] text-gray-400 font-bold mt-2">
                          <MapPin size={10} style={{ color: theme.color }} />
                          <span className="truncate">{booking.address || '尚未填寫地址'}</span>
                        </div>
                        {booking.notes && (
                          <div className="flex items-start gap-1.5 mt-2">
                            <StickyNote size={9} className="text-gray-300 mt-0.5 shrink-0" />
                            <p className="text-[9px] font-bold text-gray-400 line-clamp-1 italic">{booking.notes}</p>
                          </div>
                        )}
                      </div>
                      <div className="flex justify-between items-end border-t border-gray-50 pt-2.5">
                        <div className="flex gap-4">
                           <div>
                             <p className="text-[8px] font-black text-gray-300 uppercase">IN</p>
                             <p className="text-[10px] font-black text-[#374151]">{booking.checkInTime || '15:00'}</p>
                           </div>
                           <div>
                             <p className="text-[8px] font-black text-gray-300 uppercase">OUT</p>
                             <p className="text-[10px] font-black text-[#374151]">{booking.checkOutTime || '11:00'}</p>
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="text-[8px] font-black text-gray-300 uppercase">Cost</p>
                           <p className="text-[11px] font-black" style={{ color: theme.color }}>{booking.currency} {booking.cost?.toLocaleString()}</p>
                        </div>
                      </div>
                   </div>
                </div>
              </Card>
            );
          }

          const TypeIcon = theme.icon;
          return (
            <Card 
              key={booking.id} 
              onClick={() => openModal(booking)}
              className="p-4 flex items-center gap-4 bg-white border border-[#E0E5D5] soft-shadow active:scale-[0.98] transition-all relative overflow-hidden"
            >
              <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: theme.color }}></div>
              
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm" style={{ backgroundColor: `${theme.color}15`, color: theme.color }}>
                <TypeIcon size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="font-black text-[#374151] truncate text-base leading-tight">{booking.title}</h3>
                  <ChevronRight size={16} className="text-gray-200" />
                </div>
                <div className="flex flex-col gap-1 mt-1.5">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-tight" style={{ color: theme.color }}>
                      <Calendar size={10} /> {booking.date}
                    </div>
                    {booking.address && (
                      <div className="flex items-center gap-1 text-[9px] text-gray-300 font-bold truncate">
                        <MapPin size={10} className="opacity-60" /> {booking.address}
                      </div>
                    )}
                  </div>
                  {booking.notes && (
                    <div className="mt-1 flex items-start gap-1.5 opacity-60">
                      <StickyNote size={10} className="mt-0.5 shrink-0 text-gray-400" />
                      <p className="text-[9px] font-bold text-gray-500 italic line-clamp-1">{booking.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {isModalOpen && editingBooking && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="w-full max-w-sm bg-[#F9F9F7] rounded-[2.5rem] shadow-2xl p-7 relative animate-in zoom-in duration-200 max-h-[90vh] overflow-y-auto no-scrollbar">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-[#374151]">
                  {bookings.find(b => b.id === editingBooking.id) ? '編輯預訂' : '新增預訂'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:text-red-400">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-5">
                <div className="bg-white rounded-2xl p-1.5 border border-gray-100 shadow-sm flex">
                   {[
                     { id: 'flight', icon: Plane, label: '機票' },
                     { id: 'accommodation', icon: Hotel, label: '住宿' },
                     { id: 'ticket', icon: Ticket, label: '票券' },
                     { id: 'transport', icon: TrainFront, label: '交通' },
                   ].map(t => (
                     <button 
                      key={t.id}
                      onClick={() => setEditingBooking({...editingBooking, type: t.id as any})}
                      className={`flex-1 flex flex-col items-center py-2.5 rounded-xl transition-all ${editingBooking.type === t.id ? 'bg-[#6B99C3] text-white shadow-md scale-105' : 'text-gray-300'}`}
                      style={{ backgroundColor: editingBooking.type === t.id ? CATEGORY_THEMES[t.id].color : undefined }}
                     >
                       <t.icon size={16} />
                       <span className="text-[9px] font-black mt-1">{t.label}</span>
                     </button>
                   ))}
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 ml-1">項目名稱</label>
                    <input 
                      type="text" 
                      value={editingBooking.title || ''} 
                      onChange={(e) => setEditingBooking({...editingBooking, title: e.target.value})} 
                      placeholder="例: 日本航空 JL802" 
                      className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-3.5 font-bold text-sm outline-none focus:border-[#6B99C3] shadow-sm transition-all" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 ml-1">日期</label>
                    <div className="relative">
                      <Calendar size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                      <input 
                        type="date" 
                        value={editingBooking.date || ''} 
                        onChange={(e) => setEditingBooking({...editingBooking, date: e.target.value})} 
                        className="w-full bg-white border border-gray-100 rounded-2xl pl-10 pr-3 py-3 font-black text-xs outline-none shadow-sm" 
                      />
                    </div>
                  </div>

                  {editingBooking.type === 'flight' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-400 ml-1">航班編號</label>
                          <input type="text" value={editingBooking.flightNo || ''} onChange={(e) => setEditingBooking({...editingBooking, flightNo: e.target.value.toUpperCase()})} placeholder="JL802" className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-3 font-black text-sm outline-none focus:border-[#6B99C3] shadow-sm" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-400 ml-1">座號</label>
                          <input type="text" value={editingBooking.seat || ''} onChange={(e) => setEditingBooking({...editingBooking, seat: e.target.value.toUpperCase()})} placeholder="12A" className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-3 font-black text-sm outline-none focus:border-[#6B99C3] shadow-sm" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-400 ml-1">出發地點 / 時間</label>
                          <div className="space-y-2">
                             <input type="text" value={editingBooking.origin || ''} onChange={(e) => setEditingBooking({...editingBooking, origin: e.target.value.toUpperCase()})} placeholder="TPE" className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-3 font-black text-sm outline-none focus:border-[#6B99C3] shadow-sm" />
                             <input type="time" value={editingBooking.departureTime || ''} onChange={(e) => setEditingBooking({...editingBooking, departureTime: e.target.value})} className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-3 font-black text-sm outline-none" />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-400 ml-1">抵達地點 / 時間</label>
                          <div className="space-y-2">
                             <input type="text" value={editingBooking.destination || ''} onChange={(e) => setEditingBooking({...editingBooking, destination: e.target.value.toUpperCase()})} placeholder="NRT" className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-3 font-black text-sm outline-none focus:border-[#6B99C3] shadow-sm" />
                             <input type="time" value={editingBooking.arrivalTime || ''} onChange={(e) => setEditingBooking({...editingBooking, arrivalTime: e.target.value})} className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-3 font-black text-sm outline-none" />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-400 ml-1">航廈 (選填)</label>
                        <input type="text" value={editingBooking.terminal || ''} onChange={(e) => setEditingBooking({...editingBooking, terminal: e.target.value})} placeholder="例: T1" className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-3 font-black text-sm outline-none focus:border-[#6B99C3] shadow-sm" />
                      </div>
                    </div>
                  )}

                  {editingBooking.type === 'accommodation' && (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-400 ml-1">地址</label>
                        <div className="relative group">
                          <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                          <input type="text" value={editingBooking.address || ''} onChange={(e) => setEditingBooking({...editingBooking, address: e.target.value})} placeholder="輸入飯店地址..." className="w-full bg-white border border-gray-100 rounded-2xl pl-10 pr-5 py-3.5 font-bold text-sm outline-none focus:border-[#6B99C3] shadow-sm" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest">入住日期</label>
                            <input type="date" value={editingBooking.checkIn || ''} onChange={(e) => setEditingBooking({...editingBooking, checkIn: e.target.value})} className="w-full bg-white border border-gray-100 rounded-2xl px-3 py-3 font-black text-xs outline-none shadow-sm" />
                         </div>
                         <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest">退房日期</label>
                            <input type="date" value={editingBooking.checkOut || ''} onChange={(e) => setEditingBooking({...editingBooking, checkOut: e.target.value})} className="w-full bg-white border border-gray-100 rounded-2xl px-3 py-3 font-black text-xs outline-none shadow-sm" />
                         </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-300 uppercase ml-1">入住時間</label>
                            <input type="time" value={editingBooking.checkInTime || ''} onChange={(e) => setEditingBooking({...editingBooking, checkInTime: e.target.value})} className="w-full bg-white border border-gray-100 rounded-2xl px-3 py-3 font-black text-xs outline-none shadow-sm" />
                         </div>
                         <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-300 uppercase ml-1">退房時間</label>
                            <input type="time" value={editingBooking.checkOutTime || ''} onChange={(e) => setEditingBooking({...editingBooking, checkOutTime: e.target.value})} className="w-full bg-white border border-gray-100 rounded-2xl px-3 py-3 font-black text-xs outline-none shadow-sm" />
                         </div>
                      </div>
                    </div>
                  )}

                  {(editingBooking.type === 'transport' || editingBooking.type === 'ticket') && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-400 ml-1">地點 / 地址 (選填)</label>
                      <div className="relative group">
                        <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                        <input type="text" value={editingBooking.address || ''} onChange={(e) => setEditingBooking({...editingBooking, address: e.target.value})} placeholder="輸入地點資訊..." className="w-full bg-white border border-gray-100 rounded-2xl pl-10 pr-5 py-3.5 font-bold text-sm outline-none focus:border-[#6B99C3] shadow-sm" />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 ml-1">確認編號</label>
                    <div className="relative">
                      <Tag size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                      <input type="text" value={editingBooking.confirmationNo || ''} onChange={(e) => setEditingBooking({...editingBooking, confirmationNo: e.target.value})} placeholder="RESERV-123" className="w-full bg-white border border-gray-100 rounded-2xl pl-10 pr-3 py-3 font-black text-xs outline-none uppercase shadow-sm" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 ml-1">備註 / 憑證細節</label>
                    <div className="relative">
                      <StickyNote size={16} className="absolute left-4 top-4 text-gray-300" />
                      <textarea 
                        rows={2} 
                        value={editingBooking.notes || ''} 
                        onChange={(e) => setEditingBooking({...editingBooking, notes: e.target.value})} 
                        placeholder="例: 已線上報到、含早餐、PDF存放在雲端..." 
                        className="w-full bg-white border border-gray-100 rounded-2xl pl-11 pr-5 py-4 font-bold text-xs outline-none focus:border-[#6B99C3] shadow-sm resize-none" 
                      />
                    </div>
                  </div>

                  {editingBooking.type !== 'flight' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-400 ml-1">花費金額</label>
                        <input type="number" value={editingBooking.cost || ''} onChange={(e) => setEditingBooking({...editingBooking, cost: Number(e.target.value)})} placeholder="0" className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-3 font-black text-sm outline-none shadow-sm" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-400 ml-1">幣別</label>
                        <select value={editingBooking.currency} onChange={(e) => setEditingBooking({...editingBooking, currency: e.target.value})} className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-3 font-black text-sm outline-none appearance-none cursor-pointer shadow-sm">
                           <option value="TWD">TWD ($)</option>
                           <option value="JPY">JPY (¥)</option>
                           <option value="KRW">KRW (₩)</option>
                           <option value="USD">USD ($)</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 space-y-3">
                  <button 
                    onClick={handleSave} 
                    className="w-full py-4 bg-[#6B99C3] text-white rounded-2xl font-black text-base shadow-lg active:scale-95 transition-all"
                  >
                    儲存預訂資訊
                  </button>
                  {bookings.find(b => b.id === editingBooking.id) && (
                    <button 
                      onClick={() => {
                        if(confirm('確定要刪除這份預訂資料嗎？')) {
                          setBookings(prev => prev.filter(b => b.id !== editingBooking.id));
                          setIsModalOpen(false);
                        }
                      }}
                      className="w-full py-2 text-red-400 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-red-50 rounded-xl transition-all"
                    >
                      <Trash2 size={14} /> 刪除此預訂資料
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

export default BookingView;
