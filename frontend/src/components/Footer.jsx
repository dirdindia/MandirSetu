import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#3a0d0a] dark:bg-[#050505] border-t border-gold/30 transition-colors duration-300 font-sans">
      {/* Watermark Background */}
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1582510003544-4d00b7f74220?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80")', backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat', filter: 'sepia(100%) hue-rotate(320deg) saturate(200%)' }}></div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 lg:gap-8">
          {/* Column 1: Platform Intro */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <img src="/logo1.png" alt="MandirSetu Logo" className="h-10 w-auto rounded-lg shadow-sm border border-gold/30 bg-[#fdfbf7]/10 p-1" />
              <span className="text-2xl font-serif font-black bg-gradient-to-r from-gold to-[#fde08b] bg-clip-text text-transparent tracking-widest uppercase">
                MandirSetu
              </span>
            </div>
            <p className="text-sm text-[#fdfbf7]/70 leading-relaxed font-light">
              Bridging the gap between devotees and divine Indian temples. Secure authentic bookings, procure genuine Prasad, and plan hassle-free pilgrimage itineraries.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-gold uppercase tracking-widest mb-6">
              Quick Navigation
            </h4>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-sm text-[#fdfbf7]/80 hover:text-gold hover:translate-x-1 inline-block transition-all">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="text-sm text-[#fdfbf7]/80 hover:text-gold hover:translate-x-1 inline-block transition-all">
                  Temple Gallery
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-sm text-[#fdfbf7]/80 hover:text-gold hover:translate-x-1 inline-block transition-all">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm text-[#fdfbf7]/80 hover:text-gold hover:translate-x-1 inline-block transition-all">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Services Offered */}
          <div>
            <h4 className="text-xs font-bold text-gold uppercase tracking-widest mb-6">
              Our Services
            </h4>
            <ul className="space-y-3">
              <li className="text-sm text-[#fdfbf7]/80 hover:text-gold transition-colors cursor-pointer">Pujari (Priest) Bookings</li>
              <li className="text-sm text-[#fdfbf7]/80 hover:text-gold transition-colors cursor-pointer">Ashrams & Dharamshalas</li>
              <li className="text-sm text-[#fdfbf7]/80 hover:text-gold transition-colors cursor-pointer">Local Cab Operators</li>
              <li className="text-sm text-[#fdfbf7]/80 hover:text-gold transition-colors cursor-pointer">Authentic Prasad Courier</li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div className="space-y-6">
            <h4 className="text-xs font-bold text-gold uppercase tracking-widest mb-2">
              Get Yatra Updates
            </h4>
            <p className="text-sm text-[#fdfbf7]/70 leading-relaxed font-light">
              Subscribe to receive updates about special temple festivals, darshan guidelines, and seasonal Prasad collections.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-3">
              <input
                type="email"
                placeholder="Enter email address"
                required
                className="w-full px-4 py-2.5 text-sm bg-maroon/30 border border-gold/30 rounded-xl text-[#fdfbf7] placeholder-[#fdfbf7]/40 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/50 transition-all shadow-inner"
              />
              <button
                type="submit"
                className="w-full px-4 py-2.5 text-sm font-bold text-[#3a0d0a] bg-gradient-to-r from-gold to-[#fde08b] hover:from-[#fde08b] hover:to-[#fff3cd] active:scale-95 rounded-xl transition-all cursor-pointer shadow-lg shadow-gold/20"
              >
                Subscribe Now
              </button>
            </form>
          </div>
        </div>

        {/* Bottom copyright section */}
        <div className="mt-16 pt-8 border-t border-gold/20 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-xs text-[#fdfbf7]/50 font-light tracking-wide">
            © {currentYear} MandirSetu. All rights reserved by DIRD India Pvt Ltd.
          </p>
          <div className="flex space-x-6">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-[#fdfbf7]/50 hover:text-gold transition-colors">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
              </svg>
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-[#fdfbf7]/50 hover:text-gold transition-colors">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
