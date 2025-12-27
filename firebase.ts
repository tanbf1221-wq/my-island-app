
import React from 'react';
import { 
  Palmtree, 
  Utensils, 
  Car, 
  Hotel, 
  ShoppingBag, 
  MapPin,
  Sun,
  CloudRain,
  Cloud,
  Ticket
} from 'lucide-react';
import { Category, Trip } from './types';

export const COLORS = {
  bg: '#F7F4EB',
  card: '#FFFFFF',
  shadow: '#E0E5D5',
  text: '#5D534A',
  primary: '#6B99C3', // Ocean Blue
  secondary: '#A5C9CA', // Soft Blue
  accent: '#E6A15C', // Warm Orange
};

export const CURRENCIES = [
  { code: 'TWD', symbol: '$', name: '台幣' },
  { code: 'JPY', symbol: '¥', name: '日圓' },
  { code: 'KRW', symbol: '₩', name: '韓元' },
  { code: 'USD', symbol: '$', name: '美金' },
  { code: 'EUR', symbol: '€', name: '歐元' },
  { code: 'GBP', symbol: '£', name: '英鎊' },
];

export const MOCK_TRIPS: Trip[] = [
  {
    id: 'trip-1',
    title: '東京冒險之旅',
    destination: '東京, 日本',
    startDate: '2024-05-20',
    endDate: '2024-05-25',
    coverImage: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80',
    status: 'ongoing',
    baseCurrency: 'TWD',
    targetCurrency: 'JPY',
    isSoloTrip: false
  },
  {
    id: 'trip-2',
    title: '釜山海鮮吃貨團',
    destination: '釜山, 韓國',
    startDate: '2024-09-15',
    endDate: '2024-09-19',
    coverImage: 'https://images.unsplash.com/photo-1578635073855-a89b3dd5cc18?auto=format&fit=crop&w=1200&q=80',
    status: 'planning',
    baseCurrency: 'TWD',
    targetCurrency: 'KRW',
    isSoloTrip: false
  }
];

export const CATEGORY_MAP: Record<Category, { color: string; icon: React.ReactNode }> = {
  food: { color: '#FFB347', icon: <Utensils size={18} /> },
  transport: { color: '#6B99C3', icon: <Car size={18} /> },
  shopping: { color: '#E9C46A', icon: <ShoppingBag size={18} /> },
  attraction: { color: '#A58BFF', icon: <Ticket size={18} /> },
  hotel: { color: '#FF89A3', icon: <Hotel size={18} /> },
  other: { color: '#CBD5E1', icon: <Palmtree size={18} /> },
};

export const WEATHER_ICONS = {
  sunny: <Sun className="text-yellow-400" />,
  rainy: <CloudRain className="text-blue-400" />,
  cloudy: <Cloud className="text-gray-400" />,
};

export const MOCK_MEMBERS = [
  { id: '1', name: '小狸', avatar: 'https://picsum.photos/id/64/100/100' },
  { id: '2', name: '西施惠', avatar: 'https://picsum.photos/id/65/100/100' },
  { id: '3', name: '豆狸', avatar: 'https://picsum.photos/id/66/100/100' },
];
