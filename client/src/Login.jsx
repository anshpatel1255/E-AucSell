import React, { useState, useEffect, useRef } from 'react';
import { Mail, LockKeyhole, User, Phone, ArrowLeft, AlertCircle, Volume2, VolumeX, FastForward } from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   Login Component — 10-Second 3D Video Intro with Sound,
   followed by Centered Login Box & Dimmed Background Video.
   ───────────────────────────────────────────────────────────── */
function Login({ onLogin, onRegister, setView }) {
  const [mode, setMode]   = useState('login');
  const [form, setForm]   = useState({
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

  const demoAccounts = {
    user: { email: 'user@eaucsell.com', password: 'user123', label: 'Normal User', icon: '👤', desc: 'Browse, bid, buy & sell items' },
    admin: { email: 'admin@eaucsell.com', password: 'admin123', label: 'Admin', icon: '🛡️', desc: 'Full platform governance & controls' },
    manager: { email: 'manager@eaucsell.com', password: 'manager123', label: 'Manager', icon: '👔', desc: 'Operational dashboard & moderation' },
    delivery: { email: 'delivery@eaucsell.com', password: 'delivery123', label: 'Delivery Partner', icon: '🚚', desc: 'Pickup & drop dispatch portal' }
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

  // ── Intro Video Controller ─────────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (introFinished) {
      // Intro already played — keep video looping quietly and dimmed
      video.muted = true;
      video.loop = true;
      video.play().catch(() => {});
      return;
    }

    // First time entering login — play intro with sound
    video.currentTime = 0;
    video.muted = false;
    video.loop = true;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setAudioBlocked(false);
          setIsAudioMuted(false);
        })
        .catch(() => {
          // Browser blocked unmuted autoplay — fallback to muted autoplay and notify user
          video.muted = true;
          setIsAudioMuted(true);
          setAudioBlocked(true);
          video.play().catch(() => {});
        });
    }

    // Timer for 9.8s intro length (after bid/auction 3D logos end)
    const introTimer = setTimeout(() => {
      finishIntro();
    }, 9800);

    return () => clearTimeout(introTimer);
  }, []);

  function finishIntro() {
    if (videoRef.current) {
      videoRef.current.muted = true;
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
      videoRef.current.play().then(() => {
        setIsAudioMuted(false);
        setAudioBlocked(false);
      }).catch(() => {});
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        await onLogin(form.email, form.password);
      } else {
        await onRegister(form);
        alert('Congratulations! You are registered successfully and your credentials have been stored.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', zIndex: 0, backgroundColor: '#060b18' }}>

      {/* ── Background Video ─────────────────────────────────── */}
      <video
        ref={videoRef}
        src="/login-bg-video.mp4"
        autoPlay
        loop
        playsInline
        onTimeUpdate={() => {
          // Secondary fallback trigger at 9.8s if timer delays
          if (!introFinished && videoRef.current && videoRef.current.currentTime >= 9.8) {
            finishIntro();
          }
        }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 1,
          filter: showLoginCard
            ? 'brightness(0.38) blur(2.5px) contrast(1.05)'
            : 'brightness(0.95) contrast(1.1)',
          transition: 'filter 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />

      {/* Vignette Overlay (Darkens background once login card appears) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 2,
          background: showLoginCard
            ? 'radial-gradient(circle at center, rgba(6, 11, 24, 0.45) 0%, rgba(6, 11, 24, 0.88) 100%)'
            : 'radial-gradient(circle at center, transparent 30%, rgba(6, 11, 24, 0.5) 100%)',
          transition: 'background 1.2s ease',
          pointerEvents: 'none',
        }}
      />

      {/* ── Intro Top Control Bar (Only during 10-second intro) ── */}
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
            pointerEvents: 'auto',
          }}
        >
          {/* Audio Unmute Banner if Browser blocked unmuted autoplay */}
          {audioBlocked ? (
            <button
              onClick={enableAudio}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: 'rgba(59, 130, 246, 0.85)',
                color: '#fff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: 99,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <VolumeX size={16} /> Tap to Unmute Intro Audio
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: 600 }}>
              <Volume2 size={16} color="#22c55e" /> Playing EAucSell Intro (Audio Active)
            </div>
          )}

          {/* Skip Intro Button */}
          <button
            onClick={finishIntro}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(15, 23, 42, 0.75)',
              color: '#fff',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              padding: '8px 16px',
              borderRadius: 99,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.2s',
            }}
          >
            <span>Skip Intro</span>
            <FastForward size={14} />
          </button>
        </div>
      )}

      {/* ── Centered Glassmorphism Login Card (Appears after Intro) ── */}
      {showLoginCard && (
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            animation: 'loginPopCenter 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          }}
        >
          <div
            className="login-card"
            style={{
              background: 'rgba(20, 28, 46, 0.88)',
              backdropFilter: 'blur(24px) saturate(160%)',
              WebkitBackdropFilter: 'blur(24px) saturate(160%)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 20,
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.6), 0 0 80px rgba(59, 130, 246, 0.15)',
              padding: '34px 40px',
              width: '100%',
              maxWidth: 480,
            }}
          >
            {/* Header / Logo */}
            <div className="login-card-header" style={{ textAlign: 'center', marginBottom: 20 }}>
              <div
                className="brand"
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  letterSpacing: '-0.5px',
                  marginBottom: 6,
                  display: 'inline-block',
                }}
              >
                <span style={{ color: '#ff5252' }}>E</span>
                <span style={{ color: '#3b82f6' }}>Auc</span>
                <span style={{ color: '#22c55e' }}>Sell</span>
              </div>
              <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.65)', fontSize: 14 }}>
                {mode === 'login' ? 'Sign in to access secure bidding' : 'Create a secure new trader account'}
              </p>
            </div>

            {/* Tabs */}
            <div
              className="login-tabs"
              style={{
                display: 'flex',
                borderBottom: '1.5px solid rgba(255, 255, 255, 0.12)',
                marginBottom: 20,
              }}
            >
              <button
                type="button"
                className={`login-tab-btn ${mode === 'login' ? 'active' : ''}`}
                onClick={() => setMode('login')}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: 'none',
                  border: 'none',
                  fontSize: 16,
                  fontWeight: mode === 'login' ? 700 : 500,
                  color: mode === 'login' ? '#3b82f6' : 'rgba(255, 255, 255, 0.5)',
                  cursor: 'pointer',
                  borderBottom: mode === 'login' ? '2.5px solid #3b82f6' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                Login
              </button>
              <button
                type="button"
                className={`login-tab-btn ${mode === 'register' ? 'active' : ''}`}
                onClick={() => setMode('register')}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: 'none',
                  border: 'none',
                  fontSize: 16,
                  fontWeight: mode === 'register' ? 700 : 500,
                  color: mode === 'register' ? '#3b82f6' : 'rgba(255, 255, 255, 0.5)',
                  cursor: 'pointer',
                  borderBottom: mode === 'register' ? '2.5px solid #3b82f6' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                Sign up
              </button>
            </div>

            {/* Form */}
            <form onSubmit={submit}>
              {error && (
                <div
                  className="login-error"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    color: '#fca5a5',
                    padding: '10px 14px',
                    borderRadius: 10,
                    fontSize: 13,
                    marginBottom: 16,
                  }}
                >
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'login' && (
                <div className="demo-accounts-picker" style={{ marginBottom: 18 }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', marginBottom: 8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    ⚡ 1-Click Role Login Demo:
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                    {Object.entries(demoAccounts).map(([key, acc]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleSelectDemo(key)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '8px 10px',
                          borderRadius: 10,
                          background: selectedDemoRole === key ? 'rgba(59, 130, 246, 0.28)' : 'rgba(30, 41, 59, 0.6)',
                          border: selectedDemoRole === key ? '1.5px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#fff',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.2s',
                          boxShadow: selectedDemoRole === key ? '0 0 12px rgba(59, 130, 246, 0.3)' : 'none'
                        }}
                      >
                        <span style={{ fontSize: 18 }}>{acc.icon}</span>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: selectedDemoRole === key ? '#60a5fa' : '#f1f5f9' }}>{acc.label}</div>
                          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{acc.email}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {mode === 'register' && (
                <>
                  <div
                    className="login-form-group"
                    style={{
                      background: '#252e42',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: 10,
                      padding: '8px 14px',
                      marginBottom: 14,
                    }}
                  >
                    <label style={{ display: 'block', fontSize: 11, color: 'rgba(255,255,255,0.65)', marginBottom: 4, fontWeight: 700, textTransform: 'uppercase' }}>
                      Register As / Account Role
                    </label>
                    <select
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      style={{
                        width: '100%',
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        color: '#fff',
                        fontSize: 14,
                        cursor: 'pointer'
                      }}
                    >
                      <option value="user" style={{ background: '#1e293b' }}>👤 Normal User (Buyer & Seller)</option>
                      <option value="delivery" style={{ background: '#1e293b' }}>🚚 Delivery Partner (Delivery Boy)</option>
                      <option value="manager" style={{ background: '#1e293b' }}>👔 Platform Manager</option>
                      <option value="admin" style={{ background: '#1e293b' }}>🛡️ Administrator</option>
                    </select>
                  </div>

                  {form.role === 'delivery' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                      <div style={{ background: '#252e42', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: 10, padding: '8px 12px' }}>
                        <label style={{ display: 'block', fontSize: 11, color: 'rgba(255,255,255,0.6)', marginBottom: 4 }}>VEHICLE TYPE</label>
                        <select
                          value={form.vehicleType}
                          onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                          style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: 13 }}
                        >
                          <option value="Bike" style={{ background: '#1e293b' }}>🛵 Bike</option>
                          <option value="Scooter" style={{ background: '#1e293b' }}>🛵 Scooter</option>
                          <option value="Electric Scooter" style={{ background: '#1e293b' }}>⚡ EV Scooter</option>
                          <option value="Van" style={{ background: '#1e293b' }}>🚐 Van</option>
                        </select>
                      </div>
                      <div style={{ background: '#252e42', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: 10, padding: '8px 12px' }}>
                        <label style={{ display: 'block', fontSize: 11, color: 'rgba(255,255,255,0.6)', marginBottom: 4 }}>VEHICLE NUMBER</label>
                        <input
                          placeholder="GJ-01-AB-1234"
                          value={form.vehicleNumber}
                          onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })}
                          style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: 13 }}
                        />
                      </div>
                    </div>
                  )}

                  <div
                    className="login-form-group"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      background: '#252e42',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: 10,
                      padding: '0 14px',
                      marginBottom: 14,
                    }}
                  >
                    <User size={18} color="rgba(255, 255, 255, 0.45)" style={{ marginRight: 10 }} />
                    <input
                      className="login-input"
                      placeholder="Full name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        height: 46,
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        color: '#fff',
                        fontSize: 14,
                      }}
                    />
                  </div>
                  <div
                    className="login-form-group"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      background: '#252e42',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: 10,
                      padding: '0 14px',
                      marginBottom: 14,
                    }}
                  >
                    <Phone size={18} color="rgba(255, 255, 255, 0.45)" style={{ marginRight: 10 }} />
                    <input
                      className="login-input"
                      placeholder="Mobile Number"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        height: 46,
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        color: '#fff',
                        fontSize: 14,
                      }}
                    />
                  </div>
                </>
              )}

              <div
                className="login-form-group"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: '#252e42',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: 10,
                  padding: '0 14px',
                  marginBottom: 14,
                }}
              >
                <Mail size={18} color="rgba(255, 255, 255, 0.45)" style={{ marginRight: 10 }} />
                <input
                  className="login-input"
                  placeholder="Email address"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    height: 46,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: '#fff',
                    fontSize: 14,
                  }}
                />
              </div>

              <div
                className="login-form-group"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: '#252e42',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: 10,
                  padding: '0 14px',
                  marginBottom: 20,
                }}
              >
                <LockKeyhole size={18} color="rgba(255, 255, 255, 0.45)" style={{ marginRight: 10 }} />
                <input
                  className="login-input"
                  placeholder="Password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    height: 46,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: '#fff',
                    fontSize: 14,
                  }}
                />
              </div>

              {/* Primary Action Button */}
              <button
                className="login-submit-btn"
                type="submit"
                style={{
                  width: '100%',
                  height: 48,
                  borderRadius: 12,
                  background: '#0b66ff',
                  color: '#fff',
                  border: 'none',
                  fontSize: 15,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  cursor: 'pointer',
                  boxShadow: '0 4px 20px rgba(11, 102, 255, 0.4)',
                  transition: 'background 0.2s, transform 0.1s',
                }}
              >
                <LockKeyhole size={18} />
                {mode === 'login' ? 'Proceed to account' : 'Register details'}
              </button>
            </form>

            {/* Back Nav Link */}
            <div className="login-back-nav" style={{ textAlign: 'center', marginTop: 18 }}>
              <button
                type="button"
                className="login-back-nav-btn"
                onClick={() => setView('home')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255, 255, 255, 0.55)',
                  fontSize: 13,
                  fontWeight: 500,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                  transition: 'color 0.2s',
                }}
              >
                <ArrowLeft size={15} />
                <span>Back to marketplace</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keyframe animation for card pop center */}
      <style>{`
        @keyframes loginPopCenter {
          0% {
            opacity: 0;
            transform: scale(0.9) translateY(24px);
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
