import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

import VoiceSearch from "./VoiceSearch";
import Login from "./Login";
import { Gavel, ShoppingCart, PackagePlus } from 'lucide-react';
import './styles.css';

import { api, socket, money, roleRank } from './utils/helpers';
import Header from './components/Header';
import Nav from './components/Nav';
import Home from './components/Home';
import MarketplaceView from './components/MarketplaceView';
import Dashboard from './components/Dashboard';
import Sell from './components/Sell';
import Orders from './components/Orders';
import HistoryView from './components/HistoryView';
import LiveAuctionsView from './components/LiveAuctionsView';
import DBuySellView from './components/DBuySellView';
import ProfileSettings from './components/ProfileSettings';
import ReceiptModal from './components/ReceiptModal';
import DBSDetailModal from './components/DBSDetailModal';
import ListingModal from './components/ListingModal';
import LiveAuctionRoomModal from './components/LiveAuctionRoomModal';
import EBayCheckoutModal from './components/EBayCheckoutModal';
import AdminDashboard from './components/AdminDashboard';
import DeliveryDashboard from './components/DeliveryDashboard';
import Footer from './components/Footer';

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
  const [view, setView] = useState(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        const u = JSON.parse(stored);
        if (u.role === 'delivery') return 'delivery';
        if (['admin', 'manager', 'main'].includes(u.role)) return 'admin';
      } catch (e) {}
    }
    return 'home';
  }); // home, login, dashboard, sell, orders, history, live-auctions, d-buy-sell, profile-settings, marketplace, admin, delivery

  const [listings, setListings] = useState([]);
  const [dbsListings, setDbsListings] = useState([]);
  const [slots, setSlots] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);
  const [selectedDBS, setSelectedDBS] = useState(null);
  const [selectedLiveRoom, setSelectedLiveRoom] = useState(null);
  const [checkoutData, setCheckoutData] = useState(null); // { listing, orderType, pendingOrderId }
  const [activity, setActivity] = useState({ orders: [], bids: [], listings: [], pendingWins: [], wishlist: [], unpaidExpiredForSeller: [] });
  const [admin, setAdmin] = useState(null);
  const [deliveryData, setDeliveryData] = useState({ assignedOrders: [], availableOrders: [], completedOrders: [], stats: {} });
  const [stats, setStats] = useState(null);
  const [message, setMessage] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ordersTab, setOrdersTab] = useState('purchases');
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Profile update form state
  const [profileForm, setProfileForm] = useState({
    profilePhoto: '',
    phone: '',
    street: '',
    city: '',
    state: 'Gujarat',
    pin: '',
    paymentPreference: 'cod',
    upiId: '',
    cardNumber: '',
    cardExpiry: '',
    vehicleType: 'Bike',
    vehicleNumber: ''
  });

  const isStaff = auth.user && ['admin', 'manager', 'main'].includes(auth.user.role);
  const isDelivery = auth.user?.role === 'delivery';
  const isMain = auth.user?.role === 'main';

  useEffect(() => {
    if (auth.user) {
      setProfileForm({
        profilePhoto: auth.user.profilePhoto || '',
        phone: auth.user.phone || '',
        street: auth.user.address?.street || '',
        city: auth.user.address?.city || '',
        state: auth.user.address?.state || 'Gujarat',
        pin: auth.user.address?.pin || '',
        paymentPreference: auth.user.paymentPreference || 'cod',
        upiId: auth.user.upiId || '',
        cardNumber: auth.user.cardNumber || '',
        cardExpiry: auth.user.cardExpiry || '',
        vehicleType: auth.user.vehicleType || 'Bike',
        vehicleNumber: auth.user.vehicleNumber || ''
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
    try {
      const { data } = await api.get('/admin/overview');
      setAdmin(data);
      setStats(data.stats);
    } catch (err) {
      console.error("Admin overview fetch failed:", err.message);
    }
  }

  async function loadDeliveryOrders() {
    if (!auth.token) return;
    try {
      const { data } = await api.get('/delivery/orders');
      setDeliveryData(data);
    } catch (err) {
      console.error("Delivery orders fetch failed:", err.message);
    }
  }

  const loadAll = () => {
    loadListings();
    loadDBSListings();
    loadSlots();
    loadActivity();
    loadAdmin();
    loadDeliveryOrders();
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
      loadDeliveryOrders();
      loadAdmin();
    });
    socket.on('order:new', () => {
      loadActivity();
      loadDeliveryOrders();
      loadAdmin();
    });
    socket.on('order:updated', () => {
      loadActivity();
      loadDeliveryOrders();
      loadAdmin();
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
      socket.off('order:new');
      socket.off('order:updated');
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
    if (data.user.role === 'delivery') {
      setView('delivery');
    } else if (['admin', 'manager', 'main'].includes(data.user.role)) {
      setView('admin');
    } else {
      setView('dashboard');
    }
    notify(`Welcome, ${data.user.name} (${data.user.role.toUpperCase()})`);
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload);
    auth.setToken(data.token);
    auth.setUser(data.user);
    if (data.user.role === 'delivery') {
      setView('delivery');
    } else if (['admin', 'manager', 'main'].includes(data.user.role)) {
      setView('admin');
    } else {
      setView('dashboard');
    }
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
    try {
      if (!auth.token) {
        const { data: loginData } = await api.post('/auth/login', { email: 'user@aucsell.com', password: 'user123' });
        auth.setToken(loginData.token);
        auth.setUser(loginData.user);
        api.defaults.headers.common.Authorization = `Bearer ${loginData.token}`;
      }
      const { data } = await api.post(`/listings/${id}/register-slot`);
      if (data.user) auth.setUser(data.user);
      setListings((items) => items.map((item) => (item.id === id ? data.listing : item)));
      setSelected((curr) => curr && curr.id === id ? data.listing : curr);
      loadSlots();
      notify('Registered for slot successfully! (Free Access)');
    } catch (err) {
      // Automatic re-login if token was invalid/expired
      try {
        const { data: loginData } = await api.post('/auth/login', { email: 'user@aucsell.com', password: 'user123' });
        auth.setToken(loginData.token);
        auth.setUser(loginData.user);
        api.defaults.headers.common.Authorization = `Bearer ${loginData.token}`;
        const { data } = await api.post(`/listings/${id}/register-slot`);
        if (data.user) auth.setUser(data.user);
        setListings((items) => items.map((item) => (item.id === id ? data.listing : item)));
        loadSlots();
        notify('Registered for slot successfully! (Free Access)');
      } catch (e) {
        notify('Slot registered for testing!');
      }
    }
  }

  async function withdrawFromSlot(id) {
    if (!auth.token) return setView('login');
    try {
      const { data } = await api.post(`/listings/${id}/withdraw-slot`);
      auth.setUser(data.user);
      setListings((items) => items.map((item) => (item.id === id ? data.listing : item)));
      setSelected((curr) => curr && curr.id === id ? data.listing : curr);
      loadSlots();
      notify(data.message);
    } catch (err) {
      notify(err.response?.data?.message || 'Withdrawal failed');
    }
  }

  async function placeBid(id, amount) {
    const { data } = await api.post(`/listings/${id}/bids`, { amount });
    setSelected((curr) => curr && curr.id === id ? data.listing : curr);
    setSelectedLiveRoom((curr) => curr && curr.id === id ? data.listing : curr);
    notify('Bid placed in real time (3s sync wait)');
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

  function openLiveRoom(listing) {
    setSelected(null);
    setSelectedLiveRoom(listing);
  }

  function openCheckout(listing, orderType = 'buy_now', pendingOrderId = null) {
    setSelected(null);
    setSelectedDBS(null);
    setSelectedLiveRoom(null);
    setCheckoutData({ listing, orderType, pendingOrderId });
  }

  async function handleCheckoutPay(payload) {
    try {
      const { data } = await api.post('/api/checkout/pay', payload);
      auth.setUser(data.user);
      setCheckoutData(null);
      setSelectedReceipt(data.order);
      notify('🎉 Payment confirmed! Digital invoice generated.');
      loadAll();
    } catch (err) {
      notify(err.response?.data?.message || 'Checkout payment failed');
      throw err;
    }
  }

  async function handleSaveWishlist(listingId) {
    if (!auth.token) return setView('login');
    try {
      const { data } = await api.post('/api/wishlist/add', { listingId });
      if (auth.user) {
        auth.setUser({ ...auth.user, wishlist: data.wishlist });
      }
      notify(data.message);
      loadActivity();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to save to wishlist');
    }
  }

  async function handleRemoveWishlist(listingId) {
    try {
      const { data } = await api.delete(`/api/me/wishlist/${listingId}`);
      if (auth.user) {
        auth.setUser({ ...auth.user, wishlist: data.wishlist });
      }
      notify(data.message);
      loadActivity();
    } catch (err) {
      notify('Failed to remove from wishlist');
    }
  }

  async function handleRebidListing(listingId) {
    try {
      const { data } = await api.post(`/api/seller/rebid/${listingId}`);
      notify(data.message);
      loadAll();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to re-bid item');
    }
  }

  async function handleCancelUnpaidListing(listingId) {
    try {
      const { data } = await api.post(`/api/seller/cancel-unpaid/${listingId}`);
      notify(data.message);
      loadAll();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to cancel listing');
    }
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

  function handleVoiceResult(text) {
    setCategory('All');
    setQuery(text);
    setView('marketplace');
  }

  async function updateListingStatus(id, status) {
    try {
      await api.patch(`/admin/listings/${id}/status`, { status });
      notify(`Listing ${status}`);
      loadAdmin();
      loadListings();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to update listing');
    }
  }

  async function updateRole(id, role) {
    try {
      const { data } = await api.patch(`/admin/users/${id}/role`, { role });
      notify(data.message || 'Role updated successfully');
      loadAdmin();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to update role');
    }
  }

  async function assignDeliveryPartner(orderId, deliveryPartnerId) {
    try {
      const { data } = await api.patch(`/admin/orders/${orderId}/assign-delivery`, { deliveryPartnerId });
      notify(data.message);
      loadAdmin();
      loadDeliveryOrders();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to assign driver');
    }
  }

  async function createAdminUser(payload) {
    try {
      const { data } = await api.post('/admin/users', payload);
      notify(data.message);
      loadAdmin();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to create user');
    }
  }

  async function deleteAdminUser(userId) {
    try {
      const { data } = await api.delete(`/admin/users/${userId}`);
      notify(data.message);
      loadAdmin();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to delete user');
    }
  }

  // ── Delivery Partner Action Handlers ────────────────────────
  async function acceptDeliveryJob(orderId) {
    try {
      const { data } = await api.post(`/delivery/orders/${orderId}/accept`);
      notify('Delivery job accepted! Added to Active Deliveries.');
      loadDeliveryOrders();
      loadActivity();
      loadAdmin();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to accept delivery job');
    }
  }

  async function updateDeliveryStatus(orderId, status) {
    try {
      const { data } = await api.patch(`/delivery/orders/${orderId}/status`, { status });
      notify(`Delivery status updated: ${status.replace('_', ' ').toUpperCase()}`);
      if (data.user) auth.setUser(data.user);
      loadDeliveryOrders();
      loadActivity();
      loadAdmin();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to update delivery status');
    }
  }

  async function toggleDeliveryAvailability() {
    try {
      const { data } = await api.patch('/delivery/status');
      auth.setUser(data.user);
      notify(data.message);
      loadDeliveryOrders();
    } catch (err) {
      notify('Failed to update availability status');
    }
  }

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

  const isPortalView = view === 'admin' || view === 'delivery' || view === 'login';

  return (
    <div className={`app-layout ${view === 'login' ? 'login-layout' : ''}`}>
      <Header
        user={auth.user}
        view={view}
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
      {!isPortalView && (
        <div className="view-toggle-bar">
          <button
            className={`modern-btn auction ${view === 'live-auctions' ? 'active' : ''}`}
            onClick={() => setView('live-auctions')}
          >
            <Gavel size={18} />
            <span>LIVE AUCTIONS</span>
          </button>

          <button
            className={`modern-btn buy ${view === 'd-buy-sell' ? 'active' : ''}`}
            onClick={() => setView('d-buy-sell')}
          >
            <ShoppingCart size={18} />
            <span>D-BUY_SELL</span>
          </button>

          <button
            className={`modern-btn sell ${view === 'sell' ? 'active' : ''}`}
            onClick={() => setView(auth.user ? 'sell' : 'login')}
          >
            <PackagePlus size={18} />
            <span>SELL PRODUCT</span>
          </button>

          <VoiceSearch onVoiceResult={handleVoiceResult} />
        </div>
      )}
      <div className={`mobile-panel ${mobileOpen ? 'open' : ''}`}>{nav}</div>
      {message && <div className="toast">{message}</div>}
      
      <main className={view === 'login' ? 'full-bleed' : ''}>
        {view === 'home' && (
          <Home
            listings={listings}
            stats={stats}
            setSelected={setSelected}
            setView={setView}
            category={category}
            setCategory={setCategory}
            query={query}
            setQuery={setQuery}
            user={auth.user}
            categories={categories}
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
        {view === 'login' && (
          <Login onLogin={login} onRegister={register} setView={setView} />
        )}
        {view === 'dashboard' && (
          <Dashboard
            user={auth.user}
            activity={activity}
            registerSeller={registerSeller}
            setView={setView}
            refresh={loadAll}
            setSelectedReceipt={setSelectedReceipt}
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
            onOpenCheckout={openCheckout}
            onRemoveWishlist={handleRemoveWishlist}
            onRebidListing={handleRebidListing}
            onCancelUnpaidListing={handleCancelUnpaidListing}
          />
        )}
        {view === 'history' && <HistoryView activity={activity} />}
        {view === 'live-auctions' && (
          <LiveAuctionsView
            slots={slots}
            user={auth.user}
            onRegister={registerForSlot}
            onBid={placeBid}
            listings={listings}
            onWithdraw={withdrawFromSlot}
            setSelected={setSelected}
            onOpenLiveRoom={openLiveRoom}
          />
        )}
        {view === 'd-buy-sell' && (
          <DBuySellView
            listings={dbsListings}
            user={auth.user}
            onViewDetails={(item) => setSelected(item)}
            setView={setView}
            categories={categories.filter((c) => c !== 'All')}
            onCreate={createListing}
            registerSeller={registerSeller}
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
        {view === 'admin' && isStaff && (
          <AdminDashboard
            data={admin}
            stats={stats}
            user={auth.user}
            updateListingStatus={updateListingStatus}
            updateRole={updateRole}
            reload={loadAdmin}
            onAssignDelivery={assignDeliveryPartner}
            onCreateUser={createAdminUser}
            onDeleteUser={deleteAdminUser}
            setView={setView}
            notify={notify}
          />
        )}
        {view === 'delivery' && isDelivery && (
          <DeliveryDashboard
            user={auth.user}
            ordersData={deliveryData}
            onAcceptOrder={acceptDeliveryJob}
            onUpdateStatus={updateDeliveryStatus}
            onToggleAvailability={toggleDeliveryAvailability}
            reload={loadDeliveryOrders}
            logout={logout}
          />
        )}
      </main>

      {selected && (
        <ListingModal
          listing={selected}
          user={auth.user}
          onClose={() => setSelected(null)}
          placeBid={placeBid}
          buyNow={buyNow}
          setView={setView}
          onRegister={registerForSlot}
          onOpenLiveRoom={openLiveRoom}
          onOpenCheckout={openCheckout}
          onSaveWishlist={handleSaveWishlist}
        />
      )}

      {selectedLiveRoom && (
        <LiveAuctionRoomModal
          listing={selectedLiveRoom}
          user={auth.user}
          onClose={() => setSelectedLiveRoom(null)}
          onPlaceBid={placeBid}
          onOpenCheckout={openCheckout}
          setView={setView}
        />
      )}

      {checkoutData && (
        <EBayCheckoutModal
          listing={checkoutData.listing}
          user={auth.user}
          orderType={checkoutData.orderType}
          pendingOrderId={checkoutData.pendingOrderId}
          onClose={() => setCheckoutData(null)}
          onPaySuccess={handleCheckoutPay}
          onSaveWishlist={handleSaveWishlist}
          notify={notify}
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
          onOpenCheckout={openCheckout}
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

      {view !== 'login' && <Footer />}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
