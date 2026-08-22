import React, { useEffect, useState } from 'react';
import { Store, Clock3, PackageCheck, WalletCards, RotateCcw, Search } from 'lucide-react';
import { money } from '../utils/helpers';
import { Stat, SectionTitle, ProductCard, LiveCard, Empty } from './CommonUI';

const slides = [
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1000&q=80'
];

export default function Home({ listings, stats, setSelected, setView, category, setCategory, query, setQuery, user, categories }) {
  const live = listings.filter((item) => item.mode === 'auction' && item.status === 'approved');
  const deals = listings.filter((item) => item.mode === 'auction').slice(0, 6);
  
  const [currentSlide, setCurrentSlide] = useState(0);
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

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
  };

  // Determine if search query or specific category is selected
  const isFiltering = Boolean((category && category !== 'All') || (query && query.trim().length > 0));

  // Filter listings based on active category and search query
  const filteredListings = listings.filter((item) => {
    if (item.status !== 'approved') return false;

    // Category match (matches category or subCategory)
    let catMatch = true;
    if (category && category !== 'All') {
      const catLower = String(category).toLowerCase();
      const itemCat = String(item.category || '').toLowerCase();
      const itemSubCat = String(item.subCategory || '').toLowerCase();
      catMatch = itemCat === catLower || itemSubCat.includes(catLower) || itemCat.includes(catLower);
    }

    // Query match
    let queryMatch = true;
    if (query && query.trim().length > 0) {
      const qLower = String(query).trim().toLowerCase();
      const titleLower = String(item.title || '').toLowerCase();
      const descLower = String(item.description || '').toLowerCase();
      const brandLower = String(item.brand || '').toLowerCase();
      queryMatch = titleLower.includes(qLower) || descLower.includes(qLower) || brandLower.includes(qLower);
    }

    return catMatch && queryMatch;
  });

  const resetFilters = () => {
    setCategory('All');
    if (setQuery) setQuery('');
  };

  return (
    <>
      {/* WHEN FILTERED: Middle hero section & banners hide ("middle things gone") and show filtered results directly */}
      {isFiltering ? (
        <section style={{ width: '100%', padding: '10px 0 40px' }}>
          {/* Active Filter Results Banner */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#ffffff',
            padding: '20px 24px',
            borderRadius: '14px',
            border: '1.5px solid #0f172a',
            marginBottom: '24px',
            boxShadow: '0 4px 14px rgba(15, 23, 42, 0.06)'
          }}>
            <div style={{ textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ background: '#2563eb', color: '#fff', fontSize: '11px', fontWeight: '800', padding: '3px 10px', borderRadius: '12px', textTransform: 'uppercase' }}>
                  Active Filter
                </span>
                <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '800', color: '#0f172a' }}>
                  {category !== 'All' ? `Category: ${category}` : `Search: "${query}"`}
                </h2>
              </div>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                Found <strong>{filteredListings.length}</strong> matching product{filteredListings.length !== 1 ? 's' : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 20px',
                borderRadius: '24px',
                fontSize: '13px',
                fontWeight: '700',
                border: '1.5px solid #0f172a',
                background: '#f8fafc',
                color: '#0f172a',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <RotateCcw size={14} />
              <span>Reset & Show All</span>
            </button>
          </div>

          {/* Filtered Products Grid */}
          {filteredListings.length > 0 ? (
            <div className="live-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', overflowX: 'visible' }}>
              {filteredListings.map((listing) => (
                <ProductCard key={listing.id} listing={listing} onClick={() => setSelected(listing)} />
              ))}
            </div>
          ) : (
            <div style={{ background: '#fff', padding: '40px', borderRadius: '14px', border: '1.5px solid #0f172a', textAlign: 'center' }}>
              <Empty text={`No active products found for ${category !== 'All' ? `category "${category}"` : `query "${query}"`}.`} />
              <button 
                onClick={resetFilters} 
                className="primary" 
                style={{ marginTop: '16px', padding: '10px 24px', borderRadius: '20px' }}
              >
                Clear Search & Show All
              </button>
            </div>
          )}
        </section>
      ) : (
        /* WHEN UNFILTERED (Category = 'All' & Query = ''): Middle hero, slider, categories & banners COME BACK AGAIN */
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

          <SectionTitle title="Shop popular categories" action="View all" onActionClick={() => { setCategory('All'); setView('marketplace'); }} />
          <div className="category-grid">
            {categories.map((item) => (
              <div className="category-tile" key={item} onClick={() => handleCategoryClick(item)} style={{ cursor: 'pointer' }}>
                <img src={categoryImages[item] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'} alt={item} />
                <span>{item}</span>
              </div>
            ))}
          </div>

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
      )}
    </>
  );
}
