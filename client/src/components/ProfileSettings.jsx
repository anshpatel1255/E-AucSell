import React, { useState, useRef } from 'react';
import { Sparkles, CreditCard, WalletCards, Camera, Navigation, Loader2, QrCode, X, CheckCircle2 } from 'lucide-react';
import { IndianStates } from '../utils/helpers';
import { Protected } from './CommonUI';

export default function ProfileSettings({ user, form, setForm, onSubmit, setView }) {
  const photoInputRef = useRef(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('');
  const [dogModalOpen, setDogModalOpen] = useState(false);

  if (!user) return <Protected setView={setView} />;

  // Real Photo Upload Handler
  const handlePhotoUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setForm({ ...form, profilePhoto: url });
    }
  };

  // GPS Live Address Detection Handler
  const handleDetectGPSAddress = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported by your browser');
      return;
    }

    setGpsLoading(true);
    setGpsStatus('Detecting live GPS location...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await res.json();
          const road = data.address?.road || data.address?.suburb || 'Main Street';
          const city = data.address?.city || data.address?.town || data.address?.county || 'Ahmedabad';
          const state = data.address?.state || 'Gujarat';
          const postcode = data.address?.postcode || '380015';

          setForm(f => ({
            ...f,
            street: `${road}, ${data.address?.neighbourhood || ''}`.trim(),
            city: city,
            state: IndianStates.includes(state) ? state : f.state,
            pin: postcode
          }));
          setGpsStatus(`📍 GPS Live Address Auto-Filled (${city}, ${state})`);
        } catch (err) {
          setGpsStatus(`📍 GPS Lat/Long: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        } finally {
          setGpsLoading(false);
        }
      },
      (err) => {
        setGpsLoading(false);
        setGpsStatus(`⚠️ Location permission denied (${err.message})`);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="profile-container" style={{ maxWidth: '780px', margin: '0 auto' }}>
      {/* Hidden file input for Real Profile Photo */}
      <input type="file" accept="image/*" ref={photoInputRef} style={{ display: 'none' }} onChange={handlePhotoUpload} />

      <div className="profile-title" style={{ textAlign: 'left', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a' }}>Profile & Delivery Settings</h2>
        <p style={{ opacity: 0.75, fontSize: '14px' }}>Manage your real profile photo, verified shipping address, and payment preferences.</p>
      </div>

      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Real Profile Photo Avatar Section */}
        <div className="profile-section" style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1.5px solid #0f172a', display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div 
            onClick={() => photoInputRef.current?.click()}
            style={{ 
              width: '90px', 
              height: '90px', 
              borderRadius: '50%', 
              background: '#f1f5f9', 
              border: '2px solid #2563eb',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              position: 'relative',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
          >
            {form.profilePhoto ? (
              <img src={form.profilePhoto} alt="Real Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ textAlign: 'center', color: '#64748b' }}>
                <Camera size={28} color="#2563eb" />
                <span style={{ fontSize: '9px', fontWeight: '700', display: 'block', marginTop: '2px' }}>ADD PHOTO</span>
              </div>
            )}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(15, 23, 42, 0.7)', color: '#fff', fontSize: '9px', textAlign: 'center', padding: '2px' }}>
              📷 EDIT
            </div>
          </div>

          <div style={{ textAlign: 'left' }}>
            <h4 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>{user.name}</h4>
            <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#64748b' }}>{user.email} • Role: <strong style={{ color: '#2563eb' }}>{user.role}</strong></p>
            <button 
              type="button" 
              onClick={() => photoInputRef.current?.click()} 
              className="secondary" 
              style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '18px', border: '1px solid #0f172a', fontWeight: '600' }}
            >
              📸 Upload Real Profile Photo
            </button>
          </div>
        </div>

        {/* Contact Details */}
        <div className="profile-section" style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1.5px solid #0f172a', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>Contact Details</h3>
          <label style={{ display: 'grid', gap: '6px', textAlign: 'left' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#334155' }}>Verified Phone Number</span>
            <input 
              type="tel" 
              value={form.phone} 
              onChange={(e) => setForm({ ...form, phone: e.target.value })} 
              placeholder="e.g. +91 98765 43210" 
              style={{ border: '1.5px solid #0f172a', borderRadius: '8px', padding: '10px 14px', fontSize: '14px' }}
              required 
            />
          </label>
        </div>

        {/* Real Shipping Address (All India Delivery) */}
        <div className="profile-section" style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1.5px solid #0f172a', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>Real Shipping Address (All India Delivery)</h3>
            <button
              type="button"
              onClick={handleDetectGPSAddress}
              disabled={gpsLoading}
              style={{
                padding: '5px 12px',
                borderRadius: '16px',
                fontSize: '12px',
                fontWeight: '600',
                border: '1px solid #10b981',
                background: '#ecfdf5',
                color: '#047857',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              {gpsLoading ? <Loader2 size={12} className="spin" /> : <Navigation size={12} />}
              <span>📍 Live GPS Auto-Fill Address</span>
            </button>
          </div>

          {gpsStatus && (
            <span style={{ fontSize: '12px', color: gpsStatus.includes('⚠️') ? '#ef4444' : '#059669', fontWeight: '600', textAlign: 'left' }}>
              {gpsStatus}
            </span>
          )}

          <label style={{ display: 'grid', gap: '6px', textAlign: 'left' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#334155' }}>Street Address / Building Name</span>
            <input 
              type="text" 
              value={form.street} 
              onChange={(e) => setForm({ ...form, street: e.target.value })} 
              placeholder="House/Office number, building name, landmark" 
              style={{ border: '1.5px solid #0f172a', borderRadius: '8px', padding: '10px 14px', fontSize: '14px' }}
              required 
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <label style={{ display: 'grid', gap: '6px', textAlign: 'left' }}>
              <span style={{ fontSize: '13px', fontWeight: '600', color: '#334155' }}>City</span>
              <input 
                type="text" 
                value={form.city} 
                onChange={(e) => setForm({ ...form, city: e.target.value })} 
                placeholder="Ahmedabad" 
                style={{ border: '1.5px solid #0f172a', borderRadius: '8px', padding: '10px 14px', fontSize: '14px' }}
                required 
              />
            </label>

            <label style={{ display: 'grid', gap: '6px', textAlign: 'left' }}>
              <span style={{ fontSize: '13px', fontWeight: '600', color: '#334155' }}>State Selector</span>
              <select 
                value={form.state} 
                onChange={(e) => setForm({ ...form, state: e.target.value })} 
                style={{ border: '1.5px solid #0f172a', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', background: '#fff' }}
                required
              >
                {IndianStates.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>

          <label style={{ display: 'grid', gap: '6px', textAlign: 'left' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#334155' }}>Postal PIN Code</span>
            <input 
              type="text" 
              value={form.pin} 
              onChange={(e) => setForm({ ...form, pin: e.target.value })} 
              placeholder="380015" 
              style={{ border: '1.5px solid #0f172a', borderRadius: '8px', padding: '10px 14px', fontSize: '14px' }}
              required 
            />
          </label>
        </div>

        {/* Default Payment Preference & Prototype UPI QR Code */}
        <div className="profile-section" style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1.5px solid #0f172a', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>Default Payment Preference</h3>
          
          <div className="payment-methods-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
            <div 
              className={`payment-method-card ${form.paymentPreference === 'upi' ? 'selected' : ''}`}
              onClick={() => setForm({ ...form, paymentPreference: 'upi' })}
              style={{ padding: '14px', borderRadius: '8px', border: form.paymentPreference === 'upi' ? '2px solid #2563eb' : '1.5px solid #cbd5e1', cursor: 'pointer', textAlign: 'center' }}
            >
              <Sparkles color="#2563eb" style={{ margin: '0 auto 4px' }} />
              <span style={{ fontSize: '13px', fontWeight: '700', display: 'block' }}>UPI Pay</span>
            </div>
            
            <div 
              className={`payment-method-card ${form.paymentPreference === 'card' ? 'selected' : ''}`}
              onClick={() => setForm({ ...form, paymentPreference: 'card' })}
              style={{ padding: '14px', borderRadius: '8px', border: form.paymentPreference === 'card' ? '2px solid #2563eb' : '1.5px solid #cbd5e1', cursor: 'pointer', textAlign: 'center' }}
            >
              <CreditCard style={{ margin: '0 auto 4px' }} />
              <span style={{ fontSize: '13px', fontWeight: '700', display: 'block' }}>Credit Card</span>
            </div>

            <div 
              className={`payment-method-card ${form.paymentPreference === 'cod' ? 'selected' : ''}`}
              onClick={() => setForm({ ...form, paymentPreference: 'cod' })}
              style={{ padding: '14px', borderRadius: '8px', border: form.paymentPreference === 'cod' ? '2px solid #2563eb' : '1.5px solid #cbd5e1', cursor: 'pointer', textAlign: 'center' }}
            >
              <WalletCards style={{ margin: '0 auto 4px' }} />
              <span style={{ fontSize: '13px', fontWeight: '700', display: 'block' }}>Cash on Delivery</span>
            </div>
          </div>

          {/* Prototype UPI QR Code Box */}
          {form.paymentPreference === 'upi' && (
            <div style={{ background: '#f8fafc', border: '1.5px solid #0f172a', borderRadius: '10px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#1e1b4b' }}>
                Prototype UPI Payment QR Code
              </span>

              {/* QR Code Container */}
              <div 
                onClick={() => setDogModalOpen(true)}
                style={{
                  background: '#ffffff',
                  padding: '12px',
                  borderRadius: '12px',
                  border: '2px solid #2563eb',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(37, 99, 235, 0.15)',
                  textAlign: 'center',
                  transition: 'transform 0.2s ease'
                }}
              >
                {/* SVG Prototype QR Code Representation */}
                <svg width="140" height="140" viewBox="0 0 100 100" fill="none">
                  <rect width="100" height="100" fill="white"/>
                  {/* Position detection patterns */}
                  <rect x="5" y="5" width="25" height="25" fill="#0f172a"/>
                  <rect x="8" y="8" width="19" height="19" fill="white"/>
                  <rect x="12" y="12" width="11" height="11" fill="#2563eb"/>
                  
                  <rect x="70" y="5" width="25" height="25" fill="#0f172a"/>
                  <rect x="73" y="8" width="19" height="19" fill="white"/>
                  <rect x="77" y="12" width="11" height="11" fill="#2563eb"/>

                  <rect x="5" y="70" width="25" height="25" fill="#0f172a"/>
                  <rect x="8" y="73" width="19" height="19" fill="white"/>
                  <rect x="12" y="77" width="11" height="11" fill="#2563eb"/>

                  {/* QR Data Dots */}
                  <rect x="35" y="10" width="8" height="8" fill="#0f172a"/>
                  <rect x="48" y="15" width="12" height="6" fill="#2563eb"/>
                  <rect x="10" y="35" width="14" height="8" fill="#0f172a"/>
                  <rect x="30" y="30" width="15" height="15" fill="#7c3aed"/>
                  <rect x="50" y="35" width="10" height="10" fill="#0f172a"/>
                  <rect x="65" y="30" width="12" height="8" fill="#2563eb"/>
                  <rect x="80" y="35" width="12" height="12" fill="#0f172a"/>

                  <rect x="35" y="50" width="10" height="10" fill="#0f172a"/>
                  <rect x="50" y="50" width="15" height="15" fill="#2563eb"/>
                  <rect x="70" y="55" width="10" height="10" fill="#7c3aed"/>
                  <rect x="35" y="70" width="12" height="12" fill="#2563eb"/>
                  <rect x="55" y="75" width="15" height="8" fill="#0f172a"/>
                  <rect x="75" y="75" width="12" height="12" fill="#0f172a"/>

                  {/* Center Dog Icon Badge */}
                  <circle cx="50" cy="50" r="12" fill="#ffffff" stroke="#7c3aed" strokeWidth="2"/>
                  <text x="50" y="54" fontSize="12" textAnchor="middle">🐶</text>
                </svg>

                <span style={{ fontSize: '11px', fontWeight: '700', color: '#2563eb', display: 'block', marginTop: '6px' }}>
                  📱 Click to Scan Prototype QR
                </span>
              </div>

              <input 
                placeholder="Enter UPI VPA address (e.g. name@upi)" 
                value={form.upiId} 
                onChange={(e) => setForm({ ...form, upiId: e.target.value })} 
                style={{ width: '100%', border: '1.5px solid #0f172a', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', background: '#fff' }}
                required 
              />

              <button
                type="button"
                onClick={() => setDogModalOpen(true)}
                style={{
                  padding: '8px 18px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '700',
                  border: 'none',
                  background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
                  color: '#fff',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>🐶 Scan Prototype UPI QR Code</span>
              </button>
            </div>
          )}

          {form.paymentPreference === 'card' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <input 
                placeholder="16-digit Card Number" 
                value={form.cardNumber} 
                onChange={(e) => setForm({ ...form, cardNumber: e.target.value })} 
                style={{ border: '1.5px solid #0f172a', borderRadius: '8px', padding: '10px 14px', fontSize: '14px' }}
                required 
              />
              <input 
                placeholder="Expiry Date (MM/YY)" 
                value={form.cardExpiry} 
                onChange={(e) => setForm({ ...form, cardExpiry: e.target.value })} 
                style={{ border: '1.5px solid #0f172a', borderRadius: '8px', padding: '10px 14px', fontSize: '14px' }}
                required 
              />
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '8px' }}>
          <button type="submit" className="primary" style={{ height: '48px', fontSize: '15px', fontWeight: 'bold' }}>
            Save Details
          </button>
          <button type="button" className="secondary" onClick={() => setView('dashboard')} style={{ height: '48px', fontSize: '15px', fontWeight: '600', border: '1.5px solid #0f172a' }}>
            Cancel
          </button>
        </div>
      </form>

      {/* CUTE CARTOON DOG PROTOTYPE UPI POPUP MODAL */}
      {dogModalOpen && (
        <div className="modal-backdrop" onClick={() => setDogModalOpen(false)} style={{ zIndex: 1200 }}>
          <article 
            className="receipt-modal-content" 
            onClick={(e) => e.stopPropagation()} 
            style={{ 
              maxWidth: '460px', 
              borderRadius: '20px', 
              padding: '28px', 
              textAlign: 'center',
              border: '2px solid #7c3aed',
              boxShadow: '0 20px 40px rgba(124, 58, 237, 0.25)',
              background: 'linear-gradient(180deg, #ffffff 0%, #f5f3ff 100%)'
            }}
          >
            <button 
              onClick={() => setDogModalOpen(false)} 
              style={{ position: 'absolute', top: '16px', right: '16px', background: '#e2e8f0', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>

            {/* Cute Cartoon Dog Avatar Illustration */}
            <div style={{ fontSize: '72px', margin: '0 0 10px', animation: 'bounce 1s infinite alternate' }}>
              🐶
            </div>

            <div style={{ background: '#7c3aed', color: '#fff', padding: '4px 14px', borderRadius: '14px', fontSize: '12px', fontWeight: '800', display: 'inline-block', marginBottom: '12px' }}>
              WOOF WOOF! 🐾 PROTOTYPE SCANNER
            </div>

            <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1e1b4b', margin: '0 0 10px' }}>
              This is a Prototype UPI QR Code!
            </h2>

            <p style={{ fontSize: '14px', lineHeight: '1.5', color: '#4c1d95', margin: '0 0 20px', fontWeight: '500' }}>
              "Hi there! Thank you for testing E-AucSell! Real live UPI payments, Instant Bank Transfer, & QR Merchant Settlement will be going <strong>LIVE very soon</strong>! 🚀"
            </p>

            <div style={{ background: '#ffffff', border: '1px dashed #7c3aed', borderRadius: '10px', padding: '12px', fontSize: '12px', color: '#6d28d9', fontWeight: '600', marginBottom: '20px' }}>
              ✨ Status: System Beta Testing • Live Payment Gateway Launching Soon!
            </div>

            <button 
              onClick={() => setDogModalOpen(false)} 
              className="primary" 
              style={{ width: '100%', height: '46px', fontSize: '15px', fontWeight: 'bold', background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)', border: 'none', borderRadius: '23px' }}
            >
              Got it, thanks! 🐶
            </button>
          </article>
        </div>
      )}
    </div>
  );
}
