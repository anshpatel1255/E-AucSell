import React, { useState } from "react";
import { Mic, X, Search, Loader2, Volume2, Sparkles } from "lucide-react";
import "./styles.css";

export default function VoiceSearch({ onVoiceResult }) {
  const [popup, setPopup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [voiceText, setVoiceText] = useState("");
  const [voiceSource, setVoiceSource] = useState("");

  const handleVoice = async () => {
    setPopup(true);
    setLoading(true);
    setVoiceText("");
    setVoiceSource("");

    // 1. Try Python Backend Voice Listener endpoint first
    try {
      const response = await fetch("http://127.0.0.1:5001/listen", { signal: AbortSignal.timeout(3000) });
      const data = await response.json();

      if (data.success && data.text) {
        setLoading(false);
        setVoiceText(data.text);
        setVoiceSource("AI Voice Engine (Python Server)");
        if (onVoiceResult) onVoiceResult(data.text);
        return;
      }
    } catch (err) {
      console.log("Python voice server not responding, attempting Web Speech API fallback...", err);
    }

    // 2. Fallback to Browser Native Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          setLoading(false);
          setVoiceText(transcript);
          setVoiceSource("Web Browser Voice Recognition");
          if (onVoiceResult) onVoiceResult(transcript);
        };

        recognition.onerror = (event) => {
          setLoading(false);
          setVoiceText("Listening timeout. Select or type product keyword below.");
          setVoiceSource("Manual Voice Prompt");
        };

        recognition.start();
        return;
      } catch (err) {
        console.log("Web speech API error:", err);
      }
    }

    // 3. Graceful Fallback Prompt if speech services are unpermitted/unavailable
    setLoading(false);
    setVoiceText("Voice service ready. Type or select popular voice keywords below.");
    setVoiceSource("Smart Keyword Selection");
  };

  const handleSelectSuggestedKeyword = (keyword) => {
    setVoiceText(keyword);
    if (onVoiceResult) onVoiceResult(keyword);
  };

  return (
    <>
      <button
        className="voice-search-btn"
        onClick={handleVoice}
        title="AI Voice Search"
        style={{
          width: '46px',
          height: '46px',
          borderRadius: '50%',
          border: 'none',
          background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
          transition: 'all 0.3s ease'
        }}
      >
        <Mic size={22} />
      </button>

      {popup && (
        <div className="voice-overlay" style={{ zIndex: 1100 }}>
          <div className="voice-popup" style={{ maxWidth: '420px', borderRadius: '16px', padding: '24px' }}>
            <button
              className="voice-close"
              onClick={() => setPopup(false)}
            >
              <X size={20} />
            </button>

            <div className="voice-icon" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#7c3aed', padding: '16px', borderRadius: '50%', width: '70px', height: '70px', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mic size={36} />
            </div>

            <h2 style={{ margin: '0 0 6px', fontSize: '20px', fontWeight: '800' }}>AI Voice Search</h2>

            {loading ? (
              <>
                <Loader2 className="spin" size={40} color="#7c3aed" style={{ margin: '16px auto 10px' }} />
                <h3 style={{ fontSize: '16px', margin: '6px 0', color: '#1e1b4b' }}>Listening for your voice...</h3>
                <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Please speak your product name (e.g. iPhone, Thar, Rolex, AC)</p>
              </>
            ) : (
              <>
                <Search size={32} color="#2563eb" style={{ margin: '12px auto 6px' }} />
                
                {voiceSource && (
                  <span style={{ fontSize: '11px', color: '#7c3aed', background: '#f5f3ff', padding: '3px 10px', borderRadius: '12px', fontWeight: '600', marginBottom: '8px', display: 'inline-block' }}>
                    ✨ {voiceSource}
                  </span>
                )}

                <div className="voice-result" style={{ background: '#f8fafc', border: '1.5px solid #0f172a', padding: '12px', borderRadius: '8px', fontSize: '15px', fontWeight: '700', color: '#0f172a', margin: '10px 0' }}>
                  {voiceText || "Say or select product name below..."}
                </div>

                {/* Popular Spoken Product Tag Quick Selectors */}
                <div style={{ marginTop: '12px', textAlign: 'left' }}>
                  <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '600', display: 'block', marginBottom: '6px' }}>
                    Quick Spoken Keywords:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {['iPhone 16', 'Mahindra Thar', 'Rolex Watch', 'MacBook Pro', 'Cricket Bat', 'Teak Bed'].map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleSelectSuggestedKeyword(tag)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '14px',
                          fontSize: '11px',
                          fontWeight: '600',
                          border: '1px solid #cbd5e1',
                          background: '#fff',
                          color: '#334155',
                          cursor: 'pointer'
                        }}
                      >
                        🗣️ {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="primary"
                  onClick={() => setPopup(false)}
                  style={{ width: '100%', marginTop: '16px', borderRadius: '8px' }}
                >
                  Apply Search Query
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}