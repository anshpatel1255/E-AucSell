import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import { money, IndianStates } from '../utils/helpers';
import { Empty } from './CommonUI';
import Sell from './Sell';

export default function DBuySellView({ listings, user, onViewDetails, setView, categories, onCreate, registerSeller }) {
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterState, setFilterState] = useState('All');
  const [filterPriceRange, setFilterPriceRange] = useState('All');
  const [subView, setSubView] = useState('buy');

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
    if (filterState !== 'All' && item.location !== filterState && !item.location?.toLowerCase().includes(filterState.toLowerCase())) return false;
    return matchesPrice(item.startingPrice, filterPriceRange);
  });

  return (
    <section>
      <div className="section-title">
        <div>
          <h2>D-Buy_Sell direct board</h2>
          <p>OLX Style peer-to-peer buying and selling with zero commissions.</p>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '45px', margin: '30px auto 40px' }}>
        <button 
          onClick={() => setSubView('buy')} 
          style={{
            padding: '10px 24px',
            fontSize: '15px',
            fontWeight: 'bold',
            borderRadius: '8px',
            border: 'none',
            background: subView === 'buy' ? 'var(--blue)' : 'transparent',
            color: subView === 'buy' ? '#fff' : 'var(--text)',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: subView === 'buy' ? '0 4px 12px rgba(87, 52, 245, 0.25)' : 'none'
          }}
        >
          🛍️ Buy Direct Listings
        </button>
        <button 
          onClick={() => setSubView('sell')} 
          style={{
            padding: '10px 24px',
            fontSize: '15px',
            fontWeight: 'bold',
            borderRadius: '8px',
            border: 'none',
            background: subView === 'sell' ? 'var(--blue)' : 'transparent',
            color: subView === 'sell' ? '#fff' : 'var(--text)',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: subView === 'sell' ? '0 4px 12px rgba(87, 52, 245, 0.25)' : 'none'
          }}
        >
          📣 Sell / Post Direct Ad
        </button>
      </div>

      {subView === 'buy' ? (
        <div className="dbs-container">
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
      ) : (
        <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid var(--line)' }}>
          <Sell 
            user={user}
            categories={categories}
            onCreate={async (formData) => {
              await onCreate(formData);
              setSubView('buy');
            }}
            registerSeller={registerSeller}
            defaultMode="dbs"
          />
        </div>
      )}
    </section>
  );
}
