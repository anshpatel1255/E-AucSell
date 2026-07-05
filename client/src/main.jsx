import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import { io } from 'socket.io-client';
import {
  BadgeIndianRupee,
  Bell,
  Box,
  ChevronRight,
  Clock3,
  Crown,
  Gavel,
  Heart,
  History,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  PackageCheck,
  PackagePlus,
  Search,
  ShieldCheck,
  ShoppingCart,
  Store,
  UserRound,
  WalletCards,
  X,
  Phone,
  MapPin,
  CreditCard,
  Download,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const api = axios.create({ baseURL: `${API_URL}/api` });
const socket = io(API_URL, { transports: ['websocket'] });

const money = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);

const roleRank = { user: 1, admin: 2, main: 3 };

// State List for Delivery Options
const IndianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 
  'Uttarakhand', 'West Bengal'
];

function useAuth() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    api.defaults.headers.common.Authorization = token ? `Bearer ${token}` : '';
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [user]);

  return { token, setToken, user, setUser };
}

function App() {
  const auth = useAuth();
  const [view, setView] = useState('home'); // home, login, dashboard, sell, orders, history, live-auctions, d-buy-sell, profile-settings, marketplace
  const [listings, setListings] = useState([]);
  const [dbsListings, setDbsListings] = useState([]);
  const [slots, setSlots] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);
  const [selectedDBS, setSelectedDBS] = useState(null);
  const [activity, setActivity] = useState({ orders: [], bids: [], listings: [] });
  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState(null);
  const [message, setMessage] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ordersTab, setOrdersTab] = useState('purchases');
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Profile update form state
  const [profileForm, setProfileForm] = useState({
    phone: '',
    street: '',
    city: '',
    state: 'Gujarat',
    pin: '',
    paymentPreference: 'cod',
    upiId: '',
    cardNumber: '',
    cardExpiry: ''
  });

  const isStaff = auth.user && roleRank[auth.user.role] >= roleRank.admin;
  const isMain = auth.user?.role === 'main';

  // Sync profile fields from user object
  useEffect(() => {
    if (auth.user) {
      setProfileForm({
        phone: auth.user.phone || '',
        street: auth.user.address?.street || '',
        city: auth.user.address?.city || '',
        state: auth.user.address?.state || 'Gujarat',
        pin: auth.user.address?.pin || '',
        paymentPreference: auth.user.paymentPreference || 'cod',
        upiId: auth.user.upiId || '',
        cardNumber: auth.user.cardNumber || '',
        cardExpiry: auth.user.cardExpiry || ''
      });
    }
  }, [auth.user]);

  async function loadListings() {
    const { data } = await api.get('/listings', { params: { q: query, category, mode: 'auction' } });
    setListings(data.listings);
  }

  async function loadDBSListings() {
    const { data } = await api.get('/listings', { params: { q: query, category, mode: 'dbs' } });
    setDbsListings(data.listings);
  }

  async function loadSlots() {
    const { data } = await api.get('/auction-slots');
    setSlots(data.slots);
  }

  async function loadActivity() {
    if (!auth.token) return;
    const { data } = await api.get('/me/activity');
    setActivity(data);
  }

  async function loadAdmin() {
    if (!isStaff) return;
    const { data } = await api.get('/admin/overview');
    setAdmin(data);
    setStats(data.stats);
  }

  const loadAll = () => {
    loadListings();
    loadDBSListings();
    loadSlots();
    loadActivity();
    loadAdmin();
  };

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(['All', ...data.categories]));
    loadAll();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadListings();
      loadDBSListings();
    }, 250);
    return () => clearTimeout(timer);
  }, [query, category]);

  useEffect(() => {
    loadActivity();
    loadAdmin();
  }, [auth.token, auth.user?.role]);

  useEffect(() => {
    const refreshListing = ({ listing }) => {
      setListings((items) => items.map((item) => (item.id === listing.id ? listing : item)));
      setDbsListings((items) => items.map((item) => (item.id === listing.id ? listing : item)));
      setSelected((item) => (item?.id === listing.id ? listing : item));
      setSelectedDBS((item) => (item?.id === listing.id ? listing : item));
      loadSlots();
    };
    socket.on('bid:new', refreshListing);
    socket.on('listing:update', (listing) => refreshListing({ listing }));
    socket.on('listing:sold', (data) => {
      refreshListing({ listing: data.listing });
      loadActivity();
    });
    socket.on('listing:new', (listing) => {
      if (listing.mode === 'dbs') {
        setDbsListings((items) => [listing, ...items]);
      } else {
        setListings((items) => [listing, ...items]);
      }
      loadSlots();
    });
    socket.on('stats:update', setStats);
    return () => {
      socket.off('bid:new');
      socket.off('listing:update');
      socket.off('listing:sold');
      socket.off('listing:new');
      socket.off('stats:update');
    };
  }, []);

  function notify(text) {
    setMessage(text);
    setTimeout(() => setMessage(''), 3500);
  }

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    auth.setToken(data.token);
    auth.setUser(data.user);
    setView('dashboard');
    notify(`Welcome, ${data.user.name}`);
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload);
    auth.setToken(data.token);
    auth.setUser(data.user);
    setView('dashboard');
    notify('Account created successfully');
  }

  function logout() {
    auth.setToken('');
    auth.setUser(null);
    setAdmin(null);
    setView('home');
  }

  async function registerSeller() {
    const { data } = await api.post('/seller/register');
    auth.setUser(data.user);
    notify(data.message);
  }

  async function createListing(payload) {
    const { data } = await api.post('/listings', payload);
    if (payload.mode === 'dbs') {
      setDbsListings((items) => [data.listing, ...items]);
      setView('d-buy-sell');
      notify('OLX Direct listing posted successfully');
    } else {
      setListings((items) => [data.listing, ...items]);
      setView('dashboard');
      notify(data.listing.status === 'pending' ? 'Listing sent for admin approval' : 'Listing is live');
    }
    loadActivity();
  }

  async function registerForSlot(id) {
    if (!auth.token) return setView('login');
    try {
      const { data } = await api.post(`/listings/${id}/register-slot`);
      auth.setUser(data.user);
      setListings((items) => items.map((item) => (item.id === id ? data.listing : item)));
      loadSlots();
      notify(data.message);
    } catch (err) {
      notify(err.response?.data?.message || 'Slot registration failed');
    }
  }

  async function placeBid(id, amount) {
    const { data } = await api.post(`/listings/${id}/bids`, { amount });
    setSelected(data.listing);
    notify('Bid placed in real time');
    loadActivity();
    loadSlots();
  }

  async function buyNow(id) {
    const { data } = await api.post(`/listings/${id}/buy`);
    auth.setUser(data.user);
    setSelected(null);
    setSelectedDBS(null);
    notify('Purchase successful! Delivery has been scheduled.');
    loadActivity();
    loadSlots();
  }

  async function contactDBS(id) {
    if (!auth.token) return setView('login');
    try {
      const { data } = await api.post(`/dbs/listings/${id}/contact`);
      notify(`Contact info retrieved! Phone: ${data.sellerPhone}`);
      return data.sellerPhone;
    } catch (err) {
      notify('Unable to fetch seller contact details.');
    }
  }

  async function saveProfile(e) {
    e.preventDefault();
    try {
      const { data } = await api.patch('/me/profile', profileForm);
      auth.setUser(data.user);
      notify(data.message);
      setView('dashboard');
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to update profile');
    }
  }

  async function updateListingStatus(id, status) {
    await api.patch(`/admin/listings/${id}/status`, { status });
    notify(`Listing ${status}`);
    loadAdmin();
    loadListings();
  }

  async function updateRole(id, role) {
    await api.patch(`/admin/users/${id}/role`, { role });
    notify('Role updated successfully');
    loadAdmin();
  }

  // Receipt Exporters
  const downloadTXT = (order) => {
    const text = `================================================
           E-AUCSELL INVOICE RECEIPT
================================================
Invoice ID: ${order.id}
Date: ${new Date(order.createdAt).toLocaleString()}
------------------------------------------------
Item: ${order.title}
Amount: ${money(order.amount)}
Commission (Platform 2.5%): ${money(order.commission || 0)}
Payment Mode: ${order.paymentMethod.toUpperCase()}
------------------------------------------------
Buyer: ${order.buyerName}
State: ${order.deliveryState}
Address: ${order.deliveryAddress}
------------------------------------------------
This is a secure electronic receipt.
Thank you for trading on E-AucSell!
================================================`;
    
    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `receipt_${order.id.slice(0,8)}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    notify('Receipt TXT downloaded!');
  };

  const downloadCSV = (order) => {
    const csvContent = 
      `Invoice ID,Date,Item,Amount,Platform Commission,Payment Method,Buyer Name,Delivery State,Delivery Address\n` +
      `"${order.id}","${new Date(order.createdAt).toLocaleDateString()}","${order.title}","${order.amount}","${order.commission || 0}","${order.paymentMethod}","${order.buyerName}","${order.deliveryState}","${order.deliveryAddress}"`;

    const element = document.createElement("a");
    const file = new Blob([csvContent], {type: 'text/csv'});
    element.href = URL.createObjectURL(file);
    element.download = `receipt_${order.id.slice(0,8)}.csv`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    notify('Receipt CSV (Excel) downloaded!');
  };

  const nav = (
    <Nav
      user={auth.user}
      view={view}
      setView={(next) => {
        setView(next);
        setMobileOpen(false);
      }}
      logout={logout}
      isStaff={isStaff}
    />
  );

  return (
    <div>
      <Header
        user={auth.user}
        query={query}
        setQuery={setQuery}
        category={category}
        setCategory={setCategory}
        categories={categories}
        setView={setView}
        logout={logout}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      {view !== 'login' && (
        <div className="view-toggle-bar">
          <button
            className={`toggle-view-btn live-btn ${['home', 'live-auctions', 'marketplace'].includes(view) ? 'active' : ''}`}
            onClick={() => setView('live-auctions')}
          >
            <Gavel size={18} /> Live Auction / Bid
          </button>
          <button
            className={`toggle-view-btn dbs-btn ${view === 'd-buy-sell' ? 'active' : ''}`}
            onClick={() => setView('d-buy-sell')}
          >
            <ShoppingCart size={18} /> Direct D-Buy_Sell
          </button>
          <button
            className={`toggle-view-btn sell-btn ${view === 'sell' ? 'active' : ''}`}
            onClick={() => setView(auth.user ? 'sell' : 'login')}
          >
            <PackagePlus size={18} /> Sell Your Product
          </button>
        </div>
      )}
      <div className={`mobile-panel ${mobileOpen ? 'open' : ''}`}>{nav}</div>
      {message && <div className="toast">{message}</div>}
      
      <main>
        {view === 'home' && (
          <Home
            listings={listings}
            stats={stats}
            setSelected={setSelected}
            setView={setView}
            setCategory={setCategory}
            user={auth.user}
            categories={categories.filter((item) => item !== 'All')}
          />
        )}
        
        {view === 'marketplace' && (
          <MarketplaceView 
            listings={listings} 
            setSelected={setSelected} 
            category={category}
            setCategory={setCategory}
            categories={categories}
          />
        )}

        {view === 'login' && <AuthScreen onLogin={login} onRegister={register} />}
        
        {view === 'dashboard' && (
          <Dashboard
            user={auth.user}
            activity={activity}
            registerSeller={registerSeller}
            setView={setView}
            refresh={loadActivity}
            setSelectedReceipt={setSelectedReceipt}
          />
        )}

        {view === 'profile-settings' && (
          <ProfileSettings
            user={auth.user}
            form={profileForm}
            setForm={setProfileForm}
            onSubmit={saveProfile}
            setView={setView}
          />
        )}

        {view === 'sell' && (
          <Sell 
            user={auth.user} 
            categories={categories.filter((item) => item !== 'All')} 
            onCreate={createListing} 
            registerSeller={registerSeller} 
          />
        )}
        
        {view === 'orders' && (
          <Orders 
            activity={activity} 
            user={auth.user} 
            activeTab={ordersTab}
            setActiveTab={setOrdersTab}
            setSelectedReceipt={setSelectedReceipt}
          />
        )}
        
        {view === 'history' && <HistoryView activity={activity} listings={listings} />}
        
        {view === 'live-auctions' && (
          <LiveAuctionsView
            slots={slots}
            user={auth.user}
            onRegister={registerForSlot}
            onBid={(listing) => setSelected(listing)}
          />
        )}

        {view === 'd-buy-sell' && (
          <DBuySellView
            listings={dbsListings}
            user={auth.user}
            onViewDetails={(listing) => setSelectedDBS(listing)}
            setView={setView}
          />
        )}

        {view === 'admin' && isStaff && (
          <AdminPanel
            data={admin}
            stats={stats}
            isMain={isMain}
            updateListingStatus={updateListingStatus}
            updateRole={updateRole}
            reload={loadAdmin}
          />
        )}
        {view === 'admin' && !isStaff && <Protected setView={setView} />}

        {selected && (
          <ListingModal
            listing={selected}
            user={auth.user}
            onClose={() => setSelected(null)}
            placeBid={placeBid}
            buyNow={buyNow}
            setView={setView}
          />
        )}

        {selectedDBS && (
          <DBSDetailModal
            listing={selectedDBS}
            user={auth.user}
            onClose={() => setSelectedDBS(null)}
            onContact={contactDBS}
            onDirectBuy={buyNow}
            setView={setView}
          />
        )}

        {selectedReceipt && (
          <ReceiptModal
            order={selectedReceipt}
            onClose={() => setSelectedReceipt(null)}
            onDownloadTXT={downloadTXT}
            onDownloadCSV={downloadCSV}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}

function Header({ user, query, setQuery, category, setCategory, categories, setView, logout, mobileOpen, setMobileOpen }) {
  return (
    <header className="site-header">
      {/* Top bar redesigned for clear options: Sign In / Register, Purchases, History, Sells */}
      <div className="topbar">
        <span>
          Hi! {user ? (
            <strong>{user.name} ({user.role})</strong>
          ) : (
            <button onClick={() => setView('login')} style={{ fontWeight: 'bold', color: 'var(--blue)' }}>
              Sign in or register
            </button>
          )}
        </span>
        <nav style={{ display: 'flex', gap: '20px' }}>
          <button onClick={() => setView('home')}>Today Deals</button>
          {user && (
            <>
              <button onClick={() => setView('orders')}>My Orders (Purchases)</button>
              <button onClick={() => setView('history')}>Bid History</button>
              <button onClick={() => setView('dashboard')}>My Sells / Listings</button>
              <button onClick={() => setView('profile-settings')} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <UserRound size={14} /> Profile Settings
              </button>
            </>
          )}
        </nav>
      </div>

      <div className="searchbar">
        <button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X /> : <Menu />}
        </button>
        <button className="brand" onClick={() => setView('home')} aria-label="E-AucSell home">
          <span>E</span><span>Auc</span><span>Sell</span>
        </button>
        
        <select 
          value={category} 
          onChange={(event) => setCategory(event.target.value)}
          style={{ 
            padding: '0 16px', 
            borderRadius: '24px', 
            border: '2px solid var(--ink)', 
            height: '46px',
            fontWeight: '700',
            background: '#fff',
            outline: 'none',
            cursor: 'pointer'
          }}
        >
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>

        <label className="searchbox" style={{ flexGrow: 1, display: 'grid', gridTemplateColumns: 'auto 1fr auto', alignItems: 'center' }}>
          <Search size={20} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search for listings..." style={{ border: 0, outline: 0 }} />
          <button 
            className="primary" 
            onClick={() => setView('marketplace')}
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

        <div className="header-actions">
          {user ? (
            <>
              <button className="icon-button" title="Dashboard" onClick={() => setView('dashboard')}><LayoutDashboard /></button>
              <div className="wallet" style={{ padding: '6px 12px', border: '1px solid var(--line)', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <WalletCards size={16} /> <strong>{money(user.wallet)}</strong>
              </div>
              <button className="icon-button" title="Logout" onClick={logout}><LogOut /></button>
            </>
          ) : (
            <button className="primary ghost" onClick={() => setView('login')}>Login</button>
          )}
        </div>
      </div>
    </header>
  );
}

function Nav({ user, view, setView, logout, isStaff }) {
  const links = [
    ['home', 'Marketplace Deals', Store],
    ['live-auctions', 'Live Slot Auctions', Gavel],
    ['d-buy-sell', 'D-Buy_Sell (OLX Style)', Sparkles],
    ['sell', 'Sell Your Product', PackagePlus],
    ['dashboard', 'Dashboard overview', LayoutDashboard],
    ['profile-settings', 'Profile & Address', UserRound],
    ['orders', 'Your Orders', PackageCheck],
    ['history', 'History logs', History]
  ];
  return (
    <aside className="nav-card">
      {links.map(([id, label, Icon]) => (
        <button key={id} className={view === id ? 'active' : ''} onClick={() => setView(id)}>
          <Icon size={18} /> {label}
        </button>
      ))}
      {isStaff && (
        <button className={view === 'admin' ? 'active' : ''} onClick={() => setView('admin')}>
          <ShieldCheck size={18} /> Admin Control
        </button>
      )}
      {user && <button onClick={logout}><LogOut size={18} /> Logout</button>}
    </aside>
  );
}

const slides = [
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1000&q=80'
];

function Home({ listings, stats, setSelected, setView, setCategory, user, categories }) {
  const live = listings.filter((item) => item.mode === 'auction' && item.status === 'approved');
  const deals = listings.filter((item) => item.mode === 'auction').slice(0, 6);
  
  const [currentSlide, setCurrentSlide] = useState(0);
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // Curated premium images for 7 categories
  const categoryImages = {
    'Gaming': 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
    'Vehicles': 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=600&q=80',
    'Fashion': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80',
    'Electronics': 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=80',
    'Home': 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80',
    'Collectibles': 'https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=600&q=80',
    'Luxury': 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80'
  };

  const handleCategoryClick = (catName) => {
    setCategory(catName);
    setView('marketplace');
  };

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Real-time bids are live</p>
          <h1>Bid, buy, and sell trusted finds across India.</h1>
          <p>Electronics, fashion, collectibles, vehicles, and luxury products with secure accounts, seller registration, and priority controls.</p>
          <div className="hero-actions">
            <button className="primary" onClick={() => setView(user ? 'sell' : 'login')}>Start selling</button>
            <button className="secondary" onClick={() => setView('live-auctions')}>Explore live slots</button>
          </div>
        </div>
        <div className="hero-art" style={{ position: 'relative', overflow: 'hidden' }}>
          <img src={slides[currentSlide]} alt="Online marketplace products" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'all 0.8s ease' }} />
          <div className="hero-badge">
            <Gavel />
            <strong>{stats?.bids || 0}</strong>
            <span>live bids</span>
          </div>
          <div style={{ position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px', zIndex: 10 }}>
            {slides.map((_, idx) => (
              <button 
                key={idx} 
                onClick={() => setCurrentSlide(idx)}
                style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  border: 'none', 
                  background: idx === currentSlide ? 'var(--blue)' : 'rgba(255,255,255,0.6)', 
                  cursor: 'pointer' 
                }}
              />
            ))} 
          </div>
        </div>
      </section>

      <section className="stats-row">
        <Stat icon={Store} label="Listings" value={stats?.listings || listings.length} />
        <Stat icon={Clock3} label="Active Auctions" value={stats?.activeAuctions || live.length} />
        <Stat icon={PackageCheck} label="Orders" value={stats?.orders || 0} />
        <Stat icon={WalletCards} label="Platform Volume" value={money(stats?.volume || 0)} />
      </section>

      {/* Categories grid with working Category View All */}
      <SectionTitle title="Shop popular categories" action="View all" onActionClick={() => { setCategory('All'); setView('marketplace'); }} />
      <div className="category-grid">
        {categories.map((item) => (
          <div className="category-tile" key={item} onClick={() => handleCategoryClick(item)} style={{ cursor: 'pointer' }}>
            <img src={categoryImages[item] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'} alt={item} />
            <span>{item}</span>
          </div>
        ))}
      </div>

      {/* Today's Deals with working view all */}
      <SectionTitle title="Today's deals" subtitle="All with secure checkout" action="View all" onActionClick={() => { setCategory('All'); setView('marketplace'); }} />
      <div className="product-row">
        {deals.map((listing) => <ProductCard key={listing.id} listing={listing} onClick={() => setSelected(listing)} />)}
      </div>

      <section className="promo">
        <div>
          <h2>Shop the world. Ship with confidence.</h2>
          <p>Approved sellers, instant bid updates, clear order history, and admin moderation keep the marketplace moving.</p>
          <button onClick={() => setView(user ? 'dashboard' : 'login')}>Start now</button>
        </div>
        <div className="promo-stack">
          {listings.slice(1, 5).map((item) => <img key={item.id} src={item.image} alt={item.title} />)}
        </div>
      </section>

      <SectionTitle title="E-AucSell Live Auctions" subtitle="Tune in and bid on slots" action="See all" onActionClick={() => setView('live-auctions')} />
      <div id="live" className="live-grid">
        {live.slice(0, 6).map((listing) => <LiveCard key={listing.id} listing={listing} onClick={() => setSelected(listing)} />)}
      </div>
    </>
  );
}

// Simple Listing Search Results View
function MarketplaceView({ listings, setSelected, category, setCategory, categories }) {
  const filtered = listings.filter((item) => (category === 'All' || item.category === category) && item.mode === 'auction' && item.status === 'approved');
  return (
    <section>
      <div className="section-title">
        <div>
          <h2>Auction Marketplace</h2>
          <p>Filtered by: {category}</p>
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--line)' }}>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="live-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
        {filtered.map((listing) => (
          <ProductCard key={listing.id} listing={listing} onClick={() => setSelected(listing)} />
        ))}
        {filtered.length === 0 && <Empty text="No active auctions found for this criteria." />}
      </div>
    </section>
  );
}

function Stat({ icon: Icon, label, value }) {
  return <div className="stat"><Icon /><span>{label}</span><strong>{value}</strong></div>;
}

function SectionTitle({ title, subtitle, action, onActionClick }) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action && <button onClick={onActionClick} style={{ color: 'var(--blue)', fontWeight: 'bold' }}>{action}</button>}
    </div>
  );
}

function ProductCard({ listing, onClick }) {
  return (
    <article className="product-card" onClick={onClick} style={{ cursor: 'pointer' }}>
      <button className="heart" aria-label="Save"><Heart size={18} /></button>
      <img src={listing.image} alt={listing.title} />
      <div className="product-copy">
        <strong>{listing.title}</strong>
        <p>{listing.condition} · {listing.location}</p>
        <span>{money(listing.currentPrice)}</span>
      </div>
    </article>
  );
}

function LiveCard({ listing, onClick }) {
  return (
    <article className="live-card" onClick={onClick} style={{ cursor: 'pointer' }}>
      <div className="live-image">
        <img src={listing.image} alt={listing.title} />
        <span>LIVE · {listing.bidCount}</span>
      </div>
      <strong>{listing.title}</strong>
      <p>Current bid {money(listing.currentPrice)}</p>
    </article>
  );
}

// Upgrade AuthScreen to be ultra premium
function AuthScreen({ onLogin, onRegister }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: 'user@eaucsell.com', password: 'user123', phone: '' });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        await onLogin(form.email, form.password);
      } else {
        await onRegister(form);
        alert("Congratulations! You are registered successfully and your credentials have been stored in MongoDB.");
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  }

  return (
    <section className="auth-screen">
      <form className="auth-form centered" onSubmit={submit}>
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <div className="brand" style={{ fontSize: '32px', marginBottom: '8px' }}>
            <span>E</span><span>Auc</span><span>Sell</span>
          </div>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: '14px' }}>
            {mode === 'login' ? 'Sign in to access secure bidding' : 'Create a secure new trader account'}
          </p>
        </div>

        <div className="tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Sign up</button>
        </div>
        
        {mode === 'register' && (
          <>
            <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input placeholder="Mobile Number" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          </>
        )}
        <input placeholder="Email address" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        
        {error && <p className="error">{error}</p>}
        <button className="primary" type="submit" style={{ width: '100%' }}>
          <LockKeyhole size={18} /> {mode === 'login' ? 'Proceed to account' : 'Register details'}
        </button>
      </form>
    </section>
  );
}

function Dashboard({ user, activity, registerSeller, setView, refresh, setSelectedReceipt }) {
  if (!user) return <Protected setView={setView} />;
  return (
    <section className="dashboard">
      <div className="dashboard-hero">
        <div>
          <p className="eyebrow">Secure Dashboard</p>
          <h1>Hello, {user.name}</h1>
          <p>{user.phone ? `Phone: ${user.phone}` : 'Add phone number in profile settings'}</p>
          <button className="secondary" onClick={() => setView('profile-settings')} style={{ marginTop: '8px' }}>
            Edit Profile & Delivery Address
          </button>
        </div>
        <div className="wallet">
          <WalletCards />
          <span>Wallet Balance</span>
          <strong>{money(user.wallet)}</strong>
        </div>
      </div>
      
      {!user.sellerRegistered && user.role === 'user' && (
        <div className="seller-alert">
          <Store />
          <div><strong>Seller activation required</strong><p>Pay a one-time activation fee of ₹199 to start listing items.</p></div>
          <button onClick={registerSeller}>Pay fee</button>
        </div>
      )}
      
      <div className="dashboard-grid">
        <Panel title="Recent Purchases" action={() => setView('orders')}>
          {activity.orders.slice(0, 4).map((order) => (
            <div className="row" key={order.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedReceipt(order)}>
              <div>
                <strong>{order.title}</strong>
                <span>Method: {order.paymentMethod.toUpperCase()} · {new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                <b>{money(order.amount)}</b>
                <span className="badge" style={{ background: '#e0f2fe', color: '#0369a1', fontSize: '10px' }}>Receipt</span>
              </div>
            </div>
          ))}
          {!activity.orders.length && <Empty text="No orders yet" />}
        </Panel>
        
        <Panel title="Recent Bids Logged" action={() => setView('history')}>
          {activity.bids.slice(0, 4).map((bid) => <Row key={bid.id} title={`Bid amount`} meta={new Date(bid.createdAt).toLocaleString()} value={money(bid.amount)} />)}
          {!activity.bids.length && <Empty text="No bids placed yet" />}
        </Panel>
        
        <Panel title="My Sales / Listings">
          {activity.listings.slice(0, 4).map((listing) => (
            <Row key={listing.id} title={listing.title} meta={`${listing.mode.toUpperCase()} · ${listing.status}`} value={money(listing.currentPrice)} />
          ))}
          {!activity.listings.length && <Empty text="No items listed yet" />}
        </Panel>
      </div>
    </section>
  );
}

function Sell({ user, categories, onCreate, registerSeller }) {
  const [form, setForm] = useState({
    title: '',
    category: categories[0] || 'Electronics',
    image: '',
    type: 'auction',
    mode: 'auction', // auction or dbs
    startingPrice: '',
    buyNowPrice: '',
    condition: 'Good',
    damagedParts: '',
    location: 'Ahmedabad',
    sellerMobile: user?.phone || '',
    sellerAddress: user?.address
      ? [user.address.street, user.address.city, user.address.state, user.address.pin].filter(Boolean).join(', ')
      : '',
    hours: 24,
    description: '',
    slotId: '',
    slotFee: 0
  });
  const [error, setError] = useState('');

  if (!user) return <Protected />;

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await onCreate(form);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create listing');
    }
  }

  const requiresSellerRegistration = form.mode === 'auction' && !user.sellerRegistered && user.role === 'user';
  return (
    <section className="sell-screen">
      <div>
        <p className="eyebrow">Seller Center</p>
        <h1>Create direct ad or auction listing.</h1>
        <p>Provide product images, price, damaged parts, contact details, and choose bid auction or direct D-Buy_Sell.</p>
        {requiresSellerRegistration && (
          <div className="seller-fee-note">
            <strong>Bid listing registration required</strong>
            <span>Registration fee applies only to auction/bid products. Direct D-Buy_Sell posting is free.</span>
            <button className="primary" onClick={registerSeller}>Pay Rs. 199 activation fee</button>
          </div>
        )}
      </div>
      <form className="sell-form" onSubmit={submit}>
        <div className="form-grid">
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>Listing Mode</span>
            <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value, slotId: e.target.value === 'dbs' ? '' : form.slotId })}>
              <option value="auction">Auction bidding</option>
              <option value="dbs">D-Buy_Sell (Direct OLX Style)</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>Type</span>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} disabled={requiresSellerRegistration || form.mode === 'dbs'}>
              <option value="auction">Auction bidding</option>
              <option value="fixed">Fixed buy now</option>
            </select>
          </label>
        </div>

        <input placeholder="Product title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} disabled={requiresSellerRegistration} required />
        
        <div className="form-grid">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} disabled={requiresSellerRegistration}>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
          <input placeholder="City Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} disabled={requiresSellerRegistration} required />
        </div>

        <input placeholder="Product image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} disabled={requiresSellerRegistration} />
        
        <div className="form-grid">
          <input placeholder="Starting / Selling Price" type="number" value={form.startingPrice} onChange={(e) => setForm({ ...form, startingPrice: e.target.value })} disabled={requiresSellerRegistration} required />
          <input placeholder="Buy Now Price" type="number" value={form.buyNowPrice} onChange={(e) => setForm({ ...form, buyNowPrice: e.target.value })} disabled={requiresSellerRegistration || form.mode === 'dbs'} />
        </div>

        {form.mode === 'auction' && (
          <div className="form-grid" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid var(--line)' }}>
            <label style={{ display: 'grid', gap: '4px' }}>
              <span>Assign Timed Slot</span>
              <select value={form.slotId} onChange={(e) => setForm({ ...form, slotId: e.target.value })} disabled={requiresSellerRegistration}>
                <option value="">None (Standard Auction)</option>
                <option value="morning">Morning Slot (9am - 12pm)</option>
                <option value="afternoon">Afternoon Slot (3pm - 6pm)</option>
                <option value="night">Midnight Madness Slot (12am - 1am)</option>
              </select>
            </label>
            <label style={{ display: 'grid', gap: '4px' }}>
              <span>Bid Registration Entry Fee (₹)</span>
              <input type="number" value={form.slotFee} onChange={(e) => setForm({ ...form, slotFee: Number(e.target.value) })} placeholder="e.g. 99" disabled={requiresSellerRegistration} />
            </label>
          </div>
        )}

        <div className="form-grid">
          <input placeholder="Condition (e.g. New, Like New, Good)" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} disabled={requiresSellerRegistration} />
          <input placeholder="Damaged parts / defects, if any" value={form.damagedParts} onChange={(e) => setForm({ ...form, damagedParts: e.target.value })} disabled={requiresSellerRegistration} />
        </div>

        <div className="form-grid">
          <input placeholder="Seller mobile number" type="tel" value={form.sellerMobile} onChange={(e) => setForm({ ...form, sellerMobile: e.target.value })} disabled={requiresSellerRegistration} required />
          <input placeholder="Expiry Hours (auction only)" type="number" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} disabled={requiresSellerRegistration || form.mode === 'dbs'} />
        </div>

        <textarea placeholder="Full pickup / delivery address" value={form.sellerAddress} onChange={(e) => setForm({ ...form, sellerAddress: e.target.value })} disabled={requiresSellerRegistration} required />

        <textarea placeholder="Overall product details" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} disabled={requiresSellerRegistration} required />
        
        {error && <p className="error">{error}</p>}
        <button className="primary" disabled={requiresSellerRegistration}>Publish listing</button>
      </form>
    </section>
  );
}

// Redesigned tabbed Orders View with PDF/Excel receipt triggers
function Orders({ activity, user, activeTab, setActiveTab, setSelectedReceipt }) {
  return (
    <section>
      <SectionTitle title="Your platform orders" subtitle="Invoice receipt generation and delivery tracking" />
      
      <div className="orders-tabs">
        <button className={`orders-tab-btn ${activeTab === 'purchases' ? 'active' : ''}`} onClick={() => setActiveTab('purchases')}>
          My Purchases ({activity.orders.filter(o => o.userId === user?.id).length})
        </button>
        <button className={`orders-tab-btn ${activeTab === 'sales' ? 'active' : ''}`} onClick={() => setActiveTab('sales')}>
          My Sales ({activity.orders.filter(o => o.sellerId === user?.id).length})
        </button>
      </div>

      <div className="table-card">
        {activeTab === 'purchases' ? (
          activity.orders.filter(o => o.userId === user?.id).map((order) => (
            <div className="row" key={order.id}>
              <div>
                <strong>{order.title}</strong>
                <span>
                  Date: {new Date(order.createdAt).toLocaleDateString()} · Buyer: {order.buyerName}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  State Delivery: <strong>{order.deliveryState}</strong> · Address: {order.deliveryAddress}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                <b>{money(order.amount)}</b>
                <button className="receipt-btn" onClick={() => setSelectedReceipt(order)}>
                  📄 View Receipt
                </button>
              </div>
            </div>
          ))
        ) : (
          activity.orders.filter(o => o.sellerId === user?.id).map((order) => (
            <div className="row" key={order.id}>
              <div>
                <strong>{order.title}</strong>
                <span>Sold to: {order.buyerName} · Date: {new Date(order.createdAt).toLocaleDateString()}</span>
                <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                  Commission Deducted: -{money(order.commission || 0)} (2.5%)
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                <b style={{ color: 'var(--green)' }}>+{money(order.amount - (order.commission || 0))}</b>
                <button className="receipt-btn" onClick={() => setSelectedReceipt(order)}>
                  📄 View Receipt
                </button>
              </div>
            </div>
          ))
        )}
        {((activeTab === 'purchases' && !activity.orders.filter(o => o.userId === user?.id).length) ||
          (activeTab === 'sales' && !activity.orders.filter(o => o.sellerId === user?.id).length)) && (
          <Empty text="No orders logged under this tab" />
        )}
      </div>
    </section>
  );
}

function HistoryView({ activity }) {
  return (
    <section>
      <SectionTitle title="Live bid activities" subtitle="Every logged action remains visible for audit" />
      <div className="dashboard-grid">
        <Panel title="My Bidding History">
          {activity.bids.map((bid) => (
            <Row key={bid.id} title={`Bid amount logged`} meta={new Date(bid.createdAt).toLocaleString()} value={money(bid.amount)} />
          ))}
          {!activity.bids.length && <Empty text="No bids placed yet" />}
        </Panel>
        <Panel title="My Listings History">
          {activity.listings.map((listing) => (
            <Row key={listing.id} title={listing.title} meta={`${listing.mode.toUpperCase()} · ${listing.status}`} value={money(listing.currentPrice)} />
          ))}
          {!activity.listings.length && <Empty text="No items listed yet" />}
        </Panel>
           </div>
    </section>
  );
}

// Live Timed Slot Auctions View

function LiveAuctionsView({ slots, user, onRegister, onBid }) {
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterPriceRange, setFilterPriceRange] = useState('All');

  const getSlotStatus = (start, end) => {
    const hour = new Date().getHours();
    if (hour >= start && hour < end) return 'LIVE';
    return 'UPCOMING';
  };

  const matchesPrice = (price, range) => {
    if (range === 'All') return true;
    if (range === '1000') return price < 1000;
    if (range === '5000') return price >= 1000 && price < 5000;
    if (range === '10000') return price >= 5000 && price < 10000;
    if (range === '50000') return price >= 10000 && price < 50000;
    if (range === '100000') return price >= 50000 && price < 100000;
    if (range === 'above') return price >= 100000;
    return true;
  };

  return (
    <section>
      <div className="section-title">
        <div>
          <h2>Timed Live Auctions</h2>
          <p>Register slots to place bids. Entry fees are refunded if you do not win the bid.</p>
        </div>
      </div>

      <div className="dbs-container">
        {/* Sidebar filters for Live Auctions */}
        <aside className="dbs-sidebar">
          <h3>Live Slot Filters</h3>
          
          <div className="filter-group">
            <label>Product Category</label>
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
              <option value="All">All Categories</option>
              <option value="Gaming">Gaming</option>
              <option value="Vehicles">Vehicles</option>
              <option value="Fashion">Fashion</option>
              <option value="Electronics">Electronics</option>
              <option value="Home">Home</option>
              <option value="Collectibles">Collectibles</option>
              <option value="Luxury">Luxury</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Budget Pricing</label>
            <select value={filterPriceRange} onChange={(e) => setFilterPriceRange(e.target.value)}>
              <option value="All">All Prices</option>
              <option value="1000">Under ₹1,000</option>
              <option value="5000">₹1,000 - ₹5,000</option>
              <option value="10000">₹5,000 - ₹10,000</option>
              <option value="50000">₹10,000 - ₹50,000</option>
              <option value="100000">₹50,000 - ₹1,00,000</option>
              <option value="above">Above ₹1,00,000</option>
            </select>
          </div>
        </aside>

        {/* Listings Slots Column */}
        <div style={{ flexGrow: 1 }} className="live-slots-container">
          {slots.map((slot) => {
            const status = getSlotStatus(slot.startHour, slot.endHour);
            const filteredListings = slot.listings.filter((item) => {
              if (filterCategory !== 'All' && item.category !== filterCategory) return false;
              return matchesPrice(item.currentPrice, filterPriceRange);
            });

            return (
              <div className="slot-section" key={slot.id} style={{ marginBottom: '24px' }}>
                <div className="slot-header">
                  <div className="slot-title">
                    <h3>{slot.name}</h3>
                    <span className="slot-status-badge" style={{ background: status === 'LIVE' ? '#d1fae5' : '#fee2e2', color: status === 'LIVE' ? '#065f46' : '#991b1b' }}>
                      {status}
                    </span>
                  </div>
                  <div className="slot-time">
                    <Clock3 size={16} /> Hours: {String(slot.startHour).padStart(2,'0')}:00 - {String(slot.endHour).padStart(2,'0')}:00
                  </div>
                </div>

                <div className="slot-grid">
                  {filteredListings.map((listing) => {
                    const registered = user && listing.registeredBidders?.includes(user.id);
                    return (
                      <div className="slot-card" key={listing.id}>
                        <div className="slot-card-image">
                          <img src={listing.image} alt={listing.title} />
                          <span className="slot-fee-tag">Fee: ₹{listing.slotFee}</span>
                        </div>
                        <div className="slot-card-body">
                          <h4>{listing.title}</h4>
                          <p style={{ fontSize: '12px', color: 'var(--muted)', margin: 0 }}>
                            Seller: {listing.sellerName} · Condition: {listing.condition}
                          </p>
                          
                          <div className="slot-price-row">
                            <div className="slot-price-col">
                              <span>Current Bid</span>
                              <strong>{money(listing.currentPrice)}</strong>
                            </div>
                            <div className="slot-price-col" style={{ alignItems: 'flex-end' }}>
                              <span>Buy Out</span>
                              <strong>{money(listing.buyNowPrice)}</strong>
                            </div>
                          </div>

                          {registered ? (
                            <button className="primary" onClick={() => onBid(listing)} style={{ width: '100%', height: '38px', borderRadius: '6px' }}>
                              <Gavel size={16} /> Place Bid
                            </button>
                          ) : (
                            <button className="register-slot-btn" onClick={() => onRegister(listing.id)} style={{ width: '100%' }}>
                              <Sparkles size={16} /> Register Slot (₹{listing.slotFee})
                            </button>
                          )}
                        </div>
                      </div>
                    ); 
                  })}
                  {filteredListings.length === 0 && <Empty text="No listings match the selected filters for this slot." />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  
  );
}

// D-Buy_Sell (OLX Style) direct buying and selling view
function DBuySellView({ listings, user, onViewDetails, setView }) {
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterState, setFilterState] = useState('All');
  const [filterPriceRange, setFilterPriceRange] = useState('All');

  const matchesPrice = (price, range) => {
    if (range === 'All') return true;
    if (range === '1000') return price < 1000;
    if (range === '5000') return price >= 1000 && price < 5000;
    if (range === '10000') return price >= 5000 && price < 10000;
    if (range === '50000') return price >= 10000 && price < 50000;
    if (range === '100000') return price >= 50000 && price < 100000;
    if (range === 'above') return price >= 100000;
    return true;
  };

  const filtered = listings.filter((item) => {
    if (filterCategory !== 'All' && item.category !== filterCategory) return false;
    if (filterState !== 'All' && item.location !== filterState) return false;
    return matchesPrice(item.startingPrice, filterPriceRange);
  });

  return (
    <section>
      <div className="section-title">
        <div>
          <h2>D-Buy_Sell direct board</h2>
          <p>OLX Style peer-to-peer buying and selling with zero commissions.</p>
        </div>
        <button className="primary" onClick={() => setView('sell')} style={{ background: 'var(--blue)' }}>
          + Post Direct Listing ad
        </button>
      </div>

      <div className="dbs-container">
        {/* Sidebar filters */}
        <aside className="dbs-sidebar">
          <h3>Filter Options</h3>
          
          <div className="filter-group">
            <label>Product Category</label>
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
              <option value="All">All Categories</option>
              <option value="Gaming">Gaming</option>
              <option value="Vehicles">Vehicles</option>
              <option value="Fashion">Fashion</option>
              <option value="Electronics">Electronics</option>
              <option value="Home">Home</option>
              <option value="Collectibles">Collectibles</option>
              <option value="Luxury">Luxury</option>
            </select>
          </div>

          <div className="filter-group">
            <label>All India State Delivery</label>
            <select value={filterState} onChange={(e) => setFilterState(e.target.value)}>
              <option value="All">All States</option>
              {IndianStates.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="filter-group">
            <label>Budget Pricing</label>
            <select value={filterPriceRange} onChange={(e) => setFilterPriceRange(e.target.value)}>
              <option value="All">All Prices</option>
              <option value="1000">Under ₹1,000</option>
              <option value="5000">₹1,000 - ₹5,000</option>
              <option value="10000">₹5,000 - ₹10,000</option>
              <option value="50000">₹10,000 - ₹50,000</option>
              <option value="100000">₹50,000 - ₹1,00,000</option>
              <option value="above">Above ₹1,00,000</option>
            </select>
          </div>
        </aside>

        {/* Listings Grid */}
        <div style={{ flexGrow: 1 }}>
          <div className="dbs-listings-grid">
            {filtered.map((item) => (
              <div className="dbs-card" key={item.id} onClick={() => onViewDetails(item)}>
                <div className="dbs-card-image">
                  <img src={item.image} alt={item.title} />
                </div>
                <div className="dbs-card-info">
                  <span className="dbs-direct-banner">DIRECT SALE</span>
                  <span className="dbs-price">{money(item.startingPrice)}</span>
                  <strong className="dbs-title">{item.title}</strong>
                  <span className="dbs-location">
                    <MapPin size={12} style={{ display: 'inline', marginRight: '4px' }} /> {item.location}
                  </span>
                </div>
              </div>
            ))}
            {filtered.length === 0 && <Empty text="No direct listings match your filters" />}
          </div>
        </div>
      </div>
    </section>
  );
}

// User Profile Settings Screen
function ProfileSettings({ user, form, setForm, onSubmit, setView }) {
  if (!user) return <Protected setView={setView} />;

  return (
    <div className="profile-container">
      <div className="profile-title">
        <h2>Profile & Delivery Settings</h2>
        <p>Configure phone, shipping addresses, and direct payment preference checks.</p>
      </div>

      <form onSubmit={onSubmit}>
        <div className="profile-section">
          <h3>Contact Details</h3>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>Verified Phone Number</span>
            <input 
              type="tel" 
              value={form.phone} 
              onChange={(e) => setForm({ ...form, phone: e.target.value })} 
              placeholder="e.g. +91 98765 43210" 
              required 
            />
          </label>
        </div>

        <div className="profile-section">
          <h3>Shipping Address (All India Delivery)</h3>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>Street address</span>
            <input 
              type="text" 
              value={form.street} 
              onChange={(e) => setForm({ ...form, street: e.target.value })} 
              placeholder="House/Office number, building name" 
              required 
            />
          </label>
          <div className="form-grid">
            <label style={{ display: 'grid', gap: '4px' }}>
              <span>City</span>
              <input 
                type="text" 
                value={form.city} 
                onChange={(e) => setForm({ ...form, city: e.target.value })} 
                placeholder="Ahmedabad" 
                required 
              />
            </label>
            <label style={{ display: 'grid', gap: '4px' }}>
              <span>State Selector</span>
              <select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required>
                {IndianStates.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>Postal PIN Code</span>
            <input 
              type="text" 
              value={form.pin} 
              onChange={(e) => setForm({ ...form, pin: e.target.value })} 
              placeholder="380015" 
              required 
            />
          </label>
        </div>

        <div className="profile-section">
          <h3>Default Payment Preference</h3>
          <div className="payment-methods-grid">
            <div 
              className={`payment-method-card ${form.paymentPreference === 'upi' ? 'selected' : ''}`}
              onClick={() => setForm({ ...form, paymentPreference: 'upi' })}
            >
              <Sparkles />
              <span>UPI Pay</span>
            </div>
            <div 
              className={`payment-method-card ${form.paymentPreference === 'card' ? 'selected' : ''}`}
              onClick={() => setForm({ ...form, paymentPreference: 'card' })}
            >
              <CreditCard />
              <span>Credit Card</span>
            </div>
            <div 
              className={`payment-method-card ${form.paymentPreference === 'cod' ? 'selected' : ''}`}
              onClick={() => setForm({ ...form, paymentPreference: 'cod' })}
            >
              <WalletCards />
              <span>Cash on Delivery</span>
            </div>
          </div>

          {form.paymentPreference === 'upi' && (
            <input 
              placeholder="Enter UPI VPA address (e.g. name@upi)" 
              value={form.upiId} 
              onChange={(e) => setForm({ ...form, upiId: e.target.value })} 
              required 
            />
          )}

          {form.paymentPreference === 'card' && (
            <div className="form-grid">
              <input 
                placeholder="16-digit Card Number" 
                value={form.cardNumber} 
                onChange={(e) => setForm({ ...form, cardNumber: e.target.value })} 
                required 
              />
              <input 
                placeholder="Expiry Date (MM/YY)" 
                value={form.cardExpiry} 
                onChange={(e) => setForm({ ...form, cardExpiry: e.target.value })} 
                required 
              />
            </div>
          )}
        </div>

        <div className="form-grid" style={{ marginTop: '24px' }}>
          <button type="submit" className="primary">
            Save Details
          </button>
          <button type="button" className="secondary" onClick={() => setView('dashboard')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

// Receipt Modal Viewer with downloads for Txt and Excel (CSV)
function ReceiptModal({ order, onClose, onDownloadTXT, onDownloadCSV }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <article className="receipt-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="receipt-header">
          <div className="receipt-logo">
            <span>E</span><span>Auc</span><span>Sell</span>
          </div>
          <p style={{ margin: 0, fontWeight: '700' }}>INVOICE RECEIPT</p>
          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Receipt ID: {order.id}</span>
        </div>

        <div className="receipt-details-list">
          <div className="receipt-details-row">
            <span>Date Published</span>
            <strong>{new Date(order.createdAt).toLocaleString()}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Product Purchase</span>
            <strong>{order.title}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Buyer Name</span>
            <strong>{order.buyerName}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Delivery State</span>
            <strong>{order.deliveryState}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Address Details</span>
            <strong style={{ maxWidth: '240px', textAlign: 'right' }}>{order.deliveryAddress}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Payment Mode</span>
            <strong>{order.paymentMethod.toUpperCase()}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Platform Commission (2.5%)</span>
            <strong>{money(order.commission || 0)}</strong>
          </div>
        </div>

        <div className="receipt-total-box">
          <span>Net Charged Total</span>
          <strong>{money(order.amount)}</strong>
        </div>

        <div className="receipt-download-actions">
          <button className="primary" onClick={() => onDownloadTXT(order)} style={{ gap: '6px' }}>
            <Download size={16} /> Download PDF (TXT)
          </button>
          <button className="secondary" onClick={() => onDownloadCSV(order)} style={{ gap: '6px' }}>
            <Download size={16} /> Export Excel (CSV)
          </button>
        </div>

        <button className="secondary" onClick={onClose} style={{ width: '100%', marginTop: '12px' }}>
          Close Invoice
        </button>
      </article>
    </div>
  );
}

// OLX Direct listing modal detail view
function DBSDetailModal({ listing, user, onClose, onContact, onDirectBuy, setView }) {
  const [retrievedPhone, setRetrievedPhone] = useState('');

  const handleContactClick = async () => {
    const phone = await onContact(listing.id);
    if (phone) {
      setRetrievedPhone(phone);
    }
  };

  const handleBuyNow = () => {
    onDirectBuy(listing.id);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <article className="listing-modal" onClick={(event) => event.stopPropagation()}>
        <button className="close" onClick={onClose}><X /></button>
        <img src={listing.image} alt={listing.title} />
        <div>
          <span className="dbs-direct-banner">DIRECT OLX TRADE</span>
          <h2 style={{ marginTop: '8px' }}>{listing.title}</h2>
          <p>{listing.description}</p>
          
          <div className="detail-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
              <span style={{ color: '#15803d' }}>Bargain price</span>
              <strong style={{ fontSize: '28px', color: '#16a34a' }}>{money(listing.startingPrice)}</strong>
            </div>
          </div>

          <div className="detail-grid">
            <div><span>Condition</span><strong>{listing.condition}</strong></div>
            <div><span>Location</span><strong>{listing.location}</strong></div>
            <div><span>Damaged parts</span><strong>{listing.damagedParts || 'None reported'}</strong></div>
            <div><span>Pickup address</span><strong>{listing.sellerAddress || listing.location}</strong></div>
          </div>

          {/* Contact Details box */}
          <div className="dbs-seller-box" style={{ background: 'var(--soft)', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 8px' }}>Seller: {listing.sellerName}</h4>
            {retrievedPhone ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--blue)', fontWeight: 'bold' }}>
                <Phone size={16} /> <span>Phone: {retrievedPhone}</span>
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)' }}>Phone hidden. Request contact info to unlock direct communication.</p>
            )}
          </div>

          <div className="modal-actions" style={{ flexDirection: 'column', gap: '10px' }}>
            <button className="primary" onClick={handleContactClick} style={{ width: '100%' }}>
              <Phone size={18} /> Request Seller Phone / Bargain
            </button>
            <button className="secondary" onClick={handleBuyNow} style={{ width: '100%', background: '#fff', border: '1px solid var(--line)' }}>
              <ShoppingCart size={18} /> Purchase Direct (Wallet Pay)
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

function AdminPanel({ data, stats, isMain, updateListingStatus, updateRole, reload }) {
  if (!data) return <section><SectionTitle title="Admin control" subtitle="Loading platform controls" /></section>;
  return (
    <section className="admin-screen">
      <SectionTitle title={isMain ? 'Main Sir control' : 'Admin control'} subtitle="Moderate the auction entries queue" />
      <div className="stats-row">
        <Stat icon={UserRound} label="Users" value={stats?.users || 0} />
        <Stat icon={Store} label="Listings" value={stats?.listings || 0} />
        <Stat icon={Gavel} label="Bids" value={stats?.bids || 0} />
        <Stat icon={BadgeIndianRupee} label="Volume" value={money(stats?.volume || 0)} />
      </div>
      <div className="dashboard-grid wide">
        <Panel title="Listing approval queue">
          {data.listings.map((listing) => (
            <div className="admin-row" key={listing.id}>
              <div><strong>{listing.title} ({listing.mode.toUpperCase()})</strong><span>{listing.sellerName} · {listing.status}</span></div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {listing.status === 'pending' && (
                  <>
                    <button onClick={() => updateListingStatus(listing.id, 'approved')}>Approve</button>
                    <button onClick={() => updateListingStatus(listing.id, 'rejected')}>Reject</button>
                  </>
                )}
                {listing.status !== 'pending' && <span className="badge">{listing.status}</span>}
              </div>
            </div>
          ))}
        </Panel>
        <Panel title="User roles">
          {data.users.map((user) => (
            <div className="admin-row" key={user.id}>
              <div><strong>{user.name}</strong><span>{user.email} · {user.role}</span></div>
              {isMain ? (
                <select value={user.role} onChange={(event) => updateRole(user.id, event.target.value)}>
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                  <option value="main">main</option>
                </select>
              ) : <span className="badge">{user.role}</span>}
            </div>
          ))}
        </Panel>
      </div>
    </section>
  );
}

function AdminPanelStub({ data, stats, isMain, updateListingStatus, updateRole }) {
  return null;
}

function ListingModal({ listing, user, onClose, placeBid, buyNow, setView }) {
  const [amount, setAmount] = useState(listing.currentPrice + 100);
  const [error, setError] = useState('');
  const remaining = useMemo(() => {
    const ms = new Date(listing.endsAt) - new Date();
    if (ms <= 0) return 'Ended';
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    return `${hours}h ${minutes}m left`;
  }, [listing.endsAt]);

  async function bid() {
    setError('');
    if (!user) return setView('login');
    try {
      await placeBid(listing.id, Number(amount));
    } catch (err) {
      setError(err.response?.data?.message || 'Bid failed');
    }
  }

  async function buy() {
    setError('');
    if (!user) return setView('login');
    try {
      await buyNow(listing.id);
    } catch (err) {
      setError(err.response?.data?.message || 'Purchase failed');
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <article className="listing-modal" onClick={(event) => event.stopPropagation()}>
        <button className="close" onClick={onClose}><X /></button>
        <img src={listing.image} alt={listing.title} />
        <div>
          <span className="badge">{listing.category}</span>
          <h2>{listing.title}</h2>
          <p>{listing.description}</p>
          <div className="detail-grid">
            <div><span>Current bid</span><strong>{money(listing.currentPrice)}</strong></div>
            <div><span>Buy now</span><strong>{money(listing.buyNowPrice)}</strong></div>
            <div><span>Status</span><strong>{listing.status}</strong></div>
            <div><span>Ends</span><strong>{remaining}</strong></div>
            <div><span>Condition</span><strong>{listing.condition}</strong></div>
            <div><span>Damaged parts</span><strong>{listing.damagedParts || 'None reported'}</strong></div>
          </div>
          <label className="bid-box">
            <span>Your bid amount</span>
            <input type="number" value={amount} onChange={(event) => setAmount(event.target.value)} />
          </label>
          {error && <p className="error">{error}</p>}
          <div className="modal-actions">
            <button className="primary" onClick={bid}><Gavel size={18} /> Place bid</button>
            <button className="secondary" onClick={buy}><ShoppingCart size={18} /> Buy now</button>
          </div>
          <h3>Recent bids</h3>
          <div className="bid-list">
            {listing.bids?.map((bid) => <Row key={bid.id} title={bid.userName} meta={new Date(bid.createdAt).toLocaleTimeString()} value={money(bid.amount)} />)}
            {!listing.bids?.length && <Empty text="No bids yet" />}
          </div>
        </div>
      </article>
    </div>
  );
}

function Panel({ title, children, action }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h3>{title}</h3>
        {action && <button onClick={action}><ChevronRight /></button>}
      </div>
      {children}
    </section>
  );
}

function Row({ title, meta, value }) {
  return <div className="row"><div><strong>{title}</strong><span>{meta}</span></div><b>{value}</b></div>;
}

// Fixed Empty component missing icon fix
function Empty({ text }) {
  return <div className="empty" style={{ display: 'grid', placeItems: 'center', gap: '8px' }}><Box /> <span>{text}</span></div>;
}

function Protected({ setView }) {
  return (
    <section className="protected">
      <LockKeyhole />
      <h1>Login required</h1>
      <p>Please login to access this page.</p>
      {setView && <button className="primary" onClick={() => setView('login')}>Login</button>}
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div>
        <strong>Buy Options</strong>
        <a>Timed slots</a>
        <a>Bidding help</a>
        <a>Direct OLX trade</a>
      </div>
      <div>
        <strong>Sell Options</strong>
        <a>Start direct ads</a>
        <a>Seller license</a>
        <a>Timed slot entries</a>
      </div>
      <div>
        <strong>E-AucSell Hub</strong>
        <a>About our tech</a>
        <a>Verification checks</a>
        <a>Escrow guarantees</a>
      </div>
      <div>
        <strong>Help Center</strong>
        <a>Contact support</a>
        <a>Shipments log</a>
        <a>Returns policy</a>
      </div>
      <p>by ansh patel</p>
    </footer>
  );
}

createRoot(document.getElementById('root')).render(<App />);
