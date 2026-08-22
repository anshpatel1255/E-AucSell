import React, { useState } from 'react';
import {
  Truck,
  Package,
  MapPin,
  Phone,
  Navigation,
  CheckCircle2,
  Clock,
  BadgeIndianRupee,
  Wallet,
  AlertCircle,
  TrendingUp,
  Power,
  RotateCw,
  ArrowRight,
  User,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { money } from '../utils/helpers';

export default function DeliveryDashboard({
  user,
  ordersData,
  onAcceptOrder,
  onUpdateStatus,
  onToggleAvailability,
  reload,
  logout
}) {
  const [activeTab, setActiveTab] = useState('active'); // active, available, history, profile
  const [updatingId, setUpdatingId] = useState(null);

  const assignedOrders = ordersData?.assignedOrders || [];
  const availableOrders = ordersData?.availableOrders || [];
  const completedOrders = ordersData?.completedOrders || [];
  const stats = ordersData?.stats || {
    activeCount: assignedOrders.length,
    availableCount: availableOrders.length,
    completedCount: completedOrders.length,
    totalEarnings: user?.deliveryEarnings || 0,
    codCollectedToRemit: 0,
    isAvailable: user?.isAvailable !== undefined ? user.isAvailable : true
  };

  const isOnline = user?.isAvailable !== undefined ? user.isAvailable : stats.isAvailable;

  const handleStatusAdvance = async (orderId, currentStatus) => {
    setUpdatingId(orderId);
    let nextStatus = 'picked_up';
    if (currentStatus === 'assigned') nextStatus = 'picked_up';
    else if (currentStatus === 'picked_up') nextStatus = 'in_transit';
    else if (currentStatus === 'in_transit') nextStatus = 'delivered';

    if (onUpdateStatus) {
      await onUpdateStatus(orderId, nextStatus);
    }
    setUpdatingId(null);
  };

  const getGoogleMapsUrl = (address) => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || 'India')}`;
  };

  return (
    <div className="delivery-portal-wrapper">
      {/* ── Driver Profile & Live Status Header ────────────── */}
      <header className="delivery-portal-header">
        <div className="driver-top-info">
          <div className="driver-avatar-box">
            <Truck size={32} color="#ffffff" />
          </div>
          <div className="driver-text-details">
            <div className="driver-name-row">
              <h2>{user?.name || 'Delivery Partner'}</h2>
              <span className="driver-rating-badge">⭐ 4.9 Rating</span>
            </div>
            <div className="driver-vehicle-details">
              <span>🛵 {user?.vehicleType || 'Motorcycle / Bike'}</span>
              <span>•</span>
              <span>Reg: <strong>{user?.vehicleNumber || 'GJ-01-EA-4589'}</strong></span>
              <span>•</span>
              <span>📞 {user?.phone || '9876543214'}</span>
            </div>
          </div>
        </div>

        {/* Live Status Switch & Actions */}
        <div className="driver-header-actions">
          <button
            className={`driver-availability-toggle ${isOnline ? 'online' : 'offline'}`}
            onClick={onToggleAvailability}
            title="Click to toggle availability"
          >
            <Power size={18} />
            <span>{isOnline ? 'ONLINE & ACTIVE' : 'OFFLINE (PAUSED)'}</span>
          </button>

          <button className="driver-icon-btn" onClick={reload} title="Refresh Deliveries">
            <RotateCw size={18} />
          </button>
        </div>
      </header>

      {/* ── Driver KPI Summary Cards ───────────────────────── */}
      <div className="driver-kpi-grid">
        <div className="driver-kpi-tile green">
          <div className="kpi-icon-circle">
            <BadgeIndianRupee size={22} />
          </div>
          <div>
            <span className="driver-kpi-label">Today's Delivery Earnings</span>
            <strong className="driver-kpi-value">{money(user?.deliveryEarnings || stats.totalEarnings || 0)}</strong>
            <span className="driver-kpi-note">+₹150 earned per completed order</span>
          </div>
        </div>

        <div className="driver-kpi-tile blue">
          <div className="kpi-icon-circle">
            <Package size={22} />
          </div>
          <div>
            <span className="driver-kpi-label">Active Deliveries</span>
            <strong className="driver-kpi-value">{assignedOrders.length}</strong>
            <span className="driver-kpi-note">Assigned orders in progress</span>
          </div>
        </div>

        <div className="driver-kpi-tile purple">
          <div className="kpi-icon-circle">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span className="driver-kpi-label">Completed Trips</span>
            <strong className="driver-kpi-value">{user?.deliveriesCompleted || completedOrders.length}</strong>
            <span className="driver-kpi-note">Successfully delivered packages</span>
          </div>
        </div>

        <div className="driver-kpi-tile amber">
          <div className="kpi-icon-circle">
            <Wallet size={22} />
          </div>
          <div>
            <span className="driver-kpi-label">COD Cash In Hand</span>
            <strong className="driver-kpi-value">{money(stats.codCollectedToRemit || 0)}</strong>
            <span className="driver-kpi-note">Cash to remit to platform</span>
          </div>
        </div>
      </div>

      {/* ── Navigation Tabs ─────────────────────────────────── */}
      <nav className="delivery-tabs-nav">
        <button
          className={`delivery-tab-btn ${activeTab === 'active' ? 'active' : ''}`}
          onClick={() => setActiveTab('active')}
        >
          <Package size={18} />
          <span>My Active Deliveries ({assignedOrders.length})</span>
        </button>

        <button
          className={`delivery-tab-btn ${activeTab === 'available' ? 'active' : ''}`}
          onClick={() => setActiveTab('available')}
        >
          <Sparkles size={18} />
          <span>Available Jobs ({availableOrders.length})</span>
          {availableOrders.length > 0 && <span className="tab-pill-badge">{availableOrders.length}</span>}
        </button>

        <button
          className={`delivery-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <CheckCircle2 size={18} />
          <span>Delivered History ({completedOrders.length})</span>
        </button>

        <button
          className={`delivery-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <User size={18} />
          <span>My Vehicle & Profile</span>
        </button>
      </nav>

      {/* ── Tab Content ─────────────────────────────────────── */}
      <main className="delivery-tab-body">
        {/* ─────────────────────────────────────────────────────────────
            TAB 1: ACTIVE ASSIGNED DELIVERIES
            ───────────────────────────────────────────────────────────── */}
        {activeTab === 'active' && (
          <div className="delivery-cards-stack">
            {assignedOrders.length === 0 ? (
              <div className="delivery-empty-box">
                <Package size={48} color="#94a3b8" />
                <h3>No Active Deliveries Right Now</h3>
                <p>Check the "Available Jobs" tab to pick up and accept newly placed customer orders!</p>
                <button className="driver-primary-btn" onClick={() => setActiveTab('available')}>
                  Browse Available Pickups &rarr;
                </button>
              </div>
            ) : (
              assignedOrders.map((order) => {
                const isCOD = order.paymentMethod === 'cod';
                const status = order.deliveryStatus || 'assigned';

                return (
                  <div className="delivery-order-card" key={order.id}>
                    {/* Header */}
                    <div className="card-top-bar">
                      <div className="order-id-tag">
                        <Package size={16} />
                        <span>Order #{order.id}</span>
                      </div>
                      <span className={`status-pill ${status}`}>
                        {status === 'assigned' && 'Assigned / Ready for Pickup'}
                        {status === 'picked_up' && 'Picked Up / In Transit'}
                        {status === 'in_transit' && 'Out For Delivery'}
                      </span>
                    </div>

                    {/* Product Title */}
                    <h3 className="delivery-product-title">{order.title}</h3>

                    {/* Route Section: Pickup & Drop */}
                    <div className="delivery-route-container">
                      {/* PICKUP (SELLER) */}
                      <div className="route-block pickup">
                        <div className="route-icon-box green">
                          <MapPin size={20} />
                        </div>
                        <div className="route-content">
                          <div className="route-step-header">
                            <span className="step-label green">1. PICKUP POINT (SELLER)</span>
                            <a
                              href={`tel:${order.sellerPhone || '9876543211'}`}
                              className="quick-call-btn"
                            >
                              <Phone size={13} /> Call Seller ({order.sellerPhone || '9876543211'})
                            </a>
                          </div>
                          <div className="route-person-name">
                            {order.sellerName || 'Seller Store'}
                          </div>
                          <div className="route-full-address">
                            {order.pickupAddress || '12 Seller Hub, SG Highway, Ahmedabad'}
                          </div>
                          <a
                            href={getGoogleMapsUrl(order.pickupAddress)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="maps-nav-btn"
                          >
                            <Navigation size={14} /> Open Pickup in Google Maps
                          </a>
                        </div>
                      </div>

                      <div className="route-arrow-connector">
                        <ArrowRight size={20} color="#94a3b8" />
                      </div>

                      {/* DROP OFF (CUSTOMER) */}
                      <div className="route-block drop">
                        <div className="route-icon-box blue">
                          <MapPin size={20} />
                        </div>
                        <div className="route-content">
                          <div className="route-step-header">
                            <span className="step-label blue">2. DELIVERY ADDRESS (CUSTOMER)</span>
                            <a
                              href={`tel:${order.buyerPhone || '9876543212'}`}
                              className="quick-call-btn"
                            >
                              <Phone size={13} /> Call Customer ({order.buyerPhone || '9876543212'})
                            </a>
                          </div>
                          <div className="route-person-name">
                            {order.buyerName || 'Customer'}
                          </div>
                          <div className="route-full-address">
                            {order.deliveryAddress || '123 Residency St, Navrangpura, Ahmedabad - 380015'}
                          </div>
                          <a
                            href={getGoogleMapsUrl(order.deliveryAddress)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="maps-nav-btn"
                          >
                            <Navigation size={14} /> Open Delivery in Google Maps
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Payment / Cash Collection Banner */}
                    <div className={`payment-banner ${isCOD ? 'cod' : 'prepaid'}`}>
                      {isCOD ? (
                        <>
                          <AlertCircle size={22} color="#dc2626" />
                          <div>
                            <strong>CASH ON DELIVERY (COD): Collect {money(order.codAmount || order.amount)} in Cash</strong>
                            <p>Collect exact cash from the customer before handing over the parcel.</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={22} color="#16a34a" />
                          <div>
                            <strong>PREPAID ORDER ({order.paymentMethod?.toUpperCase()}): No Cash Collection Needed</strong>
                            <p>Customer has already paid online. Deliver directly with signature/verification.</p>
                          </div>
                        </>
                      )}

                      <div className="delivery-fee-badge">
                        <span>Your Trip Earning:</span>
                        <strong>+{money(order.deliveryFee || 150)}</strong>
                      </div>
                    </div>

                    {/* Step-by-step Action Button */}
                    <div className="card-action-bar">
                      {status === 'assigned' && (
                        <button
                          className="status-advance-btn step-pickup"
                          disabled={updatingId === order.id}
                          onClick={() => handleStatusAdvance(order.id, 'assigned')}
                        >
                          <Package size={18} />
                          <span>Mark as Picked Up from Seller &rarr;</span>
                        </button>
                      )}

                      {status === 'picked_up' && (
                        <button
                          className="status-advance-btn step-transit"
                          disabled={updatingId === order.id}
                          onClick={() => handleStatusAdvance(order.id, 'picked_up')}
                        >
                          <Truck size={18} />
                          <span>Mark as In Transit / Out for Delivery &rarr;</span>
                        </button>
                      )}

                      {status === 'in_transit' && (
                        <button
                          className="status-advance-btn step-delivered"
                          disabled={updatingId === order.id}
                          onClick={() => handleStatusAdvance(order.id, 'in_transit')}
                        >
                          <CheckCircle2 size={18} />
                          <span>
                            {isCOD
                              ? 'Confirm Cash Collected & Mark as Delivered'
                              : 'Mark as Successfully Delivered'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 2: AVAILABLE JOBS (OPEN PICKUPS)
            ───────────────────────────────────────────────────────────── */}
        {activeTab === 'available' && (
          <div className="delivery-cards-stack">
            {availableOrders.length === 0 ? (
              <div className="delivery-empty-box">
                <CheckCircle2 size={48} color="#22c55e" />
                <h3>All Orders Are Currently Dispatched!</h3>
                <p>New orders placed by buyers will appear here in real time.</p>
              </div>
            ) : (
              availableOrders.map((order) => (
                <div className="available-job-card" key={order.id}>
                  <div className="job-card-header">
                    <div>
                      <span className="job-badge">⚡ Open for Pickup</span>
                      <h3 className="job-title">{order.title}</h3>
                    </div>
                    <div className="job-payout-box">
                      <span>Trip Payout</span>
                      <strong>+{money(order.deliveryFee || 150)}</strong>
                    </div>
                  </div>

                  <div className="job-locations-summary">
                    <div className="job-loc-item">
                      <span className="loc-label green">Pickup:</span>
                      <strong>{order.pickupCity || 'Ahmedabad'}</strong>
                      <span className="loc-sub">{order.sellerName}</span>
                    </div>

                    <ArrowRight size={18} color="#94a3b8" />

                    <div className="job-loc-item">
                      <span className="loc-label blue">Drop:</span>
                      <strong>{order.deliveryCity || 'Ahmedabad'}</strong>
                      <span className="loc-sub">{order.buyerName}</span>
                    </div>
                  </div>

                  <div className="job-card-bottom">
                    <div className="job-pay-mode">
                      Payment:{' '}
                      <strong>
                        {order.paymentMethod === 'cod' ? `COD (${money(order.amount)})` : 'Prepaid'}
                      </strong>
                    </div>

                    <button
                      className="driver-primary-btn"
                      onClick={async () => {
                        if (onAcceptOrder) {
                          await onAcceptOrder(order.id);
                          setActiveTab('active');
                        }
                      }}
                    >
                      <Truck size={16} /> Accept Delivery Job
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 3: DELIVERED HISTORY & EARNINGS
            ───────────────────────────────────────────────────────────── */}
        {activeTab === 'history' && (
          <div className="delivery-history-container">
            <div className="history-summary-card">
              <div className="summary-left">
                <h3>Delivery Records & Ledger</h3>
                <p>Track all completed orders, cash collected, and credited driver commissions.</p>
              </div>
              <div className="summary-right">
                <div className="metric-box">
                  <span>Total Trips:</span>
                  <strong>{completedOrders.length}</strong>
                </div>
                <div className="metric-box">
                  <span>Total Earned:</span>
                  <strong style={{ color: '#16a34a' }}>
                    +{money(completedOrders.length * 150)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="history-table-box">
              <table className="delivery-data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Delivered Item</th>
                    <th>Customer Name</th>
                    <th>Delivery Area</th>
                    <th>Payment Mode</th>
                    <th>Driver Fee Earned</th>
                    <th>Delivered Time</th>
                  </tr>
                </thead>
                <tbody>
                  {completedOrders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td><strong>{order.title}</strong></td>
                      <td>{order.buyerName}</td>
                      <td>{order.deliveryCity || 'Ahmedabad'}</td>
                      <td>
                        <span className={`pay-pill ${order.paymentMethod}`}>
                          {order.paymentMethod?.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <strong style={{ color: '#16a34a' }}>+{money(order.deliveryFee || 150)}</strong>
                      </td>
                      <td style={{ fontSize: 12, color: '#64748b' }}>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                  {completedOrders.length === 0 && (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                        No completed trips yet. Complete your first delivery to see records here.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            TAB 4: MY PROFILE & VEHICLE
            ───────────────────────────────────────────────────────────── */}
        {activeTab === 'profile' && (
          <div className="driver-profile-container">
            <div className="driver-profile-card">
              <h3>Delivery Partner Profile & Vehicle Details</h3>
              <div className="profile-details-grid">
                <div className="profile-field">
                  <label>Full Name</label>
                  <div>{user?.name || 'Ravi Kumar'}</div>
                </div>

                <div className="profile-field">
                  <label>Email Address</label>
                  <div>{user?.email || 'delivery@eaucsell.com'}</div>
                </div>

                <div className="profile-field">
                  <label>Mobile Number</label>
                  <div>{user?.phone || '9876543214'}</div>
                </div>

                <div className="profile-field">
                  <label>Role</label>
                  <div style={{ color: '#2563eb', fontWeight: 700 }}>Delivery Partner (Express Dispatch)</div>
                </div>

                <div className="profile-field">
                  <label>Registered Vehicle Type</label>
                  <div>🛵 {user?.vehicleType || 'Motorcycle / Bike'}</div>
                </div>

                <div className="profile-field">
                  <label>Vehicle Number Plate</label>
                  <div>{user?.vehicleNumber || 'GJ-01-EA-4589'}</div>
                </div>

                <div className="profile-field">
                  <label>Wallet Balance</label>
                  <div style={{ color: '#16a34a', fontWeight: 700 }}>{money(user?.wallet || 0)}</div>
                </div>

                <div className="profile-field">
                  <label>Working City / Hub</label>
                  <div>Ahmedabad, Gujarat</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
