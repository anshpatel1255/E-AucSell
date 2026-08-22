import React, { useState, useEffect } from 'react';
import { Clock3, Gavel, Sparkles } from 'lucide-react';
import { money } from '../utils/helpers';
import { Empty } from './CommonUI';

export function SlotTimer({ slot }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    function update() {
      const now = new Date();
      const currentHourDecimal = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
      
      if (currentHourDecimal >= slot.startHour && currentHourDecimal < slot.endHour) {
        const totalRemainingSeconds = Math.max(0, Math.floor((slot.endHour - currentHourDecimal) * 3600));
        const minutes = Math.floor(totalRemainingSeconds / 60);
        const seconds = totalRemainingSeconds % 60;
        setTimeLeft(`🟢 LIVE - ${minutes}m ${String(seconds).padStart(2, '0')}s left`);
      } else {
        setTimeLeft(`⏰ Starts at ${slot.startLabel}`);
      }
    }

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [slot]);

  return (
    <div style={{
      fontWeight: 'bold',
      color: timeLeft.includes('LIVE') ? '#059669' : 'var(--text-light)',
      background: timeLeft.includes('LIVE') ? '#d1fae5' : '#f1f5f9',
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '13px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      border: timeLeft.includes('LIVE') ? '1px solid rgba(5, 150, 105, 0.15)' : '1px solid rgba(100, 116, 139, 0.08)'
    }}>
      {timeLeft}
    </div>
  );
}

