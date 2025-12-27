import * as React from 'react';
import { useState, useMemo, useEffect, useRef } from 'react';
import { CATEGORY_MAP, WEATHER_ICONS } from '../constants';
import { Trip, ScheduleItem, Category } from '../types';
import { 
  MapPin, 
  ChevronLeft, 
  Edit3, 
  Plus,
  Calendar,
  Check,
  X,
  GripVertical,
  Clock,
  Type as TypeIcon,
  Palmtree,
  Trash2,
  Car,
  Footprints,
  Bus,
  TrainFront,
  MoreHorizontal,
  RefreshCw,
  List as ListIcon,
  Map as MapIcon
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import L from 'leaflet';

interface ScheduleViewProps {
  trip: Trip;
  onUpdateTrip: (trip: Trip) => void;
  onGoHome: () => void;
}

const CATEGORY_OPTIONS: { id: Category; label: string }[] = [
  { id: 'attraction', label: '景點' },
  { id: 'food', label: '美食' },
  { id: 'transport', label: '交通' },
  { id: 'hotel', label: '住宿' },
  { id: 'shopping', label: '購物' },
  { id: 'other', label: '其他' },
];

const TRANSPORT_MODES = [
  { id: 'taxi', icon: Car, label: '計程車', color: '#F4A261' },
  { id: 'walk', icon: Footprints, label: '步行', color: '#6B99C3' },
  { id: 'bus', icon: Bus, label: '公車', color: '#889E73' },
  { id: 'subway', icon: TrainFront, label: '地鐵', color: '#A58BFF' },
  { id: 'other', icon: MoreHorizontal, label: '其他', color: '#94A3B8' },
];

const ScheduleView: React.FC<ScheduleViewProps> = ({ trip, onUpdateTrip, onGoHome }) => {
  const [selectedDateIndex, setSelectedDateIndex] = useState(0);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const tripDates = useMemo(() => {
    const dates: string[] = [];
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    const curr = new Date(start);

    while (curr <= end) {
      dates.push(curr.toISOString().split('T')[0]);
      curr.setDate(curr.getDate() + 1);
      if (dates.length > 31) break;
    }
    return dates;
  }, [trip.startDate, trip.endDate]);

  const [items, setItems] = useState<ScheduleItem[]>(() => {
    const saved = localStorage.getItem(`schedule_${trip.id}`);
    const defaultItems = [
      { id: '1', date: tripDates[0], time: '09:00', title: '東京迪士尼樂園', location: '千葉県浦安市舞浜1-1', category: 'attraction', transportMode: 'subway', note: '記得買 DPA，建議先去排太空山 🚀', lat: 35.6329, lng: 139.8804 },
      { id: '2', date: tripDates[0], time: '13:00', title: '水晶宮餐廳', location: '東京ディズニーランド アドベンチャーランド', category: 'food', transportMode: 'walk', note: '已預約，預約號碼：A1234567', lat: 35.6320, lng: 139.8810 },
    ];
    return saved ? JSON.parse(saved) : defaultItems;
  });

  useEffect(() => {
    localStorage.setItem(`schedule_${trip.id}`, JSON.stringify(items));
  }, [items, trip.id]);

  const [weatherData, setWeatherData] = useState<{
    temp: number;
    maxTemp: number;
    minTemp: number;
    condition: 'sunny' | 'rainy' | 'cloudy';
    locationName: string;
    hourly: { hour: string; temp: number; icon: 'sunny' | 'rainy' | 'cloudy' }[];
  } | null>(null);
  const [isFetchingWeather, setIsFetchingWeather] = useState(false);

  const selectedDate = tripDates[selectedDateIndex] || tripDates[0];
  const [editingItem, setEditingItem] = useState<Partial<ScheduleItem> | null>(null);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

  const [editForm, setEditForm] = useState({
    startDate: trip.startDate,
    endDate: trip.endDate
  });

  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  const currentDailyItems = useMemo(() => {
    return items.filter(item => item.date === selectedDate);
  }, [items, selectedDate]);

  // Map Initialization and Update Logic
  useEffect(() => {
    if (viewMode === 'map' && mapContainerRef.current) {
      if (!mapInstanceRef.current) {
        mapInstanceRef.current = L.map(mapContainerRef.current, {
          zoomControl: false,
          attributionControl: false
        }).setView([0, 0], 2);
        
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
          maxZoom: 19
        }).addTo(mapInstanceRef.current);
      }

      // Clear existing markers
      mapInstanceRef.current.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
          mapInstanceRef.current?.removeLayer(layer);
        }
      });

      const markers: L.LatLngExpression[] = [];
      currentDailyItems.forEach(item => {
        if (item.lat && item.lng) {
          const color = CATEGORY_MAP[item.category]?.color || '#6B99C3';
          const icon = L.divIcon({
            className: 'custom-div-icon',
            html: `<div style="background-color: white; padding: 4px; border-radius: 50%; box-shadow: 0 2px 4px rgba(0,0,0,0.2);"><div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%;"></div></div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11]
          });

          const marker = L.marker([item.lat, item.lng], { icon })
            .addTo(mapInstanceRef.current!)
            .bindPopup(`
              <div style="font-family: 'Varela Round', sans-serif; padding: 5px;">
                <b style="color: #374151;">${item.title}</b><br/>
                <span style="font-size: 10px; color: #94A3B8;">${item.time}</span>
              </div>
            `);
          
          markers.push([item.lat, item.lng]);
        }
      });

      if (markers.length > 0) {
        const bounds = L.latLngBounds(markers);
        mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });
      }
    }
    
    return () => {
      // Clean up map instance if the component unmounts
      if (viewMode === 'list' && mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [viewMode, currentDailyItems, selectedDateIndex]);

  const fetchRealtimeWeather = async () => {
    setIsFetchingWeather(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error('Geolocation not supported'));
          return;
        }
        navigator.geolocation.getCurrentPosition(resolve, reject, { 
          timeout: 8000,
          enableHighAccuracy: false
        });
      });
      
      const { latitude, longitude } = position.coords;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Predict current weather for coordinates (${latitude}, ${longitude}). Provide realistic data for the current date.`,
        config: {
          systemInstruction: "You are a professional weather expert. Provide a structured weather report in JSON format only. No markdown tags.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              temp: { type: Type.NUMBER },
              maxTemp: { type: Type.NUMBER },
              minTemp: { type: Type.NUMBER },
              condition: { type: Type.STRING, description: "Must be one of: sunny, rainy, cloudy" },
              locationName: { type: Type.STRING },
              hourly: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hour: { type: Type.STRING },
                    temp: { type: Type.NUMBER },
                    icon: { type: Type.STRING, description: "Must be one of: sunny, rainy, cloudy" }
                  },
                  required: ["hour", "temp", "icon"]
                }
              }
            },
            required: ["temp", "maxTemp", "minTemp", "condition", "locationName", "hourly"]
          }
        }
      });

      const cleanJson = response.text?.trim() || '{}';
      const data = JSON.parse(cleanJson);
      setWeatherData(data);
    } catch (err) {
      console.error('Weather fetch error details:', err);
      setWeatherData({
        temp: 20,
        maxTemp: 24,
        minTemp: 16,
        condition: 'sunny',
        locationName: '目前位置',
        hourly: [
          { hour: '09:00', temp: 18, icon: 'sunny' },
          { hour: '12:00', temp: 22, icon: 'sunny' },
          { hour: '15:00', temp: 24, icon: 'cloudy' },
          { hour: '18:00', temp: 20, icon: 'cloudy' },
          { hour: '21:00', temp: 18, icon: 'sunny' },
        ]
      });
    } finally {
      setIsFetchingWeather(false);
    }
  };

  useEffect(() => {
    fetchRealtimeWeather();
  }, [selectedDate]);

  const geocodeLocation = async (locationName: string) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Find the precise latitude and longitude for this place: "${locationName}". The location is near ${trip.destination}.`,
        config: {
          systemInstruction: "You are a geocoding expert. Return only the coordinates in JSON format. No extra text.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              lat: { type: Type.NUMBER },
              lng: { type: Type.NUMBER }
            },
            required: ["lat", "lng"]
          }
        }
      });
      return JSON.parse(response.text || '{}');
    } catch (e) {
      console.error("Geocoding failed", e);
      return null;
    }
  };

  const handleOpenItemModal = (item?: ScheduleItem) => {
    if (item) {
      setEditingItem(item);
    } else {
      setEditingItem({
        id: Math.random().toString(36).substr(2, 9),
        date: selectedDate,
        time: '12:00',
        title: '',
        location: '',
        category: 'attraction',
        transportMode: 'walk',
        note: ''
      });
    }
    setIsItemModalOpen(true);
  };

  const handleSaveItem = async () => {
    if (!editingItem || !editingItem.title) return;
    
    setIsSaving(true);
    let updatedItem = { ...editingItem };

    const existing = items.find(i => i.id === editingItem.id);
    if (editingItem.location && (!existing || existing.location !== editingItem.location)) {
      const coords = await geocodeLocation(editingItem.location);
      if (coords) {
        updatedItem.lat = coords.lat;
        updatedItem.lng = coords.lng;
      }
    }

    setItems(prev => {
      const exists = prev.find(i => i.id === updatedItem.id);
      if (exists) {
        return prev.map(i => i.id === updatedItem.id ? (updatedItem as ScheduleItem) : i);
      }
      return [...prev, updatedItem as ScheduleItem];
    });
    
    setIsSaving(false);
    setIsItemModalOpen(false);
    setEditingItem(null);
  };

  const handleDeleteItem = (id: string) => {
    if (confirm('確定要刪除這個行程嗎？')) {
      setItems(prev => prev.filter(i => i.id !== id));
      setIsItemModalOpen(false);
    }
  };

  const openInMap = (item: ScheduleItem | Partial<ScheduleItem>, type: 'google' | 'naver') => {
    const searchQuery = item.location || item.title || "";
    const encodedLocation = encodeURIComponent(searchQuery);
    const url = type === 'google' 
      ? `https://www.google.com/maps/search/?api=1&query=${encodedLocation}`
      : `https://map.naver.com/v5/search/${encodedLocation}`;
    window.open(url, '_blank');
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggingIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    const img = new Image();
    img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    e.dataTransfer.setDragImage(img, 0, 0);
  };

  const handleDragEnter = (e: React.DragEvent, targetIndex: number) => {
    if (draggingIndex === null || draggingIndex === targetIndex) return;
    
    const dailyItems = [...currentDailyItems];
    const draggedItem = dailyItems[draggingIndex];
    dailyItems.splice(draggingIndex, 1);
    dailyItems.splice(targetIndex, 0, draggedItem);
    
    const otherItems = items.filter(item => item.date !== selectedDate);
    setItems([...otherItems, ...dailyItems]);
    setDraggingIndex(targetIndex);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EB] pb-32">
      <div className="relative h-[120px] w-full overflow-hidden rounded-b-[2.5rem] shadow-sm mb-4 group">
        <img src={trip.coverImage} className="w-full h-full object-cover" alt={trip.title} />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
          <button onClick={onGoHome} className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 active:scale-90 transition-all"><ChevronLeft size={18} /></button>
          <button onClick={() => setIsEditModalOpen(true)} className="w-8 h-8 bg-[#6B99C3] backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 active:scale-90"><Edit3 size={16} /></button>
        </div>
        <div className="absolute bottom-4 left-6 text-white">
          <h1 className="text-xl font-black tracking-tight drop-shadow-md">{trip.title}</h1>
          <div className="flex items-center gap-1.5 mt-0.5">
            <p className="text-[9px] font-bold opacity-80 uppercase tracking-widest">{trip.startDate} - {trip.endDate}</p>
            <div className="bg-white/20 px-1.5 py-0.5 rounded text-[8px] font-black backdrop-blur-sm uppercase">{tripDates.length} Days</div>
          </div>
        </div>
      </div>

      <div className="px-4 mb-4">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-3 flex items-center overflow-hidden h-[80px] relative">
          {isFetchingWeather ? (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-20">
              <RefreshCw size={16} className="animate-spin text-[#6B99C3] mr-2" />
              <span className="text-[10px] font-black text-gray-400">正在獲取即時天氣...</span>
            </div>
          ) : null}
          
          <div className="flex items-center gap-2 pr-4 border-r border-gray-100 flex-shrink-0 min-w-[85px]">
            <div className="text-3xl">{WEATHER_ICONS[weatherData?.condition || 'sunny']}</div>
            <div>
              <div className="text-xl font-black text-[#374151] leading-none">{weatherData?.temp || 20}°</div>
              <p className="text-[7px] font-bold text-gray-300 uppercase mt-0.5 truncate max-w-[40px]">
                {weatherData?.locationName || '載入中'}
              </p>
            </div>
          </div>
          <div className="flex-1 pl-4 overflow-x-auto no-scrollbar">
            <div className="flex gap-6 py-0.5">
              {(weatherData?.hourly || []).map((h, i) => (
                <div key={i} className="flex flex-col items-center gap-0.5 flex-shrink-0">
                  <span className="text-[8px] text-gray-300 font-bold">{h.hour}</span>
                  <div className="text-xs">{WEATHER_ICONS[h.icon as 'sunny'|'rainy'|'cloudy' || 'sunny']}</div>
                  <span className="text-[10px] font-black text-[#5D534A]">{h.temp}°</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar px-4 mb-1">
        {tripDates.map((dateStr, idx) => {
          const d = new Date(dateStr);
          const isSelected = selectedDateIndex === idx;
          return (
            <button key={dateStr} onClick={() => setSelectedDateIndex(idx)}
              className={`flex-shrink-0 w-12 h-16 rounded-xl flex flex-col items-center justify-center transition-all border ${
                isSelected ? 'bg-[#374151] text-white border-[#374151] shadow-md scale-105' : 'bg-white text-gray-700 border-gray-200 shadow-sm'
              }`}
            >
              <span className="text-[7px] font-black uppercase mb-0.5 opacity-80 text-[#374151]">D{idx + 1}</span>
              <span className="text-lg font-black leading-none">{d.getDate()}</span>
              <span className="text-[7px] font-bold opacity-80 uppercase">{months[d.getMonth()]}</span>
            </button>
          );
        })}
      </div>

      <div className="px-4 mb-4">
        <div className="bg-white/80 backdrop-blur-md p-1.5 rounded-2xl flex border border-[#E0E5D5] soft-shadow">
          <button 
            onClick={() => setViewMode('list')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'list' ? 'bg-[#6B99C3] text-white shadow-md' : 'text-gray-400'}`}
          >
            <ListIcon size={14} /> 列表模式
          </button>
          <button 
            onClick={() => setViewMode('map')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'map' ? 'bg-[#6B99C3] text-white shadow-md' : 'text-gray-400'}`}
          >
            <MapIcon size={14} /> 地圖模式
          </button>
        </div>
      </div>

      <div className="px-4 space-y-4 pt-2 pb-10">
        {viewMode === 'map' ? (
          <div className="animate-in fade-in zoom-in duration-300">
             <div 
               ref={mapContainerRef} 
               className="w-full h-[400px] bg-white rounded-[2.5rem] border border-[#E0E5D5] soft-shadow overflow-hidden z-0"
               style={{ minHeight: '400px' }}
             />
             <div className="mt-4 bg-white/50 p-4 rounded-2xl border border-dashed border-[#E0E5D5] text-center">
                <p className="text-[10px] font-bold text-gray-400 italic">
                  🏝️ 地圖會自動對焦所有行程點<br/>點擊標記可查看行程摘要
                </p>
             </div>
          </div>
        ) : (
          <>
            {currentDailyItems.length > 0 ? currentDailyItems.map((item, index) => {
              const tagColor = CATEGORY_MAP[item.category]?.color || '#6B99C3';
              const isDragging = draggingIndex === index;
              const transport = TRANSPORT_MODES.find(m => m.id === item.transportMode);

              return (
                <div 
                  key={item.id} 
                  className={`relative pl-10 transition-all duration-300 ${isDragging ? 'opacity-40 scale-95' : 'opacity-100'}`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragEnter={(e) => handleDragEnter(e, index)}
                  onDragEnd={() => setDraggingIndex(null)}
                  onDragOver={(e) => e.preventDefault()}
                >
                  <div className="absolute left-[5px] top-0 bottom-[-16px] w-[1px] bg-gray-200/50">
                    <div 
                      className="w-3.5 h-3.5 rounded-full border-[3px] border-white -translate-x-[6.5px] mt-6 shadow-sm z-10" 
                      style={{ backgroundColor: tagColor }}
                    />
                  </div>

                  <div 
                    className="bg-white rounded-[2rem] shadow-sm border border-gray-100/50 py-4 px-5 relative group cursor-pointer active:scale-[0.99] transition-all"
                    onClick={() => handleOpenItemModal(item)}
                  >
                    <div className="absolute left-[-2px] top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab text-gray-200">
                      <GripVertical size={16} />
                    </div>

                    <div className="flex justify-between items-center mb-1.5">
                      <div 
                        className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg font-black text-[9px]"
                        style={{ backgroundColor: `${tagColor}15`, color: tagColor }}
                      >
                        {CATEGORY_MAP[item.category]?.icon}
                        {CATEGORY_OPTIONS.find(o => o.id === item.category)?.label}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {transport && (
                          <div className="flex items-center gap-1" style={{ color: transport.color }}>
                            <transport.icon size={11} />
                            <span className="w-1 h-1 bg-gray-200 rounded-full" />
                          </div>
                        )}
                        <span className="text-xl font-black text-[#94A3B8] tracking-tighter leading-none">
                          {item.time}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-black text-[#374151] truncate leading-tight">{item.title}</h3>
                          {item.location && (
                            <div 
                              className="flex items-center gap-1 text-[10px] text-gray-400 font-bold mt-1.5 tracking-tight truncate hover:text-[#4285F4] transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                                openInMap(item, 'google');
                              }}
                            >
                              <MapPin size={11} className="text-[#6B99C3] flex-shrink-0" />
                              <span className="truncate">{item.location}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                           <button 
                             onClick={() => openInMap(item, 'google')}
                             className="w-9 h-9 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center hover:bg-gray-50 active:scale-90 transition-all"
                           >
                             <div className="text-[14px] font-black text-[#4285F4] tracking-tighter">G</div>
                           </button>
                           <button 
                             onClick={() => openInMap(item, 'naver')}
                             className="w-9 h-9 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center hover:bg-gray-50 active:scale-90 transition-all"
                           >
                             <div className="w-4 h-4 bg-[#03C75A] rounded-sm flex items-center justify-center text-[8px] text-white font-black">N</div>
                           </button>
                        </div>
                      </div>
                      
                      {item.note && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          <p className="text-[11px] font-bold text-gray-400 italic leading-relaxed line-clamp-2">
                            {item.note}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="text-center py-24 animate-in fade-in zoom-in duration-700">
                <div className="w-24 h-24 bg-white/60 rounded-[3rem] flex items-center justify-center mx-auto mb-6 border-2 border-dashed border-[#E0E5D5] text-[#D1D5DB]">
                  <Palmtree size={48} strokeWidth={1.2} />
                </div>
                <h3 className="text-[#5D534A] font-black text-sm tracking-widest uppercase opacity-70">No Plans for Day {selectedDateIndex + 1}</h3>
                <p className="text-[#94A3B8] text-[11px] font-bold mt-2 leading-relaxed">點擊下方按鈕，<br/>開啟屬於你的旅行新章節吧！🏝️</p>
              </div>
            )}

            <div className="relative pl-10 pt-2">
              <div className="absolute left-[5px] top-0 h-4 w-[1px] bg-gray-200/50" />
              <button 
                onClick={() => handleOpenItemModal()}
                className="w-full bg-white/40 border-2 border-dashed border-gray-200 rounded-[2rem] py-5 flex items-center justify-center gap-3 text-gray-300 hover:bg-white hover:text-[#6B99C3] transition-all group active:scale-[0.98]"
              >
                <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm border border-dashed border-gray-100 group-hover:border-[#6B99C3] transition-all">
                  <Plus size={16} />
                </div>
                <span className="font-black text-[11px] tracking-widest uppercase text-[#94A3B8]/60 group-hover:text-[#6B99C3]">Add Adventure</span>
              </button>
            </div>
          </>
        )}
      </div>

      {isItemModalOpen && editingItem && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
           <div className="w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl p-8 relative animate-in zoom-in duration-200 max-h-[90vh] overflow-y-auto no-scrollbar">
              <button onClick={() => setIsItemModalOpen(false)} className="absolute top-6 right-6 text-gray-300 hover:text-red-400 transition-colors"><X size={24} /></button>
              <h2 className="text-2xl font-black text-[#5D534A] mb-8">
                {items.find(i => i.id === editingItem.id) ? '編輯行程' : '新增行程'}
              </h2>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest">行程分類</label>
                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                    {CATEGORY_OPTIONS.map((cat) => (
                      <button
                          key={cat.id}
                          onClick={() => setEditingItem({...editingItem, category: cat.id})}
                          className={`flex-shrink-0 flex flex-col items-center justify-center w-14 h-16 rounded-2xl transition-all gap-1.5 ${editingItem.category === cat.id ? 'bg-[#6B99C3] text-white shadow-lg scale-105' : 'bg-gray-50 text-gray-300'}`}
                          style={{ backgroundColor: editingItem.category === cat.id ? CATEGORY_MAP[cat.id]?.color : undefined }}
                      >
                        {CATEGORY_MAP[cat.id]?.icon}
                        <span className="text-[8px] font-black">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest">交通方式</label>
                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                    {TRANSPORT_MODES.map((mode) => (
                      <button
                          key={mode.id}
                          onClick={() => setEditingItem({...editingItem, transportMode: mode.id})}
                          className={`flex-shrink-0 flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all gap-1 ${editingItem.transportMode === mode.id ? 'text-white shadow-md scale-105' : 'bg-gray-50 text-gray-300'}`}
                          style={{ backgroundColor: editingItem.transportMode === mode.id ? mode.color : undefined }}
                      >
                        <mode.icon size={16} />
                        <span className="text-[8px] font-black">{mode.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 flex items-center gap-1.5 tracking-widest"><TypeIcon size={11} /> 行程名稱</label>
                  <input type="text" placeholder="例如: 東京迪士尼樂園" value={editingItem.title} onChange={(e) => setEditingItem({...editingItem, title: e.target.value})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-5 py-3.5 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none transition-all text-sm shadow-inner" />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 flex items-center gap-1.5 tracking-widest"><MapPin size={11} /> 地點 / 地址</label>
                  <input type="text" placeholder="輸入地址或關鍵字 (導航使用)" value={editingItem.location} onChange={(e) => setEditingItem({...editingItem, location: e.target.value})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-5 py-3.5 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none transition-all text-sm shadow-inner" />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest">時間</label>
                  <div className="relative">
                    <Clock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300" />
                    <input type="time" step="60" value={editingItem.time} onChange={(e) => setEditingItem({...editingItem, time: e.target.value})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl pl-10 pr-2 py-3.5 font-black text-[#5D534A] focus:border-[#6B99C3] outline-none transition-all text-xs" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 flex items-center gap-1.5 tracking-widest">備註欄位</label>
                  <textarea rows={2} placeholder="預約號碼或提醒..." value={editingItem.note} onChange={(e) => setEditingItem({...editingItem, note: e.target.value})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-5 py-3.5 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none transition-all text-xs resize-none shadow-inner" />
                </div>

                <div className="pt-4 space-y-3">
                  <div className="flex gap-3">
                    <button onClick={() => setIsItemModalOpen(false)} className="flex-1 py-4 bg-gray-100 rounded-2xl font-black text-gray-400 text-sm active:scale-95 transition-all">取消</button>
                    <button 
                      onClick={handleSaveItem} 
                      disabled={!editingItem.title || isSaving} 
                      className="flex-1 py-4 bg-[#6B99C3] text-white rounded-2xl font-black text-sm soft-shadow flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100"
                    >
                      {isSaving ? <RefreshCw size={18} className="animate-spin" /> : <Check size={18} strokeWidth={4} />}
                      {isSaving ? '定位中...' : '完成'}
                    </button>
                  </div>
                  {items.find(i => i.id === editingItem.id) && (
                    <button onClick={() => handleDeleteItem(editingItem.id!)} className="w-full py-3 text-red-400 font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={12} /> 刪除行程</button>
                  )}
                </div>
              </div>
           </div>
        </div>
      )}

      {isEditModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="w-full max-w-xs bg-white rounded-[2.5rem] shadow-2xl p-7 relative animate-in zoom-in duration-200">
            <button onClick={() => setIsEditModalOpen(false)} className="absolute top-6 right-6 text-gray-300"><X size={20} /></button>
            <div className="flex items-center gap-2.5 mb-8">
              <div className="p-2.5 bg-[#6B99C3]/10 rounded-xl text-[#6B99C3]"><Calendar size={22} /></div>
              <h2 className="text-xl font-black text-[#5D534A]">調整旅程週期</h2>
            </div>
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest">開始日期</label>
                <input type="date" value={editForm.startDate} onChange={(e) => setEditForm({...editForm, startDate: e.target.value})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-5 py-3.5 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none transition-all" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-[#6B99C3] uppercase ml-1 tracking-widest">結束日期</label>
                <input type="date" value={editForm.endDate} onChange={(e) => setEditForm({...editForm, endDate: e.target.value})} className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-5 py-3.5 font-bold text-[#5D534A] focus:border-[#6B99C3] outline-none transition-all" />
              </div>
              <div className="pt-4 flex gap-3">
                <button onClick={() => setIsEditModalOpen(false)} className="flex-1 py-4 bg-gray-100 rounded-2xl font-black text-gray-400 text-xs active:scale-95 transition-all">取消</button>
                <button onClick={() => { onUpdateTrip({...trip, ...editForm}); setIsEditModalOpen(false); }} className="flex-1 py-4 bg-[#6B99C3] text-white rounded-2xl font-black text-xs soft-shadow flex items-center justify-center gap-2 active:scale-95 transition-all"><Check size={18} strokeWidth={4} /> 更新</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScheduleView;