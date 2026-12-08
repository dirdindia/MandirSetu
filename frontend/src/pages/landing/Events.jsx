import { Calendar, MapPin, Clock, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../api';
import PageHeroBanner from '../../components/PageHeroBanner';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events');
        setEvents(response.data);
      } catch (error) {
        console.error('Error fetching events:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="bg-premium min-h-screen text-maroon-darker font-sans pb-20">
      <PageHeroBanner
        imageSrc="/hero/events-banner.jpg"
        imageAlt="Events Hero Banner"
        mantra="॥ उत्सव एवं समारोह ॥"
        title="Spiritual Events"
        subtitle="Discover and participate in sacred festivals, yatras, and rituals happening across the country."
      />

      {/* Events List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="flex justify-between items-center mb-16"
        >
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-4xl font-serif text-maroon uppercase tracking-wider">
              Featured Events
            </h2>
            <div className="w-16 h-1 bg-gold/50"></div>
          </div>
          <button className="hidden md:flex items-center gap-2 text-maroon font-semibold hover:text-maroon-darker transition-colors border-b-2 border-transparent hover:border-gold pb-1">
            View All Events <ArrowRight size={20} />
          </button>
        </motion.div>

        {loading ? (
          <div className="text-center text-xl text-maroon py-20 font-serif">Loading upcoming events...</div>
        ) : events.length === 0 ? (
          <div className="text-center text-xl text-maroon py-20 font-serif">No events scheduled at the moment.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-10">
            {events.map((event, idx) => (
              <motion.div 
                key={event._id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: (idx % 2) * 0.1 }}
                whileHover={{ y: -6 }}
                className="bg-premium border border-gold/25 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl hover:shadow-maroon/10 hover:border-gold/50 transition-all duration-500 group flex flex-col sm:flex-row"
              >
                <div className="sm:w-2/5 h-64 sm:h-auto overflow-hidden relative">
                  <img 
                    src={event.image} 
                    alt={event.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute top-4 left-4 bg-maroon/90 backdrop-blur-sm px-4 py-1.5 rounded-full text-xs font-bold text-gold border border-gold/30 uppercase tracking-widest">
                    {event.category}
                  </div>
                </div>
                <div className="p-8 sm:w-3/5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-2xl font-serif font-bold text-maroon mb-3 group-hover:text-maroon-darker transition-colors">
                      {event.title}
                    </h3>
                    <p className="text-maroon-darker/70 font-light text-sm mb-6 leading-relaxed line-clamp-2">
                      {event.description}
                    </p>
                    
                    <div className="space-y-3 mb-8">
                      <div className="flex items-center text-sm text-maroon-darker/80 font-medium">
                        <Calendar size={18} className="mr-3 text-gold" />
                        <span>{event.date}</span>
                      </div>
                      <div className="flex items-center text-sm text-maroon-darker/80 font-medium">
                        <Clock size={18} className="mr-3 text-gold" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center text-sm text-maroon-darker/80 font-medium">
                        <MapPin size={18} className="mr-3 text-gold flex-shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>
                  </div>
                  
                  <button className="w-full bg-premium hover:bg-gold text-maroon hover:text-maroon-darker font-bold py-3.5 px-4 rounded-xl transition-all shadow-sm border border-gold/40 uppercase tracking-wider text-sm">
                    View Details
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Mobile View All Button */}
        <div className="mt-12 text-center md:hidden">
          <button className="inline-flex items-center gap-2 px-8 py-3.5 bg-gold text-maroon-darker font-bold rounded-full hover:bg-[#c29b26] transition-all shadow-md active:scale-95 text-sm sm:text-base cursor-pointer">
            View All Events <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
