export type Category = 'attraction' | 'food' | 'transport' | 'hotel' | 'shopping' | 'other';

export interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  coverImage: string;
  status: 'planning' | 'ongoing' | 'completed';
  baseCurrency: string; // 例如: TWD
  targetCurrency: string; // 例如: JPY
  isSoloTrip?: boolean; // 是否為獨旅
}

export interface Member {
  id: string;
  name: string;
  avatar: string;
}

export interface ScheduleItem {
  id: string;
  date: string; // 綁定日期
  time: string;
  title: string; // 行程名稱
  location: string; // 地點資訊
  category: Category;
  transportMode?: string; // 交通方式
  note?: string;
  image?: string;
  mapUrl?: string;
  lat?: number;
  lng?: number;
}

export interface Booking {
  id: string;
  type: 'flight' | 'accommodation' | 'ticket' | 'transport';
  title: string;
  date: string;
  cost: number;
  currency: string;
  notes?: string;
  image?: string;
  confirmationNo?: string;
  // 機票專用
  flightNo?: string;
  origin?: string;
  destination?: string;
  departureTime?: string; // 起飛時間
  arrivalTime?: string;   // 抵達時間
  seat?: string;
  terminal?: string;
  // 住宿專用
  address?: string;
  checkIn?: string;       // 入住日期
  checkOut?: string;      // 退房日期
  checkInTime?: string;   // 入住時間
  checkOutTime?: string;  // 退房時間
  // 門票憑證與交通共用
  location?: string;
}

export interface Expense {
  id: string;
  amount: number;
  currency: string;
  category: Category;
  description: string;
  paidBy: string;
  splitWith: string[];
  date: string;
  method: 'card' | 'cash';
  location?: string;
  note?: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  authorId: string;
  content: string;
  images: string[];
  location?: string;
}

export interface PlanningItem {
  id: string;
  title: string;
  completed: boolean;
  type: 'todo' | 'packing' | 'shopping' | 'food';
  assigneeId?: string;
  amount?: number;
  location?: string;
  image?: string;
  note?: string;
}