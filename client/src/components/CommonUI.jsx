import React from 'react';
import { Heart, LockKeyhole, ChevronRight } from 'lucide-react';
import { money } from '../utils/helpers';

export function Stat({ icon: Icon, label, value }) {
  return (
    <div className="stat">
      <Icon />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function SectionTitle({ title, subtitle, action, onActionClick }) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action && (
        <button onClick={onActionClick} style={{ color: 'var(--blue)', fontWeight: 'bold' }}>
          {action}
        </button>
      )}
    </div>
  );
}

export function ProductCard({ listing, onClick }) {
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

export function LiveCard({ listing, onClick }) {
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

export function Panel({ title, action, children }) {
  return (
    <div className="panel">
      <div className="panel-header">
        <h3>{title}</h3>
        {action && (
          <button className="icon-link" onClick={action}>
            <ChevronRight size={16} />
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

export function Row({ title, meta, value }) {
  return (
    <div className="row">
      <div>
        <strong>{title}</strong>
        <span>{meta}</span>
      </div>
      <b>{value}</b>
    </div>
  );
}

export function Empty({ text }) {
  return <div className="empty">{text}</div>;
}

export function Protected({ setView }) {
  return (
    <div className="protected" style={{ textAlign: 'center', padding: '40px 20px' }}>
      <h2>Sign in required</h2>
      <p style={{ margin: '8px 0 20px' }}>Please log in to access your dashboard, bidding, and selling options.</p>
      {setView && (
        <button className="primary" onClick={() => setView('login')}>
          Go to Sign In / Register
        </button>
      )}
    </div>
  );
}