export default function LiveAuctionsView({ slots, user, onRegister, onBid, listings, onWithdraw, setSelected, onOpenLiveRoom }) {
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterPriceRange, setFilterPriceRange] = useState('All');
  const [subView, setSubView] = useState('one-day');

  const getSlotStatus = (start, end) => {
    const now = new Date();
    const currentHourDecimal = now.getHours() + now.getMinutes() / 60;
    if (currentHourDecimal >= start && currentHourDecimal < end) return 'LIVE';
    return 'UPCOMING';
  };

  const getOneDayStatusText = () => {
    const hour = new Date().getHours();
    if (hour >= 9 && hour < 16) {
      return { text: '🟢 Silent Bidding Active (9 AM - 4 PM)', active: true };
    } else if (hour >= 16 && hour < 18) {
      return { text: '🟡 Bidding Closed - Processing Results (4 PM - 6 PM)', active: false };
    } else {
      return { text: '🔴 Closed - Winner Announced (9 AM - 4 PM daily)', active: false };
    }
  };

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

  const oneDayListings = listings.filter((item) => {
    const isOneDay = item.type === 'auction' && !item.slotId && item.status === 'approved';
    if (!isOneDay) return false;
    if (filterCategory !== 'All' && item.category !== filterCategory) return false;
    return matchesPrice(item.currentPrice, filterPriceRange);
  });

  const oneDayStatus = getOneDayStatusText();
  const [silentBidAmounts, setSilentBidAmounts] = useState({});
  const [biddingError, setBiddingError] = useState({});

  async function handleSilentBidSubmit(listingId) {
    const amt = silentBidAmounts[listingId];
    if (!amt || Number(amt) <= 0) return;
    try {
      await onBid({ id: listingId, currentPrice: Number(amt) - 100 });
      setSilentBidAmounts({ ...silentBidAmounts, [listingId]: '' });
      alert("Your silent bid has been updated successfully!");
    } catch (err) {
      setBiddingError({ ...biddingError, [listingId]: 'Bid failed' });
    }
  }

  return (
    <section>
      <div className="section-title">
        <div>
          <h2>Timed Live Auctions</h2>
          <p>Register slots to place bids. Entry fees are refunded if you do not win the bid.</p>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '45px', margin: '30px auto 40px' }}>
        <button 
          onClick={() => setSubView('one-day')} 
          style={{
            padding: '10px 24px',
            fontSize: '15px',
            fontWeight: 'bold',
            borderRadius: '8px',
            border: 'none',
            background: subView === 'one-day' ? 'var(--red)' : 'transparent',
            color: subView === 'one-day' ? '#fff' : 'var(--text)',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: subView === 'one-day' ? '0 4px 12px rgba(239, 68, 68, 0.25)' : 'none'
          }}
        >
          📅 1 Day Silent Bid
        </button>
        <button 
          onClick={() => setSubView('whole-live')} 
          style={{
            padding: '10px 24px',
            fontSize: '15px',
            fontWeight: 'bold',
            borderRadius: '8px',
            border: 'none',
            background: subView === 'whole-live' ? 'var(--red)' : 'transparent',
            color: subView === 'whole-live' ? '#fff' : 'var(--text)',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: subView === 'whole-live' ? '0 4px 12px rgba(239, 68, 68, 0.25)' : 'none'
          }}
        >
          ⚡ Whole Live Bid (Timed Slots)
        </button>
      </div>

      <div className="dbs-container">
        <aside className="dbs-sidebar">
          <h3>Live Slot Filters</h3>
          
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

        <div style={{ flexGrow: 1 }} className="live-slots-container">
          {subView === 'one-day' ? (
            <div className="one-day-bids-section">
              <div style={{
                background: 'rgba(239, 68, 68, 0.03)',
                border: '1px solid var(--line)',
                borderRadius: '12px',
                padding: '16px 20px',
                marginBottom: '24px',
                textAlign: 'left',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <h3 style={{ margin: 0, fontWeight: 'bold' }}>1 Day Silent Bidding</h3>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', opacity: 0.7 }}>
                    Submit private bids. Highest bidder wins at 6:00 PM. Change or cancel your bid anytime!
                  </p>
                </div>
                <div style={{
                  fontWeight: '700',
                  fontSize: '14px',
                  color: 'white',
                  background: 'var(--red)',
                  padding: '6px 14px',
                  borderRadius: '20px'
                }}>
                  {oneDayStatus.text}
                </div>
              </div>

              <div className="slot-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                {oneDayListings.map((listing) => {
                  const registered = true; // PROTOTYPE MODE: skip slot registration
                  const myBid = user && listing.bids?.find(b => b.userId === user.id);
                  return (
                    <div className="slot-card" key={listing.id} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                      <div className="slot-card-image" style={{ height: '180px', position: 'relative' }}>
                        <img src={listing.image} alt={listing.title} style={{ objectFit: 'cover', height: '100%', width: '100%' }} />
                        <span className="badge" style={{ position: 'absolute', top: '10px', left: '10px', background: 'var(--red)' }}>₹500 Entry</span>
                      </div>
                      <div className="slot-card-body" style={{ padding: '16px', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <h4 style={{ fontWeight: 'bold', fontSize: '16px', margin: 0 }}>{listing.title}</h4>
                        <p style={{ fontSize: '12px', opacity: 0.6, margin: 0 }}>Category: {listing.category} | Condition: {listing.condition}</p>
                        
                        <div style={{ margin: '10px 0', borderTop: '1px solid var(--line)', paddingTop: '10px' }}>
                          <span style={{ fontSize: '12px', color: 'var(--text-light)', display: 'block' }}>Starting Price</span>
                          <strong style={{ fontSize: '18px', color: 'var(--text-dark)' }}>{money(listing.startingPrice)}</strong>
                        </div>

                        {registered ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto' }}>
                            <div style={{
                              background: 'rgba(74, 222, 128, 0.1)',
                              border: '1px solid rgba(74, 222, 128, 0.2)',
                              borderRadius: '8px',
                              padding: '10px',
                              textAlign: 'center',
                              fontSize: '13px',
                              color: 'green',
                              fontWeight: '600'
                            }}>
                              ✓ Registered for Bidding
                            </div>
                            
                            {myBid ? (
                              <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid var(--line)' }}>
                                <span style={{ fontSize: '11px', color: 'var(--text-light)' }}>Your Active Silent Bid</span>
                                <strong style={{ display: 'block', fontSize: '16px', color: 'var(--blue)' }}>{money(myBid.amount)}</strong>
                              </div>
                            ) : (
                              <div style={{ background: '#fffbeb', padding: '10px', borderRadius: '8px', border: '1px solid #fef3c7', fontSize: '12px', color: '#b45309' }}>
                                No bid placed yet. Enter your silent bid below.
                              </div>
                            )}

                            {oneDayStatus.active && (
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <input 
                                  type="number" 
                                  placeholder="Enter bid"
                                  value={silentBidAmounts[listing.id] || ''}
                                  onChange={(e) => setSilentBidAmounts({ ...silentBidAmounts, [listing.id]: e.target.value })}
                                  style={{ flexGrow: 1, padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--line)' }}
                                />
                                <button 
                                  onClick={() => handleSilentBidSubmit(listing.id)}
                                  className="primary" 
                                  style={{ padding: '6px 12px', borderRadius: '6px', fontSize: '12px' }}
                                >
                                  Submit
                                </button>
                              </div>
                            )}

                            <button 
                              onClick={() => onWithdraw(listing.id)}
                              className="secondary" 
                              style={{ width: '100%', padding: '8px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.05)', color: 'var(--red)', border: '1px solid rgba(239, 68, 68, 0.1)' }}
                            >
                              Withdraw & Refund ₹500
                            </button>
                          </div>
                        ) : (
                          <div style={{ marginTop: 'auto' }}>
                            <button 
                              onClick={() => onRegister(listing.id)}
                              className="primary" 
                              style={{ width: '100%', background: '#2563eb', padding: '10px', borderRadius: '8px', fontSize: '13px', fontWeight: '700' }}
                            >
                              ✨ Register Slot (Free Entry)
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {oneDayListings.length === 0 && <Empty text="No 1-day silent bid listings match your criteria." />}
              </div>
            </div>
          ) : (
            slots.map((slot) => {
              const status = getSlotStatus(slot.startHour, slot.endHour);
              const filteredListings = slot.listings.filter((item) => {
                if (filterCategory !== 'All' && item.category !== filterCategory) return false;
                return matchesPrice(item.currentPrice, filterPriceRange);
              });

              return (
                <div className="slot-section" key={slot.id} style={{ marginBottom: '24px' }}>
                  <div className="slot-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className="slot-title" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <h3>{slot.name}</h3>
                      <SlotTimer slot={slot} />
                    </div>
                    <div className="slot-time" style={{ fontSize: '13px', opacity: 0.8 }}>
                      <Clock3 size={16} style={{ display: 'inline', marginRight: '6px' }} /> Hours: {slot.startLabel} - {slot.endLabel}
                    </div>
                  </div>

                  <div className="slot-grid">
                    {filteredListings.map((listing) => {
                      const registered = true; // PROTOTYPE MODE: skip slot registration
                      return (
                        <div className="slot-card" key={listing.id}>
                          <div className="slot-card-image" style={{ cursor: 'pointer' }} onClick={() => onOpenLiveRoom ? onOpenLiveRoom(listing) : (setSelected && setSelected(listing))}>
                            <img src={listing.image} alt={listing.title} />
                          </div>
                          <div className="slot-card-body">
                            <h4 style={{ cursor: 'pointer' }} onClick={() => onOpenLiveRoom ? onOpenLiveRoom(listing) : (setSelected && setSelected(listing))}>{listing.title}</h4>
                            <p style={{ opacity: 0.6, fontSize: '12px' }}>Seller: {listing.sellerName || 'Verified Store'} | Condition: {listing.condition}</p>
                            
                            <div className="slot-prices">
                              <div>
                                <span>Current Bid</span>
                                <strong>{money(listing.currentPrice)}</strong>
                              </div>
                              <div>
                                <span>Buy Out</span>
                                <strong>{money(listing.buyNowPrice)}</strong>
                              </div>
                            </div>

                            <div className="slot-card-footer" style={{ marginTop: '12px' }}>
                              {registered ? (
                                <button 
                                  className="primary" 
                                  onClick={() => onOpenLiveRoom ? onOpenLiveRoom(listing) : (setSelected ? setSelected(listing) : onBid(listing))} 
                                  style={{ width: '100%', height: '40px', borderRadius: '8px', background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '13px', fontWeight: '700' }}
                                >
                                  <Gavel size={16} /> Open Bidding Arena / Place Bid
                                </button>
                              ) : (
                                <button 
                                  className="register-slot-btn" 
                                  onClick={() => onRegister(listing.id)} 
                                  style={{ width: '100%', height: '40px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '13px', fontWeight: '700' }}
                                >
                                  <Sparkles size={16} /> Register Slot (Free Entry)
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ); 
                    })}
                    {filteredListings.length === 0 && <Empty text="No listings match the selected filters for this slot." />}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
