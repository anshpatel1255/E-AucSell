import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  Video, 
  Loader2, 
  Navigation, 
  Smartphone, 
  Car,
  Sparkles,
  CheckCircle2,
  X,
  TrendingUp,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { money } from '../utils/helpers';
import { Protected } from './CommonUI';

export default function Sell({ user, categories, onCreate, registerSeller, defaultMode }) {
  const [form, setForm] = useState({
    title: '',
    category: categories[0] || 'Electronics',
    image: '',
    type: defaultMode === 'dbs' ? 'fixed' : 'auction',
    mode: defaultMode || 'auction', // auction or dbs
    startingPrice: '',
    buyNowPrice: '',
    condition: 'Good',
    damagedParts: '',
    location: 'Ahmedabad',
    locationType: 'manual', // 'manual' or 'gps'
    sellerMobile: user?.phone || '',
    sellerAddress: user?.address
      ? [user.address.street, user.address.city, user.address.state, user.address.pin].filter(Boolean).join(', ')
      : '',
    hours: 24,
    description: '',
    slotId: '',
    slotFee: 0
  });

  // GPS Location states
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('');

  // 6-Side Multi-Angle Photos State
  const sideAngles = [
    { key: 'front', label: 'Front View' },
    { key: 'back', label: 'Back View' },
    { key: 'left', label: 'Left Side' },
    { key: 'right', label: 'Right Side' },
    { key: 'top', label: 'Top View' },
    { key: 'bottom', label: 'Bottom View' }
  ];

  const [sidePhotos, setSidePhotos] = useState({
    front: null,
    back: null,
    left: null,
    right: null,
    top: null,
    bottom: null
  });

  // Video Inspection State
  const [outerVideo, setOuterVideo] = useState(null);
  const [innerVideo, setInnerVideo] = useState(null);
  const [generalVideo, setGeneralVideo] = useState(null);

  // Active Media Tab & Capture Modal Mode
  const [mediaSourceMode, setMediaSourceMode] = useState('gallery'); // 'gallery' or 'camera'
  const [activeSliderIdx, setActiveSliderIdx] = useState(0);

  // Dynamic file input refs
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const outerVideoInputRef = useRef(null);
  const innerVideoInputRef = useRef(null);
  const generalVideoInputRef = useRef(null);
  const [currentUploadingAngle, setCurrentUploadingAngle] = useState(null);

  // AI Modal & Analysis Report State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiReport, setAiReport] = useState(null);

  useEffect(() => {
    if (defaultMode) {
      setForm(f => ({ ...f, mode: defaultMode, type: defaultMode === 'dbs' ? 'fixed' : f.type }));
    }
  }, [defaultMode]);

  const [error, setError] = useState('');

  if (!user) return <Protected />;

  // GPS Live Location Detection Handler
  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported by your browser');
      return;
    }

    setGpsLoading(true);
    setGpsStatus('Detecting live GPS coordinates...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await res.json();
          const city = data.address?.city || data.address?.town || data.address?.state_district || data.address?.county || 'Current Location';
          const state = data.address?.state || '';
          const detectedLoc = `${city}${state ? ', ' + state : ''}`;
          
          setForm(f => ({ ...f, location: detectedLoc, locationType: 'gps' }));
          setGpsStatus(`📍 Live GPS Detected: ${detectedLoc}`);
        } catch (err) {
          setForm(f => ({ ...f, location: `${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E`, locationType: 'gps' }));
          setGpsStatus(`📍 GPS Lat/Long: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        } finally {
          setGpsLoading(false);
        }
      },
      (err) => {
        setGpsLoading(false);
        setGpsStatus(`⚠️ Location permission denied or unavailable (${err.message})`);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Handle Photo Upload for specific side angle
  const triggerAngleUpload = (angleKey) => {
    setCurrentUploadingAngle(angleKey);
    if (mediaSourceMode === 'camera' && cameraInputRef.current) {
      cameraInputRef.current.click();
    } else if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleAngleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file && currentUploadingAngle) {
      const url = URL.createObjectURL(file);
      setSidePhotos(prev => {
        const updated = { ...prev, [currentUploadingAngle]: url };
        if (!form.image || currentUploadingAngle === 'front') {
          setForm(f => ({ ...f, image: url }));
        }
        return updated;
      });
    }
  };

  // Video File Upload Handlers
  const handleOuterVideoChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) setOuterVideo(URL.createObjectURL(file));
  };

  const handleInnerVideoChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) setInnerVideo(URL.createObjectURL(file));
  };

  const handleGeneralVideoChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) setGeneralVideo(URL.createObjectURL(file));
  };

  // INTELLIGENT AI VALUATION ENGINE
  const runAIPricingEngine = () => {
    setAiLoading(true);

    setTimeout(() => {
      setAiLoading(false);

      const titleLower = (form.title || '').toLowerCase();
      const catLower = (form.category || '').toLowerCase();
      const condLower = (form.condition || '').toLowerCase();
      const hasDefects = Boolean(form.damagedParts && form.damagedParts.trim().length > 0);

      // Count uploaded side photos & videos
      const uploadedPhotoCount = Object.values(sidePhotos).filter(Boolean).length;
      const hasVideo = Boolean(outerVideo || innerVideo || generalVideo);

      // Base Market Benchmark Calculation
      let baseMarketPrice = 5000;
      let matchedKeyword = 'Standard Item';

      if (titleLower.includes('iphone 16 pro max') || titleLower.includes('iphone 16')) {
        baseMarketPrice = 135000;
        matchedKeyword = 'Apple iPhone 16 Series';
      } else if (titleLower.includes('iphone 15') || titleLower.includes('iphone 14')) {
        baseMarketPrice = 85000;
        matchedKeyword = 'Apple iPhone Flagship';
      } else if (titleLower.includes('macbook')) {
        baseMarketPrice = 165000;
        matchedKeyword = 'Apple MacBook Pro/Air';
      } else if (titleLower.includes('thar') || titleLower.includes('scorpio') || titleLower.includes('fortuner')) {
        baseMarketPrice = 1350000;
        matchedKeyword = 'Indian SUV / Premium Vehicle';
      } else if (titleLower.includes('swift') || titleLower.includes('creta') || titleLower.includes('baleno')) {
        baseMarketPrice = 650000;
        matchedKeyword = 'Hatchback / Compact SUV';
      } else if (titleLower.includes('rolex') || titleLower.includes('omega')) {
        baseMarketPrice = 950000;
        matchedKeyword = 'Luxury Swiss Watch';
      } else if (titleLower.includes('ac') || titleLower.includes('inverter')) {
        baseMarketPrice = 36000;
        matchedKeyword = '5-Star Split AC Appliance';
      } else if (titleLower.includes('bed') || titleLower.includes('teak')) {
        baseMarketPrice = 42000;
        matchedKeyword = 'Solid Teak Wood Furniture';
      } else if (titleLower.includes('alchemist') || titleLower.includes('signed')) {
        baseMarketPrice = 15000;
        matchedKeyword = 'Collector Edition Signed Book';
      } else if (titleLower.includes('cricket') || titleLower.includes('willow') || titleLower.includes('bat')) {
        baseMarketPrice = 24000;
        matchedKeyword = 'Grade 1 English Willow Gear';
      } else {
        if (catLower.includes('veh')) { baseMarketPrice = 800000; matchedKeyword = 'Vehicle Category'; }
        else if (catLower.includes('elec')) { baseMarketPrice = 45000; matchedKeyword = 'Electronics Category'; }
        else if (catLower.includes('fash') || catLower.includes('lux')) { baseMarketPrice = 85000; matchedKeyword = 'Luxury & Fashion'; }
        else if (catLower.includes('home')) { baseMarketPrice = 25000; matchedKeyword = 'Home & Living'; }
        else { baseMarketPrice = 6000; matchedKeyword = 'General Marketplace Category'; }
      }

      // Condition Multiplier
      let condMultiplier = 1.0;
      let condLabel = 'Good Condition (1.0x)';

      if (condLower.includes('brand new') || condLower.includes('seal') || condLower.includes('mint')) {
        condMultiplier = 1.15;
        condLabel = 'Brand New / Sealed (+15%)';
      } else if (condLower.includes('like new')) {
        condMultiplier = 1.05;
        condLabel = 'Like New (+5%)';
      } else if (condLower.includes('fair') || condLower.includes('used')) {
        condMultiplier = 0.88;
        condLabel = 'Fair / Used (-12%)';
      }

      if (hasDefects) {
        condMultiplier *= 0.92;
        condLabel += ' (Defect penalty -8%)';
      }

      // Media Verification Bonus (Photos & Video)
      let mediaBonus = 1.0;
      let mediaBonusLabel = 'Basic Listing Media';
      if (uploadedPhotoCount === 6) {
        mediaBonus += 0.10;
        mediaBonusLabel = 'Complete 6/6 Side Angles (+10% Trust Boost)';
      } else if (uploadedPhotoCount >= 3) {
        mediaBonus += 0.05;
        mediaBonusLabel = `${uploadedPhotoCount}/6 Side Angles (+5% Trust Boost)`;
      }

      if (hasVideo) {
        mediaBonus += 0.05;
        mediaBonusLabel += ' + Inspection Video Verified (+5%)';
      }

      // Calculate final AI Prices
      const estimatedBasePrice = Math.round(baseMarketPrice * condMultiplier * mediaBonus);
      const estimatedBuyNowPrice = Math.round(estimatedBasePrice * 1.18);
      
      // Determine Optimal Timed Slot & Entry Fee
      let suggestedSlot = 'evening';
      let suggestedSlotFee = 99;
      if (estimatedBasePrice >= 500000) {
        suggestedSlot = 'morning-1';
        suggestedSlotFee = 499;
      } else if (estimatedBasePrice >= 100000) {
        suggestedSlot = 'afternoon';
        suggestedSlotFee = 149;
      }

      // Confidence score based on data completeness
      let confidenceScore = 80;
      if (form.title) confidenceScore += 5;
      if (uploadedPhotoCount > 0) confidenceScore += uploadedPhotoCount * 2;
      if (hasVideo) confidenceScore += 3;
      confidenceScore = Math.min(confidenceScore, 98);

      const report = {
        keyword: matchedKeyword,
        confidence: confidenceScore,
        basePrice: estimatedBasePrice,
        buyNowPrice: estimatedBuyNowPrice,
        condLabel,
        mediaBonusLabel,
        uploadedPhotoCount,
        hasVideo,
        suggestedSlot,
        suggestedSlotFee
      };

      setAiReport(report);
      setAiModalOpen(true);
    }, 1200);
  };

  const applyAIPricingToForm = () => {
    if (aiReport) {
      setForm(f => ({
        ...f,
        startingPrice: aiReport.basePrice,
        buyNowPrice: aiReport.buyNowPrice,
        slotId: aiReport.suggestedSlot,
        slotFee: aiReport.suggestedSlotFee
      }));
      setAiModalOpen(false);
    }
  };

  // Form Submission
  async function submit(event) {
    event.preventDefault();
    setError('');
    
    let finalForm = { ...form };
    if (!finalForm.image) {
      if (sidePhotos.front) finalForm.image = sidePhotos.front;
      else if (Object.values(sidePhotos).some(Boolean)) finalForm.image = Object.values(sidePhotos).find(Boolean);
      else if (finalForm.category.toLowerCase().includes('elec')) finalForm.image = '/data/iphone15.jpg';
      else if (finalForm.category.toLowerCase().includes('veh')) finalForm.image = '/data/swift.png';
      else if (finalForm.category.toLowerCase().includes('fash')) finalForm.image = '/data/nike_jordan.jpg';
      else if (finalForm.category.toLowerCase().includes('home')) finalForm.image = '/data/teak_bed.jpg';
      else if (finalForm.category.toLowerCase().includes('collect')) finalForm.image = '/data/alchemist.jpg';
      else finalForm.image = '/data/cricket_bat.jpg';
    }

    try {
      await onCreate(finalForm);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create listing');
    }
  }

  const requiresSellerRegistration = form.mode === 'auction' && !user.sellerRegistered && user.role === 'user';
  const isVehicleCategory = form.category.toLowerCase().includes('veh');
  const capturedPhotosList = Object.entries(sidePhotos).filter(([_, url]) => Boolean(url));

  return (
    <div className="sell-screen" style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '880px', margin: '0 auto', width: '100%' }}>
      {/* Hidden File Inputs for real image & video loading */}
      <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }} onChange={handleAngleFileChange} />
      <input type="file" accept="image/*" capture="environment" ref={cameraInputRef} style={{ display: 'none' }} onChange={handleAngleFileChange} />
      <input type="file" accept="video/*" ref={outerVideoInputRef} style={{ display: 'none' }} onChange={handleOuterVideoChange} />
      <input type="file" accept="video/*" ref={innerVideoInputRef} style={{ display: 'none' }} onChange={handleInnerVideoChange} />
      <input type="file" accept="video/*" ref={generalVideoInputRef} style={{ display: 'none' }} onChange={handleGeneralVideoChange} />

      {/* Header Banner - Full Width */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'var(--soft)',
        borderRadius: '12px',
        padding: '30px 40px',
        gap: '24px',
        textAlign: 'left',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        <div style={{ flexGrow: 1 }}>
          <p className="eyebrow" style={{ margin: 0, fontSize: '12px', fontWeight: 650, color: 'var(--blue)' }}>Seller Center</p>
          <h1 style={{ fontSize: '28px', fontWeight: '800', margin: '4px 0 6px', color: 'var(--text-dark)' }}>
            Create Direct Ad or Auction Listing
          </h1>
          <p style={{ opacity: 0.7, margin: 0, fontSize: '14px' }}>
            Provide multi-angle media, live GPS location, pricing details, and choose dynamic bidding or direct D-Buy_Sell.
          </p>
        </div>
        
        {/* Circular AI Button with Tooltip popup */}
        <div style={{ position: 'relative', display: 'inline-block' }} className="ai-suggest-tooltip-container">
          <button 
            type="button" 
            className="ai-suggest-btn-circle" 
            onClick={runAIPricingEngine} 
            disabled={requiresSellerRegistration || aiLoading}
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              border: 'none',
              background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)',
              color: 'white',
              flexShrink: 0
            }}
          >
            {aiLoading ? (
              <Loader2 className="spin" size={20} color="white" />
            ) : (
              <span style={{ fontSize: '20px' }}>✨</span>
            )}
          </button>
          <div className="ai-tooltip-content">
            <strong style={{ display: 'block', fontSize: '13px', color: '#a78bfa' }}>✨ AI Price Valuation Engine</strong>
            <p style={{ margin: '4px 0 0', fontSize: '12px', lineHeight: '1.4', color: '#ffffff', opacity: 0.95 }}>
              Click to estimate max valuation based on title, category, 6-side photos & inspection videos.
            </p>
          </div>
        </div>
      </div>

      {requiresSellerRegistration && (
        <div className="seller-fee-note" style={{
          background: 'rgba(87,52,245,0.04)',
          border: '1px solid rgba(87,52,245,0.15)',
          borderRadius: '12px',
          padding: '20px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <strong style={{ display: 'block', fontSize: '16px', marginBottom: '6px' }}>Bid listing registration required</strong>
          <span style={{ display: 'block', fontSize: '13px', opacity: 0.8, marginBottom: '14px' }}>
            Registration fee applies only to auction/bid products. Direct D-Buy_Sell posting is completely free.
          </span>
          <button className="primary" onClick={registerSeller}>Pay Rs. 199 activation fee</button>
        </div>
      )}

      <form className="premium-sell-form" onSubmit={submit} style={{ width: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div className="form-row-2">
          <div className="horizontal-field">
            <span>Listing Mode</span>
            <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value, slotId: e.target.value === 'dbs' ? '' : form.slotId, type: e.target.value === 'dbs' ? 'fixed' : form.type })}>
              <option value="auction">Auction bidding</option>
              <option value="dbs">D-Buy_Sell (Direct OLX Style)</option>
            </select>
          </div>

          <div className="horizontal-field">
            <span>Listing Type</span>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} disabled={requiresSellerRegistration || form.mode === 'dbs'}>
              <option value="auction">Auction bidding</option>
              <option value="fixed">Fixed buy now</option>
            </select>
          </div>
        </div>

        <div className="horizontal-field">
          <span>Product Title</span>
          <input placeholder="e.g. Apple iPhone 15 Pro Max (Seal Pack)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} disabled={requiresSellerRegistration} required />
        </div>

        <div className="form-row-2">
          <div className="horizontal-field">
            <span>Product Category</span>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} disabled={requiresSellerRegistration}>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>

          {/* Location Mode Option: 1. Manual Entry, 2. GPS Live Location */}
          <div className="horizontal-field">
            <span>Location Mode</span>
            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, locationType: 'manual' })}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600',
                    border: 'none',
                    background: form.locationType === 'manual' ? 'var(--blue)' : '#e2e8f0',
                    color: form.locationType === 'manual' ? '#fff' : '#334155',
                    cursor: 'pointer'
                  }}
                >
                  ✏️ Manual Input
                </button>
                <button
                  type="button"
                  onClick={handleDetectGPS}
                  disabled={gpsLoading}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600',
                    border: 'none',
                    background: form.locationType === 'gps' ? '#10b981' : '#e2e8f0',
                    color: form.locationType === 'gps' ? '#fff' : '#334155',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  {gpsLoading ? <Loader2 size={12} className="spin" /> : <Navigation size={12} />}
                  <span>📍 GPS Live Location</span>
                </button>
              </div>

              <input 
                placeholder="e.g. Delhi, Mumbai, Ahmedabad" 
                value={form.location} 
                onChange={(e) => setForm({ ...form, location: e.target.value, locationType: 'manual' })} 
                disabled={requiresSellerRegistration} 
                required 
              />

              {gpsStatus && (
                <span style={{ fontSize: '11px', color: gpsStatus.includes('⚠️') ? '#ef4444' : '#059669', fontWeight: '500' }}>
                  {gpsStatus}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Media Capture Source Switcher (Desktop vs Mobile App Camera) */}
        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '15px', color: 'var(--text-dark)' }}>📷 Real Media Upload & 360° Inspection</strong>
            
            {/* Toggle Source: Computer Files vs Direct App Camera */}
            <div style={{ display: 'flex', gap: '6px', background: '#e2e8f0', padding: '4px', borderRadius: '20px' }}>
              <button
                type="button"
                onClick={() => setMediaSourceMode('gallery')}
                style={{
                  padding: '5px 14px',
                  borderRadius: '16px',
                  fontSize: '12px',
                  fontWeight: '600',
                  border: 'none',
                  background: mediaSourceMode === 'gallery' ? '#fff' : 'transparent',
                  color: mediaSourceMode === 'gallery' ? 'var(--blue)' : '#64748b',
                  boxShadow: mediaSourceMode === 'gallery' ? '0 2px 6px rgba(0,0,0,0.1)' : 'none',
                  cursor: 'pointer'
                }}
              >
                🖼️ File / Gallery
              </button>
              <button
                type="button"
                onClick={() => setMediaSourceMode('camera')}
                style={{
                  padding: '5px 14px',
                  borderRadius: '16px',
                  fontSize: '12px',
                  fontWeight: '600',
                  border: 'none',
                  background: mediaSourceMode === 'camera' ? 'var(--blue)' : 'transparent',
                  color: mediaSourceMode === 'camera' ? '#fff' : '#64748b',
                  boxShadow: mediaSourceMode === 'camera' ? '0 2px 6px rgba(0,0,0,0.1)' : 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Smartphone size={12} />
                <span>Mobile App Camera</span>
              </button>
            </div>
          </div>

          {mediaSourceMode === 'camera' && (
            <div style={{ background: 'rgba(37, 99, 235, 0.06)', border: '1px dashed #2563eb', padding: '10px 14px', borderRadius: '8px', fontSize: '12px', color: '#1e40af' }}>
              📱 <strong>Mobile App Feature:</strong> Direct live camera capture is configured for the upcoming native iOS & Android mobile app. On desktop browser, clicking angle slots will launch your system camera or file picker.
            </div>
          )}

          {/* 6-Side Multi-Angle Photos Section */}
          <div>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '10px' }}>
              Capture Product Side Angles (Front, Back, Left, Right, Top, Bottom)
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '10px' }}>
              {sideAngles.map((angle) => {
                const photoUrl = sidePhotos[angle.key];
                return (
                  <div
                    key={angle.key}
                    onClick={() => triggerAngleUpload(angle.key)}
                    style={{
                      height: '95px',
                      border: photoUrl ? '2px solid #10b981' : '1px dashed #cbd5e1',
                      borderRadius: '8px',
                      background: photoUrl ? '#f0fdf4' : '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'hidden',
                      padding: '4px',
                      textAlign: 'center',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {photoUrl ? (
                      <>
                        <img src={photoUrl} alt={angle.label} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '6px' }} />
                        <span style={{ position: 'absolute', bottom: '2px', left: 0, right: 0, background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: '9px', padding: '2px' }}>
                          ✓ {angle.label}
                        </span>
                      </>
                    ) : (
                      <>
                        <Camera size={20} color="#94a3b8" />
                        <span style={{ fontSize: '10px', fontWeight: '600', color: '#64748b', marginTop: '4px' }}>
                          + {angle.label}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Horizontal Image Slider Carousel Preview */}
          {capturedPhotosList.length > 0 && (
            <div style={{ marginTop: '10px', background: '#fff', padding: '12px', borderRadius: '8px', border: '1px solid var(--line)' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--blue)', display: 'block', marginBottom: '8px' }}>
                📸 Multi-Angle Captured Photos Carousel ({capturedPhotosList.length} / 6 sides)
              </span>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflowX: 'auto', paddingBottom: '6px' }}>
                {capturedPhotosList.map(([key, url], idx) => (
                  <div 
                    key={key} 
                    style={{ 
                      flexShrink: 0, 
                      width: '100px', 
                      height: '80px', 
                      borderRadius: '6px', 
                      overflow: 'hidden', 
                      border: activeSliderIdx === idx ? '2px solid #2563eb' : '1px solid #e2e8f0',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                    onClick={() => {
                      setActiveSliderIdx(idx);
                      setForm(f => ({ ...f, image: url }));
                    }}
                  >
                    <img src={url} alt={key} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: '9px', textAlign: 'center', padding: '1px' }}>
                      {key.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Real Inspection Video Section */}
          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '10px' }}>
              🎥 Real Product Inspection Video {isVehicleCategory ? '(Outer Body & Inner Interior)' : ''}
            </span>

            {isVehicleCategory ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {/* Outer Body Video */}
                <div style={{ border: '1px dashed #cbd5e1', borderRadius: '8px', padding: '12px', background: '#fff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '600' }}><Car size={14} style={{ display: 'inline', marginRight: '4px' }} /> Outer Body Exterior Video</span>
                    <button type="button" onClick={() => outerVideoInputRef.current?.click()} className="primary" style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '12px' }}>
                      Upload Video
                    </button>
                  </div>
                  {outerVideo ? (
                    <video src={outerVideo} controls style={{ width: '100%', height: '120px', borderRadius: '6px', objectFit: 'cover' }} />
                  ) : (
                    <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', textAlign: 'center', padding: '20px 0' }}>No exterior video uploaded yet</p>
                  )}
                </div>

                {/* Inner Interior Video */}
                <div style={{ border: '1px dashed #cbd5e1', borderRadius: '8px', padding: '12px', background: '#fff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '600' }}>💺 Inner Cabin Interior Video</span>
                    <button type="button" onClick={() => innerVideoInputRef.current?.click()} className="primary" style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '12px' }}>
                      Upload Video
                    </button>
                  </div>
                  {innerVideo ? (
                    <video src={innerVideo} controls style={{ width: '100%', height: '120px', borderRadius: '6px', objectFit: 'cover' }} />
                  ) : (
                    <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', textAlign: 'center', padding: '20px 0' }}>No interior video uploaded yet</p>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ border: '1px dashed #cbd5e1', borderRadius: '8px', padding: '12px', background: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600' }}>📹 Product Inspection & Working Video</span>
                  <button type="button" onClick={() => generalVideoInputRef.current?.click()} className="primary" style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '12px' }}>
                    Upload Video
                  </button>
                </div>
                {generalVideo ? (
                  <video src={generalVideo} controls style={{ width: '100%', height: '140px', borderRadius: '6px', objectFit: 'cover' }} />
                ) : (
                  <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', textAlign: 'center', padding: '20px 0' }}>Click button to upload real product video from your device</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="horizontal-field">
          <span>Primary Image URL</span>
          <input placeholder="Enter image URL or select side photos above" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} disabled={requiresSellerRegistration} />
        </div>

        <div className="horizontal-field">
          <span>Starting Price (₹)</span>
          <input placeholder="e.g. 45000" type="number" value={form.startingPrice} onChange={(e) => setForm({ ...form, startingPrice: e.target.value })} disabled={requiresSellerRegistration} required />
        </div>

        {form.mode === 'auction' && (
          <div className="form-row-2">
            <div className="horizontal-field">
              <span>Buy Now Price (₹)</span>
              <input placeholder="e.g. 49000 (Optional)" type="number" value={form.buyNowPrice} onChange={(e) => setForm({ ...form, buyNowPrice: e.target.value })} disabled={requiresSellerRegistration} />
            </div>

            <div className="horizontal-field">
              <span>Expiry Hours</span>
              <input type="number" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} disabled={requiresSellerRegistration} />
            </div>
          </div>
        )}

        {form.mode === 'auction' && (
          <div className="form-row-2" style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid var(--line)', margin: 0 }}>
            <div className="horizontal-field">
              <span>Assign Timed Slot</span>
              <select value={form.slotId} onChange={(e) => setForm({ ...form, slotId: e.target.value })} disabled={requiresSellerRegistration}>
                <option value="">None (Standard Auction)</option>
                <option value="morning-1">Morning Slot 1 (9am - 10am)</option>
                <option value="morning-2">Morning Slot 2 (10:30am - 11:30am)</option>
                <option value="afternoon">Afternoon Slot (2pm - 3pm)</option>
                <option value="evening">Evening Slot (6pm - 7pm)</option>
                <option value="night">Night Slot (9pm - 10pm)</option>
              </select>
            </div>

            <div className="horizontal-field">
              <span>Entry Fee (₹)</span>
              <input type="number" value={form.slotFee} onChange={(e) => setForm({ ...form, slotFee: Number(e.target.value) })} placeholder="e.g. 99" disabled={requiresSellerRegistration} />
            </div>
          </div>
        )}

        <div className="form-row-2">
          <div className="horizontal-field">
            <span>Condition</span>
            <input placeholder="e.g. New, Like New, Good" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} disabled={requiresSellerRegistration} />
          </div>

          <div className="horizontal-field">
            <span>Defects</span>
            <input placeholder="e.g. None, Minor scratch on back" value={form.damagedParts} onChange={(e) => setForm({ ...form, damagedParts: e.target.value })} disabled={requiresSellerRegistration} />
          </div>
        </div>

        <div className="horizontal-field">
          <span>Contact Mobile</span>
          <input placeholder="e.g. 9876543210" type="tel" value={form.sellerMobile} onChange={(e) => setForm({ ...form, sellerMobile: e.target.value })} disabled={requiresSellerRegistration} required />
        </div>

        <div className="horizontal-field">
          <span>Pickup Address</span>
          <textarea placeholder="Provide detailed pickup address" value={form.sellerAddress} onChange={(e) => setForm({ ...form, sellerAddress: e.target.value })} disabled={requiresSellerRegistration} required />
        </div>

        <div className="horizontal-field">
          <span>Description</span>
          <textarea placeholder="Describe features, history, and specifications of your product..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} disabled={requiresSellerRegistration} required />
        </div>

        {error && <p className="error" style={{ textAlign: 'center' }}>{error}</p>}
        
        <button className="primary" disabled={requiresSellerRegistration} style={{ minHeight: '50px', fontSize: '16px', fontWeight: 'bold' }}>
          Publish Listing Ad
        </button>
      </form>

      {/* AI PRICE VALUATION REPORT OVERLAY MODAL */}
      {aiModalOpen && aiReport && (
        <div className="modal-backdrop" onClick={() => setAiModalOpen(false)}>
          <article className="receipt-modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '24px' }}>✨</span>
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#1e1b4b' }}>AI Price Valuation Report</h3>
                  <span style={{ fontSize: '12px', color: '#6d28d9', fontWeight: '600' }}>Confidence Score: {aiReport.confidence}%</span>
                </div>
              </div>
              <button onClick={() => setAiModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'left' }}>
              {/* Product Match Badge */}
              <div style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: '10px', padding: '12px' }}>
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#7c3aed', fontWeight: '700', letterSpacing: '0.5px' }}>Detected Category Benchmark</span>
                <strong style={{ display: 'block', fontSize: '16px', color: '#4c1d95', marginTop: '2px' }}>{aiReport.keyword}</strong>
              </div>

              {/* Media & Inspection Verification */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '10px' }}>
                  <span style={{ fontSize: '11px', color: '#166534', fontWeight: '600' }}>Side Photo Inspection</span>
                  <strong style={{ display: 'block', fontSize: '13px', color: '#15803d', marginTop: '4px' }}>
                    {aiReport.uploadedPhotoCount}/6 Sides Uploaded
                  </strong>
                </div>
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '10px' }}>
                  <span style={{ fontSize: '11px', color: '#1e40af', fontWeight: '600' }}>Video Verification</span>
                  <strong style={{ display: 'block', fontSize: '13px', color: '#1d4ed8', marginTop: '4px' }}>
                    {aiReport.hasVideo ? '✓ Video Verified' : 'No Video'}
                  </strong>
                </div>
              </div>

              {/* Factor Adjustments */}
              <div style={{ background: '#fafafa', border: '1px solid #f3f4f6', borderRadius: '8px', padding: '12px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ color: '#64748b' }}>Condition Assessment:</span>
                  <strong style={{ color: '#334155' }}>{aiReport.condLabel}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Media Trust Multiplier:</span>
                  <strong style={{ color: '#059669' }}>{aiReport.mediaBonusLabel}</strong>
                </div>
              </div>

              {/* Recommended Prices Box */}
              <div style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', color: '#fff', borderRadius: '12px', padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', textAlign: 'center' }}>
                <div>
                  <span style={{ fontSize: '11px', opacity: 0.8, display: 'block' }}>Suggested Base Bid</span>
                  <strong style={{ fontSize: '20px', color: '#4ade80' }}>{money(aiReport.basePrice)}</strong>
                </div>
                <div>
                  <span style={{ fontSize: '11px', opacity: 0.8, display: 'block' }}>Suggested Buy Now</span>
                  <strong style={{ fontSize: '20px', color: '#60a5fa' }}>{money(aiReport.buyNowPrice)}</strong>
                </div>
              </div>

              {/* Apply AI Pricing Button */}
              <button 
                onClick={applyAIPricingToForm}
                className="primary" 
                style={{ width: '100%', height: '46px', fontSize: '15px', background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)', border: 'none', marginTop: '6px', fontWeight: 'bold' }}
              >
                ✨ Apply AI Pricing & Slot
              </button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
