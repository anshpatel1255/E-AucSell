import React, { useState, useEffect } from 'react';
import {
  X, ShieldCheck, CreditCard, CheckCircle2, Lock, Tag,
  Truck, ArrowLeft, AlertCircle, ShoppingBag, HelpCircle,
  ChevronDown, ChevronUp, Check, MapPin, UserCheck, Phone
} from 'lucide-react';
import { money } from '../utils/helpers';

export default function EBayCheckoutModal({
  listing,
  user,
  orderType = 'buy_now', // 'auction_won', 'dbs_direct', 'buy_now'
  pendingOrderId = null,
  onClose,
  onPaySuccess,
  onSaveWishlist,
  notify
}) {
  const isBigOrVehicleItem = 
    listing?.category === 'Vehicles' || 
    ['Cars', 'Bikes', 'Automobiles', 'Heavy Machinery', 'Heavy Furniture'].includes(listing?.subCategory) ||
    (listing?.startingPrice || listing?.currentPrice || 0) >= 300000 ||
    listing?.title?.toLowerCase().includes('car') ||
    listing?.title?.toLowerCase().includes('honda city') ||
    listing?.title?.toLowerCase().includes('hyundai') ||
    listing?.title?.toLowerCase().includes('bike') ||
    listing?.title?.toLowerCase().includes('motorcycle') ||
    listing?.title?.toLowerCase().includes('scooter');

  // Shipping form state preloaded from user profile
  const [shipping, setShipping] = useState({
    country: 'India',
    firstName: user?.name ? user.name.split(' ')[0] : 'Demo',
    lastName: user?.name ? user.name.split(' ').slice(1).join(' ') || 'User' : 'User',
    street: user?.address?.street || '123 Residency St, Navrangpura',
    street2: '',
    city: user?.address?.city || 'Ahmedabad',
    state: user?.address?.state || 'Gujarat',
    pin: user?.address?.pin || '380015',
    countryCode: '+91',
    phone: user?.phone || '9876543212'
  });

  const [isAddressSaved, setIsAddressSaved] = useState(true);
  const defaultMethod = isBigOrVehicleItem
    ? (user?.paymentPreference && user.paymentPreference !== 'cod' ? user.paymentPreference : 'in_person_deal')
    : (user?.paymentPreference || 'card');
  const [paymentMethod, setPaymentMethod] = useState(defaultMethod);
  
  // Card details
  const [card, setCard] = useState({
    number: user?.cardNumber || '4111 2222 3333 4444',
    expiry: user?.cardExpiry || '12/28',
    cvv: '888',
    name: user?.name || 'Demo User'
  });

  // UPI details
  const [upiId, setUpiId] = useState(user?.upiId || 'user@eaucsell');

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');

  // Processing state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const basePrice = listing.currentPrice || listing.startingPrice || 0;
  const shippingFee = 0; // Free delivery promo
  const orderTotal = Math.max(0, basePrice - discount + shippingFee);

  const applyCoupon = () => {
    setCouponError('');
    if (!couponInput.trim()) return;
    if (couponInput.toUpperCase() === 'EAUC10') {
      const disc = Math.min(1000, Math.round(basePrice * 0.10));
      setDiscount(disc);
      setAppliedCoupon('EAUC10');
      setCouponInput('');
    } else {
      setCouponError('Invalid promo code. Try "EAUC10" for 10% discount.');
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon('');
    setDiscount(0);
  };

  const handleDoneAddress = (e) => {
    e.preventDefault();
    if (!shipping.street || !shipping.city || !shipping.pin || !shipping.phone) {
      setError('Please complete all required shipping fields.');
      return;
    }
    setError('');
    setIsAddressSaved(true);
  };

  const handleConfirmAndPay = async () => {
    if (!shipping.street || !shipping.city || !shipping.pin || !shipping.phone) {
      setError('Please provide a complete shipping address and phone number.');
      setIsAddressSaved(false);
      return;
    }

    if (paymentMethod === 'wallet' && user?.wallet < orderTotal) {
      setError(`Insufficient wallet balance. Your balance is ${money(user.wallet)}, but total is ${money(orderTotal)}.`);
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const payload = {
        listingId: listing.id,
        pendingOrderId,
        orderType,
        shippingAddress: {
          name: `${shipping.firstName} ${shipping.lastName}`.trim(),
          street: shipping.street,
          street2: shipping.street2,
          city: shipping.city,
          state: shipping.state,
          pin: shipping.pin,
          country: shipping.country,
          phone: shipping.phone
        },
        paymentMethod,
        cardDetails: paymentMethod === 'card' ? card : null,
        upiDetails: paymentMethod === 'upi' ? { upiId } : null,
        couponCode: appliedCoupon || null
      };

      if (onPaySuccess) {
        await onPaySuccess(payload);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Payment processing failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  // When user clicks the top Close ✕ button without paying
  const handleModalClose = () => {
    if (orderType === 'auction_won') {
      if (notify) {
        notify('⏳ Order saved to "My Orders" -> "Won Bids Pending Payment". You have 2 days (48h) to complete payment.');
      }
    } else if (orderType === 'dbs_direct' || orderType === 'buy_now') {
      if (onSaveWishlist) {
        onSaveWishlist(listing.id);
      }
      if (notify) {
        notify('💖 Item saved to your Wishlist! You can complete purchase anytime or delete from Wishlist.');
      }
    }
    onClose();
  };

  return (
    <div className="ebay-checkout-backdrop" onClick={handleModalClose}>
      <div className="ebay-checkout-container" onClick={(e) => e.stopPropagation()}>
        {/* eBay-style Top Header */}
        <header className="ebay-checkout-header">
          <div className="ebay-header-brand">
            <span className="ebay-logo-text">
              <span style={{ color: '#e53238' }}>e</span>
              <span style={{ color: '#0064d2' }}>A</span>
              <span style={{ color: '#f5af02' }}>u</span>
              <span style={{ color: '#86b817' }}>c</span>
              <span style={{ color: '#0064d2' }}>Sell</span>
            </span>
            <span className="ebay-checkout-title">Checkout</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span className="ebay-secure-badge">
              <Lock size={14} /> 256-Bit SSL Encrypted
            </span>
            <button className="ebay-close-btn" onClick={handleModalClose} title="Close checkout">
              <X size={20} />
            </button>
          </div>
        </header>

        {error && (
          <div className="ebay-alert-banner">
            <AlertCircle size={18} color="#e53238" />
            <span>{error}</span>
          </div>
        )}

        {/* Two-Column eBay Checkout Body */}
        <div className="ebay-checkout-body">
          {/* ── LEFT COLUMN: SHIPPING & PAYMENT ──────────────── */}
          <div className="ebay-left-column">
            {/* Section 1: Shipping Address */}
            <div className="ebay-card-section">
              <div className="ebay-card-title-row">
                <h3>1. Shipping address</h3>
                {isAddressSaved && (
                  <button className="ebay-edit-link" onClick={() => setIsAddressSaved(false)}>
                    Edit Address
                  </button>
                )}
              </div>

              {isAddressSaved ? (
                <div className="ebay-saved-address-view">
                  <div className="ebay-address-pill">
                    <CheckCircle2 size={16} color="#16a34a" />
                    <strong>{shipping.firstName} {shipping.lastName}</strong>
                  </div>
                  <p className="ebay-address-text">
                    {shipping.street}{shipping.street2 ? `, ${shipping.street2}` : ''}<br />
                    {shipping.city}, {shipping.state} - {shipping.pin}<br />
                    {shipping.country} · Phone: {shipping.countryCode} {shipping.phone}
                  </p>
                </div>
              ) : (
                <form className="ebay-address-form" onSubmit={handleDoneAddress}>
                  <div className="ebay-form-group full">
                    <label>Country or region</label>
                    <select
                      value={shipping.country}
                      onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                      className="ebay-select"
                    >
                      <option value="India">India</option>
                      <option value="United States">United States</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Canada">Canada</option>
                      <option value="Australia">Australia</option>
                    </select>
                  </div>

                  <div className="ebay-form-row two-col">
                    <div className="ebay-form-group">
                      <label>First name</label>
                      <input
                        type="text"
                        required
                        value={shipping.firstName}
                        onChange={(e) => setShipping({ ...shipping, firstName: e.target.value })}
                        className="ebay-input"
                      />
                    </div>
                    <div className="ebay-form-group">
                      <label>Last name</label>
                      <input
                        type="text"
                        required
                        value={shipping.lastName}
                        onChange={(e) => setShipping({ ...shipping, lastName: e.target.value })}
                        className="ebay-input"
                      />
                    </div>
                  </div>

                  <div className="ebay-form-group full">
                    <label>Street address</label>
                    <input
                      type="text"
                      required
                      value={shipping.street}
                      onChange={(e) => setShipping({ ...shipping, street: e.target.value })}
                      className="ebay-input"
                    />
                  </div>

                  <div className="ebay-form-group full">
                    <label>Street address 2 (optional)</label>
                    <input
                      type="text"
                      value={shipping.street2}
                      onChange={(e) => setShipping({ ...shipping, street2: e.target.value })}
                      className="ebay-input"
                      placeholder="Apartment, suite, unit, building, floor, etc."
                    />
                  </div>

                  <div className="ebay-form-row three-col">
                    <div className="ebay-form-group">
                      <label>City</label>
                      <input
                        type="text"
                        required
                        value={shipping.city}
                        onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                        className="ebay-input"
                      />
                    </div>
                    <div className="ebay-form-group">
                      <label>State / Province</label>
                      <input
                        type="text"
                        required
                        value={shipping.state}
                        onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                        className="ebay-input"
                      />
                    </div>
                    <div className="ebay-form-group">
                      <label>ZIP / PIN code</label>
                      <input
                        type="text"
                        required
                        value={shipping.pin}
                        onChange={(e) => setShipping({ ...shipping, pin: e.target.value })}
                        className="ebay-input"
                      />
                    </div>
                  </div>

                  <div className="ebay-form-row phone-row">
                    <div className="ebay-form-group code-group">
                      <label>Country Code</label>
                      <div className="ebay-country-code-wrap">
                        <span className="flag-icon">🇮🇳</span>
                        <span>+91</span>
                      </div>
                    </div>
                    <div className="ebay-form-group phone-group">
                      <label>Phone number (required)</label>
                      <input
                        type="tel"
                        required
                        value={shipping.phone}
                        onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                        className="ebay-input"
                      />
                    </div>
                  </div>
                  <span className="ebay-helper-sub">We only use this number if there's a delivery issue.</span>

                  <div style={{ marginTop: 16 }}>
                    <button type="submit" className="ebay-done-btn">
                      Done
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Section 2: Pay With */}
            <div className="ebay-card-section">
              <div className="ebay-card-title-row">
                <h3>2. Pay with</h3>
              </div>

              <div className="ebay-payment-methods-list">
                {/* Option 1: Credit / Debit Card */}
                <label className={`ebay-pay-option ${paymentMethod === 'card' ? 'selected' : ''}`}>
                  <div className="ebay-pay-radio-row">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                    />
                    <div className="ebay-pay-label">
                      <strong>Credit or Debit Card</strong>
                      <div className="ebay-card-icons">
                        <span className="card-tag visa">VISA</span>
                        <span className="card-tag master">Mastercard</span>
                        <span className="card-tag rupay">RuPay</span>
                      </div>
                    </div>
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="ebay-pay-fields">
                      <div className="ebay-form-group full">
                        <label>Card number</label>
                        <input
                          type="text"
                          value={card.number}
                          onChange={(e) => setCard({ ...card, number: e.target.value })}
                          className="ebay-input"
                          placeholder="1234 5678 9012 3456"
                        />
                      </div>
                      <div className="ebay-form-row two-col">
                        <div className="ebay-form-group">
                          <label>Expiration (MM/YY)</label>
                          <input
                            type="text"
                            value={card.expiry}
                            onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                            className="ebay-input"
                            placeholder="MM/YY"
                          />
                        </div>
                        <div className="ebay-form-group">
                          <label>Security code (CVV)</label>
                          <input
                            type="password"
                            maxLength={4}
                            value={card.cvv}
                            onChange={(e) => setCard({ ...card, cvv: e.target.value })}
                            className="ebay-input"
                            placeholder="123"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </label>

                {/* Option 2: UPI / GPay / PhonePe */}
                <label className={`ebay-pay-option ${paymentMethod === 'upi' ? 'selected' : ''}`}>
                  <div className="ebay-pay-radio-row">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                    />
                    <div className="ebay-pay-label">
                      <strong>UPI (Google Pay, PhonePe, Paytm, BHIM)</strong>
                      <span className="instant-badge">Instant Verification</span>
                    </div>
                  </div>

                  {paymentMethod === 'upi' && (
                    <div className="ebay-pay-fields">
                      <div className="ebay-form-group full">
                        <label>UPI ID (e.g. yourname@okhdfcbank)</label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="ebay-input"
                          placeholder="username@upi"
                        />
                      </div>
                    </div>
                  )}
                </label>

                {/* Option 3: PayPal */}
                <label className={`ebay-pay-option ${paymentMethod === 'paypal' ? 'selected' : ''}`}>
                  <div className="ebay-pay-radio-row">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="paypal"
                      checked={paymentMethod === 'paypal'}
                      onChange={() => setPaymentMethod('paypal')}
                    />
                    <div className="ebay-pay-label">
                      <strong style={{ color: '#003087' }}>PayPal</strong>
                      <span className="ebay-helper-sub" style={{ marginLeft: 8 }}>Pay via your PayPal account</span>
                    </div>
                  </div>
                </label>

                {/* Option 4: E-AucSell Wallet */}
                <label className={`ebay-pay-option ${paymentMethod === 'wallet' ? 'selected' : ''}`}>
                  <div className="ebay-pay-radio-row">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="wallet"
                      checked={paymentMethod === 'wallet'}
                      onChange={() => setPaymentMethod('wallet')}
                    />
                    <div className="ebay-pay-label">
                      <strong>E-AucSell Wallet Balance</strong>
                      <span className="wallet-bal-tag">
                        Available: {money(user?.wallet || 0)}
                      </span>
                    </div>
                  </div>
                </label>

                {/* Option 5: Cash on Delivery (COD) OR In-Person Deal for Big Items */}
                {isBigOrVehicleItem ? (
                  <label className={`ebay-pay-option in-person-deal ${paymentMethod === 'in_person_deal' ? 'selected' : ''}`} style={{ borderColor: paymentMethod === 'in_person_deal' ? '#0b66ff' : '#e2e8f0', background: paymentMethod === 'in_person_deal' ? '#f0f7ff' : '#fff' }}>
                    <div className="ebay-pay-radio-row">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="in_person_deal"
                        checked={paymentMethod === 'in_person_deal'}
                        onChange={() => setPaymentMethod('in_person_deal')}
                      />
                      <div className="ebay-pay-label">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ color: '#0f172a' }}>🤝 In-Person Seller Home Deal & Inspection</strong>
                          <span style={{ background: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700, border: '1px solid #fde68a' }}>
                            E-AucSell Employee Assisted
                          </span>
                        </div>
                        <span className="ebay-helper-sub" style={{ display: 'block', marginTop: 4 }}>
                          Vehicles & high-value big items are not delivered on COD. Visit the seller's home with our verified executive to inspect, test & complete on-spot deal.
                        </span>
                      </div>
                    </div>

                    {paymentMethod === 'in_person_deal' && (
                      <div style={{ marginTop: 14, padding: '14px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
                          <MapPin size={18} color="#0b66ff" style={{ marginTop: 2, flexShrink: 0 }} />
                          <div>
                            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Seller Address for Physical Inspection:</div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginTop: 2 }}>
                              {listing.sellerAddress || `${listing.sellerName || 'Seller'}, ${listing.location || 'Gujarat'}`}
                            </div>
                            <div style={{ fontSize: 12, color: '#059669', marginTop: 3 }}>
                              📞 Seller Contact: <strong>{listing.sellerPhone || '9876543210'}</strong>
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', borderTop: '1px dashed #cbd5e1', paddingTop: 10 }}>
                          <ShieldCheck size={18} color="#16a34a" style={{ marginTop: 2, flexShrink: 0 }} />
                          <div style={{ fontSize: 12, color: '#334155', lineHeight: 1.5 }}>
                            <strong>Our Employee Escort Protocol:</strong> An official E-AucSell verification executive will accompany you to the seller's home at the scheduled inspection time to verify RC/paperwork, inspect condition, test-drive, and oversee safe on-spot handover & escrow settlement.
                          </div>
                        </div>
                      </div>
                    )}
                  </label>
                ) : (
                  <label className={`ebay-pay-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                    <div className="ebay-pay-radio-row">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cod"
                        checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')}
                      />
                      <div className="ebay-pay-label">
                        <strong>Cash on Delivery (COD)</strong>
                        <span className="ebay-helper-sub" style={{ marginLeft: 8 }}>Pay cash to delivery driver at doorstep</span>
                      </div>
                    </div>
                  </label>
                )}
              </div>
            </div>

            {/* Section 3: Add Coupons */}
            <div className="ebay-card-section">
              <div className="ebay-card-title-row">
                <h3>Add coupons</h3>
              </div>

              {appliedCoupon ? (
                <div className="ebay-applied-coupon-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Tag size={16} color="#16a34a" />
                    <strong>Coupon applied: {appliedCoupon} (-₹{discount.toLocaleString('en-IN')})</strong>
                  </div>
                  <button className="ebay-remove-coupon-btn" onClick={removeCoupon}>
                    Remove
                  </button>
                </div>
              ) : (
                <div className="ebay-coupon-input-row">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter coupon code (e.g. EAUC10)"
                    className="ebay-input"
                  />
                  <button className="ebay-apply-btn" onClick={applyCoupon}>
                    Apply
                  </button>
                </div>
              )}
              {couponError && <span className="ebay-coupon-err">{couponError}</span>}
            </div>

            {/* Section 4: Notice Note */}
            <div className="ebay-notice-box">
              <HelpCircle size={16} color="#0064d2" />
              <span>Donations can't be applied at this time.</span>
            </div>
          </div>

          {/* ── RIGHT COLUMN: ORDER SUMMARY ─────────────────── */}
          <div className="ebay-right-column">
            <div className="ebay-summary-sticky-card">
              <h3 className="ebay-summary-title">Order Summary</h3>

              {/* Product Snippet */}
              <div className="ebay-item-snippet">
                <img src={listing.image} alt={listing.title} className="ebay-item-thumb" />
                <div className="ebay-item-info">
                  <h4 className="ebay-item-title">{listing.title}</h4>
                  <span className="ebay-item-type">
                    {orderType === 'auction_won' ? '🏆 Won Auction Item' : (listing.mode === 'dbs' ? '📦 D-Sell Direct Item' : '🛒 Buy Now Item')}
                  </span>
                  <span className="ebay-item-price">{money(basePrice)}</span>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="ebay-breakdown-list">
                <div className="ebay-breakdown-row">
                  <span>Item (1)</span>
                  <span>{money(basePrice)}</span>
                </div>

                <div className="ebay-breakdown-row">
                  <span>{isBigOrVehicleItem ? 'Handover & Inspection' : 'Shipping'}</span>
                  <span style={{ color: '#16a34a', fontWeight: 600 }}>
                    {isBigOrVehicleItem ? 'In-Person Agent Assisted (Free)' : 'Free'}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="ebay-breakdown-row discount">
                    <span>Coupon Discount</span>
                    <span style={{ color: '#16a34a' }}>-{money(discount)}</span>
                  </div>
                )}

                <div className="ebay-total-divider" />

                <div className="ebay-breakdown-row total">
                  <strong>Order total</strong>
                  <strong className="ebay-total-amount">{money(orderTotal)}</strong>
                </div>
              </div>

              {/* Confirm and Pay Button */}
              <button
                className="ebay-confirm-pay-btn"
                onClick={handleConfirmAndPay}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? 'Processing...'
                  : (paymentMethod === 'in_person_deal' ? '🤝 Confirm In-Person Deal & Employee Visit' : 'Confirm and pay')}
              </button>

              {/* Protection Guarantee */}
              <div className="ebay-protection-footer">
                <ShieldCheck size={18} color="#0064d2" />
                <div>
                  <strong>Purchase protected by E-AucSell Money Back Guarantee</strong>
                  <p>Receive the item you ordered or get your money back.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
