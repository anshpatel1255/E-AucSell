import React, { useState, useMemo } from 'react';
import {
  X, Gavel, ShoppingCart, Heart, Share2, ShieldCheck,
  MapPin, Clock, Users, Star, TrendingUp, ChevronLeft,
  ChevronRight, Package, Truck, RotateCcw, BadgeCheck,
  Zap, Eye, ArrowLeft, Phone
} from 'lucide-react';
import { money } from '../utils/helpers';
import { Empty } from './CommonUI';

/* ── tiny helpers ───────────────────────────────────── */
function StarRow({ count = 4.8 }) {
  return (
    <span style={{ display: 'inline-flex', gap: 2, alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} size={12}
          fill={s <= Math.round(count) ? '#f59e0b' : 'none'}
          color={s <= Math.round(count) ? '#f59e0b' : '#d1d5db'} />
      ))}
      <span style={{ fontSize: 12, color: '#6b7280', marginLeft: 4 }}>{count}</span>
    </span>
  );
}

function Badge({ color = '#0b66ff', children }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: color + '18', color, fontWeight: 700,
      fontSize: 11, padding: '3px 10px', borderRadius: 99,
      border: `1px solid ${color}33`, letterSpacing: '0.4px', textTransform: 'uppercase'
    }}>{children}</span>
  );
}

