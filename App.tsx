
import * as React from 'react';
import { useState, useEffect } from 'react';
import Layout from './components/Layout';
import HomeView from './views/HomeView';
import ScheduleView from './views/ScheduleView';
import BookingView from './views/BookingView';
import ExpenseView from './views/ExpenseView';
import JournalView from './views/JournalView';
import PlanningView from './views/PlanningView';
import MembersView from './views/MembersView';
import TravelToolbox from './components/TravelToolbox';
import { Trip } from './types';
import { MOCK_TRIPS } from './constants';

const App: React.FC = () => {
  // Initialize trips from localStorage or use MOCK_TRIPS as fallback
  const [trips, setTrips] = useState<Trip[]>(() => {
    const saved = localStorage.getItem('island_wanderer_trips');
    return saved ? JSON.parse(saved) : MOCK_TRIPS;
  });

  // Persist selectedTripId to maintain context on refresh
  const [selectedTripId, setSelectedTripId] = useState<string | null>(() => {
    return localStorage.getItem('island_wanderer_active_trip');
  });

  const [activeTab, setActiveTab] = useState<string>('schedule');

  // Sync trips to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('island_wanderer_trips', JSON.stringify(trips));
  }, [trips]);

  // Sync selectedTripId to localStorage
  useEffect(() => {
    if (selectedTripId) {
      localStorage.setItem('island_wanderer_active_trip', selectedTripId);
    } else {
      localStorage.removeItem('island_wanderer_active_trip');
    }
  }, [selectedTripId]);

  const selectedTrip = trips.find(t => t.id === selectedTripId) || null;

  const handleUpdateTrip = (updatedTrip: Trip) => {
    setTrips(prev => prev.map(t => t.id === updatedTrip.id ? updatedTrip : t));
  };

  const handleSelectTrip = (trip: Trip) => {
    setSelectedTripId(trip.id);
    setActiveTab('schedule');
  };

  const renderContent = () => {
    if (!selectedTrip) return null;

    switch (activeTab) {
      case 'schedule': 
        return <ScheduleView trip={selectedTrip} onUpdateTrip={handleUpdateTrip} onGoHome={() => setSelectedTripId(null)} />;
      case 'bookings': return <BookingView trip={selectedTrip} />;
      case 'expense': return <ExpenseView trip={selectedTrip} />;
      case 'journal': return <JournalView trip={selectedTrip} />;
      case 'planning': return <PlanningView trip={selectedTrip} />;
      case 'members': return <MembersView />;
      default: return <ScheduleView trip={selectedTrip} onUpdateTrip={handleUpdateTrip} onGoHome={() => setSelectedTripId(null)} />;
    }
  };

  if (!selectedTripId) {
    return (
      <main className="p-4 max-w-md mx-auto w-full min-h-screen relative">
        <HomeView 
          trips={trips} 
          setTrips={setTrips} 
          onSelectTrip={handleSelectTrip} 
        />
        <TravelToolbox trip={null} />
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#5D534A] text-white text-[10px] px-4 py-1.5 rounded-full z-[60] opacity-80 pointer-events-none">
          提示：將此網頁「加入主畫面」體驗更佳
        </div>
      </main>
    );
  }

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      selectedTrip={selectedTrip!}
      onGoHome={() => setSelectedTripId(null)}
    >
      <div className="animate-in fade-in slide-in-from-right-4 duration-300">
        {renderContent()}
      </div>
      <TravelToolbox trip={selectedTrip} />
    </Layout>
  );
};

export default App;
