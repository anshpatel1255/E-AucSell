import React, { useState, useEffect, useRef } from 'react';
import {
  Mail, LockKeyhole, User, Phone, ArrowLeft, AlertCircle,
  Volume2, VolumeX, FastForward, ShieldCheck, Sparkles, Check,
  Gavel, ShoppingBag, Truck, Cpu, Clock, CheckCircle2, ArrowRight
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   Login Component — E-AucSell Hybrid Split Experience
   - Intro 3D Video plays full-screen ONCE with audio.
   - After video ends (or skipped), video keeps looping in background
     with a smooth BLUR effect and MUTED audio for zero distraction.
   - Left Column: Project details (Bid, Buy, Sell, D-Buy_Sell, Assisted Deals, AI Fraud Shield).
   - Right Column: Pure White Theme E-AucSell Login & Register card.
   ───────────────────────────────────────────────────────────── */
function Login({ onLogin, onRegister, setView }) {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [form, setForm] = useState({
    name: '',
    email: 'user@eaucsell.com',
    password: 'user123',
    phone: '',
    role: 'user',
    vehicleType: 'Bike',
    vehicleNumber: ''
  });
  const [selectedDemoRole, setSelectedDemoRole] = useState('user');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const demoAccounts = {
    user: { email: 'user@eaucsell.com', password: 'user123', label: 'User', fullName: 'Normal User', icon: '👤', desc: 'Browse, bid, buy & sell items' },
    admin: { email: 'admin@eaucsell.com', password: 'admin123', label: 'Admin', fullName: 'Administrator', icon: '🛡️', desc: 'Full platform governance' },
    manager: { email: 'manager@eaucsell.com', password: 'manager123', label: 'Manager', fullName: 'Ops Manager', icon: '👔', desc: 'Dashboard & live moderation' },
    delivery: { email: 'delivery@eaucsell.com', password: 'delivery123', label: 'Delivery', fullName: 'Delivery Partner', icon: '🚚', desc: 'Dispatch & on-site portal' }
  };

  const handleSelectDemo = (roleKey) => {
    setSelectedDemoRole(roleKey);
    const acc = demoAccounts[roleKey];
    setForm(prev => ({ ...prev, email: acc.email, password: acc.password }));
    setError('');
  };

  // Check if intro has already been played in this browser session
  const [introFinished, setIntroFinished] = useState(() => {
    return Boolean(sessionStorage.getItem('eaucsell_login_intro_played'));
  });

  const [showLoginCard, setShowLoginCard] = useState(() => {
    return Boolean(sessionStorage.getItem('eaucsell_login_intro_played'));
  });

  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const videoRef = useRef(null);

  // ── Start Intro Video Controller ────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (introFinished) {
      // Intro already played — keep video looping quietly in background with blur
      video.muted = true;
      video.loop = true;
      video.play().catch(() => {});
      return;
    }

    // First time entering login — play full-screen intro with sound
    video.currentTime = 0;
    video.muted = false;
    video.volume = 1.0;
    video.loop = false;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setAudioBlocked(false);
          setIsAudioMuted(false);
        })
        .catch(() => {
          // Autoplay unmuted was blocked by browser policy — start muted with click-to-unmute prompt
          video.muted = true;
          setIsAudioMuted(true);
          setAudioBlocked(true);
          video.play().catch(() => {});
        });
    }

    // Automatic fallback when video ends (~9.6s)
    const introTimer = setTimeout(() => {
      finishIntro();
    }, 9600);

    return () => clearTimeout(introTimer);
  }, []);

  function finishIntro() {
    if (videoRef.current) {
      videoRef.current.muted = true; // Mute audio after intro
      videoRef.current.loop = true;  // Keep looping softly in background
      videoRef.current.play().catch(() => {});
    }
    setIsAudioMuted(true);
    setAudioBlocked(false);
    setIntroFinished(true);
    setShowLoginCard(true);
    sessionStorage.setItem('eaucsell_login_intro_played', 'true');
  }

  function enableAudio() {
    if (videoRef.current) {
      videoRef.current.muted = false;
      videoRef.current.volume = 1.0;
      videoRef.current.play().then(() => {
        setIsAudioMuted(false);
        setAudioBlocked(false);
      }).catch(() => {});
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await onLogin(form.email, form.password);
      } else {
        await onRegister(form);
        alert('🎉 Registered successfully! Your credentials have been stored.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
        zIndex: 100,
        backgroundColor: '#0a0f1d',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
      }}
    >
      {/* ── Background Video Layer ─────────────────────────────── */}
      <video
        ref={videoRef}
        src="/login-bg-video.mp4"
        autoPlay
        playsInline
        onEnded={finishIntro}
        onTimeUpdate={() => {
          if (!introFinished && videoRef.current && videoRef.current.currentTime >= 9.5) {
            finishIntro();
          }
        }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 1,
          opacity: showLoginCard ? 0.45 : 1,
          filter: showLoginCard
            ? 'blur(12px) brightness(0.65) saturate(1.2)'
            : 'none',
          transform: showLoginCard ? 'scale(1.06)' : 'scale(1)',
          transition: 'opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1), filter 1.2s ease, transform 1.2s ease',
          pointerEvents: 'none'
        }}
      />

      {/* ── Dark Blue & Ambient Gradient Overlay ── */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 2,
          background: showLoginCard
            ? 'linear-gradient(135deg, rgba(10, 15, 29, 0.72) 0%, rgba(15, 23, 42, 0.78) 50%, rgba(6, 11, 24, 0.85) 100%)'
            : 'radial-gradient(circle at center, transparent 40%, rgba(6, 11, 24, 0.6) 100%)',
          transition: 'background 1.2s ease',
          pointerEvents: 'none'
        }}
      />

      {/* ── PHASE 1: Full-Screen Intro Controls (Only during 9.5s video) ── */}
      {!introFinished && (
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            right: 24,
            zIndex: 30,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pointerEvents: 'auto'
          }}
        >
          {audioBlocked ? (
            <button
              onClick={enableAudio}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: '#0b66ff',
                color: '#fff',
                border: 'none',
                padding: '10px 20px',
                borderRadius: 99,
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 20px rgba(11, 102, 255, 0.5)',
                backdropFilter: 'blur(8px)'
              }}
            >
              <VolumeX size={18} /> Tap to Play Intro with Sound 🔊
            </button>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: '#fff',
                fontSize: 13.5,
                fontWeight: 600,
                background: 'rgba(15, 23, 42, 0.7)',
                padding: '8px 16px',
                borderRadius: 99,
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.15)'
              }}
            >
              <Volume2 size={16} color="#22c55e" /> Playing E-AucSell Intro (Audio Active)
            </div>
          )}

          <button
            onClick={finishIntro}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(255, 255, 255, 0.95)',
              color: '#0f172a',
              border: 'none',
              padding: '10px 20px',
              borderRadius: 99,
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(0,0,0,0.25)',
              backdropFilter: 'blur(10px)',
              transition: 'transform 0.15s ease'
            }}
          >
            <span>Skip Intro</span>
            <FastForward size={16} />
          </button>
        </div>
      )}

      {/* ── PHASE 2: Split Screen (Left: Project Features, Right: Pure White Login Card) ── */}
      {showLoginCard && (
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 24px',
            animation: 'loginCardFadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              maxWidth: 1220,
              gap: 48,
              flexWrap: 'wrap'
            }}
          >
            {/* ── LEFT COLUMN: Project Details & Platform Features ── */}
            <div
              style={{
                flex: '1 1 500px',
                color: '#ffffff',
                padding: '12px 0'
              }}
            >
              {/* Back Link Pill */}
              <button
                type="button"
                onClick={() => setView('home')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'rgba(255, 255, 255, 0.12)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#f8fafc',
                  padding: '8px 18px',
                  borderRadius: 99,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  marginBottom: 24,
                  backdropFilter: 'blur(8px)',
                  transition: 'background 0.2s'
                }}
              >
                <ArrowLeft size={14} />
                <span>Back to Marketplace</span>
              </button>

              {/* Brand Emblem & Headline */}
              <div style={{ marginBottom: 20 }}>
                <h1
                  style={{
                    fontSize: 'clamp(36px, 4vw, 48px)',
                    fontWeight: 900,
                    lineHeight: 1.15,
                    margin: 0,
                    letterSpacing: '-1px'
                  }}
                >
                  Bid it. Buy it.{' '}
                  <span
                    style={{
                      background: 'linear-gradient(135deg, #60a5fa 0%, #38bdf8 50%, #fde047 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      display: 'block',
                      marginTop: 4
                    }}
                  >
                    Sell it. We'll protect it.
                  </span>
                </h1>
                <p
                  style={{
                    color: 'rgba(255, 255, 255, 0.8)',
                    fontSize: 15.5,
                    lineHeight: 1.6,
                    marginTop: 14,
                    maxWidth: 520
                  }}
                >
                  India's premier hybrid commerce platform with real-time synchronized live bidding, zero-commission <strong>D-Buy_Sell</strong> peer-to-peer ads, 48-hour secure settlement, and assisted in-person vehicle deals.
                </p>
              </div>

              {/* Core Project Highlights (Bid, Buy, Sell & Direct Trade) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 13, marginBottom: 28 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 24, height: 24, borderRadius: 99, background: 'rgba(34, 197, 94, 0.2)', border: '1px solid #22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Check size={14} color="#22c55e" />
                  </div>
                  <span style={{ fontSize: 14.5, color: '#f1f5f9', fontWeight: 500 }}>
                    <strong>Live Real-Time Bidding Arena:</strong> 2–5s network-sync live countdowns with instant outbid alerts.
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 24, height: 24, borderRadius: 99, background: 'rgba(34, 197, 94, 0.2)', border: '1px solid #22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Check size={14} color="#22c55e" />
                  </div>
                  <span style={{ fontSize: 14.5, color: '#f1f5f9', fontWeight: 500 }}>
                    <strong>D-Buy_Sell Direct Ads:</strong> OLX-style direct peer-to-peer trading with 0% platform commission.
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 24, height: 24, borderRadius: 99, background: 'rgba(34, 197, 94, 0.2)', border: '1px solid #22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Check size={14} color="#22c55e" />
                  </div>
                  <span style={{ fontSize: 14.5, color: '#f1f5f9', fontWeight: 500 }}>
                    <strong>48-Hour Winner Guarantee:</strong> Automatic payment countdown with Seller Re-Bid controls.
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 24, height: 24, borderRadius: 99, background: 'rgba(34, 197, 94, 0.2)', border: '1px solid #22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Check size={14} color="#22c55e" />
                  </div>
                  <span style={{ fontSize: 14.5, color: '#f1f5f9', fontWeight: 500 }}>
                    <strong>In-Person Assisted Deals:</strong> Verified vehicle inspection & handover by company executives.
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 24, height: 24, borderRadius: 99, background: 'rgba(34, 197, 94, 0.2)', border: '1px solid #22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Check size={14} color="#22c55e" />
                  </div>
                  <span style={{ fontSize: 14.5, color: '#f1f5f9', fontWeight: 500 }}>
                    <strong>AI Fraud & Fake Bidder Shield:</strong> Neural bidder behavior scoring and automated restriction.
                  </span>
                </div>
              </div>

              {/* Trust Metric Badges */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '10px 18px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: 14,
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  fontSize: 13,
                  color: 'rgba(255, 255, 255, 0.85)'
                }}
              >
                <span>⭐ <strong>4.9/5</strong> Rating</span>
                <span>•</span>
                <span>🛡️ <strong>100%</strong> Escrow Protected</span>
                <span>•</span>
                <span>🚚 <strong>India-Wide</strong> Dispatch</span>
              </div>
            </div>

            {/* ── RIGHT COLUMN: PURE WHITE THEME LOGIN / REGISTER CARD ── */}
            <div
              style={{
                flex: '1 1 450px',
                maxWidth: 480,
                width: '100%'
              }}
            >
              <div
                style={{
                  background: '#ffffff',
                  borderRadius: 24,
                  boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.5), 0 0 1px 1px rgba(255, 255, 255, 0.15)',
                  padding: '36px 36px 30px',
                  border: '1px solid rgba(255, 255, 255, 0.9)'
                }}
              >
                {/* Header / Brand Logo & Top Back Button */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 }}>
                  <div>
                    <div
                      style={{
                        fontSize: 32,
                        fontWeight: 900,
                        letterSpacing: '-0.5px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2
                      }}
                    >
                      <span style={{ color: '#e53238' }}>e</span>
                      <span style={{ color: '#0064d2' }}>Auc</span>
                      <span style={{ color: '#16a34a' }}>Sell</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#64748b', marginTop: 2, fontWeight: 500 }}>
                      {mode === 'login' ? 'Sign in to access your account' : 'Create a verified trader account'}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setView('home')}
                    style={{
                      background: '#f1f5f9',
                      border: '1px solid #e2e8f0',
                      color: '#475569',
                      padding: '6px 12px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4
                    }}
                  >
                    <ArrowLeft size={13} />
                    <span>Back</span>
                  </button>
                </div>

                {/* Segmented Switcher (Sign In vs Create Account) */}
                <div
                  style={{
                    display: 'flex',
                    background: '#f1f5f9',
                    padding: '4px',
                    borderRadius: 12,
                    marginBottom: 16
                  }}
                >
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setError(''); }}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: 9,
                      border: 'none',
                      fontSize: 13.5,
                      fontWeight: mode === 'login' ? 700 : 600,
                      background: mode === 'login' ? '#ffffff' : 'transparent',
                      color: mode === 'login' ? '#0b66ff' : '#64748b',
                      boxShadow: mode === 'login' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode('register'); setError(''); }}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: 9,
                      border: 'none',
                      fontSize: 13.5,
                      fontWeight: mode === 'register' ? 700 : 600,
                      background: mode === 'register' ? '#ffffff' : 'transparent',
                      color: mode === 'register' ? '#0b66ff' : '#64748b',
                      boxShadow: mode === 'register' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    Create Account
                  </button>
                </div>

                {/* Demo Credentials Instruction Banner */}
                {mode === 'login' && (
                  <div
                    style={{
                      background: '#fffbeb',
                      border: '1px solid #fef3c7',
                      padding: '8px 12px',
                      borderRadius: 10,
                      fontSize: 12,
                      color: '#92400e',
                      marginBottom: 16,
                      lineHeight: 1.4
                    }}
                  >
                    <strong>Demo Credentials:</strong> Click any account role pill at the bottom to auto-fill (or password: <code>user123 / admin123</code>).
                  </div>
                )}

                {/* Error Banner */}
                {error && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      color: '#dc2626',
                      padding: '9px 12px',
                      borderRadius: 10,
                      fontSize: 12.5,
                      marginBottom: 14
                    }}
                  >
                    <AlertCircle size={15} style={{ flexShrink: 0 }} />
                    <span>{error}</span>
                  </div>
                )}

                {/* Main Form */}
                <form onSubmit={submit}>
                  {mode === 'register' && (
                    <>
                      {/* Role Selector */}
                      <div style={{ marginBottom: 12 }}>
                        <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 700, textTransform: 'uppercase' }}>
                          ACCOUNT ROLE
                        </label>
                        <div
                          style={{
                            background: '#f8fafc',
                            border: '1.5px solid #e2e8f0',
                            borderRadius: 10,
                            padding: '0 12px',
                            height: 42,
                            display: 'flex',
                            alignItems: 'center'
                          }}
                        >
                          <select
                            value={form.role}
                            onChange={(e) => setForm({ ...form, role: e.target.value })}
                            style={{
                              width: '100%',
                              background: 'transparent',
                              border: 'none',
                              outline: 'none',
                              color: '#0f172a',
                              fontSize: 13,
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            <option value="user">👤 Normal User (Buyer & Seller)</option>
                            <option value="delivery">🚚 Delivery Partner (Courier Dispatch)</option>
                            <option value="manager">👔 Platform Manager</option>
                            <option value="admin">🛡️ Administrator</option>
                          </select>
                        </div>
                      </div>

                      {/* Delivery Specific Fields */}
                      {form.role === 'delivery' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
                          <div>
                            <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 600 }}>VEHICLE TYPE</label>
                            <div style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '0 10px', height: 42, display: 'flex', alignItems: 'center' }}>
                              <select
                                value={form.vehicleType}
                                onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                                style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: '#0f172a', fontSize: 13 }}
                              >
                                <option value="Bike">🛵 Bike</option>
                                <option value="Scooter">🛵 Scooter</option>
                                <option value="Electric Scooter">⚡ EV Scooter</option>
                                <option value="Van">🚐 Van</option>
                              </select>
                            </div>
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 600 }}>VEHICLE NUMBER</label>
                            <div style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '0 10px', height: 42, display: 'flex', alignItems: 'center' }}>
                              <input
                                placeholder="GJ-01-AB-1234"
                                value={form.vehicleNumber}
                                onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })}
                                style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: '#0f172a', fontSize: 13 }}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Full Name */}
                      <div style={{ marginBottom: 12 }}>
                        <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 700, textTransform: 'uppercase' }}>
                          FULL NAME
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '0 12px', height: 42 }}>
                          <User size={16} color="#94a3b8" style={{ marginRight: 8, flexShrink: 0 }} />
                          <input
                            placeholder="Enter your name"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                            style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: '#0f172a', fontSize: 13.5 }}
                          />
                        </div>
                      </div>

                      {/* Phone */}
                      <div style={{ marginBottom: 12 }}>
                        <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 700, textTransform: 'uppercase' }}>
                          MOBILE NUMBER
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '0 12px', height: 42 }}>
                          <Phone size={16} color="#94a3b8" style={{ marginRight: 8, flexShrink: 0 }} />
                          <input
                            placeholder="9876543210"
                            type="tel"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            required
                            style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: '#0f172a', fontSize: 13.5 }}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Email */}
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 700, textTransform: 'uppercase' }}>
                      EMAIL / USERNAME
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '0 12px', height: 42 }}>
                      <Mail size={16} color="#94a3b8" style={{ marginRight: 8, flexShrink: 0 }} />
                      <input
                        placeholder="user@eaucsell.com"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                        style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: '#0f172a', fontSize: 13.5 }}
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div style={{ marginBottom: 18 }}>
                    <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 700, textTransform: 'uppercase' }}>
                      PASSWORD
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '0 12px', height: 42 }}>
                      <LockKeyhole size={16} color="#94a3b8" style={{ marginRight: 8, flexShrink: 0 }} />
                      <input
                        placeholder="••••••••"
                        type="password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required
                        style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: '#0f172a', fontSize: 13.5 }}
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      height: 46,
                      borderRadius: 10,
                      background: 'linear-gradient(135deg, #0b66ff 0%, #2563eb 100%)',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: 14.5,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      cursor: loading ? 'not-allowed' : 'pointer',
                      boxShadow: '0 4px 14px rgba(11, 102, 255, 0.35)',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <LockKeyhole size={16} />
                    <span>
                      {loading
                        ? 'Verifying...'
                        : (mode === 'login' ? 'Sign In to E-AucSell' : 'Create My Account')}
                    </span>
                  </button>
                </form>

                {/* 1-Click Quick Demo Pill Bar at Bottom */}
                {mode === 'login' && (
                  <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8, fontWeight: 700, textTransform: 'uppercase' }}>
                      Demo accounts — tap to try:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {Object.entries(demoAccounts).map(([key, acc]) => {
                        const isSelected = selectedDemoRole === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handleSelectDemo(key)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: 99,
                              background: isSelected ? '#eff6ff' : '#f8fafc',
                              border: isSelected ? '1.5px solid #0b66ff' : '1px solid #e2e8f0',
                              color: isSelected ? '#0b66ff' : '#475569',
                              fontSize: 12,
                              fontWeight: isSelected ? 700 : 500,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <span>{acc.icon}</span>
                            <span>{acc.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Security Footer */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    color: '#94a3b8',
                    fontSize: 11.5,
                    marginTop: 16
                  }}
                >
                  <ShieldCheck size={14} color="#16a34a" />
                  <span>256-Bit SSL Encrypted Surveillance & Escrow</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Animation Styles */}
      <style>{`
        @keyframes loginCardFadeUp {
          0% {
            opacity: 0;
            transform: scale(0.96) translateY(20px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

export default Login;
