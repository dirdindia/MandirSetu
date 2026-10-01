import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hotel, Utensils, Users, Ticket, CalendarDays } from 'lucide-react';
import MyHotelBookings from './MyHotelBookings';
import MyRestaurantBookings from './MyRestaurantBookings';
import MyGroupBookings from './MyGroupBookings';
import MyEventBookings from './MyEventBookings';

export default function MyBookings() {
  const [activeTab, setActiveTab] = useState('hotels');

  const tabs = [
    { id: 'hotels', label: 'Hotels & Ashrams', icon: <Hotel size={18} /> },
    { id: 'restaurants', label: 'Restaurants & Kitchens', icon: <Utensils size={18} /> },
    { id: 'groups', label: 'Group Bookings', icon: <Users size={18} /> },
    { id: 'events', label: 'Event Passes', icon: <Ticket size={18} /> }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'hotels':
        return <MyHotelBookings />;
      case 'restaurants':
        return <MyRestaurantBookings />;
      case 'groups':
        return <MyGroupBookings />;
      case 'events':
        return <MyEventBookings />;
      default:
        return <MyHotelBookings />;
    }
  };

  return (
    <div className="pt-24 pb-20 bg-premium min-h-screen font-sans">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-maroon rounded-2xl flex items-center justify-center text-white shadow-lg">
            <CalendarDays size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-maroon font-serif leading-tight">My Bookings</h1>
            <p className="text-maroon-darker/60 text-sm">Manage all your reservations, passes, and travel requests</p>
          </div>
        </div>

        {/* Custom Tabs */}
        <div className="flex flex-wrap gap-2 p-1 bg-white/50 backdrop-blur-md rounded-2xl border border-gold/20 mb-8 shadow-sm">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-300 relative ${
                activeTab === tab.id
                  ? 'text-white'
                  : 'text-maroon-darker/60 hover:bg-gold/10 hover:text-maroon'
              }`}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute inset-0 bg-gradient-to-r from-maroon to-maroon-darker rounded-xl shadow-md"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                {tab.icon}
                {tab.label}
              </span>
            </button>
          ))}
        </div>

        <div className="relative min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
