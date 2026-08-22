import React, { useState, useEffect } from 'react';
import { money } from '../utils/helpers';
import { SectionTitle, Empty } from './CommonUI';
import {
  Truck, CheckCircle2, Clock, MapPin, Phone, Trophy,
  Heart, Trash2, ArrowRight, RotateCcw, AlertTriangle,
  ShoppingBag, ShieldAlert, Zap, X
} from 'lucide-react';

function PaymentCountdownTimer({ dueAt }) {
  const [remaining, setRemaining] = useState('');
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    function tick() {
      const ms = new Date(dueAt) - new Date();
      if (ms <= 0) {
        setRemaining('Expired (48h limit passed)');
        setIsExpired(true);
      } else {
        const h = Math.floor(ms / 3600000);
        const m = Math.floor((ms % 3600000) / 60000);
        const s = Math.floor((ms % 60000) / 1000);
        setRemaining(`${h}h ${m}m ${String(s).padStart(2, '0')}s left to pay`);
        setIsExpired(false);
      }
    }
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [dueAt]);

  return (
    <span className={`payment-timer-badge ${isExpired ? 'expired' : 'active'}`}>
      <Clock size={12} /> {remaining}
    </span>
  );
}

export default function Orders({
  activity,
  user,
  activeTab,
  setActiveTab,
  setSelectedReceipt,
  onOpenCheckout,
  onRemoveWishlist,
  onRebidListing,
  onCancelUnpaidListing
}) {
  const getDeliveryStatusBadge = (status, paymentMethod) => {
    if (paymentMethod === 'in_person_deal' || status === 'in_person_scheduled') {
      return (
        <span className="delivery-status-badge in_transit" style={{ background: '#fef3c7', color: '#b45309', borderColor: '#fde68a' }}>
          🤝 In-Person Seller Home Deal & Inspection
        </span>
      );
    }
    switch (status) {
      case 'delivered':
        return <span className="delivery-status-badge delivered"><CheckCircle2 size={13} /> Delivered / Completed</span>;
      case 'in_transit':
        return <span className="delivery-status-badge in_transit"><Truck size={13} /> Out For Delivery</span>;
      case 'picked_up':
        return <span className="delivery-status-badge in_transit"><Truck size={13} /> Package Picked Up</span>;
      case 'assigned':
        return <span className="delivery-status-badge in_transit"><Clock size={13} /> Driver / Agent Assigned</span>;
      default:
        return <span className="delivery-status-badge pending"><Clock size={13} /> Dispatch Pending</span>;
    }
  };

  const myPurchases = activity.orders?.filter(o => o.userId === user?.id) || [];
  const mySales = activity.orders?.filter(o => o.sellerId === user?.id) || [];
  const pendingWins = activity.pendingWins || [];
  const wishlist = activity.wishlist || user?.wishlist || [];
  const unpaidExpiredForSeller = activity.unpaidExpiredForSeller || [];

  return (
    <section>
      <SectionTitle
        title="Orders & Activity Ledger"
        subtitle="Manage completed orders, 48-hour won auction payments, wishlist, and digital receipts"
      />

      {/* Tabs Navigation Bar */}
      <div className="orders-tabs">
        <button
          className={`orders-tab-btn ${activeTab === 'purchases' ? 'active' : ''}`}
          onClick={() => setActiveTab('purchases')}
        >
          My Purchases ({myPurchases.length})
        </button>

        <button
          className={`orders-tab-btn highlight ${activeTab === 'pending_wins' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending_wins')}
        >
          🏆 Won Bids - 48h Pay ({pendingWins.length})
        </button>

        <button
          className={`orders-tab-btn ${activeTab === 'wishlist' ? 'active' : ''}`}
          onClick={() => setActiveTab('wishlist')}
        >
          💖 Wishlist ({wishlist.length})
        </button>

        <button
          className={`orders-tab-btn ${activeTab === 'sales' ? 'active' : ''}`}
          onClick={() => setActiveTab('sales')}
        >
          My Sales ({mySales.length})
        </button>

        {unpaidExpiredForSeller.length > 0 && (
          <button
            className={`orders-tab-btn alert ${activeTab === 'unpaid_seller' ? 'active' : ''}`}
            onClick={() => setActiveTab('unpaid_seller')}
          >
            ⚠️ Unpaid Wins Action ({unpaidExpiredForSeller.length})
          </button>
        )}
      </div>

      <div className="table-card">
        {/* ── TAB 1: MY PURCHASES (PAID) ────────────────────────── */}
        {activeTab === 'purchases' && (
          <>
            {myPurchases.map((order) => (
              <div className="row" key={order.id} style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <strong>{order.title}</strong>
                    {getDeliveryStatusBadge(order.deliveryStatus, order.paymentMethod)}
                    <span className={`pay-pill ${order.paymentMethod}`} style={{ fontSize: 11 }}>
                      {order.paymentMethod === 'in_person_deal' ? 'IN-PERSON DEAL' : order.paymentMethod?.toUpperCase()}
                    </span>
                  </div>

                  <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>
                    Date: {new Date(order.createdAt).toLocaleDateString()} · Seller: <strong>{order.sellerName}</strong> (📞 {order.sellerPhone || '9876543211'})
                  </div>

                  {order.paymentMethod === 'in_person_deal' ? (
                    <div style={{ fontSize: 12, background: '#f0f9ff', padding: '6px 10px', borderRadius: '6px', border: '1px solid #bae6fd', color: '#0369a1', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <MapPin size={13} color="#0284c7" />
                      <span><strong>Inspection Location:</strong> {order.pickupAddress || order.sellerAddress} · <em>E-AucSell employee dispatched to accompany buyer</em></span>
                    </div>
                  ) : (
                    <div style={{ fontSize: '12px', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={13} color="#64748b" />
                      <span>Delivery Address: {order.deliveryAddress}</span>
                    </div>
                  )}

                  {order.deliveryPartnerName && (
                    <div style={{ fontSize: 12, color: '#2563eb', fontWeight: 600, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Truck size={13} />
                      <span>{order.paymentMethod === 'in_person_deal' ? 'Inspection Executive' : 'Delivery Partner'}: {order.deliveryPartnerName} (📞 {order.deliveryPartnerPhone || '9876543214'})</span>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  <b style={{ fontSize: 16 }}>{money(order.amount)}</b>
                  <button className="receipt-btn" onClick={() => setSelectedReceipt(order)}>
                    📄 View Receipt
                  </button>
                </div>
              </div>
            ))}
            {myPurchases.length === 0 && <Empty text="No completed purchases logged yet." />}
          </>
        )}

        {/* ── TAB 2: WON BIDS PENDING PAYMENT (2-DAY WINDOW) ─────── */}
        {activeTab === 'pending_wins' && (
          <>
            <div className="won-bids-info-header">
              <Trophy size={20} color="#f59e0b" />
              <div>
                <strong>Auction Wins Awaiting Checkout</strong>
                <p>
                  You won these auctions! You have a <strong>2-Day (48-Hour)</strong> payment window to complete checkout. If unpaid within 48 hours, the win expires and is refused.
                </p>
              </div>
            </div>

            {pendingWins.map((pwo) => (
              <div className="row won-bid-row" key={pwo.id}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', flex: 1 }}>
                  {pwo.image && (
                    <img
                      src={pwo.image}
                      alt={pwo.title}
                      style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--line)' }}
                    />
                  )}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <strong>{pwo.title}</strong>
                      <PaymentCountdownTimer dueAt={pwo.paymentDueAt} />
                    </div>

                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                      Seller: <strong>{pwo.sellerName}</strong> (📞 {pwo.sellerPhone}) · Won for: <strong style={{ color: '#2563eb' }}>{money(pwo.amount)}</strong>
                    </div>
                    <span style={{ fontSize: 11, color: '#f59e0b', fontWeight: 600 }}>
                      ⚠️ Please complete payment before the 48h timer expires to keep your verified standing.
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                  <b style={{ fontSize: 18, color: '#2563eb' }}>{money(pwo.amount)}</b>
                  <button
                    className="ebay-pay-now-btn"
                    onClick={() => {
                      if (onOpenCheckout) {
                        onOpenCheckout(
                          { id: pwo.listingId, title: pwo.title, image: pwo.image, currentPrice: pwo.amount },
                          'auction_won',
                          pwo.id
                        );
                      }
                    }}
                  >
                    <ShoppingBag size={14} /> Pay Now (eBay Checkout)
                  </button>
                </div>
              </div>
            ))}
            {pendingWins.length === 0 && (
              <Empty text="No pending won auction bids! When you win an auction, it will appear here for 48h payment." />
            )}
          </>
        )}

        {/* ── TAB 3: WISHLIST (SAVED D-SELL ITEMS) ────────────────── */}
        {activeTab === 'wishlist' && (
          <>
            <div className="won-bids-info-header" style={{ background: '#fdf2f8', borderColor: '#fbcfe8' }}>
              <Heart size={20} color="#ec4899" />
              <div>
                <strong style={{ color: '#be185d' }}>Wishlist & Saved D-Sell Items</strong>
                <p style={{ color: '#831843' }}>
                  Items you showed interest in or direct-sell checkouts saved for later. Complete purchase whenever you're ready or remove from list.
                </p>
              </div>
            </div>

            {wishlist.map((item) => (
              <div className="row" key={item.id} style={{ alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', flex: 1 }}>
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--line)' }}
                    />
                  )}
                  <div>
                    <strong>{item.title}</strong>
                    <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                      Category: {item.category} · Mode: {item.mode === 'dbs' ? 'D-Sell Direct' : 'Marketplace'}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <b style={{ fontSize: 16 }}>{money(item.price)}</b>
                  <button
                    className="ebay-pay-now-btn"
                    onClick={() => {
                      if (onOpenCheckout) {
                        onOpenCheckout(
                          { id: item.id, title: item.title, image: item.image, currentPrice: item.price, mode: item.mode },
                          'dbs_direct'
                        );
                      }
                    }}
                  >
                    <Zap size={14} /> Buy Now
                  </button>
                  <button
                    className="wishlist-remove-btn"
                    onClick={() => onRemoveWishlist && onRemoveWishlist(item.id)}
                    title="Remove from wishlist"
                  >
                    <Trash2 size={16} color="#ef4444" />
                  </button>
                </div>
              </div>
            ))}
            {wishlist.length === 0 && (
              <Empty text="Your Wishlist is empty. Items you save or close from checkout will appear here!" />
            )}
          </>
        )}

        {/* ── TAB 4: MY SALES ────────────────────────────────────── */}
        {activeTab === 'sales' && (
          <>
            {mySales.map((order) => (
              <div className="row" key={order.id} style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <strong>{order.title}</strong>
                    {getDeliveryStatusBadge(order.deliveryStatus)}
                  </div>

                  <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>
                    Sold to: <strong>{order.buyerName}</strong> (📞 {order.buyerPhone || '9876543212'}) · Date: {new Date(order.createdAt).toLocaleDateString()}
                  </div>

                  <div style={{ fontSize: '12px', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={13} color="#64748b" />
                    <span>Pickup from: {order.pickupAddress}</span>
                  </div>

                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: 2 }}>
                    Platform Commission (2.5%): -{money(order.commission || 0)}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  <b style={{ color: 'var(--green)', fontSize: 16 }}>+{money(order.amount - (order.commission || 0))}</b>
                  <button className="receipt-btn" onClick={() => setSelectedReceipt(order)}>
                    📄 View Receipt
                  </button>
                </div>
              </div>
            ))}
            {mySales.length === 0 && <Empty text="No sales logged under your seller account." />}
          </>
        )}

        {/* ── TAB 5: UNPAID EXPIRED AUCTIONS (SELLER RE-BID OR CANCEL) ── */}
        {activeTab === 'unpaid_seller' && (
          <>
            <div className="won-bids-info-header" style={{ background: '#fffbeb', borderColor: '#fef3c7' }}>
              <AlertTriangle size={20} color="#b45309" />
              <div>
                <strong style={{ color: '#b45309' }}>Unpaid Won Auctions — Seller Decision Required</strong>
                <p style={{ color: '#92400e' }}>
                  The winning bidder failed to pay within the 2-Day (48h) window. You can choose to <strong>Push to Re-Bid</strong> (re-launch live auction) or <strong>Cancel & Archive</strong> to admin cancelled items.
                </p>
              </div>
            </div>

            {unpaidExpiredForSeller.map((listing) => (
              <div className="row" key={listing.id} style={{ alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', flex: 1 }}>
                  {listing.image && (
                    <img
                      src={listing.image}
                      alt={listing.title}
                      style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--line)' }}
                    />
                  )}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong>{listing.title}</strong>
                      <span className="unpaid-badge">Non-Payment Expired</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                      Base Price: {money(listing.startingPrice)} · Final Unpaid Bid: {money(listing.currentPrice)}
                    </div>
                    <span style={{ fontSize: 11, color: '#64748b' }}>
                      Winner failed to complete checkout. AI Fraud score penalty applied to buyer.
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="rebid-btn"
                    onClick={() => onRebidListing && onRebidListing(listing.id)}
                    title="Push this product back into live auctions for other users to bid"
                  >
                    <RotateCcw size={14} /> Push to Re-Bid
                  </button>
                  <button
                    className="cancel-archive-btn"
                    onClick={() => onCancelUnpaidListing && onCancelUnpaidListing(listing.id)}
                    title="Cancel and store in admin cancelled archive"
                  >
                    <Trash2 size={14} /> Cancel & Archive
                  </button>
                </div>
              </div>
            ))}
            {unpaidExpiredForSeller.length === 0 && (
              <Empty text="No unpaid expired listings requiring action." />
            )}
          </>
        )}
      </div>
    </section>
  );
}