/* ── Smart spec extractor ─────────────────────────────────────── */
function extractSpecs(title, description, category) {
  const text = `${title || ''} ${description || ''}`;
  const tl = text.toLowerCase();
  const specs = [];

  // ── ELECTRONICS / PHONES ───────────────────────────────────────
  // Camera(s): "200MP", "50MP", "48MP", "108MP + 12MP + 5MP", "triple camera"
  const cams = [...text.matchAll(/(\d{1,3})\s*MP/gi)].map(m => m[1] + 'MP');
  if (cams.length === 1) specs.push({ icon: '📷', label: 'Camera', value: cams[0] });
  else if (cams.length >= 2) specs.push({ icon: '📷', label: `${cams.length} Cameras`, value: cams.slice(0, 2).join(' + ') });

  // Display size
  const disp = text.match(/(\d+\.?\d*)\s*['""]?\s*(?:inch|"|'|in\b|display|screen)/i)
    || text.match(/(\d+\.?\d*)(?:inch|")/i);
  if (disp) specs.push({ icon: '🖥️', label: 'Display', value: `${disp[1]}"` });

  // Processor / Chip
  const proc = text.match(/\b(Snapdragon\s*8\s*Elite|Snapdragon\s*\d+\w*|A\d+\s*(?:Pro|Bionic|Ultra)?|Dimensity\s*\d+|Helio\s*[A-Z]\d+|i[3579]-?\d+\w*|Ryzen\s*\d+|M[1-4]\s*(?:Pro|Max|Ultra)?|Exynos\s*\d+|Kirin\s*\d+)/i);
  if (proc) specs.push({ icon: '⚡', label: 'Chip', value: proc[1] });

  // RAM
  const ram = text.match(/(\d+)\s*GB\s*RAM/i);
  if (ram) specs.push({ icon: '🧠', label: 'RAM', value: `${ram[1]} GB` });

  // Storage
  const stor = text.match(/(\d+)\s*(GB|TB)\s*(?:Storage|ROM|SSD|HDD|NVMe|UFS)?/i);
  if (stor) specs.push({ icon: '💾', label: 'Storage', value: `${stor[1]} ${stor[2].toUpperCase()}` });

  // Battery
  const batt = text.match(/(\d{3,5})\s*m[Aa][Hh]/);
  if (batt) specs.push({ icon: '🔋', label: 'Battery', value: `${batt[1]} mAh` });

  // Face ID / Fingerprint
  if (tl.includes('in-display') || tl.includes('ultrasonic')) specs.push({ icon: '🔓', label: 'Security', value: 'In-Display' });
  else if (tl.includes('face id') || tl.includes('face unlock')) specs.push({ icon: '🔓', label: 'Security', value: 'Face ID' });
  else if (tl.includes('side fingerprint')) specs.push({ icon: '🔓', label: 'Security', value: 'Side Sensor' });
  else if (tl.includes('fingerprint')) specs.push({ icon: '🔓', label: 'Security', value: 'Fingerprint' });

  // Stylus / Foldable
  if (tl.includes('s-pen') || tl.includes('stylus')) specs.push({ icon: '✍️', label: 'Stylus', value: 'S-Pen Stylus' });
  if (tl.includes('foldable') || tl.includes('fold')) specs.push({ icon: '📱', label: 'Form Factor', value: 'Foldable AMOLED' });

  // 5G / 4G
  if (tl.includes('5g')) specs.push({ icon: '📶', label: 'Network', value: '5G' });
  else if (tl.includes('4g') || tl.includes('lte')) specs.push({ icon: '📶', label: 'Network', value: '4G LTE' });

  // ── VEHICLES ────────────────────────────────────────────────────
  if (category === 'Vehicles' || tl.includes('car') || tl.includes('sedan') || tl.includes('suv') || tl.includes('honda')) {
    const engine = text.match(/(\d+\.?\d*)\s*[Ll](?:itre|iter|\.)?(?:\s|cc)?/i)
      || text.match(/(\d{2,5})\s*cc/i);
    if (engine) specs.push({ icon: '🔩', label: 'Engine', value: engine[0].trim() });

    const kmDriven = text.match(/([\d,]+)\s*km\s*(?:driven|run)?/i);
    if (kmDriven) specs.push({ icon: '🛣️', label: 'Km Driven', value: kmDriven[0].trim() });

    if (tl.includes('cvt')) specs.push({ icon: '⚙️', label: 'Transmission', value: 'CVT Automatic' });
    else if (tl.includes('automatic')) specs.push({ icon: '⚙️', label: 'Transmission', value: 'Automatic' });
    else if (tl.includes('manual')) specs.push({ icon: '⚙️', label: 'Transmission', value: 'Manual' });

    const fuel = tl.match(/\b(diesel|petrol|electric|cng|hybrid)\b/);
    if (fuel) specs.push({ icon: '⛽', label: 'Fuel', value: fuel[1].charAt(0).toUpperCase() + fuel[1].slice(1) });

    const owner = tl.match(/(\d+(?:st|nd|rd|th)?\s*owner)/);
    if (owner) specs.push({ icon: '👤', label: 'Owner', value: owner[0] });

    if (tl.includes('sunroof')) specs.push({ icon: '☀️', label: 'Sunroof', value: 'Electric Sunroof' });
    if (tl.includes('adas')) specs.push({ icon: '🛡️', label: 'Safety', value: 'ADAS Level 2' });
    if (tl.includes('sedan')) specs.push({ icon: '🚗', label: 'Body', value: 'Sedan' });
    else if (tl.includes('suv')) specs.push({ icon: '🚙', label: 'Body', value: 'SUV' });

    const power = text.match(/(\d+)\s*(?:HP|BHP|PS)\b/i);
    if (power) specs.push({ icon: '💪', label: 'Power', value: `${power[1]} ${power[2]?.toUpperCase() || 'HP'}` });

    const year = text.match(/\b(20\d{2}|19\d{2})\s*(?:model|year)?\b/i);
    if (year) specs.push({ icon: '📅', label: 'Year', value: year[1] });
  }

  // ── BOOKS / COLLECTIBLES ─────────────────────────────────────────
  if (category === 'Books' || category === 'Collectibles') {
    const auth = text.match(/by\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
    if (auth) specs.push({ icon: '✍️', label: 'Author', value: auth[1] });

    const pages = text.match(/(\d{2,4})\s*(?:pages?|pg)/i);
    if (pages) specs.push({ icon: '📖', label: 'Pages', value: pages[1] });

    const edition = text.match(/(\d+(?:st|nd|rd|th)?\s*(?:edition|ed\.))/i);
    if (edition) specs.push({ icon: '🔖', label: 'Edition', value: edition[1] });
  }

  // ── FASHION / CLOTHING ───────────────────────────────────────────
  if (category === 'Fashion' || category === 'Clothing') {
    const size = text.match(/\b(XS|S|M|L|XL|XXL|XXXL|\d{2,3}(?:\s*cm)?)\b/);
    if (size) specs.push({ icon: '📐', label: 'Size', value: size[1] });

    const material = tl.match(/\b(cotton|silk|wool|polyester|leather|linen|denim)\b/);
    if (material) specs.push({ icon: '🧵', label: 'Material', value: material[1].charAt(0).toUpperCase() + material[1].slice(1) });
  }

  // ── GAMING / COMPUTERS ───────────────────────────────────────────
  if (category === 'Gaming') {
    const gpu = text.match(/\b(RTX\s*\d+\w*|GTX\s*\d+\w*|RX\s*\d+\w*|Intel\s*\w+\s*Graphics)/i);
    if (gpu) specs.push({ icon: '🎮', label: 'GPU', value: gpu[1] });

    const refresh = text.match(/(\d+)\s*Hz/i);
    if (refresh) specs.push({ icon: '🔄', label: 'Refresh', value: `${refresh[1]} Hz` });

    const os = text.match(/\b(Windows\s*\d+|macOS\s*\w+|Android\s*\d+|iOS\s*\d+)\b/i);
    if (os) specs.push({ icon: '🖥️', label: 'OS', value: os[1] });
  }

  // ── UNIVERSAL ────────────────────────────────────────────────────
  // Color
  const colorKws = ['titanium black', 'phantom silver', 'platinum white', 'natural titanium', 'black', 'white', 'silver', 'gold', 'blue', 'red', 'green', 'titanium', 'pink', 'purple', 'graphite', 'space grey', 'starlight'];
  const colorFound = colorKws.find(c => tl.includes(c));
  if (colorFound && !specs.find(s => s.label === 'Color')) {
    specs.push({ icon: '🎨', label: 'Color', value: colorFound.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') });
  }

  // Condition
  if (title || description) {
    if (tl.includes('brand new') || tl.includes('box sealed') || tl.includes('sealed')) specs.push({ icon: '✅', label: 'Condition', value: 'Brand New' });
    else if (tl.includes('like new') || tl.includes('open box') || tl.includes('mint')) specs.push({ icon: '🟢', label: 'Condition', value: 'Like New' });
    else if (tl.includes('excellent')) specs.push({ icon: '⭐', label: 'Condition', value: 'Excellent' });
  }

  return specs.slice(0, 12); // max 12 specs
}



export default function ListingModal({
  listing,
  user,
  onClose,
  placeBid,
  buyNow,
  setView,
  onRegister,
  onOpenLiveRoom,
  onOpenCheckout,
  onSaveWishlist
}) {
  const [amount, setAmount] = useState(listing.currentPrice + 100);
  const [error, setError] = useState('');
  const [wishlist, setWishlist] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);
  const [bidLoading, setBidLoading] = useState(false);
  const [buyLoading, setBuyLoading] = useState(false);

  const isAuction = listing.type === 'auction';
  // PROTOTYPE MODE: Registration gate removed — all details & bidding are freely accessible
  const isRegistered = true;

  /* ── derived values ─────────────────────────────── */
  const remaining = useMemo(() => {
    const ms = new Date(listing.endsAt) - new Date();
    if (ms <= 0) return 'Ended';
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    if (h > 0) return `${h}h ${m}m left`;
    return `${m}m ${s}s left`;
  }, [listing.endsAt]);

  const previousBidPrice = useMemo(() => {
    if (listing.bids && listing.bids.length > 1) return listing.bids[1].amount;
    return listing.startingPrice;
  }, [listing.bids, listing.startingPrice]);

  // Build a simple "image gallery" from the single image (duplicated for demo)
  const images = useMemo(() => {
    const base = listing.image;
    return [base, base, base];          // prototype: same image × 3 thumbs
  }, [listing.image]);

  /* ── actions ────────────────────────────────────── */
  async function bid() {
    setError('');
    if (!user) return setView('login');
    if (onOpenLiveRoom) {
      onOpenLiveRoom(listing);
      return;
    }
    setBidLoading(true);
    try { await placeBid(listing.id, Number(amount)); }
    catch (err) { setError(err.response?.data?.message || 'Bid failed'); }
    finally { setBidLoading(false); }
  }

  async function buy() {
    setError('');
    if (!user) return setView('login');
    if (onOpenCheckout) {
      onOpenCheckout(listing, isAuction ? 'buy_now' : 'dbs_direct');
      return;
    }
    setBuyLoading(true);
    try { await buyNow(listing.id); }
    catch (err) { setError(err.response?.data?.message || 'Purchase failed'); }
    finally { setBuyLoading(false); }
  }

  const handleWishlistToggle = () => {
    const next = !wishlist;
    setWishlist(next);
    if (next && onSaveWishlist) {
      onSaveWishlist(listing.id);
    }
  };

  /* ── seller mock stats (deterministic from id) ──── */
  const sellerRating = 97 + (listing.id?.charCodeAt(0) || 5) % 3;
  const sellerSold   = 120 + (listing.id?.charCodeAt(1) || 0) * 7;

  return (
    <div className="ldp-backdrop" onClick={onClose}>
      <div className="ldp-page" onClick={e => e.stopPropagation()}>

        {/* ── TOP BAR ──────────────────────────────────── */}
        <div className="ldp-topbar">
          <button className="ldp-back" onClick={onClose}>
            <ArrowLeft size={16} /> Back to listings
          </button>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="ldp-icon-btn" title="Share" onClick={() => navigator.clipboard?.writeText(window.location.href)}>
              <Share2 size={16} />
            </button>
            <button
              className="ldp-icon-btn"
              title="Wishlist"
              onClick={handleWishlistToggle}
              style={{ color: wishlist ? '#ef4444' : undefined }}
            >
              <Heart size={16} fill={wishlist ? '#ef4444' : 'none'} />
            </button>
            {/* ✕ Close button — always visible in topbar */}
            <button
              className="ldp-close-topbar"
              onClick={onClose}
              title="Close"
              aria-label="Close listing"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ── MAIN CONTENT ──────────────────────────────── */}
        <div className="ldp-body">

          {/* ── LEFT: IMAGE GALLERY ───────────────────────── */}
          <div className="ldp-gallery">
            {/* Thumbnails */}
            <div className="ldp-thumbs">
              {images.map((img, i) => (
                <button
                  key={i}
                  className={`ldp-thumb ${i === imgIdx ? 'active' : ''}`}
                  onClick={() => setImgIdx(i)}
                >
                  <img src={img} alt={`${listing.title} view ${i + 1}`} />
                </button>
              ))}
            </div>

            {/* Main image */}
            <div className="ldp-main-img-wrap">
              <button className="ldp-arrow ldp-arrow-l" onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}>
                <ChevronLeft size={20} />
              </button>
              <img src={images[imgIdx]} alt={listing.title} className="ldp-main-img" />
              <button className="ldp-arrow ldp-arrow-r" onClick={() => setImgIdx(i => (i + 1) % images.length)}>
                <ChevronRight size={20} />
              </button>
              <div className="ldp-img-dots">
                {images.map((_, i) => (
                  <span key={i} className={i === imgIdx ? 'active' : ''} onClick={() => setImgIdx(i)} />
                ))}
              </div>
            </div>

            {/* ── Rich spec grid below image ───────────── */}
            {(() => {
              const specs = extractSpecs(listing.title, listing.description, listing.category);
              if (!specs.length) return null;
              return (
                <div className="ldp-spec-grid">
                  {specs.map((s, i) => (
                    <div key={i} className="ldp-spec-card">
                      <span className="ldp-spec-icon">{s.icon}</span>
                      <div>
                        <div className="ldp-spec-label">{s.label}</div>
                        <div className="ldp-spec-val">{s.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Trust badges below image */}
            <div className="ldp-trust-row">
              <span><ShieldCheck size={14} color="#22c55e" /> Verified Listing</span>
              <span><Package size={14} color="#3b82f6" /> Secured Escrow</span>
              <span><RotateCcw size={14} color="#f59e0b" /> Returns Policy</span>
            </div>
          </div>

          {/* ── RIGHT: PRODUCT INFO ───────────────────────── */}
          <div className="ldp-info">

            {/* Breadcrumb / badges */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <Badge color={isAuction ? '#d92238' : '#0b66ff'}>
                {isAuction ? '🔴 Live Auction' : '🛒 Buy Now'}
              </Badge>
              <Badge color="#7c3aed">{listing.category}</Badge>
              {listing.condition && <Badge color="#059669">{listing.condition}</Badge>}
            </div>

            <h1 className="ldp-title">{listing.title}</h1>

            {/* Description */}
            {listing.description && (
              <p className="ldp-short-desc">{listing.description}</p>
            )}

            {/* ── Key Features card row ── */}
            {(() => {
              const specs = extractSpecs(listing.title, listing.description, listing.category);
              if (!specs.length) return null;
              return (
                <div className="ldp-feat-grid">
                  {specs.map((s, i) => (
                    <div key={i} className="ldp-feat-card">
                      <span className="ldp-feat-icon">{s.icon}</span>
                      <div className="ldp-feat-label">{s.label}</div>
                      <div className="ldp-feat-val">{s.value}</div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Seller strip */}
            <div className="ldp-seller-strip">
              <div className="ldp-seller-avatar">
                {(listing.sellerName || 'S')[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{listing.sellerName || 'Verified Seller'}</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 2 }}>
                  <StarRow count={(sellerRating / 20).toFixed(1)} />
                  <span style={{ fontSize: 12, color: '#6b7280' }}>{sellerRating}% positive · {sellerSold} sold</span>
                  <BadgeCheck size={13} color="#3b82f6" />
                </div>
              </div>
            </div>

            {/* ── AUCTION PRICE PANEL ───────────────────────── */}
            {isAuction ? (
              <div className="ldp-price-panel ldp-auction-panel">
                <div className="ldp-price-row">
                  <div>
                    <div className="ldp-price-label">Current Bid</div>
                    <div className="ldp-price-big">{money(listing.currentPrice)}</div>
                  </div>
                  <div>
                    <div className="ldp-price-label">Base Price</div>
                    <div className="ldp-price-mid">{money(listing.startingPrice)}</div>
                  </div>
                  <div>
                    <div className="ldp-price-label">Buy Now</div>
                    <div className="ldp-price-mid" style={{ color: '#0b66ff' }}>{money(listing.buyNowPrice)}</div>
                  </div>
                </div>

                <div className="ldp-meta-row">
                  <span><Clock size={13} /> {remaining}</span>
                  <span><Users size={13} /> {listing.registeredBidders?.length || 3} bidders</span>
                  <span><TrendingUp size={13} /> {listing.bids?.length || 0} bids placed</span>
                  <span><Eye size={13} /> {Math.floor(Math.random() * 40 + 10)} watching</span>
                </div>

                {/* Bid input */}
                <div className="ldp-bid-box">
                  <span className="ldp-currency">₹</span>
                  <input
                    type="number"
                    value={amount}
                    min={listing.currentPrice + 1}
                    step={100}
                    onChange={e => setAmount(e.target.value)}
                    className="ldp-bid-input"
                  />
                </div>
                <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
                  Enter ₹{(listing.currentPrice + 100).toLocaleString('en-IN')} or more
                </div>

                {error && <div className="ldp-error">{error}</div>}

                <div className="ldp-actions">
                  <button className="ldp-btn-primary" onClick={bid} disabled={bidLoading}>
                    <Gavel size={16} /> {bidLoading ? 'Placing…' : 'Place Bid'}
                  </button>
                  <button className="ldp-btn-secondary" onClick={buy} disabled={buyLoading}>
                    <Zap size={16} /> {buyLoading ? 'Buying…' : `Buy Now – ${money(listing.buyNowPrice)}`}
                  </button>
                </div>
                <button className="ldp-btn-wishlist" onClick={() => setWishlist(w => !w)}>
                  <Heart size={14} fill={wishlist ? '#ef4444' : 'none'} color={wishlist ? '#ef4444' : '#6b7280'} />
                  {wishlist ? 'Saved to Watchlist' : 'Add to Watchlist'}
                </button>

                {/* Trending */}
                <div className="ldp-trending">
                  <TrendingUp size={14} color="#ef4444" />
                  <span>Hot item — {sellerSold} have already sold</span>
                </div>
              </div>
            ) : (
              /* ── BUY-SELL PRICE PANEL ───────────────────── */
              <div className="ldp-price-panel ldp-buy-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div className="ldp-price-label">{listing.mode === 'dbs' ? 'Direct OLX Selling Price' : 'Selling Price'}</div>
                    <div className="ldp-price-big">{money(listing.startingPrice || listing.currentPrice || listing.buyNowPrice)}</div>
                  </div>
                  {listing.mode === 'dbs' && (
                    <span style={{ background: '#ecfdf5', color: '#059669', padding: '5px 12px', borderRadius: 99, fontSize: 12, fontWeight: 700, border: '1px solid #a7f3d0' }}>
                      ⚡ Direct Trade
                    </span>
                  )}
                </div>

                {error && <div className="ldp-error">{error}</div>}

                <div className="ldp-actions" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <button className="ldp-btn-primary" onClick={buy} disabled={buyLoading} style={{ background: 'linear-gradient(135deg, #0b66ff, #4f46e5)', width: '100%' }}>
                    <ShoppingCart size={16} /> {buyLoading ? 'Processing…' : `Buy Direct / Checkout (${money(listing.startingPrice || listing.buyNowPrice)})`}
                  </button>
                  {listing.sellerPhone && (
                    <a
                      href={`tel:${listing.sellerPhone}`}
                      className="ldp-btn-secondary"
                      style={{
                        textDecoration: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        background: '#10b981',
                        color: '#fff',
                        border: 'none',
                        fontWeight: 700,
                        padding: '12px 18px',
                        borderRadius: '8px'
                      }}
                    >
                      <Phone size={16} /> Direct Contact ({listing.sellerPhone})
                    </a>
                  )}
                </div>
                <button className="ldp-btn-wishlist" onClick={handleWishlistToggle} style={{ marginTop: 8 }}>
                  <Heart size={14} fill={wishlist ? '#ef4444' : 'none'} color={wishlist ? '#ef4444' : '#6b7280'} />
                  {wishlist ? 'Saved to Watchlist' : 'Add to Watchlist'}
                </button>
              </div>
            )}

            {/* ── SHIPPING STRIP ───────────────────────────── */}
            <div className="ldp-shipping">
              <div><Truck size={14} color="#3b82f6" /> <strong>Free Delivery</strong> — Est. 3–7 business days</div>
              <div><MapPin size={14} color="#6b7280" /> Ships from: <strong>{listing.location || 'India'}</strong></div>
              <div><RotateCcw size={14} color="#f59e0b" /> 7-day returns · Buyer protection active</div>
            </div>

          </div>{/* end ldp-info */}
        </div>{/* end ldp-body */}

        {/* ── BELOW THE FOLD ────────────────────────────── */}
        <div className="ldp-below">

          {/* ── ITEM SPECIFICS ───────────────────────────── */}
          <section className="ldp-section">
            <h2 className="ldp-section-title">Item Specifics</h2>
            <table className="ldp-specs-table">
              <tbody>
                <tr><td>Condition</td><td>{listing.condition || 'Not specified'}</td></tr>
                <tr><td>Category</td><td>{listing.category}</td></tr>
                <tr><td>Location</td><td>{listing.location || 'India'}</td></tr>
                <tr><td>Listing Type</td><td>{isAuction ? 'Live Auction (Timed Slot)' : 'Direct Buy/Sell'}</td></tr>
                <tr><td>Seller</td><td>{listing.sellerName || 'Verified Member'}</td></tr>
                {listing.endsAt && <tr><td>Auction Ends</td><td>{new Date(listing.endsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td></tr>}
                <tr><td>Payment</td><td>UPI · Cards · COD (on eligible orders)</td></tr>
                <tr><td>Listing Status</td><td><span style={{ color: '#22c55e', fontWeight: 700 }}>● Active</span></td></tr>
              </tbody>
            </table>
          </section>

          {/* ── DESCRIPTION ──────────────────────────────── */}
          <section className="ldp-section">
            <h2 className="ldp-section-title">Item Description from Seller</h2>
            <div className={`ldp-desc-body ${descExpanded ? 'expanded' : ''}`}>
              <p>{listing.description}</p>
              {listing.description && listing.description.length > 10 && (
                <>
                  <p style={{ marginTop: 12 }}>
                    This item has been carefully listed on E-AucSell with full transparency. The seller stands behind the
                    accuracy of this listing. Please review all specifics carefully before placing a bid or purchase.
                  </p>
                  <ul style={{ paddingLeft: 20, marginTop: 8, color: '#374151', lineHeight: 1.8 }}>
                    <li>Condition verified as listed above</li>
                    <li>Seller ships within 1–2 business days of payment clearance</li>
                    <li>All bids are final — buyer protection applies under E-AucSell policy</li>
                    <li>Contact seller via platform messaging for any pre-sale queries</li>
                  </ul>
                </>
              )}
            </div>
            {!descExpanded && (
              <button className="ldp-desc-toggle" onClick={() => setDescExpanded(true)}>
                Read more ↓
              </button>
            )}
          </section>

          <div className="ldp-two-col">

            {/* ── ABOUT SELLER ──────────────────────────────── */}
            <section className="ldp-section ldp-seller-card">
              <h2 className="ldp-section-title">About the Seller</h2>
              <div className="ldp-seller-profile">
                <div className="ldp-seller-avatar-lg">
                  {(listing.sellerName || 'S')[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 18 }}>{listing.sellerName || 'Verified Seller'}</div>
                  <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>Joined E-AucSell · Verified Member</div>
                  <div style={{ marginTop: 6 }}><StarRow count={(sellerRating / 20).toFixed(1)} /></div>
                </div>
              </div>

              <div className="ldp-seller-stats">
                <div><strong>{sellerRating}%</strong><span>Positive Feedback</span></div>
                <div><strong>{sellerSold}</strong><span>Items Sold</span></div>
                <div><strong>≤24h</strong><span>Avg. Response</span></div>
              </div>

              <div className="ldp-seller-ratings-detail">
                {[['Accurate Description', 4.9], ['Shipping Speed', 4.8], ['Communication', 5.0], ['Value for Money', 4.7]].map(([label, val]) => (
                  <div key={label} className="ldp-rating-row">
                    <span>{label}</span>
                    <div className="ldp-rating-bar">
                      <div style={{ width: `${(val / 5) * 100}%` }} />
                    </div>
                    <span>{val}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* ── BID HISTORY ───────────────────────────────── */}
            {isAuction && (
              <section className="ldp-section">
                <h2 className="ldp-section-title">Bid History ({listing.bids?.length || 0})</h2>
                {listing.bids?.length ? (
                  <div className="ldp-bid-history">
                    {listing.bids.map((bid, i) => (
                      <div key={bid.id || i} className={`ldp-bid-row ${i === 0 ? 'top' : ''}`}>
                        <div className="ldp-bid-user">
                          <div className="ldp-bid-avatar">{(bid.userName || 'U')[0].toUpperCase()}</div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{bid.userName || 'Anonymous'}</div>
                            <div style={{ fontSize: 12, color: '#9ca3af' }}>
                              {new Date(bid.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 800, fontSize: 16, color: i === 0 ? '#22c55e' : '#111820' }}>
                            {money(bid.amount)}
                          </div>
                          {i === 0 && <div style={{ fontSize: 11, color: '#22c55e', fontWeight: 600 }}>🏆 Highest Bid</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty text="No bids yet — be the first!" />
                )}
              </section>
            )}
          </div>{/* end ldp-two-col */}

          {/* ── PLATFORM GUARANTEE BANNER ────────────────── */}
          <section className="ldp-guarantee">
            <div><ShieldCheck size={22} color="#22c55e" /><div><strong>E-AucSell Buyer Protection</strong><p>Your payment is held in escrow until you confirm receipt. 100% secure transactions.</p></div></div>
            <div><Truck size={22} color="#3b82f6" /><div><strong>Fast & Tracked Delivery</strong><p>All orders are tracked end-to-end. Delayed? We step in automatically.</p></div></div>
            <div><RotateCcw size={22} color="#f59e0b" /><div><strong>Hassle-Free Returns</strong><p>Not satisfied? Raise a dispute within 7 days for a full refund.</p></div></div>
          </section>

        </div>{/* end ldp-below */}


      </div>{/* end ldp-page */}
    </div>/* end ldp-backdrop */
  );
}
