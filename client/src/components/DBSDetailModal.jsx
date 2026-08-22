import React, { useState } from 'react';
import { X, Phone, ShoppingCart } from 'lucide-react';
import { money } from '../utils/helpers';

export default function DBSDetailModal({ listing, user, onClose, onContact, onDirectBuy, setView, onOpenCheckout }) {
  const [retrievedPhone, setRetrievedPhone] = useState('');

  const handleContactClick = async () => {
    const phone = await onContact(listing.id);
    if (phone) {
      setRetrievedPhone(phone);
    }
  };

  const handleBuyNow = () => {
    if (onOpenCheckout) {
      onOpenCheckout(listing, 'dbs_direct');
    } else {
      onDirectBuy(listing.id);
    }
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
