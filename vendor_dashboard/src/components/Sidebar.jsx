import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, Settings, X, ChevronLeft, ChevronRight, Home, Bed, UserCircle, LogOut, Building2, ShoppingCart, Package, Tags, Ticket, ShoppingBag, PieChart, Undo2, MessageSquare, Users, ChevronDown } from 'lucide-react';

export default function Sidebar({ isOpen, toggleSidebar, isCollapsed, toggleCollapse }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navRef = useRef(null);
  
  const [expandedMenus, setExpandedMenus] = useState({
    'E-Commerce': false
  });

  const userName = localStorage.getItem('user-name') || 'Vendor Partner';
  const userEmail = localStorage.getItem('user-email') || 'partner@vendor.com';

  const handleLogout = () => {
    localStorage.removeItem('auth-token');
    localStorage.removeItem('user-role');
    localStorage.removeItem('user-name');
    localStorage.removeItem('user-email');
    navigate('/login');
  };

  const toggleMenu = (menuName) => {
    if (isCollapsed) {
      toggleCollapse();
    }
    setExpandedMenus(prev => ({
      ...prev,
      [menuName]: !prev[menuName]
    }));
  };

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
    { name: 'My Vendor', icon: <Building2 size={20} />, path: '/profile' },
    // { name: 'Overview', icon: <PieChart size={20} />, path: '/ecommerce/overview' },
    { name: 'Products', icon: <Package size={20} />, path: '/products' },
    { name: 'Categories', icon: <Tags size={20} />, path: '/ecommerce/categories' },
    { name: 'Coupons', icon: <Ticket size={20} />, path: '/ecommerce/coupons' },
    { name: 'Orders', icon: <ShoppingBag size={20} />, path: '/orders' },
    { name: 'Customers', icon: <Users size={20} />, path: '/ecommerce/customers' },
    { name: 'Returns', icon: <Undo2 size={20} />, path: '/ecommerce/returns' },
    { name: 'Feedback', icon: <MessageSquare size={20} />, path: '/ecommerce/feedback' }
  ];

  return (
    <div 
      className={`fixed md:sticky top-0 left-0 h-screen bg-premium border-r border-gold/30 transition-all duration-300 z-40 flex flex-col shadow-[4px_0_24px_rgba(192,150,66,0.15)]
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        ${isCollapsed ? 'md:w-20' : 'md:w-72'} w-72`}
    >
      <div className="flex items-center justify-between p-4 md:p-6 border-b border-gold/20 bg-gradient-to-r from-premium to-[#f5ebd7]">
        <div className={`flex items-center gap-3 overflow-hidden ${isCollapsed ? 'justify-center md:px-0' : ''}`}>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-maroon to-[#5a1617] flex items-center justify-center flex-shrink-0 shadow-inner">
            <Home className="text-gold" size={20} />
          </div>
          <div className={`flex flex-col whitespace-nowrap transition-all duration-300 ${isCollapsed ? 'md:hidden md:opacity-0 md:w-0' : 'opacity-100'}`}>
            <h1 className="font-serif font-bold text-lg text-maroon leading-tight">Partner Panel</h1>
            <p className="text-[10px] uppercase tracking-widest text-gold font-bold">MandirSetu</p>
          </div>
        </div>
        
        <button onClick={toggleSidebar} className="md:hidden text-maroon-darker hover:bg-gold/20 p-2 rounded-full transition-colors">
          <X size={20} />
        </button>
      </div>

      <nav ref={navRef} className="flex-1 overflow-y-auto py-6 px-4 space-y-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']" onScroll={() => {}}>
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            title={isCollapsed ? item.name : ''}
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group
               ${isActive 
                 ? 'bg-gradient-to-r from-maroon to-[#5a1617] text-white shadow-md' 
                 : 'text-maroon-darker/80 hover:bg-gold/15 hover:text-maroon'}`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`${isCollapsed ? 'mx-auto' : ''} ${isActive ? 'text-gold' : 'text-maroon/70 group-hover:text-maroon'}`}>
                  {item.icon}
                </div>
                {!isCollapsed && <span className="font-medium whitespace-nowrap">{item.name}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Profile Footer */}
      <div className="p-4 border-t border-gold/20 bg-gradient-to-t from-[#f5ebd7]/50 to-transparent relative">
        {userMenuOpen && !isCollapsed && (
          <div className="absolute bottom-full left-4 right-4 mb-2 bg-white rounded-xl shadow-xl border border-gold/30 p-2 overflow-hidden animate-fade-in-up origin-bottom">
            <button className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-maroon-darker hover:bg-gold/15 rounded-lg transition-colors">
              <UserCircle size={16} /> My Profile
            </button>
            <div className="h-px bg-gold/20 my-1"></div>
            <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <LogOut size={16} /> Logout
            </button>
          </div>
        )}

        <div 
          onClick={() => !isCollapsed && setUserMenuOpen(!userMenuOpen)}
          className={`flex items-center gap-3 p-2 rounded-xl transition-all duration-300 cursor-pointer
            ${!isCollapsed && 'hover:bg-gold/15'} 
            ${userMenuOpen && !isCollapsed ? 'bg-gold/20 shadow-inner' : ''}`}
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold to-[#c09642] flex items-center justify-center text-maroon font-bold flex-shrink-0 shadow-md">
            {userName.charAt(0)}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0 overflow-hidden">
              <p className="text-sm font-bold text-maroon truncate">{userName}</p>
              <p className="text-xs text-maroon-darker/60 truncate">{userEmail}</p>
              <p className="text-[10px] text-gold font-semibold uppercase tracking-wider mt-0.5">Vendor Partner</p>
            </div>
          )}
          {isCollapsed && (
            <div className="absolute left-full ml-4 bg-white px-3 py-1.5 rounded-lg shadow-xl text-xs font-bold text-maroon opacity-0 invisible group-hover:opacity-100 group-hover:visible whitespace-nowrap z-50 pointer-events-none">
              {userName}
            </div>
          )}
        </div>
      </div>
      
      {/* Collapse Toggle */}
      <button 
        onClick={toggleCollapse}
        className="hidden md:flex absolute -right-3.5 top-24 w-7 h-7 bg-white border border-gold shadow-md rounded-full items-center justify-center text-maroon hover:bg-gold hover:text-white transition-colors z-50"
      >
        {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
}
