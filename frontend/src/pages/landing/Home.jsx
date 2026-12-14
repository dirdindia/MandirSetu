import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { computePanchanga } from 'vedic-panchanga';
import ApplySevadarModal from '../../components/ApplySevadarModal';
import api from '../../api';

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isInitialLoading, setIsInitialLoading] = useState(() => !sessionStorage.getItem('ms_intro_seen'));
  const [selectedSect, setSelectedSect] = useState('all');
  const templesSectionRef = useRef(null);

  const dismissIntro = () => {
    sessionStorage.setItem('ms_intro_seen', '1');
    setIsInitialLoading(false);
  };

  // Custom Splash Screen Loader Effect (shown once per session for 1.2s)
  useEffect(() => {
    if (!isInitialLoading) return;
    const timer = setTimeout(() => {
      dismissIntro();
    }, 1200);
    return () => clearTimeout(timer);
  }, [isInitialLoading]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [locationGroups, setLocationGroups] = useState({ states: [], allCities: [] });
  const [temples, setTemples] = useState([]);
  const [loadingTemples, setLoadingTemples] = useState(true);
  const [dhams, setDhams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('mandir');
  const [isSevadarModalOpen, setIsSevadarModalOpen] = useState(false);
  const [loadingDhams, setLoadingDhams] = useState(true);
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  
  // New state for right sidebar preview
  const [previewItem, setPreviewItem] = useState(null);
  const [flippedServiceIdx, setFlippedServiceIdx] = useState(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  const heroImages = ['/hero/img2.jpg', '/hero/img4.jpg', '/hero/img5.jpg', '/hero/img6.jpg'];
  // Dark overlay transitioning into cream background
  const gradient = 'from-maroon-darker/90 via-maroon/70 to-premium';
  const introIcon = (
    <div className="relative z-10 animate-pulse flex flex-col items-center justify-center">
      <img src="/vaishnav-tilak.svg" alt="Vaishnav Tilak" className="w-24 h-24 sm:w-32 sm:h-32 drop-shadow-xl" />
    </div>
  );

  const sects = [
    { id: 'all', label: 'All Paths', icon: '🕉️' },
    { id: 'vaishnava', label: 'Vaishnava', icon: '🦚' },
    { id: 'jyotirling', label: 'Jyotirling', icon: '🔱' },
    { id: 'shaktipith', label: 'Shaktipith', icon: '🌺' },
    { id: 'other', label: 'Other Temple', icon: '🛕' }
  ];

  const statesList = useMemo(
    () => ['All', ...locationGroups.states.map((item) => item.state)],
    [locationGroups.states]
  );

  const citiesList = useMemo(() => {
    if (!selectedState) {
      return ['All', ...locationGroups.allCities];
    }
    const matchedState = locationGroups.states.find(
      (item) => item.state.toLowerCase() === selectedState.toLowerCase()
    );
    return ['All', ...(matchedState?.cities || [])];
  }, [locationGroups, selectedState]);

  const handleStateChange = (nextState) => {
    setSelectedState(nextState);
    setSelectedCity('');
  };

  useEffect(() => {
    const fetchMandirLocations = async () => {
      try {
        const res = await api.get('/mandirs/locations?independent=true');
        setLocationGroups({
          states: Array.isArray(res.data?.states) ? res.data.states : [],
          allCities: Array.isArray(res.data?.allCities) ? res.data.allCities : [],
        });
      } catch (err) {
        console.error('Failed to fetch mandir locations', err);
      }
    };
    fetchMandirLocations();
  }, []);

  useEffect(() => {
    const introTimer = setTimeout(() => {
      setShowIntro(false);
    }, 3000);
    return () => clearTimeout(introTimer);
  }, []);

  useEffect(() => {
    if (showIntro) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [showIntro, heroImages.length]);

  useEffect(() => {
    const fetchTemples = async () => {
      try {
        setLoadingTemples(true);
        const params = new URLSearchParams({
          independent: 'true',
          limit: '60',
        });
        if (selectedSect !== 'all') params.set('sect', selectedSect);
        if (selectedState) params.set('state', selectedState);
        if (selectedCity) params.set('city', selectedCity);
        const res = await api.get(`/mandirs?${params.toString()}`);
        const data = res.data;
        if (Array.isArray(data)) setTemples(data);
        else if (data.data) setTemples(data.data);
        else if (data.mandirs) setTemples(data.mandirs);
      } catch (err) {
        console.error('Failed to fetch temples', err);
      } finally {
        setLoadingTemples(false);
      }
    };

    // const fetchDhams = async () => {
    //   try {
    //     setLoadingDhams(true);
    //     const url = selectedSect === 'all' ? '/dhams' : `/dhams?sect=${selectedSect}`;
    //     const res = await api.get(url);
    //     const data = res.data;
    //     if (Array.isArray(data)) setDhams(data);
    //     else if (data.data) setDhams(data.data);
    //     else if (data.dhams) setDhams(data.dhams);
    //   } catch (err) {
    //     console.error('Failed to fetch dhams', err);
    //   } finally {
    //     setLoadingDhams(false);
    //   }
    // };

    fetchTemples();
    // fetchDhams();
  }, [selectedSect, selectedState, selectedCity]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoadingEvents(true);
        const res = await api.get('/events');
        const data = res.data;
        if (Array.isArray(data)) setEvents(data);
        else if (data.data) setEvents(data.data);
        else if (data.events) setEvents(data.events);
        else setEvents([]);
      } catch (err) {
        console.error('Failed to fetch events', err);
        setEvents([]);
      } finally {
        setLoadingEvents(false);
      }
    };
    fetchEvents();
  }, []);

  const services = [
    { icon: '🪔', title: 'Puja Booking', desc: 'Book verified pandits for physical rituals or live virtual pujas with sankalp details.', image: '/services/puja-booking.jpg', link: '/services?type=mandirs' },
    { icon: '📦', title: 'Authentic Prasad', desc: 'Order holy Prasad directly from prominent shrines, shipped fresh and packaged securely.', buttonText: 'Buy Now →', image: '/services/authentic-prasad.jpg', link: '/services?type=prasadam' },
    { icon: '🛕', title: 'Hotel & Dharamshala', desc: 'Find clean, safe hotels and dharamshalas near the temple gates, curated by local Dham sevak.', image: '/services/hotel-dharamshala.jpg', link: '/services?type=hotels' },
    { icon: '🚌', title: 'Yatra Booking', desc: 'Book complete pilgrimage packages, including transportation, stays, and guided tours.', image: '/services/yatra-booking.jpg', link: '/group-booking' },
    { icon: '🧳', title: 'Tour & Travel', desc: 'Pre-book your travels, local cabs, and guided tours for a hassle-free pilgrimage experience.', image: '/services/tour-travel.jpg', link: '/services?type=tours' },
    { icon: '🛍️', title: 'E-commerce Store', desc: 'Buy authentic temple products, religious items, and souvenirs directly from the temple.', buttonText: 'Shop Now →', image: '/services/ecommerce-store.jpg', link: '/services?type=shops' }
  ];

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const formatIST = (dateVal) =>
    dateVal
      ? new Date(dateVal)
          .toLocaleTimeString('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          })
          .toUpperCase()
      : '—';

  const panchang = useMemo(() => {
    try {
      const p = computePanchanga({
        date: new Date(),
        latitude: 25.3176, // Varanasi (Kashi) standard reference
        longitude: 82.9739,
        timezone: 'Asia/Kolkata',
        monthSystem: 'purnimanta',
      });
      const brahma = p.auspiciousPeriods?.find((a) => a.name.iast.includes('Brahma'));
      const abhijit = p.auspiciousPeriods?.find((a) => a.name.iast.includes('Abhijit'));
      const rahu = p.inauspiciousPeriods?.find((a) => a.name.iast.includes('Rahu'));
      const yama = p.inauspiciousPeriods?.find((a) => a.name.iast.includes('Yamaganda'));

      return {
        samvat: p.vikramSamvat,
        masa: p.masa?.iast || '',
        masaHi: p.masa?.devanagari || '',
        vara: p.vara?.name?.iast || '',
        paksha: p.paksha?.iast || '',
        tithi: p.tithi?.name?.iast || '',
        tithiHi: p.tithi?.name?.devanagari || '',
        tithiEnd: formatIST(p.tithi?.end),
        nakshatra: `${p.nakshatra?.name?.iast || ''} (Pada ${p.nakshatra?.pada || 1})`,
        yoga: p.yoga?.name?.iast || '',
        karana: p.karana?.name?.iast || '',
        sunrise: formatIST(p.sunrise),
        sunset: formatIST(p.sunset),
        windows: [
          brahma && { icon: '🌅', title: 'Brahma Muhurat', time: `${formatIST(brahma.start)} – ${formatIST(brahma.end)}`, tone: 'auspicious' },
          abhijit && { icon: '☀️', title: 'Abhijit Muhurat', time: `${formatIST(abhijit.start)} – ${formatIST(abhijit.end)}`, tone: 'auspicious' },
          rahu && { icon: '⚠️', title: 'Rahu Kaal', time: `${formatIST(rahu.start)} – ${formatIST(rahu.end)}`, tone: 'inauspicious' },
          yama && { icon: '🕰️', title: 'Yamaganda', time: `${formatIST(yama.start)} – ${formatIST(yama.end)}`, tone: 'inauspicious' },
        ].filter(Boolean),
      };
    } catch (err) {
      console.error('Failed to compute Panchang:', err);
      return null;
    }
  }, []);

  const fallbackShlokas = [
    {
      ref: 'Bhagavad Gita 2.47',
      sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।',
      meaning: 'You have a right to perform your prescribed duties, without attachment to the fruits of action.',
    },
    {
      ref: 'Bhagavad Gita 9.22',
      sanskrit: 'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।',
      meaning: 'To those who worship with undivided devotion, I personally carry what they lack and preserve what they have.',
    },
    {
      ref: 'Bhagavad Gita 4.7',
      sanskrit: 'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत।',
      meaning: 'Whenever righteousness declines and unrighteousness rises, I manifest to protect the virtuous.',
    },
    {
      ref: 'Bhagavad Gita 9.26',
      sanskrit: 'पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति।',
      meaning: 'Whoever offers Me with love a leaf, a flower, a fruit, or water — I accept that offering of devotion.',
    },
    {
      ref: 'Bhagavad Gita 18.66',
      sanskrit: 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।',
      meaning: 'Abandon all anxieties and take refuge in Me alone; I shall liberate you from all sorrow.',
    },
  ];
  const [gitaShlokas, setGitaShlokas] = useState(fallbackShlokas);
  const [shlokaOffset, setShlokaOffset] = useState(0);

  useEffect(() => {
    let active = true;
    fetch('/data/gita-shlokas.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setGitaShlokas(data);
        }
      })
      .catch((err) => console.error('Failed to load Gita shlokas:', err));
    return () => {
      active = false;
    };
  }, []);

  const dayIndex = Math.floor(Date.now() / 86400000);
  const dailyShloka = gitaShlokas[(dayIndex + shlokaOffset) % gitaShlokas.length];

  const trustPillars = [
    { icon: '🕉️', title: 'Verified Vedic Priests', desc: 'Identity-checked pandits trained in traditional vidhi for authentic sankalp & rituals.' },
    { icon: '📦', title: 'Pure Temple Prasad', desc: 'Freshly packed prasad sourced directly from renowned shrines with hygienic delivery.' },
    { icon: '🏨', title: 'Regulated Stays', desc: 'Clean dharamshalas and hotels near temple gates with transparent, pre-fixed pricing.' },
    { icon: '🤝', title: 'On-Ground Sevadars', desc: 'Dedicated MandirSetu agents stationed locally to assist elderly pilgrims & families.' },
  ];

  const tickerItems = [
    '॥ शुभम् भवतु ॥',
    '100% Verified Temple Seva',
    'Daily Darshan & Aarti Timings',
    'Authentic Prasad Delivered Across India',
    'Regulated Dharamshala & Hotel Stays',
    'Dedicated On-Ground Dham Sevadars',
  ];

  const [newAnnouncements, setNewAnnouncements] = useState([]);
  const [helpline, setHelpline] = useState({
    primaryPhone: '1800-309-8800',
    secondaryPhone: '',
    whatsappNumber: '',
    email: 'support@mandirsetu.org',
    availability: '5:00 AM – 10:00 PM IST',
    note: 'On-ground Temple Sevadars ready to assist pilgrims.',
  });

  useEffect(() => {
    const fetchSidebarExtras = async () => {
      try {
        const [annRes, settingsRes] = await Promise.allSettled([
          api.get('/announcements?onlyNew=true'),
          api.get('/settings'),
        ]);

        if (annRes.status === 'fulfilled') {
          const items = (annRes.value.data?.data || []).map((item) => ({
            id: item._id,
            title: item.title,
            category: item.category || 'General',
            fullText: item.fullText,
            date: item.createdAt
              ? new Date(item.createdAt).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })
              : '',
          }));
          setNewAnnouncements(items);
        }

        if (settingsRes.status === 'fulfilled' && settingsRes.value.data?.data?.helpline) {
          setHelpline((prev) => ({ ...prev, ...settingsRes.value.data.data.helpline }));
        }
      } catch (err) {
        console.error('Failed to fetch sidebar extras', err);
      }
    };
    fetchSidebarExtras();
  }, []);

  const scrollToTemples = () => {
    templesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hasActiveFilters = Boolean(selectedSect !== 'all' || selectedState || selectedCity || searchQuery.trim());

  const resetFilters = () => {
    setSelectedSect('all');
    setSelectedState('');
    setSelectedCity('');
    setSearchQuery('');
  };

  const filteredTemples = temples.filter((t) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      (t.name || '').toLowerCase().includes(query) ||
      (t.location?.city || '').toLowerCase().includes(query) ||
      (t.location?.state || '').toLowerCase().includes(query) ||
      (t.mainDeity || '').toLowerCase().includes(query);

    const matchesState =
      !selectedState || (t.location?.state || '').trim().toLowerCase() === selectedState.trim().toLowerCase();

    const matchesCity =
      !selectedCity || (t.location?.city || '').trim().toLowerCase() === selectedCity.trim().toLowerCase();

    return matchesQuery && matchesState && matchesCity;
  });

  const featuredTempleCategories = [
    { id: 'vaishnava', label: 'Vaishnava', icon: '🦚' },
    { id: 'jyotirling', label: 'Jyotirling', icon: '🔱' },
    { id: 'shaktipith', label: 'Shaktipith', icon: '🌺' },
    { id: 'other', label: 'Other Temple', icon: '🛕' },
  ];

  const renderTempleCard = (temple, compact = false, showBadge = true) => {
    const categoryLabel = sects.find((s) => s.id === temple.category)?.label || temple.category;
    const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(temple.name)}&background=791916&color=d4af37`;

    return (
      <div
        key={temple._id}
        className={`bg-premium rounded-2xl overflow-hidden shadow-md shadow-maroon/5 border group flex flex-col hover:-translate-y-1 hover:border-gold/60 hover:shadow-xl hover:shadow-gold/10 transition-all duration-300 ${
          previewItem?._id === temple._id ? 'border-maroon ring-2 ring-maroon/20' : 'border-gold/20'
        }`}
      >
        <div className={`${compact ? 'h-24' : 'h-36'} overflow-hidden relative shrink-0`}>
          <img
            src={temple.profilePic || fallbackAvatar}
            alt={temple.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            onError={(e) => { e.target.src = fallbackAvatar; }}
          />
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
          {!compact && showBadge && temple.category && (
            <div className="absolute top-2 left-2 bg-maroon/90 text-gold text-[9px] font-bold px-2.5 py-0.5 rounded-full shadow-md uppercase tracking-wider border border-gold/40">
              {categoryLabel}
            </div>
          )}
          <div className="absolute top-2 right-2 bg-premium/95 text-maroon text-[9px] font-bold px-2 py-0.5 rounded-full shadow-md uppercase tracking-wider">
            {temple.status === 'active' ? 'Verified' : temple.status}
          </div>
        </div>
        <div className={`${compact ? 'p-2.5' : 'p-3.5'} flex flex-col flex-1 bg-gradient-to-b from-premium to-gold/5`}>
          <h3 className={`${compact ? 'text-sm font-bold' : 'text-lg'} font-serif text-maroon mb-0.5 truncate`} title={temple.name}>
            {temple.name}
          </h3>
          {temple.mainDeity && (
            <p className={`${compact ? 'text-[11px]' : 'text-xs'} font-medium text-maroon-darker/80 mb-0.5 truncate`}>
              🙏 {temple.mainDeity}
            </p>
          )}
          <div className={`flex items-center text-maroon-darker/60 ${compact ? 'text-[11px] mb-2' : 'text-xs mb-3'}`}>
            <span className="mr-1">📍</span>
            <span className="truncate">{temple.location?.city || 'Unknown'}, {temple.location?.state || 'India'}</span>
          </div>
          <div className="flex items-center justify-between mt-auto pt-2 border-t border-gold/20">
            <Link
              to={`/mandir/${temple._id}`}
              className="w-full py-1.5 text-xs font-semibold rounded-full transition-colors text-center bg-gold/15 text-maroon hover:bg-maroon hover:text-white block"
            >
              {compact ? 'Explore →' : 'Explore Mandir →'}
            </Link>
          </div>
        </div>
      </div>
    );
  };

  const handlePreview = async (item, itemType) => {
    try {
      setPreviewItem({ ...item, itemType, isLoading: true });
      const url = itemType === 'mandir' ? `/mandirs/${item._id}` : `/dhams/${item._id}`;
      const res = await api.get(url);
      const data = res.data.data || res.data;
      setPreviewItem({ ...data, itemType, isLoading: false });
    } catch (err) {
      console.error('Failed to fetch full details', err);
      setPreviewItem({ ...item, itemType, isLoading: false });
    }
  };

  return (
    <>
      {/* Thematic Initial Loader (Splash Screen) */}
      <AnimatePresence>
        {isInitialLoading && (
          <motion.div
            key="splash-screen"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 z-[9999] bg-premium flex flex-col items-center justify-center"
          >
            <div className="relative flex items-center justify-center mb-10 w-60 h-60">
              {/* Spinning Mandala Rings */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="w-60 h-60 absolute inset-0 m-auto rounded-full border-[3px] border-dashed border-gold/60"
              />
         
              
              <img src="/logo1.png" alt="Mandir Setu" className="w-60 h-60 object-contain relative z-10" />
            </div>

            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="text-3xl font-serif text-maroon uppercase tracking-[0.3em] font-bold"
            >
              Mandir Setu
            </motion.h2>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-gold text-sm uppercase tracking-widest mt-2 font-medium"
            >
              Awakening The Divine
            </motion.p>

            <button
              type="button"
              onClick={dismissIntro}
              className="mt-8 px-5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest text-maroon/70 hover:text-maroon border border-gold/40 hover:bg-gold/15 transition-colors cursor-pointer"
            >
              Skip →
            </button>
   
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-premium min-h-screen overflow-x-hidden text-maroon-darker font-sans pb-20">
      
      {/* Top Header / Hero Section - Full Width */}
      <section className="relative overflow-hidden pt-14 pb-14 md:pt-18 md:pb-16 border-b border-gold/20">
        {/* Sacred Geometric Background Pattern */}
        <div className="absolute inset-0 hero-sacred-pattern opacity-80 dark:opacity-50 pointer-events-none" />
        {/* Warm Radial Glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 80% 70% at 50% 25%, rgba(212, 175, 55, 0.18), rgba(121, 25, 22, 0.06) 55%, transparent 80%)',
          }}
        />
        {/* Decorative Rotating Mandala Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <svg
            viewBox="0 0 400 400"
            className="w-[460px] h-[460px] md:w-[620px] md:h-[620px] text-maroon/10 dark:text-gold/15 animate-spin-slow"
            fill="none"
          >
            <circle cx="200" cy="200" r="190" stroke="currentColor" strokeWidth="1" strokeDasharray="6 6" />
            <circle cx="200" cy="200" r="160" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="200" cy="200" r="125" stroke="currentColor" strokeWidth="0.8" strokeDasharray="4 4" />
            <circle cx="200" cy="200" r="85" stroke="currentColor" strokeWidth="1" />
            <circle cx="200" cy="200" r="45" stroke="currentColor" strokeWidth="1" />
            {Array.from({ length: 12 }).map((_, i) => (
              <g key={i} transform={`rotate(${i * 30} 200 200)`}>
                <path
                  d="M200 18 Q218 70 200 115 Q182 70 200 18 Z"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M200 120 L210 155 L200 190 L190 155 Z"
                  stroke="currentColor"
                  strokeWidth="0.9"
                />
              </g>
            ))}
          </svg>
        </div>
        {/* Bottom Fade Into Page Background */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-premium to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={isInitialLoading ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-maroon/10 dark:bg-gold/15 border border-gold/40 text-maroon dark:text-gold text-xs sm:text-sm font-serif font-semibold tracking-widest uppercase mb-5 shadow-xs"
        >
          <span>🦚</span>
          <span>॥ ॐ नमो भगवते वासुदेवाय नमः ॥ • Verified Pilgrimage Ecosystem</span>
        </motion.div>

        <motion.h1 
          className="text-4xl md:text-6xl font-serif text-maroon mb-6 leading-tight uppercase tracking-wider"
          initial="hidden"
          animate={isInitialLoading ? "hidden" : "visible"}
          variants={{
            hidden: { opacity: 1 },
            visible: { opacity: 1, transition: { staggerChildren: 0.02 } }
          }}
        >
          {["Discover", "India's", "Sacred,", "Heritage", "&", "Pilgrimages"].map((word, index) => {
            const isSacred = word === "Sacred,";
            const cleanWord = word.replace(',', '');
            return (
              <span key={`hword-${index}`}>
                <span className="inline-block whitespace-nowrap">
                  {cleanWord.split('').map((char, cIndex) => (
                    <motion.span key={`hchar-${cIndex}`} className="inline-block" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', damping: 12, stiffness: 100 } } }}>
                      {char}
                    </motion.span>
                  ))}
                </span>
                {isSacred ? <br className="hidden md:block" /> : ' '}
              </span>
            );
          })}
        </motion.h1>
        
        <motion.p 
          className="text-maroon-darker/80 text-base md:text-lg max-w-3xl font-medium leading-relaxed mb-8"
          initial="hidden"
          animate={isInitialLoading ? "hidden" : "visible"}
          variants={{
            hidden: { opacity: 1 },
            visible: { opacity: 1, transition: { staggerChildren: 0.008, delayChildren: 0.25 } }
          }}
        >
          {"Plan your complete yatra with verified local services. Book ritual priests, find cozy Dharamshalas, secure transport, and receive holy Prasad delivered straight to your home.".split(' ').map((word, wIndex) => (
            <span key={`pword-${wIndex}`}>
              <span className="inline-block whitespace-nowrap">
                {word.split('').map((char, cIndex) => (
                  <motion.span key={`pchar-${cIndex}`} className="inline-block" variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', damping: 12, stiffness: 100 } } }}>
                    {char}
                  </motion.span>
                ))}
              </span>
              {' '}
            </span>
          ))}
        </motion.p>

        {/* Integrated Search Bar */}
        <motion.div 
          className="w-full max-w-3xl bg-premium shadow-md shadow-maroon/5/95 backdrop-blur rounded-full p-2 flex items-center shadow-xl shadow-maroon/10 border border-gold/30 mx-auto"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={isInitialLoading ? { opacity: 0, scale: 0.9, y: 20 } : { opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.45, type: 'spring', stiffness: 100 }}
        >
          <span className="pl-5 text-maroon text-xl">🔍</span>
          <input
            type="text"
            placeholder="Search temples, cities, or deity (e.g. Kedarnath, Kashi)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') scrollToTemples();
            }}
            className="w-full bg-transparent border-none text-maroon-darker placeholder-maroon/50 py-3 px-4 focus:outline-none text-base md:text-lg"
          />
          <button
            type="button"
            onClick={scrollToTemples}
            className="px-8 py-3 bg-gold hover:bg-[#c29b26] text-maroon-darker font-bold rounded-full text-base transition-colors cursor-pointer shrink-0 shadow-sm"
          >
            Search
          </button>
        </motion.div>
        </div>
      </section>

      {/* Live Devotional Ticker Strip */}
      <div className="bg-maroon text-white border-b border-gold/30 py-2.5 mb-10 overflow-hidden select-none">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((dupIdx) => (
            <div key={dupIdx} className="flex items-center gap-8 px-4 shrink-0">
              {tickerItems.map((item, idx) => (
                <span key={`${dupIdx}-${idx}`} className="inline-flex items-center gap-2 text-xs sm:text-sm font-serif tracking-wider text-amber-100">
                  <span className="text-gold">✦</span>
                  <span>{item}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content with 3-Column Layout */}
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-6 items-start">
        
        {/* LEFT COLUMN: Compact Sidebar Filter & Daily Gita Sandesh */}
        <aside className="w-full lg:w-72 xl:w-80 flex flex-col gap-5 shrink-0 z-40 pb-4">
          
          <div className="bg-premium border border-gold/25 shadow-xl p-5 rounded-3xl shadow-maroon/5 shrink-0">
            <div className="flex items-center justify-between mb-3.5 border-b border-gold/20 pb-2.5">
              <div>
                <h3 className="text-lg font-serif text-maroon">View By</h3>
                <p className="text-[11px] font-medium text-gold uppercase tracking-wider mt-0.5">Filter Sacred Shrines</p>
              </div>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-maroon bg-gold/15 hover:bg-gold/30 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                >
                  Reset
                </button>
              ) : (
                <span className="text-xl" aria-hidden="true">🧭</span>
              )}
            </div>
            
            <div className="mb-4">
              <h4 className="text-[11px] font-bold text-maroon-darker/70 uppercase tracking-widest mb-2">Category</h4>
              <div className="grid grid-cols-2 gap-1.5">
                {sects.map((sect, idx) => (
                  <button 
                    key={sect.id} 
                    type="button"
                    onClick={() => setSelectedSect(sect.id)}
                    className={`flex items-center gap-2 text-left px-3 py-1.5 rounded-xl text-xs transition-all border cursor-pointer ${
                      idx === 0 ? 'col-span-2' : ''
                    } ${
                      selectedSect === sect.id
                        ? 'bg-maroon border-maroon text-premium shadow-sm shadow-maroon/20'
                        : 'bg-maroon/5 border-maroon/10 text-maroon-darker hover:bg-gold/15 hover:border-gold/30'
                    }`}
                  >
                    <span className="text-sm">{sect.icon}</span>
                    <span className="font-serif font-semibold truncate">{sect.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <h4 className="text-[11px] font-bold text-maroon-darker/70 uppercase tracking-widest mb-1.5">State</h4>
                <select 
                  value={selectedState} 
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full bg-premium border border-gold/30 text-maroon-darker text-xs rounded-xl px-2.5 py-2 focus:outline-none focus:border-maroon transition-colors"
                >
                  {statesList.map(state => <option key={state} value={state === 'All' ? '' : state} className="bg-premium text-maroon-darker">{state}</option>)}
                </select>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-maroon-darker/70 uppercase tracking-widest mb-1.5">City</h4>
                <select 
                  value={selectedCity} 
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full bg-premium border border-gold/30 text-maroon-darker text-xs rounded-xl px-2.5 py-2 focus:outline-none focus:border-maroon transition-colors"
                >
                  {citiesList.map(city => <option key={city} value={city === 'All' ? '' : city} className="bg-premium text-maroon-darker">{city}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Daily Gita Sandesh & Quick Seva */}
          <div className="bg-premium border border-gold/25 shadow-xl p-5 rounded-3xl shadow-maroon/5 shrink-0">
            <div className="flex items-center justify-between mb-3 border-b border-gold/20 pb-2.5">
              <div>
                <h3 className="text-lg font-serif text-maroon">Daily Gita Sandesh</h3>
                <p className="text-[11px] font-medium text-gold uppercase tracking-wider mt-0.5">{dailyShloka.ref}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShlokaOffset((prev) => prev + 1)}
                  title="Next Shloka"
                  className="w-7 h-7 rounded-full bg-gold/15 hover:bg-gold/30 text-maroon text-xs font-bold flex items-center justify-center transition-colors cursor-pointer"
                >
                  ↻
                </button>
                <span className="text-xl" aria-hidden="true">🦚</span>
              </div>
            </div>

            <div className="bg-maroon/5 border border-gold/20 rounded-2xl p-3.5 mb-3 max-h-[165px] overflow-y-auto no-scrollbar">
              <p className="text-sm font-serif font-bold text-maroon leading-relaxed mb-1.5">
                “{dailyShloka.sanskrit}”
              </p>
              <p className="text-xs text-maroon-darker/80 leading-relaxed italic">
                {dailyShloka.meaning}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/group-booking"
                className="text-center py-2 px-2.5 rounded-xl bg-gold/15 hover:bg-gold/25 border border-gold/30 text-[11px] font-bold text-maroon transition-colors"
              >
                Group Yatra →
              </Link>
              <Link
                to="/contact"
                className="text-center py-2 px-2.5 rounded-xl bg-maroon/10 hover:bg-maroon hover:text-white border border-maroon/20 text-[11px] font-bold text-maroon transition-colors"
              >
                24×7 Seva Help
              </Link>
            </div>
          </div>

          {/* Latest Announcements (Bottom-to-Top Marquee of New Announcements) */}
          <div className="bg-premium border border-gold/25 shadow-xl p-5 rounded-3xl shadow-maroon/5 shrink-0">
            <div className="flex items-center justify-between mb-3 border-b border-gold/20 pb-2.5">
              <div>
                <h3 className="text-lg font-serif text-maroon">Latest Announcements</h3>
                <p className="text-[11px] font-medium text-gold uppercase tracking-wider mt-0.5">
                  New Devotee Updates
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-maroon text-gold text-[10px] font-bold uppercase tracking-wider border border-gold/40">
                <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
                New
              </span>
            </div>

            {newAnnouncements.length === 0 ? (
              <div className="py-6 text-center text-xs text-maroon-darker/60 italic">
                No new announcements right now.
              </div>
            ) : (
              <div className="relative h-[200px] overflow-hidden">
                {/* Soft Top & Bottom Fade */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-premium to-transparent z-10" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-premium to-transparent z-10" />

                <div className="animate-marquee-vertical">
                  {[0, 1].map((dupIdx) => (
                    <div key={dupIdx} className="flex flex-col gap-2.5 pb-2.5">
                      {newAnnouncements.map((ann) => (
                        <button
                          key={`${dupIdx}-${ann.id}`}
                          type="button"
                          onClick={() => setSelectedAnnouncement(ann)}
                          className="w-full text-left bg-maroon/5 hover:bg-gold/15 border border-gold/20 hover:border-gold/50 rounded-2xl p-3 transition-all cursor-pointer group"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-maroon text-gold">
                              NEW • {ann.category}
                            </span>
                            <span className="text-[10px] text-maroon-darker/60 shrink-0">
                              {ann.date}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-maroon group-hover:text-maroon-dark line-clamp-2 leading-snug">
                            {ann.title}
                          </h4>
                          <span className="inline-block text-[10px] font-semibold text-gold mt-1">
                            Read Full Notice →
                          </span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </aside>

        {/* MIDDLE COLUMN: Main Content Area */}
        <div className="flex-1 w-full min-w-0 flex flex-col gap-10">
          
          {/* Sacred Dhams Section
          <section>
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 border-b border-gold/20 pb-3">
              <div>
                <h2 className="text-2xl font-serif text-maroon mb-1">Sacred Dhams</h2>
                <p className="text-maroon-darker/70 font-serif italic text-sm">Explore the abodes of the divine</p>
              </div>
              <Link to="/dhams" className="hidden md:inline-block text-gold text-sm font-semibold hover:text-maroon transition-colors">View All &rarr;</Link>
            </div>
            {loadingDhams ? (
              <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {dhams.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()) || (d.location?.city || '').toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 6).map((dham) => (
                  <div key={dham._id} className={`bg-premium shadow-md shadow-maroon/5 rounded-2xl overflow-hidden shadow-lg shadow-maroon/5 border group flex flex-col hover:-translate-y-1 transition-transform ${previewItem?._id === dham._id ? 'border-maroon ring-2 ring-maroon/20' : 'border-gold/20'}`}>
                    <div className="h-32 overflow-hidden relative shrink-0">
                      <img src={dham.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(dham.name)}&background=791916&color=d4af37`} alt={dham.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(dham.name)}&background=791916&color=d4af37` }} />
                      <div className="absolute top-2 right-2 bg-premium shadow-md shadow-maroon/5/95 text-maroon text-[9px] font-bold px-2 py-0.5 rounded-full shadow-md uppercase tracking-wider">{dham.status === 'active' ? 'Verified' : dham.status}</div>
                    </div>
                    <div className="p-3 flex flex-col flex-1 bg-gradient-to-b from-white to-premium">
                      <h3 className="text-lg font-serif text-maroon mb-1 truncate" title={dham.name}>{dham.name}</h3>
                      <div className="flex items-center text-maroon-darker/60 text-xs mb-3"><span className="mr-1">📍</span> <span className="truncate">{dham.location?.city || 'Unknown'}, {dham.location?.state || 'India'}</span></div>
                      <div className="flex items-center justify-between mt-auto pt-2 border-t border-gold/20">
                        <Link 
                          to={`/dham/${dham._id}`}
                          className="w-full py-1.5 text-xs font-semibold rounded-full transition-colors text-center bg-gold/10 text-maroon hover:bg-gold hover:text-maroon-darker block"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
          */}

          {/* Sacred Temples Section */}
          <section ref={templesSectionRef} className="mb-10 scroll-mt-24">
            <div className="flex items-end justify-between gap-4 mb-6 border-b border-gold/20 pb-3">
              <div>
                <h2 className="text-2xl font-serif text-maroon mb-1">Sacred Temples</h2>
                <p className="text-maroon-darker/70 font-serif italic text-sm">Discover the heritage of our temples</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/mandirs', selectedSect !== 'all' ? { state: { category: selectedSect } } : undefined)}
                className="inline-block shrink-0 text-gold text-sm font-semibold hover:text-maroon transition-colors cursor-pointer"
              >
                View All &rarr;
              </button>
            </div>
            {loadingTemples ? (
              <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div></div>
            ) : filteredTemples.length === 0 ? (
              <div className="bg-premium border border-gold/25 rounded-3xl p-10 text-center shadow-sm">
                <div className="text-4xl mb-3">🛕</div>
                <h3 className="text-lg font-serif text-maroon font-bold mb-1">No Temples Found</h3>
                <p className="text-sm text-maroon-darker/70 mb-5">
                  Try clearing your filters or searching for another temple or city.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-6 py-2 rounded-full bg-maroon text-white text-xs font-bold uppercase tracking-wider hover:bg-maroon-dark transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : selectedSect === 'all' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {featuredTempleCategories.map((cat) => {
                  const categoryTemples = filteredTemples.filter(
                    (t) => (t.category || '').toLowerCase() === cat.id
                  );

                  return (
                    <div
                      key={cat.id}
                      className="bg-premium/80 border border-gold/25 rounded-3xl p-4 shadow-md shadow-maroon/5 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between border-b border-gold/20 pb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-lg">{cat.icon}</span>
                          <h3 className="text-base font-serif font-bold text-maroon truncate">
                            {cat.label}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('/mandirs', { state: { category: cat.id } })}
                          className="text-xs font-semibold text-gold hover:text-maroon shrink-0 transition-colors cursor-pointer"
                        >
                          View All &rarr;
                        </button>
                      </div>

                      {categoryTemples.length === 0 ? (
                        <div className="py-8 text-center text-xs text-maroon-darker/60 italic">
                          No temples found in {cat.label}.
                        </div>
                      ) : (
                        <div className="w-full">
                          {renderTempleCard(categoryTemples[0], false, false)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredTemples.slice(0, 6).map((temple) => renderTempleCard(temple, false))}
              </div>
            )}
          </section>

        </div>

        {/* RIGHT COLUMN: Today's Sacred Panchang & Upcoming Events */}
        <aside className="w-full lg:w-80 xl:w-96 shrink-0 z-40 flex flex-col gap-5 pb-4">
          
          {/* Today's Sacred Panchang */}
          <div className="bg-premium border border-gold/25 shadow-xl p-5 rounded-3xl shadow-maroon/5 shrink-0">
            <div className="flex items-center justify-between mb-3.5 border-b border-gold/20 pb-2.5">
              <div>
                <h3 className="text-lg font-serif text-maroon">Today's Sacred Panchang</h3>
                <p className="text-[11px] font-medium text-gold uppercase tracking-wider mt-0.5">
                  {todayFormatted}{panchang ? ` • Samvat ${panchang.samvat}` : ''}
                </p>
              </div>
              <span className="text-xl" aria-hidden="true">🪔</span>
            </div>

            {panchang && (
              <>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-maroon/5 border border-maroon/10 rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-maroon-darker/60">Tithi</div>
                    <div className="text-xs font-bold text-maroon truncate" title={`${panchang.paksha} ${panchang.tithi}`}>
                      {panchang.tithi}
                    </div>
                    <div className="text-[10px] text-gold font-medium truncate">{panchang.paksha}</div>
                  </div>
                  <div className="bg-maroon/5 border border-maroon/10 rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-maroon-darker/60">Nakshatra</div>
                    <div className="text-xs font-bold text-maroon truncate" title={panchang.nakshatra}>
                      {panchang.nakshatra}
                    </div>
                    <div className="text-[10px] text-gold font-medium truncate">{panchang.yoga} Yoga</div>
                  </div>
                  <div className="bg-maroon/5 border border-maroon/10 rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-maroon-darker/60">Masa & Vara</div>
                    <div className="text-xs font-bold text-maroon truncate">{panchang.masa}</div>
                    <div className="text-[10px] text-maroon-darker/70 truncate">{panchang.vara}</div>
                  </div>
                  <div className="bg-maroon/5 border border-maroon/10 rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-maroon-darker/60">Surya (Kashi)</div>
                    <div className="text-[11px] font-bold text-maroon truncate">🌅 {panchang.sunrise}</div>
                    <div className="text-[11px] font-semibold text-maroon-darker/75 truncate">🌇 {panchang.sunset}</div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {panchang.windows.map((item, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border shrink-0 ${
                        item.tone === 'auspicious'
                          ? 'bg-emerald-500/5 border-emerald-600/15'
                          : 'bg-amber-500/5 border-amber-600/15'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm leading-none">{item.icon}</span>
                        <span className="text-xs font-bold text-maroon truncate">{item.title}</span>
                      </div>
                      <span className="text-[10px] font-semibold text-gold shrink-0">{item.time}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Upcoming Events in Right Sidebar (below Panchang) */}
          <div className="bg-premium border border-gold/25 shadow-xl rounded-3xl p-5 shadow-maroon/5 shrink-0">
            <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-gold/20">
              <h3 className="text-lg font-serif text-maroon">Upcoming Events</h3>
              <Link to="/events" className="text-gold text-xs font-semibold hover:text-maroon">All &rarr;</Link>
            </div>
            
            <div className="space-y-3.5 max-h-[260px] overflow-y-auto no-scrollbar">
              {loadingEvents ? (
                <div className="flex justify-center py-4"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gold"></div></div>
              ) : events.length === 0 ? (
                <div className="text-center text-maroon/70 text-sm font-serif py-4">No events found.</div>
              ) : (
                events.slice(0, 3).map((event) => {
                  const eventDate = new Date(event.startDate || event.date);
                  return (
                    <Link to="/events" key={event._id} className="group block">
                      <div className="flex gap-3 items-center">
                        <div className="bg-maroon/10 w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 border border-maroon/20 group-hover:bg-maroon transition-colors">
                          <span className="text-[10px] font-bold text-maroon group-hover:text-gold uppercase tracking-wider leading-none mb-0.5">
                            {eventDate.toLocaleString('default', { month: 'short' })}
                          </span>
                          <span className="text-lg font-bold text-maroon group-hover:text-white leading-none">
                            {eventDate.getDate()}
                          </span>
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <h4 className="text-sm font-bold text-maroon-darker truncate group-hover:text-maroon transition-colors">
                            {event.title || event.name}
                          </h4>
                          <p className="text-xs text-maroon/60 truncate mt-0.5">
                            📍 {event.location?.city || event.location || 'Online'}
                          </p>
                        </div>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* Yatra Helpline Card in Right Sidebar */}
          <div className="bg-premium border border-gold/25 shadow-xl rounded-3xl p-5 shadow-maroon/5 shrink-0">
            <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-gold/20">
              <div>
                <h3 className="text-lg font-serif text-maroon">Yatra Helpline</h3>
                {helpline.availability && (
                  <p className="text-[11px] font-medium text-gold uppercase tracking-wider mt-0.5">
                    {helpline.availability}
                  </p>
                )}
              </div>
              <span className="text-xl" aria-hidden="true">📞</span>
            </div>

            <div className="flex flex-col gap-2.5">
              {helpline.primaryPhone && (
                <a
                  href={`tel:${helpline.primaryPhone.replace(/[^\d+]/g, '')}`}
                  className="flex items-center justify-between gap-2 bg-maroon/5 hover:bg-gold/15 border border-maroon/10 hover:border-gold/40 rounded-xl px-3.5 py-2.5 transition-colors"
                >
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-maroon-darker/60 font-bold">
                      Toll-Free / Primary
                    </span>
                    <span className="text-sm font-serif font-bold tracking-wide text-maroon">
                      {helpline.primaryPhone}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold bg-maroon text-white px-3 py-1 rounded-full shrink-0">
                    Call Now
                  </span>
                </a>
              )}

              {helpline.secondaryPhone && (
                <a
                  href={`tel:${helpline.secondaryPhone.replace(/[^\d+]/g, '')}`}
                  className="flex items-center justify-between text-xs bg-maroon/5 hover:bg-gold/15 border border-maroon/10 rounded-xl px-3 py-2 transition-colors"
                >
                  <span className="text-maroon-darker/70 font-medium">Emergency</span>
                  <span className="font-bold text-maroon">{helpline.secondaryPhone}</span>
                </a>
              )}

              {helpline.whatsappNumber && (
                <a
                  href={`https://wa.me/${helpline.whatsappNumber.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-xs bg-maroon/5 hover:bg-gold/15 border border-maroon/10 rounded-xl px-3 py-2 transition-colors"
                >
                  <span className="text-maroon-darker/70 font-medium">💬 WhatsApp</span>
                  <span className="font-bold text-maroon">{helpline.whatsappNumber}</span>
                </a>
              )}

              {helpline.email && (
                <a
                  href={`mailto:${helpline.email}`}
                  className="flex items-center justify-between text-xs bg-maroon/5 hover:bg-gold/15 border border-maroon/10 rounded-xl px-3 py-2 transition-colors"
                >
                  <span className="text-maroon-darker/70 font-medium shrink-0">✉️ Email</span>
                  <span className="font-semibold text-maroon truncate ml-2">{helpline.email}</span>
                </a>
              )}

              {helpline.note && (
                <p className="text-[11px] text-maroon-darker/70 leading-relaxed pt-0.5 italic">
                  {helpline.note}
                </p>
              )}
            </div>
          </div>

        </aside>

      </div>

      {/* Services Section Moved to Full Width Below 3-Column Layout */}
      <section className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 mt-16">
         <div className="text-center mb-10 border-b border-gold/20 pb-4">
           <motion.h2 
             className="text-3xl font-serif text-maroon mb-2"
             initial="hidden"
             whileInView="visible"
             viewport={{ once: true, margin: "-100px" }}
             variants={{
               hidden: { opacity: 1 },
               visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
             }}
           >
             {"Services and Rituals".split(' ').map((word, wIndex) => (
                <span key={`srword-${wIndex}`}>
                  <span className="inline-block whitespace-nowrap">
                    {word.split('').map((char, cIndex) => (
                      <motion.span key={`srchar-${cIndex}`} className="inline-block" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', damping: 12, stiffness: 100 } } }}>
                        {char}
                      </motion.span>
                    ))}
                  </span>
                  {' '}
                </span>
             ))}
           </motion.h2>
           
           <motion.p 
             className="text-maroon-darker/70 font-serif italic text-base"
             initial="hidden"
             whileInView="visible"
             viewport={{ once: true, margin: "-100px" }}
             variants={{
               hidden: { opacity: 1 },
               visible: { opacity: 1, transition: { staggerChildren: 0.015, delayChildren: 0.5 } }
             }}
           >
             {"Physical and virtual offerings facilitated by local Dham Sevaks".split(' ').map((word, wIndex) => (
               <span key={`srsubword-${wIndex}`}>
                 <span className="inline-block whitespace-nowrap">
                   {word.split('').map((char, cIndex) => (
                     <motion.span key={`srsubchar-${cIndex}`} className="inline-block" variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', damping: 12, stiffness: 100 } } }}>
                       {char}
                     </motion.span>
                   ))}
                 </span>
                 {' '}
               </span>
             ))}
           </motion.p>
         </div>
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
           {services.map((srv, idx) => {
             const cardColors = [
               'bg-gradient-to-br from-red-50 to-orange-100 text-red-900 hover:from-red-100 hover:to-orange-200',
               'bg-gradient-to-br from-emerald-50 to-teal-100 text-teal-900 hover:from-emerald-100 hover:to-teal-200',
               'bg-gradient-to-br from-purple-50 to-fuchsia-100 text-fuchsia-900 hover:from-purple-100 hover:to-fuchsia-200',
               'bg-gradient-to-br from-blue-50 to-indigo-100 text-indigo-900 hover:from-blue-100 hover:to-indigo-200',
               'bg-gradient-to-br from-rose-50 to-pink-100 text-rose-900 hover:from-rose-100 hover:to-pink-200',
               'bg-gradient-to-br from-amber-50 to-yellow-100 text-yellow-900 hover:from-amber-100 hover:to-yellow-200'
             ];
             const colorClass = cardColors[idx % cardColors.length];
             
             const isFlipped = flippedServiceIdx === idx;

             return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.1, ease: "easeOut" }}
                className={`flip-card h-[320px] sm:h-[340px] cursor-pointer group ${isFlipped ? 'is-flipped' : ''}`}
                onClick={() => setFlippedServiceIdx(isFlipped ? null : idx)}
              >
                <div className="flip-card-inner">
                  {/* Front Side: Service Image */}
                  <div className="flip-card-front rounded-3xl overflow-hidden shadow-md border border-gold/25 bg-[#1f0706]">
                    <img
                      src={srv.image}
                      alt={srv.title}
                      onError={(e) => { e.currentTarget.src = '/hero/img2.jpg'; }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#240806]/95 via-[#240806]/35 to-black/15" />
                    {/* <div className="absolute top-4 right-4 w-11 h-11 rounded-full bg-premium/90 backdrop-blur-sm border border-gold/40 flex items-center justify-center text-2xl shadow-md">
                      {srv.icon}
                    </div> */}
                    <div className="absolute inset-x-0 bottom-0 p-6 text-left">
                      <h3 className="text-2xl font-serif font-bold text-white mb-1 drop-shadow">
                        {srv.title}
                      </h3>
                      {/* <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold">
                        Explore Details →
                      </span> */}
                    </div>
                  </div>

                  {/* Back Side: Details & Book Now */}
                  <div className={`flip-card-back ${colorClass} rounded-3xl p-6 shadow-xl border border-gold/30 flex flex-col items-center text-center`}>
                    <div className="w-16 h-16 bg-[#fdfbf7]/90 rounded-full flex items-center justify-center text-3xl mb-5 shadow-sm">
                      {srv.icon}
                    </div>
                    <h3 className="text-xl font-serif font-bold mb-3 leading-tight">{srv.title}</h3>
                    <p className="text-sm opacity-80 leading-relaxed mb-6 font-medium flex-1">{srv.desc}</p>
                    <Link
                      to={srv.link || '/gallery'}
                      onClick={(e) => e.stopPropagation()}
                      className="text-sm font-bold uppercase tracking-wider bg-[#fdfbf7]/90 shadow-md inline-block transition-all rounded-full px-6 py-2.5 hover:shadow-lg hover:scale-105"
                    >
                      {srv.buttonText || 'Book Now →'}
                    </Link>
                  </div>
                </div>
              </motion.div>
             );
           })}
         </div>
      </section>

      {/* Why Devotees Trust MandirSetu */}
      <section className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-gold uppercase tracking-[0.25em]">
            Sacred Promise
          </span>
          <h2 className="text-3xl font-serif text-maroon mt-2">
            Why Devotees Trust MandirSetu
          </h2>
          <p className="text-sm font-serif italic text-maroon-darker/70 mt-1">
            Transparent, verified, and rooted in traditional seva
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trustPillars.map((pillar, idx) => (
            <motion.div
              key={pillar.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="bg-premium border border-gold/25 rounded-3xl p-6 shadow-md shadow-maroon/5 hover:border-gold/60 hover:-translate-y-1 transition-all text-center flex flex-col items-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-gold/15 border border-gold/30 flex items-center justify-center text-2xl mb-4">
                {pillar.icon}
              </div>
              <h3 className="text-lg font-serif font-bold text-maroon mb-2">{pillar.title}</h3>
              <p className="text-xs sm:text-sm text-maroon-darker/75 leading-relaxed">{pillar.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bulk/Group Booking Banner */}
      <section className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-gradient-to-r from-gold/20 via-premium to-gold/20 border border-gold/40 rounded-[2.5rem] p-8 md:p-12 shadow-lg shadow-gold/10 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden group"
        >
          {/* Decorative background element */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
          
          <div className="flex-1 text-center md:text-left relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-maroon/10 text-maroon rounded-full text-xs font-bold uppercase tracking-widest mb-4">
              <span>🌟</span> New Service
            </div>
            <h2 className="text-3xl md:text-4xl font-serif text-maroon font-bold mb-4 leading-tight">
              Planning a Large Group Yatra?
            </h2>
            <p className="text-maroon-darker/80 text-base md:text-lg mb-6 max-w-2xl font-medium leading-relaxed">
              Seamlessly organize your pilgrimage for 100 to 1000+ devotees. We handle bulk accommodation, bhandara (food), large-scale transport, and dedicated pujaris so you can focus entirely on your devotion.
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm font-semibold text-maroon-darker/70 mb-8">
              <span className="flex items-center gap-1.5"><span className="text-gold text-lg">✓</span> Hotels</span>
              <span className="flex items-center gap-1.5"><span className="text-gold text-lg">✓</span> Bhandara</span>
              <span className="flex items-center gap-1.5"><span className="text-gold text-lg">✓</span> Transport</span>
              <span className="flex items-center gap-1.5"><span className="text-gold text-lg">✓</span> VIP Darshan</span>
            </div>
            <Link 
              to="/group-booking" 
              className="inline-flex items-center justify-center px-8 py-3.5 bg-maroon hover:bg-maroon-darker text-white font-bold rounded-full transition-all shadow-md hover:shadow-xl active:scale-95 text-base"
            >
              Get a Custom Quote <span className="ml-2">→</span>
            </Link>
          </div>
          
          <div className="w-full md:w-1/3 flex justify-center relative z-10">
            <div className="relative w-48 h-48 md:w-64 md:h-64">
              <div className="absolute inset-0 bg-gold/20 rounded-full animate-pulse blur-xl"></div>
              <img src="/logo1.png" alt="Group Yatra" className="w-full h-full object-contain drop-shadow-2xl group-hover:scale-105 transition-transform duration-500" />
            </div>
          </div>
        </motion.div>
      </section>


      {/* CTA Section */}
      <section className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 mt-24 mb-10">
        <div className="bg-maroon rounded-[3rem] p-12 text-center text-white relative overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <h3 className="text-gold text-lg font-serif tracking-widest mb-2">॥ ॐ शिवाय नमः ॥</h3>
            <h2 className="text-3xl sm:text-5xl font-serif mb-6 leading-tight">Become a Sevadar (Dham or Mandir)</h2>
            <p className="text-premium/80 leading-relaxed font-light mb-8">
              Join our spiritual community and help us manage temple affairs by serving as a dedicated Sevadar. Register your interest today and wait for admin approval.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <button 
                onClick={() => setIsSevadarModalOpen(true)}
                className="px-8 py-3.5 bg-premium shadow-md shadow-maroon/5 text-maroon hover:bg-slate-100 font-bold rounded-full transition-all shadow-md active:scale-95 text-sm sm:text-base cursor-pointer"
              >
                Apply for Sevadar
              </button>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/20 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
        </div>
      </section>
      
      <ApplySevadarModal 
        isOpen={isSevadarModalOpen} 
        onClose={() => setIsSevadarModalOpen(false)} 
      />

      {/* Full Announcement Modal */}
      <AnimatePresence>
        {selectedAnnouncement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedAnnouncement(null)}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-premium border border-gold/40 rounded-3xl p-6 sm:p-8 shadow-2xl relative"
            >
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                aria-label="Close announcement"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-maroon/10 hover:bg-maroon hover:text-white text-maroon font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>

              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-maroon text-gold text-[10px] font-bold uppercase tracking-wider">
                  NEW • {selectedAnnouncement.category}
                </span>
                <span className="text-xs font-medium text-maroon-darker/60">
                  {selectedAnnouncement.date}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-serif font-bold text-maroon mb-3 pr-8 leading-snug">
                {selectedAnnouncement.title}
              </h3>

              <div className="bg-maroon/5 border border-gold/20 rounded-2xl p-4 mb-6">
                <p className="text-sm text-maroon-darker/85 leading-relaxed">
                  {selectedAnnouncement.fullText}
                </p>
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedAnnouncement(null)}
                  className="px-6 py-2 rounded-full bg-maroon hover:bg-maroon-dark text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </>
  );
}
