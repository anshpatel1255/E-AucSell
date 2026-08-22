import React, { useState, useEffect, useRef } from 'react';
import {
  X, Gavel, Zap, Clock, Users, TrendingUp, ShieldCheck,
  AlertTriangle, CheckCircle2, Trophy, ArrowRight, RefreshCw,
  Sparkles, Volume2, VolumeX, Flame, ChevronRight
} from 'lucide-react';
import { money } from '../utils/helpers';

export default function LiveAuctionRoomModal({
  listing,
  user,
  onClose,
  onPlaceBid,
  onOpenCheckout,
  setView
}) {
  const [amount, setAmount] = useState(listing.currentPrice + 100);
  const [cooldown, setCooldown] = useState(0); // 2 to 5 second cooldown
  const [cooldownProgress, setCooldownProgress] = useState(100);
  const [error, setError] = useState('');
  const [successToast, setSuccessToast] = useState('');
  const [bidHistory, setBidHistory] = useState(listing.bids || []);
  const [currentPrice, setCurrentPrice] = useState(listing.currentPrice);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [rivalsSimActive, setRivalsSimActive] = useState(false);
  const [lastBidder, setLastBidder] = useState(listing.highestBid?.userName || 'Starting Bid');

  // Calculate remaining time
  const [timeLeft, setTimeLeft] = useState({ ended: false, text: '', hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    function updateTimer() {
      const ms = new Date(listing.endsAt) - new Date();
      if (ms <= 0 || ['sold', 'ended', 'unpaid_expired'].includes(listing.status)) {
        setTimeLeft({ ended: true, text: 'Auction Closed', hours: 0, minutes: 0, seconds: 0 });
      } else {
        const h = Math.floor(ms / 3600000);
        const m = Math.floor((ms % 3600000) / 60000);
        const s = Math.floor((ms % 60000) / 1000);
        setTimeLeft({
          ended: false,
          text: `${h > 0 ? `${h}h ` : ''}${m}m ${String(s).padStart(2, '0')}s`,
          hours: h,
          minutes: m,
          seconds: s
        });
      }
    }
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [listing.endsAt, listing.status]);

  // Sync state when listing prop changes
  useEffect(() => {
    setCurrentPrice(listing.currentPrice);
    setAmount(listing.currentPrice + 100);
    if (listing.bids) setBidHistory(listing.bids);
    if (listing.highestBid) setLastBidder(listing.highestBid.userName);
  }, [listing]);

  // 2–5 Second Cooldown Countdown Handler
  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = 100; // tick every 100ms
    const totalDuration = cooldown;
    let remaining = cooldown;

    const timer = setInterval(() => {
      remaining -= 0.1;
      if (remaining <= 0) {
        setCooldown(0);
        setCooldownProgress(100);
        clearInterval(timer);
      } else {
        setCooldown(Number(remaining.toFixed(1)));
        setCooldownProgress(Math.round(((totalDuration - remaining) / totalDuration) * 100));
      }
    }, interval);

    return () => clearInterval(timer);
  }, [cooldown > 0]);

  // Simulated competing bidders (Realistic 2-5s interval competition for live demo feel)
  useEffect(() => {
    if (!rivalsSimActive || timeLeft.ended) return;

    const rivalNames = ['Aarav Patel', 'Priya Sharma', 'Sneha Reddy', 'Vikram Joshi', 'Ananya Gupta', 'Karan Verma'];
    const intervalTime = Math.floor(Math.random() * 3000) + 2500; // 2.5s to 5.5s

    const rivalTimer = setTimeout(() => {
      const randomRival = rivalNames[Math.floor(Math.random() * rivalNames.length)];
      const inc = [100, 200, 500, 1000][Math.floor(Math.random() * 4)];
      const newAmt = currentPrice + inc;

      setCurrentPrice(newAmt);
      setAmount(newAmt + 100);
      setLastBidder(randomRival);

      const fakeBid = {
        id: `fake-bid-${Date.now()}`,
        listingId: listing.id,
        userName: randomRival,
        amount: newAmt,
        createdAt: new Date().toISOString()
      };

      setBidHistory(prev => [fakeBid, ...prev.slice(0, 14)]);
      setSuccessToast(`⚡ ${randomRival} placed bid for ${money(newAmt)} (Wait 3s for sync)`);
      setTimeout(() => setSuccessToast(''), 2500);

      // Start 2-5s sync cooldown for fairness
      setCooldown(3.0);
    }, intervalTime);

    return () => clearTimeout(rivalTimer);
  }, [rivalsSimActive, currentPrice, timeLeft.ended]);

  const handlePlaceBid = async (customAmt) => {
    const bidValue = customAmt !== undefined ? customAmt : Number(amount);
    setError('');

    if (!user) {
      setView('login');
      onClose();
      return;
    }

    if (user.isRestricted) {
      setError(`🚫 Bidding Restricted: Your account has been temporarily restricted by AI Fraud Detection due to unpaid won auctions.`);
      return;
    }

    if (cooldown > 0) {
      setError(`Please wait ${cooldown}s for real-time synchronization before placing your next bid.`);
      return;
    }

    const minRequired = currentPrice + 100;
    if (bidValue < minRequired) {
      setError(`Bid must be at least ${money(minRequired)}`);
      return;
    }

    setIsSubmitting(true);
    try {
      if (onPlaceBid) {
        await onPlaceBid(listing.id, bidValue);
      }
      setCurrentPrice(bidValue);
      setAmount(bidValue + 100);
      setLastBidder(user.name);

      const myBid = {
        id: `my-bid-${Date.now()}`,
        listingId: listing.id,
        userId: user.id,
        userName: `${user.name} (You)`,
        amount: bidValue,
        createdAt: new Date().toISOString()
      };
      setBidHistory(prev => [myBid, ...prev.slice(0, 14)]);

      setSuccessToast(`🎉 Bid of ${money(bidValue)} placed successfully!`);
      setTimeout(() => setSuccessToast(''), 3000);

      // Enforce 2–5s live network sync cooldown for everyone
      setCooldown(3.0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit bid');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isWinner = listing.winner?.userId === user?.id || (timeLeft.ended && bidHistory[0]?.userId === user?.id);
  const winningBidderName = listing.winner?.userName || bidHistory[0]?.userName || 'No Bids Logged';
  const winningPrice = listing.winner?.amount || currentPrice;

  return (
    <div className="live-room-backdrop" onClick={onClose}>
      <div className="live-room-modal" onClick={(e) => e.stopPropagation()}>
        {/* Top Header */}
        <div className="live-room-header">
          <div className="live-room-header-left">
            <div className="live-pulse-badge">
              {timeLeft.ended ? (
                <span className="live-ended-pill">🔴 AUCTION ENDED</span>
              ) : (
                <>
                  <span className="live-dot" />
                  <span className="live-live-pill">🟢 LIVE BIDDING ARENA</span>
                </>
              )}
            </div>
            <h2 className="live-room-title">{listing.title}</h2>
          </div>

          <div className="live-room-header-right">
            <button
              className={`live-rivals-toggle ${rivalsSimActive ? 'active' : ''}`}
              onClick={() => setRivalsSimActive(r => !r)}
              title="Toggle simulated competing bidders placing bids every 3-5s for demonstration"
            >
              <Sparkles size={14} />
              <span>{rivalsSimActive ? 'Rival Bots: ON' : 'Simulate Rivals'}</span>
            </button>

            <button
              className="live-sound-toggle"
              onClick={() => setSoundEnabled(s => !s)}
              title={soundEnabled ? 'Mute' : 'Unmute'}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            <button className="live-room-close-btn" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Success / Error Alerts */}
        {successToast && (
          <div className="live-room-toast success">
            <CheckCircle2 size={16} />
            <span>{successToast}</span>
          </div>
        )}
        {error && (
          <div className="live-room-toast error">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* ── WINNER / CLOSED BANNER (IF ENDED) ─────────────── */}
        {timeLeft.ended ? (
          <div className="live-winner-banner">
            <div className="live-winner-icon">
              <Trophy size={40} color="#f59e0b" />
            </div>
            <div className="live-winner-details">
              <h3>Auction Completed — Winner Declared!</h3>
              <p>
                Winner: <strong>{winningBidderName}</strong> with final highest bid of{' '}
                <strong className="live-winner-amt">{money(winningPrice)}</strong>
              </p>
              <span className="live-winner-note">
                {isWinner
                  ? '🎉 Congratulations! You won this auction. You have 2 days (48h) to complete your order.'
                  : 'Bidding is now closed for this item.'}
              </span>
            </div>
            {isWinner && (
              <button
                className="live-checkout-btn highlight"
                onClick={() => {
                  onClose();
                  if (onOpenCheckout) {
                    onOpenCheckout(listing, 'auction_won');
                  }
                }}
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>
            )}
          </div>
        ) : null}

        {/* Main Grid */}
        <div className="live-room-grid">
          {/* Left Col: Product & Live Price */}
          <div className="live-room-left">
            <div className="live-product-hero">
              <img src={listing.image} alt={listing.title} className="live-product-img" />
              <div className="live-category-badge">{listing.category}</div>
            </div>

            {/* Price & Timer Stats */}
            <div className="live-stats-strip">
              <div className="live-stat-card">
                <span className="live-stat-label">Current Highest Bid</span>
                <strong className="live-stat-val primary">{money(currentPrice)}</strong>
                <span className="live-stat-sub">Leader: {lastBidder}</span>
              </div>

              <div className="live-stat-card">
                <span className="live-stat-label">Time Remaining</span>
                <strong className={`live-stat-val ${timeLeft.ended ? 'ended' : 'live'}`}>
                  <Clock size={16} /> {timeLeft.text}
                </strong>
                <span className="live-stat-sub">{timeLeft.ended ? 'Bidding Finished' : 'Ends soon'}</span>
              </div>

              <div className="live-stat-card">
                <span className="live-stat-label">Base Starting Price</span>
                <strong className="live-stat-val muted">{money(listing.startingPrice)}</strong>
                <span className="live-stat-sub">Total Bids: {bidHistory.length}</span>
              </div>
            </div>

            {/* Quick Buy Option */}
            {listing.buyNowPrice && !timeLeft.ended && (
              <div className="live-buynow-bar">
                <div>
                  <strong>Instant Buyout Available</strong>
                  <p>Skip the live auction race and buy instantly for {money(listing.buyNowPrice)}</p>
                </div>
                <button
                  className="live-buynow-btn"
                  onClick={() => {
                    onClose();
                    if (onOpenCheckout) {
                      onOpenCheckout(listing, 'buy_now');
                    }
                  }}
                >
                  <Zap size={16} /> Buy Now ({money(listing.buyNowPrice)})
                </button>
              </div>
            )}
          </div>

          {/* Right Col: Live Bidding Arena & Real-Time Stream */}
          <div className="live-room-right">
            {/* Real-time Bid Ledger */}
            <div className="live-ledger-card">
              <div className="live-ledger-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <TrendingUp size={16} color="#3b82f6" />
                  <h4>Live Bid Activity Feed</h4>
                </div>
                <span className="live-bidders-count">
                  <Users size={13} /> {Math.max(3, bidHistory.length + 1)} watching
                </span>
              </div>

              <div className="live-bids-scroll">
                {bidHistory.length === 0 ? (
                  <div className="live-bids-empty">
                    <Gavel size={24} color="#94a3b8" />
                    <p>No bids placed yet. Be the first to start the auction!</p>
                  </div>
                ) : (
                  bidHistory.map((b, idx) => (
                    <div key={b.id || idx} className={`live-bid-row ${idx === 0 ? 'top-bid' : ''}`}>
                      <div className="live-bid-user">
                        <div className="live-bid-avatar">
                          {b.userName ? b.userName.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <strong>{b.userName || 'Online Bidder'}</strong>
                          <span>{new Date(b.createdAt).toLocaleTimeString()}</span>
                        </div>
                      </div>
                      <div className="live-bid-amt">
                        {idx === 0 && <span className="highest-tag">👑 HIGHEST</span>}
                        <strong>{money(b.amount)}</strong>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Bidding Control Panel */}
            {!timeLeft.ended ? (
              <div className="live-bidding-panel">
                {/* 2 to 5 Second Cooldown Progress Bar */}
                {cooldown > 0 ? (
                  <div className="live-cooldown-banner">
                    <div className="live-cooldown-header">
                      <span>
                        <RefreshCw className="spinning" size={13} /> Synchronizing live stream...
                      </span>
                      <strong>Wait {cooldown}s</strong>
                    </div>
                    <div className="live-progress-bar-bg">
                      <div
                        className="live-progress-bar-fill"
                        style={{ width: `${cooldownProgress}%` }}
                      />
                    </div>
                    <span className="live-cooldown-note">
                      A 2–5 second buffer is applied to synchronize bids across all online participants.
                    </span>
                  </div>
                ) : (
                  <div className="live-ready-banner">
                    <CheckCircle2 size={14} color="#16a34a" />
                    <span>Live Channel Connected. Ready to place bid!</span>
                  </div>
                )}

                {/* Quick Bid Increment Buttons */}
                <div className="live-quick-bids-row">
                  {[100, 500, 1000, 5000].map((inc) => {
                    const quickPrice = currentPrice + inc;
                    return (
                      <button
                        key={inc}
                        className="live-quick-bid-btn"
                        disabled={cooldown > 0 || isSubmitting}
                        onClick={() => handlePlaceBid(quickPrice)}
                      >
                        +₹{inc.toLocaleString('en-IN')}
                        <span className="quick-total">{money(quickPrice)}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Bid Input Form */}
                <div className="live-custom-bid-box">
                  <div className="live-input-wrap">
                    <span className="live-currency-symbol">₹</span>
                    <input
                      type="number"
                      value={amount}
                      min={currentPrice + 100}
                      step={100}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder={`Enter ${money(currentPrice + 100)} or more`}
                      className="live-custom-input"
                      disabled={cooldown > 0 || isSubmitting}
                    />
                  </div>

                  <button
                    className="live-place-bid-btn"
                    disabled={cooldown > 0 || isSubmitting || Number(amount) <= currentPrice}
                    onClick={() => handlePlaceBid()}
                  >
                    <Gavel size={18} />
                    <span>
                      {isSubmitting
                        ? 'Broadcasting...'
                        : cooldown > 0
                        ? `Wait ${cooldown}s`
                        : `Place Bid • ${money(Number(amount))}`}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="live-bidding-panel disabled">
                <div style={{ textAlign: 'center', padding: '16px', color: '#64748b' }}>
                  <AlertTriangle size={28} color="#94a3b8" style={{ margin: '0 auto 8px' }} />
                  <h4>Bidding is Closed</h4>
                  <p style={{ margin: 0, fontSize: '13px' }}>
                    This live auction has concluded. New bids can no longer be placed.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
