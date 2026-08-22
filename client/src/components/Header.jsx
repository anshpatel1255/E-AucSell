import React, { useEffect, useState } from 'react';
import { 
  UserRound, 
  Search, 
  LayoutDashboard, 
  WalletCards, 
  LogOut, 
  Menu, 
  X 
} from 'lucide-react';
import { money } from '../utils/helpers';

export default function Header({ user, view, query, setQuery, category, setCategory, categories, setView, logout, mobileOpen, setMobileOpen }) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isStaff = user && (user.role === 'admin' || user.role === 'manager' || user.role === 'main');
  const isDelivery = user?.role === 'delivery';

  const navItems = [
    { id: 'home', label: 'Today Deals' },
    ...(isStaff ? [{ id: 'admin', label: user?.role === 'manager' ? '👔 Manager Portal' : '🛡️ Admin Center', icon: LayoutDashboard }] : []),
    ...(isDelivery ? [{ id: 'delivery', label: '🚚 Delivery Portal', icon: LayoutDashboard }] : []),
    ...(user && !isDelivery ? [
      { id: 'dashboard', label: '🏠 Dashboard', icon: LayoutDashboard },
      { id: 'orders', label: 'My Orders' },
      { id: 'history', label: 'Bid History' },
      { id: 'profile-settings', label: 'Profile Settings', icon: UserRound }
    ] : []),
    ...(isDelivery ? [
      { id: 'profile-settings', label: 'Profile Settings', icon: UserRound }
    ] : [])
  ];

  return (
    <header className="site-header">
      {/* Top bar with scroll color transition */}
      <div className={`topbar-wrapper ${isScrolled ? 'scrolled' : ''}`}>
        <div className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img 
              src="/eaucsell_emblem.png" 
              alt="E-AucSell Emblem" 
              style={{ 
                height: '32px', 
                width: '32px', 
                borderRadius: '50%', 
                objectFit: 'cover',
                border: '1.5px solid #2563eb',
                boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
                cursor: 'pointer' 
              }}
              onClick={() => setView(isDelivery ? 'delivery' : (isStaff ? 'admin' : 'home'))}
            />
            <span className="user-greeting" style={{ marginLeft: '6px' }}>
              Hi! {user ? (
                <span>
                  <strong>{user.name}</strong>{' '}
                  <span className={`admin-role-pill ${user.role}`} style={{ fontSize: 11, padding: '2px 8px', marginLeft: 4 }}>
                    {user.role === 'delivery' ? 'Delivery Partner' : user.role.toUpperCase()}
                  </span>
                </span>
              ) : (
                <button onClick={() => setView('login')} className="signin-link" style={{ fontWeight: 'bold' }}>
                  Sign in or register
                </button>
              )}
            </span>
          </div>

          <nav className="topbar-nav">
            {navItems.map((item) => {
              const isActive = view === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(view === item.id ? 'home' : item.id)}
                  className={`topbar-nav-btn ${isActive ? 'active' : ''}`}
                >
                  {Icon && <Icon size={14} />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main searchbar remains clean white */}
      <div className="searchbar">
        <button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X /> : <Menu />}
        </button>
        <button className="brand" onClick={() => setView('home')} aria-label="E-AucSell home" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img 
            src="/eaucsell_emblem.png" 
            alt="E-AucSell Emblem" 
            style={{ 
              height: '38px', 
              width: '38px', 
              borderRadius: '50%', 
              objectFit: 'cover'
            }} 
          />
          <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', lineHeight: 1.1 }}>
            <div style={{ fontSize: '24px', fontWeight: '900', letterSpacing: '-0.5px' }}>
              <span style={{ color: '#ff5252' }}>E</span>
              <span style={{ color: '#3b82f6' }}>Auc</span>
              <span style={{ color: '#22c55e' }}>Sell</span>
            </div>
            <span style={{ fontSize: '9.5px', fontWeight: '700', color: '#64748b', letterSpacing: '0.4px', marginTop: '2px' }}>
              Bid • Buy • Sell with Trust
            </span>
          </div>
        </button>
        
        <label className="searchbox" style={{ flexGrow: 1, display: 'grid', gridTemplateColumns: 'auto 1fr auto', alignItems: 'center' }}>
          <Search size={20} />
          <input 
            value={query} 
            onChange={(event) => {
              setQuery(event.target.value);
              if (view !== 'home' && view !== 'marketplace') setView('home');
            }} 
            placeholder="Search for listings..." 
            style={{ border: 0, outline: 0 }} 
          />
          <button 
            className="primary" 
            onClick={() => setView('home')}
            style={{ 
              minHeight: '34px', 
              height: '34px', 
              borderRadius: '17px', 
              margin: 0, 
              padding: '0 20px', 
              fontSize: '13px'
            }}
          >
            Search
          </button>
        </label>

        <select 
          value={category} 
          onChange={(event) => {
            setCategory(event.target.value);
            if (view !== 'home' && view !== 'marketplace') setView('home');
          }}
          className="header-category-select"
        >
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>

        <div className="header-actions">
          {user ? (
            <>
              <button className="icon-button" title="Dashboard" onClick={() => setView(view === 'dashboard' ? 'home' : 'dashboard')}><LayoutDashboard /></button>
              <button className="special-logout-btn" title="Logout" onClick={logout}><LogOut size={18} /></button>
            </>
          ) : (
            <button className="special-login-btn" onClick={() => setView('login')}>Login</button>
          )}
        </div>
      </div>
    </header>
  );
}
