import React, { useState } from 'react';
import {
  Users,
  Store,
  Gavel,
  BadgeIndianRupee,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  Search,
  PlusCircle,
  Trash2,
  MapPin,
  Phone,
  ArrowUpRight,
  TrendingUp,
  RefreshCw,
  Eye,
  AlertTriangle,
  UserCheck,
  UserPlus,
  Cpu,
  Zap,
  RotateCcw
} from 'lucide-react';
import { money } from '../utils/helpers';
import AIFraudDetectionModal from './AIFraudDetectionModal';

export default function AdminDashboard({
  data,
  stats,
  user,
  updateListingStatus,
  updateRole,
  reload,
  onAssignDelivery,
  onCreateUser,
  onDeleteUser,
  setView,
  notify
}) {
  const [activeTab, setActiveTab] = useState('overview'); // overview, users, listings, orders, financials, cancelled
  const [userQuery, setUserQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [listingFilter, setListingFilter] = useState('all');
  const [orderFilter, setOrderFilter] = useState('all');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAIFraudModal, setShowAIFraudModal] = useState(false);
  const [assigningOrder, setAssigningOrder] = useState(null);
  const [selectedPartnerId, setSelectedPartnerId] = useState('');

  // New user form state
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'user',
    vehicleType: 'Bike',
    vehicleNumber: ''
  });

  const isMain = user?.role === 'main';
  const roleTitle = user?.role === 'manager' ? 'Manager Portal' : (isMain ? 'Super Admin Portal' : 'Admin Control Center');

  if (!data) {
    return (
      <div className="admin-loading-screen">
        <RefreshCw className="spinning" size={36} color="#3b82f6" />
        <h3>Loading Platform Control Center...</h3>
      </div>
    );
  }

  const allUsers = data.users || [];
  const allListings = data.listings || [];
  const allOrders = data.orders || [];
  const deliveryPartners = allUsers.filter((u) => u.role === 'delivery');

  // Filtered Users
  const filteredUsers = allUsers.filter((u) => {
    const matchesQuery =
      u.name?.toLowerCase().includes(userQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(userQuery.toLowerCase()) ||
      u.phone?.includes(userQuery);
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesQuery && matchesRole;
  });

  // Filtered Listings
  const filteredListings = allListings.filter((l) => {
    if (listingFilter === 'pending') return l.status === 'pending';
    if (listingFilter === 'approved') return l.status === 'approved';
    if (listingFilter === 'sold') return l.status === 'sold';
    return true;
  });

  // Filtered Orders
  const filteredOrders = allOrders.filter((o) => {
    if (orderFilter === 'pending') return o.deliveryStatus === 'pending';
    if (orderFilter === 'in_transit') return ['assigned', 'picked_up', 'in_transit'].includes(o.deliveryStatus);
    if (orderFilter === 'delivered') return o.deliveryStatus === 'delivered';
    return true;
  });

  // Summary Metrics
  const totalGMV = allOrders.reduce((sum, o) => sum + (o.amount || 0), 0);
  const totalCommission = allOrders.reduce((sum, o) => sum + (o.commission || 0), 0);
  const pendingApprovalsCount = allListings.filter((l) => l.status === 'pending').length;
  const pendingDeliveriesCount = allOrders.filter((o) => o.deliveryStatus !== 'delivered').length;

  const handleCreateUserSubmit = async (e) => {
    e.preventDefault();
    if (onCreateUser) {
      await onCreateUser(newUserForm);
      setShowAddUserModal(false);
      setNewUserForm({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'user',
        vehicleType: 'Bike',
        vehicleNumber: ''
      });
      if (reload) reload();
    }
  };

  const handleAssignSubmit = async (orderId) => {
    if (!selectedPartnerId) return;
    if (onAssignDelivery) {
      await onAssignDelivery(orderId, selectedPartnerId);
      setAssigningOrder(null);
      setSelectedPartnerId('');
      if (reload) reload();
    }
  };

  return (
    <div className="admin-portal-wrapper">
      {/* ── Top Portal Header Bar ──────────────────────────── */}
      <header className="admin-portal-header">
        <div className="admin-header-left">
          <div className="admin-badge-icon">
            <ShieldCheck size={28} color="#3b82f6" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 className="admin-portal-title">{roleTitle}</h1>
              <span className={`admin-role-pill ${user?.role}`}>{user?.role?.toUpperCase()}</span>
            </div>
            <p className="admin-portal-subtitle">
              Welcome back, <strong>{user?.name}</strong>. Full platform governance & operations active.
            </p>
          </div>
        </div>

        <div className="admin-header-actions">
          <button
            className="admin-btn ai-fraud-header-btn"
            onClick={() => setShowAIFraudModal(true)}
            title="Open AI Fraud & Fake Bidder Detection Engine"
          >
            <Cpu size={16} />
            <span>🤖 AI Fraud Detection</span>
            <span className="ai-live-pulse-dot" />
          </button>
          <button className="admin-btn secondary" onClick={reload} title="Refresh Live Data">
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="admin-btn primary" onClick={() => setView('home')}>
            <ArrowUpRight size={16} /> View Marketplace
          </button>
        </div>
      </header>

      {/* ── Navigation Tabs ─────────────────────────────────── */}
      <nav className="admin-tabs-nav">
        <button
          className={`admin-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <TrendingUp size={18} />
          <span>Overview & KPIs</span>
        </button>

        <button
          className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={18} />
          <span>User Management ({allUsers.length})</span>
        </button>

        <button
          className={`admin-tab-btn ${activeTab === 'listings' ? 'active' : ''}`}
          onClick={() => setActiveTab('listings')}
        >
          <Store size={18} />
          <span>Listing Moderation</span>
          {pendingApprovalsCount > 0 && <span className="admin-tab-counter">{pendingApprovalsCount}</span>}
        </button>

        <button
          className={`admin-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          <Truck size={18} />
          <span>Delivery & Dispatch</span>
          {pendingDeliveriesCount > 0 && <span className="admin-tab-counter warning">{pendingDeliveriesCount}</span>}
        </button>

        <button
          className={`admin-tab-btn ${activeTab === 'financials' ? 'active' : ''}`}
          onClick={() => setActiveTab('financials')}
        >
          <BadgeIndianRupee size={18} />
          <span>Financials & Revenue</span>
        </button>

        <button
          className={`admin-tab-btn ${activeTab === 'cancelled' ? 'active' : ''}`}
          onClick={() => setActiveTab('cancelled')}
        >
          <XCircle size={18} />
          <span>Cancelled Items Archive ({data.cancelledItems?.length || 0})</span>
        </button>

        <button
          className="admin-tab-btn ai-tab-nav"
          onClick={() => setShowAIFraudModal(true)}
        >
          <Cpu size={18} color="#3b82f6" />
          <span style={{ color: '#2563eb', fontWeight: 700 }}>AI Fraud Scanner</span>
          <span className="admin-tab-counter ai">AI</span>
        </button>
      </nav>

      {/* ── Main Tab Content ────────────────────────────────── */}
      <main className="admin-tab-content">
        {/* ─────────────────────────────────────────────────────────────
            TAB 1: OVERVIEW & KPIS
            ───────────────────────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="admin-overview-grid">
            {/* KPI Cards Row */}
            <div className="admin-kpi-cards-row">
              <div className="admin-kpi-card blue">
                <div className="kpi-icon-wrap">
                  <BadgeIndianRupee size={24} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Gross Platform Volume (GMV)</span>
                  <strong className="kpi-val">{money(totalGMV)}</strong>
                  <span className="kpi-sub">Total transaction value</span>
                </div>
              </div>

              <div className="admin-kpi-card green">
                <div className="kpi-icon-wrap">
                  <TrendingUp size={24} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Platform Commission Earned</span>
                  <strong className="kpi-val">{money(totalCommission)}</strong>
                  <span className="kpi-sub">2.5% fee on closed deals</span>
                </div>
              </div>

              <div className="admin-kpi-card purple">
                <div className="kpi-icon-wrap">
                  <Users size={24} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Registered Accounts</span>
                  <strong className="kpi-val">{allUsers.length}</strong>
                  <span className="kpi-sub">
                    {deliveryPartners.length} Delivery Boys · {allUsers.filter((u) => u.role === 'admin' || u.role === 'manager').length} Staff
                  </span>
                </div>
              </div>

              <div className="admin-kpi-card orange">
                <div className="kpi-icon-wrap">
                  <Truck size={24} />
                </div>
                <div className="kpi-info">
                  <span className="kpi-label">Orders & Deliveries</span>
                  <strong className="kpi-val">{allOrders.length}</strong>
                  <span className="kpi-sub">{pendingDeliveriesCount} currently active/dispatched</span>
                </div>
              </div>
            </div>

            {/* Quick Action Panels */}
            <div className="admin-dashboard-two-col">
              {/* Pending Approvals Quick Panel */}
              <div className="admin-card">
                <div className="admin-card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Store size={20} color="#3b82f6" />
                    <h3>Pending Listing Approvals</h3>
                  </div>
                  <span className="admin-count-badge">{pendingApprovalsCount} pending</span>
                </div>

                <div className="admin-card-body">
                  {pendingApprovalsCount === 0 ? (
                    <div className="admin-empty-state">
                      <CheckCircle2 size={32} color="#22c55e" />
                      <p>All seller listings are moderated and up to date!</p>
                    </div>
                  ) : (
                    <div className="admin-list-queue">
                      {allListings
                        .filter((l) => l.status === 'pending')
                        .map((listing) => (
                          <div className="admin-queue-row" key={listing.id}>
                            <img
                              src={listing.image || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=100'}
                              alt=""
                              className="admin-queue-img"
                            />
                            <div className="admin-queue-info">
                              <strong>{listing.title}</strong>
                              <span>
                                Seller: {listing.sellerName} · {listing.category} · {money(listing.startingPrice)}
                              </span>
                            </div>
                            <div className="admin-queue-actions">
                              <button
                                className="admin-action-btn approve"
                                onClick={() => updateListingStatus(listing.id, 'approved')}
                              >
                                <CheckCircle2 size={15} /> Approve
                              </button>
                              <button
                                className="admin-action-btn reject"
                                onClick={() => updateListingStatus(listing.id, 'rejected')}
                              >
                                <XCircle size={15} /> Reject
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Delivery Hub Quick Panel */}
              <div className="admin-card">
                <div className="admin-card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Truck size={20} color="#f59e0b" />
                    <h3>Recent Dispatch Tasks</h3>
                  </div>
                  <button className="admin-btn-text" onClick={() => setActiveTab('orders')}>
                    View All Orders &rarr;
                  </button>
                </div>

                <div className="admin-card-body">
                  {allOrders.slice(0, 5).map((order) => (
                    <div className="admin-order-summary-row" key={order.id}>
                      <div>
                        <strong>{order.title}</strong>
                        <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
                          Buyer: <strong>{order.buyerName}</strong> · Amount: <strong>{money(order.amount)}</strong> ({order.paymentMethod?.toUpperCase()})
                        </div>
                        <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>
                          Partner:{' '}
                          <span style={{ fontWeight: 600, color: order.deliveryPartnerName ? '#2563eb' : '#ef4444' }}>
                            {order.deliveryPartnerName || 'Unassigned'}
                          </span>
                        </div>
                      </div>
                      <span className={`delivery-status-badge ${order.deliveryStatus || 'pending'}`}>
                        {(order.deliveryStatus || 'pending').replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 2: USER MANAGEMENT
            ───────────────────────────────────────────────────────────── */}
        {activeTab === 'users' && (
          <div className="admin-users-tab">
            <div className="admin-table-controls">
              <div className="admin-search-wrap">
                <Search size={18} color="#64748b" />
                <input
                  type="text"
                  placeholder="Search user by name, email, or mobile..."
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                />
              </div>

              <div className="admin-filter-group">
                <label>Filter Role:</label>
                <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                  <option value="all">All Roles ({allUsers.length})</option>
                  <option value="user">Normal Users</option>
                  <option value="admin">Administrators</option>
                  <option value="manager">Managers</option>
                  <option value="delivery">Delivery Partners</option>
                </select>

                <button className="admin-btn primary" onClick={() => setShowAddUserModal(true)}>
                  <UserPlus size={16} /> Add New User
                </button>
              </div>
            </div>

            <div className="admin-table-container">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>User & Identity</th>
                    <th>Role & Privileges</th>
                    <th>Contact & Location</th>
                    <th>Wallet Balance</th>
                    <th>Delivery Stats</th>
                    <th>Role Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar-circle">
                            {u.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div>
                            <strong>{u.name}</strong>
                            <span className="user-cell-email">{u.email}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={`admin-role-pill ${u.role}`}>{u.role?.toUpperCase()}</span>
                      </td>

                      <td>
                        <div style={{ fontSize: 13 }}>
                          <div>📞 {u.phone || 'N/A'}</div>
                          <div style={{ color: '#64748b', fontSize: 12 }}>
                            📍 {u.address?.city || 'Gujarat'}, {u.address?.state || 'India'}
                          </div>
                        </div>
                      </td>

                      <td>
                        <strong style={{ color: '#16a34a' }}>{money(u.wallet || 0)}</strong>
                      </td>

                      <td>
                        {u.role === 'delivery' ? (
                          <div style={{ fontSize: 12 }}>
                            <div>🛵 {u.vehicleType || 'Bike'} ({u.vehicleNumber || 'Reg Pending'})</div>
                            <div style={{ color: '#2563eb', fontWeight: 600 }}>
                              Trips: {u.deliveriesCompleted || 0} · Earned: {money(u.deliveryEarnings || 0)}
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: 12 }}>N/A</span>
                        )}
                      </td>

                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <select
                            className="admin-role-select"
                            value={u.role}
                            onChange={(e) => updateRole(u.id, e.target.value)}
                            disabled={u.role === 'main'}
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                            <option value="manager">Manager</option>
                            <option value="delivery">Delivery Partner</option>
                            {isMain && <option value="main">Super Admin (Main)</option>}
                          </select>

                          {u.role !== 'main' && (
                            <button
                              className="admin-icon-btn-danger"
                              title="Delete Account"
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to delete user ${u.name}?`)) {
                                  if (onDeleteUser) onDeleteUser(u.id);
                                }
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 3: LISTING & PRODUCT MODERATION
            ───────────────────────────────────────────────────────────── */}
        {activeTab === 'listings' && (
          <div className="admin-listings-tab">
            <div className="admin-table-controls">
              <div className="admin-filter-group">
                <label>Filter Status:</label>
                <select value={listingFilter} onChange={(e) => setListingFilter(e.target.value)}>
                  <option value="all">All Listings ({allListings.length})</option>
                  <option value="pending">Pending Approval ({pendingApprovalsCount})</option>
                  <option value="approved">Approved & Live</option>
                  <option value="sold">Sold / Completed</option>
                </select>
              </div>
            </div>

            <div className="admin-listings-grid">
              {filteredListings.map((listing) => (
                <div className={`admin-listing-card ${listing.status}`} key={listing.id}>
                  <div className="admin-listing-img-box">
                    <img
                      src={listing.image || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=300'}
                      alt={listing.title}
                    />
                    <span className={`listing-status-tag ${listing.status}`}>
                      {listing.status?.toUpperCase()}
                    </span>
                  </div>

                  <div className="admin-listing-body">
                    <h4 className="admin-listing-title">{listing.title}</h4>
                    <div className="admin-listing-meta">
                      <span>Category: <strong>{listing.category}</strong></span>
                      <span>Mode: <strong>{listing.mode?.toUpperCase()}</strong></span>
                      <span>Seller: <strong>{listing.sellerName}</strong></span>
                      <span>Price: <strong style={{ color: '#2563eb' }}>{money(listing.currentPrice || listing.startingPrice)}</strong></span>
                    </div>

                    <div className="admin-listing-card-actions">
                      {listing.status === 'pending' && (
                        <>
                          <button
                            className="admin-btn primary small"
                            onClick={() => updateListingStatus(listing.id, 'approved')}
                          >
                            <CheckCircle2 size={14} /> Approve
                          </button>
                          <button
                            className="admin-btn danger small"
                            onClick={() => updateListingStatus(listing.id, 'rejected')}
                          >
                            <XCircle size={14} /> Reject
                          </button>
                        </>
                      )}

                      {listing.status === 'approved' && (
                        <button
                          className="admin-btn danger small"
                          onClick={() => updateListingStatus(listing.id, 'rejected')}
                        >
                          Suspend Listing
                        </button>
                      )}

                      {listing.status === 'rejected' && (
                        <button
                          className="admin-btn primary small"
                          onClick={() => updateListingStatus(listing.id, 'approved')}
                        >
                          Re-approve
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 4: DELIVERY & DISPATCH HUB
            ───────────────────────────────────────────────────────────── */}
        {activeTab === 'orders' && (
          <div className="admin-orders-tab">
            <div className="admin-table-controls">
              <div className="admin-filter-group">
                <label>Filter Orders:</label>
                <select value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)}>
                  <option value="all">All Orders ({allOrders.length})</option>
                  <option value="pending">Pending Pickup ({allOrders.filter((o) => o.deliveryStatus === 'pending').length})</option>
                  <option value="in_transit">In Transit / Assigned</option>
                  <option value="delivered">Delivered Successfully</option>
                </select>
              </div>
            </div>

            <div className="admin-orders-grid">
              {filteredOrders.map((order) => (
                <div className="admin-order-card" key={order.id}>
                  <div className="admin-order-header">
                    <div>
                      <div className="admin-order-id">Order ID: #{order.id}</div>
                      <h4 style={{ margin: '4px 0 0', fontSize: 16 }}>{order.title}</h4>
                    </div>
                    <span className={`delivery-status-badge ${order.deliveryStatus || 'pending'}`}>
                      {(order.deliveryStatus || 'pending').replace('_', ' ').toUpperCase()}
                    </span>
                  </div>

                  <div className="admin-order-route-box">
                    {/* Pickup Section */}
                    <div className="admin-route-stop">
                      <div className="route-dot green" />
                      <div>
                        <div className="route-stop-title">Pickup From (Seller)</div>
                        <div className="route-stop-name">{order.sellerName} (📞 {order.sellerPhone || '9876543211'})</div>
                        <div className="route-stop-addr">{order.pickupAddress || 'Seller Warehouse, Gujarat'}</div>
                      </div>
                    </div>

                    <div className="route-line" />

                    {/* Delivery Section */}
                    <div className="admin-route-stop">
                      <div className="route-dot blue" />
                      <div>
                        <div className="route-stop-title">Deliver To (Customer)</div>
                        <div className="route-stop-name">{order.buyerName} (📞 {order.buyerPhone || '9876543212'})</div>
                        <div className="route-stop-addr">{order.deliveryAddress}</div>
                      </div>
                    </div>
                  </div>

                  {/* Payment & Commission info */}
                  <div className="admin-order-pay-info">
                    <div>
                      <span>Order Value:</span> <strong>{money(order.amount)}</strong>
                    </div>
                    <div>
                      <span>Payment Method:</span>{' '}
                      <span className={`pay-pill ${order.paymentMethod}`}>{order.paymentMethod?.toUpperCase()}</span>
                    </div>
                    <div>
                      <span>Platform Commission:</span>{' '}
                      <strong style={{ color: '#16a34a' }}>+{money(order.commission || 0)}</strong>
                    </div>
                  </div>

                  {/* Assigned Delivery Partner Box */}
                  <div className="admin-order-partner-bar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Truck size={18} color="#2563eb" />
                      <div>
                        <span style={{ fontSize: 12, color: '#64748b' }}>Assigned Delivery Partner:</span>
                        <div style={{ fontWeight: 700, color: order.deliveryPartnerName ? '#0f172a' : '#ef4444', fontSize: 13 }}>
                          {order.deliveryPartnerName ? `${order.deliveryPartnerName} (${order.deliveryPartnerPhone || ''})` : '⚠️ No Partner Assigned Yet'}
                        </div>
                      </div>
                    </div>

                    {assigningOrder === order.id ? (
                      <div className="assign-partner-drawer">
                        <select
                          value={selectedPartnerId}
                          onChange={(e) => setSelectedPartnerId(e.target.value)}
                          className="partner-select-dropdown"
                        >
                          <option value="">Select Delivery Partner...</option>
                          {deliveryPartners.map((dp) => (
                            <option key={dp.id} value={dp.id}>
                              {dp.name} ({dp.phone}) - {dp.vehicleType || 'Bike'}
                            </option>
                          ))}
                        </select>
                        <button className="admin-btn primary small" onClick={() => handleAssignSubmit(order.id)}>
                          Save
                        </button>
                        <button className="admin-btn secondary small" onClick={() => setAssigningOrder(null)}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        className="admin-btn secondary small"
                        onClick={() => {
                          setAssigningOrder(order.id);
                          setSelectedPartnerId(order.deliveryPartnerId || '');
                        }}
                      >
                        {order.deliveryPartnerId ? 'Change Driver' : 'Assign Driver'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 5: FINANCIALS & COMMISSION LEDGER
            ───────────────────────────────────────────────────────────── */}
        {activeTab === 'financials' && (
          <div className="admin-financials-tab">
            <div className="financials-kpi-row">
              <div className="fin-kpi-box">
                <span>Total Platform Commissions</span>
                <h3>{money(totalCommission)}</h3>
                <small>2.5% fee on completed auction & direct transactions</small>
              </div>

              <div className="fin-kpi-box">
                <span>Total GMV Processed</span>
                <h3>{money(totalGMV)}</h3>
                <small>Gross marketplace transaction turnover</small>
              </div>

              <div className="fin-kpi-box">
                <span>Delivery Partner Payouts</span>
                <h3>{money(allOrders.filter((o) => o.deliveryStatus === 'delivered').length * 150)}</h3>
                <small>₹150 trip fee per completed delivery</small>
              </div>
            </div>

            <div className="admin-card" style={{ marginTop: 24 }}>
              <div className="admin-card-header">
                <h3>Platform Transaction & Commission Records</h3>
              </div>
              <div className="admin-card-body">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Product Title</th>
                      <th>Buyer</th>
                      <th>Seller</th>
                      <th>Total Value</th>
                      <th>Commission (2.5%)</th>
                      <th>Seller Payout</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allOrders.map((o) => (
                      <tr key={o.id}>
                        <td>#{o.id}</td>
                        <td><strong>{o.title}</strong></td>
                        <td>{o.buyerName}</td>
                        <td>{o.sellerName}</td>
                        <td><strong>{money(o.amount)}</strong></td>
                        <td style={{ color: '#16a34a', fontWeight: 700 }}>+{money(o.commission || 0)}</td>
                        <td>{money((o.amount || 0) - (o.commission || 0))}</td>
                        <td style={{ fontSize: 12, color: '#64748b' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 6: CANCELLED & REFUSED ITEMS ARCHIVE
            ───────────────────────────────────────────────────────────── */}
        {activeTab === 'cancelled' && (
          <div className="admin-card">
            <div className="admin-card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <XCircle size={20} color="#ef4444" />
                <h3>Cancelled & Refused Items Archive</h3>
              </div>
              <span className="admin-count-badge danger">
                {data.cancelledItems?.length || 0} archived items
              </span>
            </div>

            <div className="admin-card-body">
              <div className="admin-table-wrap">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Product Info</th>
                      <th>Category</th>
                      <th>Starting Base</th>
                      <th>Final Unpaid Bid</th>
                      <th>Cancellation / Refusal Reason</th>
                      <th>Archived Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.cancelledItems || []).map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="table-product-cell">
                            <img
                              src={item.image || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=100'}
                              alt=""
                            />
                            <div>
                              <strong>{item.title}</strong>
                              <span>Seller: {item.sellerName || 'Platform Seller'}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="category-pill">{item.category || 'General'}</span>
                        </td>
                        <td>{money(item.startingPrice)}</td>
                        <td style={{ color: '#ef4444', fontWeight: 700 }}>
                          {money(item.finalBid || item.startingPrice)}
                        </td>
                        <td>
                          <span className="reason-badge">
                            <AlertTriangle size={13} color="#b45309" />
                            <span>{item.reason || 'Buyer failed to complete payment within 48h limit'}</span>
                          </span>
                        </td>
                        <td style={{ fontSize: 12, color: '#64748b' }}>
                          {new Date(item.cancelledAt || Date.now()).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                    {(!data.cancelledItems || data.cancelledItems.length === 0) && (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          <CheckCircle2 size={32} color="#16a34a" style={{ margin: '0 auto 8px' }} />
                          No cancelled or refused listings in the archive.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ── Add User Modal ──────────────────────────────────── */}
      {showAddUserModal && (
        <div className="admin-modal-overlay" onClick={() => setShowAddUserModal(false)}>
          <div className="admin-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Create New Platform User Account</h3>
              <button className="modal-close-btn" onClick={() => setShowAddUserModal(false)}>
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateUserSubmit} className="admin-modal-form">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Patel"
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ramesh@eaucsell.com"
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Mobile Number</label>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={newUserForm.phone}
                  onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Assign Role</label>
                <select
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                >
                  <option value="user">Normal User (Buyer & Seller)</option>
                  <option value="delivery">Delivery Partner (Delivery Boy)</option>
                  <option value="manager">Platform Manager</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              {newUserForm.role === 'delivery' && (
                <>
                  <div className="form-group">
                    <label>Vehicle Type</label>
                    <select
                      value={newUserForm.vehicleType}
                      onChange={(e) => setNewUserForm({ ...newUserForm, vehicleType: e.target.value })}
                    >
                      <option value="Bike">Motorcycle / Bike</option>
                      <option value="Scooter">Scooter / Activa</option>
                      <option value="Electric Scooter">Electric EV Scooter</option>
                      <option value="Van">Delivery Van</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Vehicle Number Plate</label>
                    <input
                      type="text"
                      placeholder="e.g. GJ-01-AB-1234"
                      value={newUserForm.vehicleNumber}
                      onChange={(e) => setNewUserForm({ ...newUserForm, vehicleNumber: e.target.value })}
                    />
                  </div>
                </>
              )}

              <div className="modal-btn-row">
                <button type="button" className="admin-btn secondary" onClick={() => setShowAddUserModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn primary">
                  Create User Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── AI Fraud & Fake Bidder Detection Modal ────────────── */}
      {showAIFraudModal && (
        <AIFraudDetectionModal
          user={user}
          onClose={() => setShowAIFraudModal(false)}
          onDeleteUser={onDeleteUser}
          notify={notify}
        />
      )}
    </div>
  );
}
