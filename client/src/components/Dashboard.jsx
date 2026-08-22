import React from 'react';
import { WalletCards, Store } from 'lucide-react';
import { money } from '../utils/helpers';
import { Panel, Row, Empty, Protected } from './CommonUI';

export default function Dashboard({ user, activity, registerSeller, setView, setSelectedReceipt }) {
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
          {activity.bids.slice(0, 4).map((bid) => (
            <Row key={bid.id} title={`Bid amount`} meta={new Date(bid.createdAt).toLocaleString()} value={money(bid.amount)} />
          ))}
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
