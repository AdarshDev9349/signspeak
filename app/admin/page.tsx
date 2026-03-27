'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { HandMetal, History, Settings, LogOut, Volume2, VolumeX, RotateCcw, Wifi, WifiOff } from 'lucide-react';
import { useRealtimeFeed, type FeedMessage } from '@/hooks/useRealtimeFeed';
import { useSpeech } from '@/hooks/useSpeech';

export default function AdminDashboard() {
  const { messages, latest, clearLog } = useRealtimeFeed();
  const { speak, replay, speaking, settings } = useSpeech();
  const [connected, setConnected] = useState(false);
  const [banner,    setBanner]    = useState(false);
  const prevLatestId = useRef<number | null>(null);
  const audioCtxRef  = useRef<AudioContext | null>(null);

  // Track socket connection status via ping
  useEffect(() => {
    const t = setInterval(async () => {
      try {
        await fetch('/api/sessions?limit=1');
        setConnected(true);
      } catch {
        setConnected(false);
      }
    }, 3000);
    setConnected(true);
    return () => clearInterval(t);
  }, []);

  // Auto-TTS and banner flash on new message
  useEffect(() => {
    if (!latest) return;
    if (latest.id === prevLatestId.current) return;
    prevLatestId.current = latest.id;

    setBanner(true);
    setTimeout(() => setBanner(false), 1800);

    if (settings.autoPlay !== false) {
      // Short chime
      try {
        const ctx = new AudioContext();
        audioCtxRef.current = ctx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
        setTimeout(() => speak(latest.translated_text), 500);
      } catch {
        speak(latest.translated_text);
      }
    }
  }, [latest, speak, settings.autoPlay]);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  };

  return (
    <div className="page-admin" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

      {/* ── Top Banner (new message flash) ── */}
      {banner && (
        <div style={{ background: 'var(--accent)', color: 'var(--accent-foreground)', textAlign: 'center', padding: '0.5rem', fontSize: '0.9rem', fontWeight: 700, animation: 'slideIn 0.3s ease-out', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          📩 New message received!
        </div>
      )}

      {/* ── Admin Nav ── */}
      <nav style={{ background: 'var(--background)', borderBottom: '2px solid var(--border)', padding: '0 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', height: '64px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <HandMetal size={22} color="var(--accent)" />
          <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--foreground)', textTransform: 'uppercase', letterSpacing: '-0.02em' }}>SignSpeak</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', marginLeft: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Admin</span>
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: connected ? 'var(--accent)' : '#DC3545', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
            {connected ? <Wifi size={14} /> : <WifiOff size={14} />}
            {connected ? 'Live' : 'Offline'}
          </span>
          <Link href="/admin/history">
            <button aria-label="History" style={{ background: 'none', border: '2px solid var(--border)', cursor: 'pointer', color: 'var(--foreground)', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', padding: '0.5rem 0.75rem', minHeight: 'auto', textTransform: 'uppercase', fontWeight: 700 }} onMouseOver={e => (e.currentTarget.style.background = 'var(--accent)')} onMouseOut={e => (e.currentTarget.style.background = 'none')}>
              <History size={16} /> History
            </button>
          </Link>
          <Link href="/admin/settings">
            <button aria-label="Settings" style={{ background: 'none', border: '2px solid var(--border)', cursor: 'pointer', color: 'var(--foreground)', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', padding: '0.5rem 0.75rem', minHeight: 'auto', textTransform: 'uppercase', fontWeight: 700 }} onMouseOver={e => (e.currentTarget.style.background = 'var(--accent)')} onMouseOut={e => (e.currentTarget.style.background = 'none')}>
              <Settings size={16} /> Settings
            </button>
          </Link>
          <button onClick={handleLogout} aria-label="Logout" style={{ background: 'none', border: '2px solid var(--border)', cursor: 'pointer', color: 'var(--foreground)', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', padding: '0.5rem 0.75rem', minHeight: 'auto', textTransform: 'uppercase', fontWeight: 700 }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      {/* ── Main Content ── */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '1.5rem', padding: '1.5rem', maxWidth: '95vw', margin: '0 auto', width: '100%' }}>

        {/* ── Live Feed Card ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card" style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: 'var(--foreground)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Live Translation Feed</h2>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {speaking && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--accent)', animation: 'pulse 1.5s infinite', textTransform: 'uppercase', fontWeight: 700 }}>
                    <Volume2 size={14} /> Speaking…
                  </span>
                )}
                <button onClick={replay} aria-label="Replay last message" title="Replay last message" style={{ background: 'transparent', border: '2px solid var(--border)', padding: '0.4rem 0.6rem', cursor: 'pointer', color: 'var(--foreground)', display: 'flex', alignItems: 'center', minHeight: 'auto', minWidth: 'auto' }}>
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>

            {/* Latest message display */}
            <div style={{
              minHeight: '140px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: latest ? 'var(--muted)' : 'var(--background)',
              border: `2px solid ${latest ? 'var(--accent)' : 'var(--border)'}`,
              padding: '2rem',
              marginBottom: '1rem',
              transition: 'all 0.3s',
            }}>
              {latest ? (
                <>
                  <p className="feed-text" style={{ textAlign: 'center', color: 'var(--foreground)', margin: '0 0 0.75rem', textTransform: 'uppercase' }}>
                    {latest.translated_text}
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
                      {new Date(latest.created_at).toLocaleTimeString()}
                    </span>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '0.1rem 0.5rem',
                      border: '2px solid var(--border)',
                      background: latest.is_shortcut ? 'var(--accent)' : 'var(--background)',
                      color:      latest.is_shortcut ? 'var(--accent-foreground)'  : 'var(--foreground)',
                      textTransform: 'uppercase',
                    }}>
                      {latest.is_shortcut ? 'Shortcut' : 'Signed'}
                    </span>
                  </div>
                </>
              ) : (
                <p style={{ color: 'var(--muted-foreground)', margin: 0, textAlign: 'center', fontSize: '1rem' }}>
                  Waiting for customer messages…<br />
                  <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>Open <code>/user</code> in another tab to test</span>
                </p>
              )}
            </div>

            {/* TTS controls */}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button onClick={replay} className="btn-primary" aria-label="Replay message" style={{ gap: '0.5rem', display: 'flex', alignItems: 'center' }}>
                {speaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
                {speaking ? 'Playing…' : 'Replay'}
              </button>
            </div>
          </div>
        </div>

        {/* ── Session Log ── */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', maxHeight: '75vh' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: 'var(--foreground)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Session Log</h2>
            <button onClick={clearLog} aria-label="Clear session log" style={{ background: 'none', border: '2px solid var(--border)', cursor: 'pointer', color: 'var(--muted-foreground)', fontSize: '0.8rem', padding: '0.25rem 0.5rem', minHeight: 'auto', minWidth: 'auto', textTransform: 'uppercase', fontWeight: 700 }}>
              Clear
            </button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {messages.length === 0 ? (
              <p style={{ color: 'var(--muted-foreground)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem 0', margin: 0 }}>No messages yet this session</p>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className="log-entry">
                  <div style={{ flexShrink: 0 }}>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '0.1rem 0.4rem',
                      border: '2px solid var(--border)',
                      background: msg.is_shortcut ? 'var(--accent)' : 'var(--background)',
                      color:      msg.is_shortcut ? 'var(--accent-foreground)'  : 'var(--foreground)',
                    }}>
                      {msg.is_shortcut ? 'SC' : 'SG'}
                    </span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 500, wordBreak: 'break-word' }}>{msg.translated_text}</p>
                    <p style={{ margin: '0.15rem 0 0', color: 'var(--muted-foreground)', fontSize: '0.75rem' }}>
                      {new Date(msg.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  <button onClick={() => speak(msg.translated_text)} aria-label={`Speak: ${msg.translated_text}`} style={{ background: 'none', border: '2px solid var(--border)', cursor: 'pointer', color: 'var(--foreground)', flexShrink: 0, minHeight: 'auto', minWidth: 'auto', padding: '0.25rem' }}>
                    <Volume2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @media (max-width: 640px) {
          div[style*="grid-template-columns: minmax(0, 2fr)"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
