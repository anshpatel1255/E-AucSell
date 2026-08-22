import React from 'react';
import { ProductCard, Empty } from './CommonUI';

export default function MarketplaceView({ listings, setSelected, category, setCategory, categories }) {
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
      <div className="live-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', overflowX: 'visible' }}>
        {filtered.map((listing) => (
          <ProductCard key={listing.id} listing={listing} onClick={() => setSelected(listing)} />
        ))}
        {filtered.length === 0 && <Empty text="No active auctions found for this criteria." />}
      </div>
    </section>
  );
}
