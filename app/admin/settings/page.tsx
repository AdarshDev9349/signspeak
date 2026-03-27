'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useSpeech } from '@/hooks/useSpeech';

export default function SettingsPage() {
  const { voices, settings, saveSettings, speak } = useSpeech();
  const [confidenceThreshold, setConfidenceThreshold] = useState(80);

  // Load confidence threshold from localStorage
  useEffect(() => {
    const val = parseInt(localStorage.getItem('signspeak_confidence') || '80');
    setConfidenceThreshold(val);
  }, []);

  const setConfidence = (val: number) => {
    setConfidenceThreshold(val);
    localStorage.setItem('signspeak_confidence', String(val));
  };

  return (
    <div className="page-admin" style={{ minHeight: '100vh' }}>
      <nav style={{ background: 'var(--background)', borderBottom: '2px solid var(--border)', padding: '0 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', height: '64px' }}>
        <Link href="/admin">
          <button aria-label="Back to dashboard" style={{ background: 'none', border: '2px solid var(--border)', cursor: 'pointer', color: 'var(--foreground)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', minHeight: 'auto', textTransform: 'uppercase', fontWeight: 700, padding: '0.5rem 0.75rem' }}>
            <ArrowLeft size={16} /> Dashboard
          </button>
        </Link>
        <h1 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--foreground)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Settings</h1>
      </nav>

      <div style={{ maxWidth: '95vw', margin: '0 auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

        {/* Auto-TTS Toggle */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--foreground)', margin: '0 0 1rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Text-to-Speech</h2>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <p style={{ margin: 0, fontWeight: 700, color: 'var(--foreground)', fontSize: '0.95rem', textTransform: 'uppercase' }}>Auto-play TTS</p>
              <p style={{ margin: '0.25rem 0 0', color: 'var(--muted-foreground)', fontSize: '0.95rem' }}>Automatically speak new messages aloud</p>
            </div>
            <button
              role="switch"
              aria-checked={settings.autoPlay !== false}
              onClick={() => saveSettings({ autoPlay: !settings.autoPlay })}
              style={{
                width: '48px',
                height: '26px',
                background: settings.autoPlay !== false ? 'var(--accent)' : 'var(--muted)',
                border: '2px solid var(--border)',
                cursor: 'pointer',
                position: 'relative',
                transition: 'background 0.2s',
                minWidth: 'auto',
                minHeight: 'auto',
              }}
            >
              <span style={{
                position: 'absolute',
                top: '3px',
                left: settings.autoPlay !== false ? '25px' : '3px',
                width: '20px',
                height: '20px',
                background: settings.autoPlay !== false ? 'var(--accent-foreground)' : 'var(--foreground)',
                transition: 'left 0.2s',
              }} />
            </button>
          </div>

          {/* Speech Rate */}
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label style={{ fontWeight: 700, color: 'var(--foreground)', fontSize: '0.95rem', textTransform: 'uppercase' }}>Speech Rate</label>
              <span style={{ color: 'var(--muted-foreground)', fontSize: '0.9rem' }}>{settings.rate ?? 1}×</span>
            </div>
            <input
              type="range" min={0.5} max={2} step={0.1}
              value={settings.rate ?? 1}
              onChange={e => saveSettings({ rate: parseFloat(e.target.value) })}
              aria-label="Speech rate"
              style={{ width: '100%' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>
              <span>0.5× Slow</span>
              <span>2× Fast</span>
            </div>
          </div>

          {/* Voice Selector */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontWeight: 700, color: 'var(--foreground)', fontSize: '0.95rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
              Voice
            </label>
            <select
              value={settings.voiceURI ?? ''}
              onChange={e => saveSettings({ voiceURI: e.target.value })}
              aria-label="Select voice"
              style={{ width: '100%', padding: '0.6rem 0.75rem', border: '2px solid var(--border)', fontSize: '0.9rem', color: 'var(--foreground)', background: 'var(--background)' }}
            >
              <option value="">Default voice</option>
              {voices.map(v => (
                <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>
              ))}
            </select>
          </div>

          {/* Test TTS */}
          <button className="btn-ghost" onClick={() => speak('Hello! SignSpeak is working correctly.')} aria-label="Test speech">
            Test Speech
          </button>
        </div>

        {/* Confidence Threshold */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--foreground)', margin: '0 0 1rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Detection</h2>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label style={{ fontWeight: 700, color: 'var(--foreground)', fontSize: '0.95rem', textTransform: 'uppercase' }}>Confidence Threshold</label>
              <span style={{ color: 'var(--muted-foreground)', fontSize: '0.9rem' }}>{confidenceThreshold}%</span>
            </div>
            <input
              type="range" min={60} max={95} step={5}
              value={confidenceThreshold}
              onChange={e => setConfidence(parseInt(e.target.value))}
              aria-label="Confidence threshold"
              style={{ width: '100%' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>
              <span>60% Loose</span>
              <span>95% Strict</span>
            </div>
            <p style={{ color: 'var(--muted-foreground)', fontSize: '0.95rem', margin: '0.75rem 0 0' }}>
              Signs detected below this confidence level will be ignored. Lower = more sensitive but less accurate.
            </p>
          </div>
        </div>

        {/* About */}
        <div className="card" style={{ background: 'var(--muted)' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--foreground)', margin: '0 0 0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>About</h2>
          <p style={{ color: 'var(--foreground)', fontSize: '0.95rem', margin: 0, lineHeight: 1.6 }}>
            <strong>SignSpeak v2.0</strong> · College Prototype<br />
            Stack: Next.js · Socket.io · SQLite · MediaPipe · fingerpose<br />
            Team: Akhila · Aswathi · Darshini · Nandana · Arathy<br />
            Guide: Mrs. Anupama Sathyan
          </p>
        </div>
      </div>
    </div>
  );
}
