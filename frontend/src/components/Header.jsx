import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, ChevronDown, LogOut, Package, Settings, CalendarDays, Ticket } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { cartCount } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/gallery', label: 'Gallery' },
    { path: '/events', label: 'Events' },
    { path: '/about', label: 'About Us' },
    { path: '/contact', label: 'Contact' },
  ];

  const activeStyle = ({ isActive }) =>
    isActive
      ? 'px-4 py-1.5 rounded-full text-sm font-semibold text-maroon dark:text-gold bg-gold/15 border border-gold/40 shadow-xs transition-all'
      : 'px-4 py-1.5 rounded-full text-sm font-medium text-maroon-darker/75 hover:text-maroon dark:text-slate-300 dark:hover:text-gold hover:bg-gold/10 border border-transparent transition-all';

  const activeMobileStyle = ({ isActive }) =>
    isActive
      ? 'block pl-3 pr-4 py-2.5 border-l-4 border-gold text-base font-semibold text-maroon dark:text-gold bg-gold/10'
      : 'block pl-3 pr-4 py-2.5 border-l-4 border-transparent text-base font-medium text-maroon-darker/80 dark:text-slate-300 hover:bg-gold/10 hover:text-maroon dark:hover:text-gold';

  return (
    <nav className="sticky top-0 z-50 bg-premium/90 dark:bg-[#121212]/90 backdrop-blur-lg border-b border-gold/25 shadow-sm shadow-maroon/5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-[68px]">
          {/* Unique Devotional Brand Logo & Wordmark */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative p-0.5 rounded-xl bg-gradient-to-br from-gold via-amber-300 to-maroon shadow-md shadow-maroon/15 group-hover:scale-105 transition-transform">
                <img src="/logo1.png" alt="MandirSetu Logo" className="h-9 w-9 object-cover rounded-[10px] bg-premium" />
              </div>

              <div className="flex flex-col leading-none">
                <span className="inline-flex items-baseline font-serif font-black text-xl sm:text-2xl tracking-[0.12em] uppercase select-none">
                  <span className="bg-gradient-to-r from-maroon via-maroon-dark to-maroon bg-clip-text text-transparent dark:from-gold dark:via-amber-200 dark:to-gold">
                    MAND
                  </span>

                  {/* Devotional Tilak + Glowing Diya Flame replacing 'I' */}
                  <span
                    className="relative inline-flex flex-col items-center justify-end mx-[1px] -top-[1px]"
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 18 26"
                      className="w-[14px] h-[21px] sm:w-[16px] sm:h-[24px] drop-shadow-xs"
                      fill="none"
                    >
                      {/* Glowing Flame */}
                      <path
                        d="M9 1.5C9 1.5 12.2 5.2 12.2 7.5C12.2 9.3 10.8 10.6 9 10.6C7.2 10.6 5.8 9.3 5.8 7.5C5.8 5.2 9 1.5 9 1.5Z"
                        fill="#f59e0b"
                      />
                      <path
                        d="M9 4.2C9 4.2 10.6 6.2 10.6 7.5C10.6 8.4 9.9 9.1 9 9.1C8.1 9.1 7.4 8.4 7.4 7.5C7.4 6.2 9 4.2 9 4.2Z"
                        fill="#fef3c7"
                      />
                      {/* Tilak / Pillar Stem */}
                      <path
                        d="M6.2 11.8H11.8L10.7 22.8C10.6 23.8 9.9 24.5 9 24.5C8.1 24.5 7.4 23.8 7.3 22.8L6.2 11.8Z"
                        fill="url(#mandirStemGrad)"
                      />
                      {/* Base Diya Bowl */}
                      <path d="M4 11.6C5.5 13.4 12.5 13.4 14 11.6H4Z" fill="#d4af37" />
                      <defs>
                        <linearGradient id="mandirStemGrad" x1="9" y1="11.8" x2="9" y2="24.5" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#d4af37" />
                          <stop offset="1" stopColor="#791916" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </span>
                  <span className="sr-only">I</span>

                  <span className="bg-gradient-to-r from-maroon via-maroon-dark to-maroon bg-clip-text text-transparent dark:from-gold dark:via-amber-200 dark:to-gold">
                    R
                  </span>

                  {/* Tiny Temple Kalash / Star Connector */}
                  <span className="mx-1 inline-flex items-center self-center text-gold text-xs" aria-hidden="true">
                    ✦
                  </span>

                  {/* SETU with subtle Setu (Bridge) Arch */}
                  <span className="relative inline-flex items-baseline bg-gradient-to-r from-amber-600 via-gold to-maroon bg-clip-text text-transparent dark:from-amber-200 dark:via-gold dark:to-amber-400">
                    SETU
                    <svg
                      viewBox="0 0 64 8"
                      className="absolute -bottom-1 left-0 w-full h-[5px] text-gold/80"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2 6C18 1 46 1 62 6"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
                <span className="text-[9px] font-semibold tracking-[0.28em] uppercase text-maroon/65 dark:text-gold/75 mt-1 pl-0.5">
                  Sacred Pilgrimage Bridge
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1.5 bg-gold/5 dark:bg-white/5 px-2 py-1.5 rounded-full border border-gold/20">
            {navLinks.map((link) => (
              <NavLink key={link.path} to={link.path} className={activeStyle}>
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-full bg-gold/10 hover:bg-gold/20 border border-gold/25 text-maroon dark:text-gold transition-colors cursor-pointer"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* Cart Button */}
            {cartCount > 0 && (
              <Link
                to="/cart"
                className="relative p-2.5 rounded-full bg-gold/10 hover:bg-gold/20 border border-gold/25 text-maroon dark:text-gold transition-colors cursor-pointer"
                aria-label="View Cart"
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-maroon text-[10px] font-bold text-white border border-gold">
                  {cartCount}
                </span>
              </Link>
            )}

            {/* Auth or User Dropdown */}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-gold/10 hover:bg-gold/20 text-maroon-darker dark:text-slate-200 transition-colors cursor-pointer border border-gold/30"
                >
                  <div className="w-6 h-6 rounded-full bg-maroon/15 dark:bg-gold/20 flex items-center justify-center text-maroon dark:text-gold">
                    <User size={14} />
                  </div>
                  <span className="text-sm font-semibold max-w-[120px] truncate">
                    {user.email.split('@')[0]}
                  </span>
                  <ChevronDown size={14} className={`transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-premium dark:bg-slate-950 rounded-2xl shadow-xl border border-gold/30 py-2 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2 border-b border-gold/15 mb-1">
                      <p className="text-xs text-maroon-darker/60 dark:text-slate-400">Signed in as</p>
                      <p className="text-sm font-semibold text-maroon dark:text-white truncate">{user.email}</p>
                    </div>
                    
                    <Link to="/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-maroon-darker dark:text-slate-300 hover:bg-gold/10 transition-colors">
                      <User size={16} className="text-gold" /> My Profile
                    </Link>
                    <Link to="/orders" className="flex items-center gap-3 px-4 py-2 text-sm text-maroon-darker dark:text-slate-300 hover:bg-gold/10 transition-colors">
                      <Package size={16} className="text-gold" /> My Orders
                    </Link>
                    <Link to="/my-bookings" className="flex items-center gap-3 px-4 py-2 text-sm text-maroon-darker dark:text-slate-300 hover:bg-gold/10 transition-colors">
                      <CalendarDays size={16} className="text-gold" /> My Bookings
                    </Link>
                    <Link to="/change-password" className="flex items-center gap-3 px-4 py-2 text-sm text-maroon-darker dark:text-slate-300 hover:bg-gold/10 transition-colors">
                      <Settings size={16} className="text-gold" /> Change Password
                    </Link>
                    
                    <div className="h-px bg-gold/15 my-1"></div>
                    
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors text-left cursor-pointer"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/signin"
                  className="px-4 py-2 rounded-full text-sm font-semibold text-maroon dark:text-gold hover:bg-gold/10 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-5 py-2 text-sm font-bold rounded-full bg-gradient-to-r from-maroon to-maroon-dark hover:from-maroon-dark hover:to-maroon-darker text-white dark:from-gold dark:to-amber-500 dark:text-maroon-darker shadow-md shadow-maroon/20 border border-gold/30 active:scale-95 transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile buttons block */}
          <div className="flex items-center md:hidden space-x-2">
            {/* Theme Toggle for Mobile */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full bg-gold/10 border border-gold/25 text-maroon dark:text-gold transition-colors"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* Cart Button for Mobile */}
            {cartCount > 0 && (
              <Link
                to="/cart"
                className="relative p-2 rounded-full bg-gold/10 border border-gold/25 text-maroon dark:text-gold transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-maroon text-[10px] font-bold text-white border border-gold">
                  {cartCount}
                </span>
              </Link>
            )}

            {/* Mobile Hamburger menu toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-full text-maroon dark:text-gold hover:bg-gold/10 focus:outline-none transition-colors"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {isMobileMenuOpen ? (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gold/20 bg-premium/95 dark:bg-[#121212]/95 transition-all duration-200">
          <div className="pt-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={activeMobileStyle}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
          <div className="pt-4 pb-4 border-t border-gold/20 px-4 flex flex-col space-y-2">
            {user ? (
              <>
                <div className="py-2 px-3 bg-gold/10 border border-gold/20 rounded-xl mb-2">
                  <p className="text-xs text-maroon-darker/60 dark:text-slate-400">Signed in as</p>
                  <p className="text-sm font-semibold text-maroon dark:text-white truncate">{user.email}</p>
                </div>
                <Link
                  to="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-sm font-medium text-maroon-darker dark:text-slate-300 hover:bg-gold/10 transition-colors flex items-center gap-2"
                >
                  <User size={16} className="text-gold" /> Profile
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-sm font-medium text-maroon-darker dark:text-slate-300 hover:bg-gold/10 transition-colors flex items-center gap-2"
                >
                  <Package size={16} className="text-gold" /> My Orders
                </Link>
                <Link
                  to="/my-bookings"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-sm font-medium text-maroon-darker dark:text-slate-300 hover:bg-gold/10 transition-colors flex items-center gap-2"
                >
                  <CalendarDays size={16} className="text-gold" /> My Bookings
                </Link>
                <Link
                  to="/change-password"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-sm font-medium text-maroon-darker dark:text-slate-300 hover:bg-gold/10 transition-colors flex items-center gap-2"
                >
                  <Settings size={16} className="text-gold" /> Change Password
                </Link>
                <button
                  onClick={() => { setIsMobileMenuOpen(false); handleLogout(); }}
                  className="w-full text-left py-2.5 px-3 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors flex items-center gap-2"
                >
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/signin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-full text-sm font-semibold text-maroon dark:text-gold bg-gold/10 border border-gold/25 hover:bg-gold/20 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-full text-sm font-bold text-white bg-gradient-to-r from-maroon to-maroon-dark hover:from-maroon-dark hover:to-maroon-darker shadow-md shadow-maroon/15 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
