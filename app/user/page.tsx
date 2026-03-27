'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Video, VideoOff, Send, Trash2, Delete, Mic } from 'lucide-react';
import { useSignDetection } from '@/hooks/useSignDetection';

const SHORTCUTS = [
  'I need help',
  'How much does this cost?',
  'Where is this item?',
  'Please call the manager',
  'Thank you',
  'Bill please',
];

const HOLD_MS  = 1000;   // hold letter for 1s to accept
const SPACE_MS = 1500;   // pause 1.5s to add space

export default function UserPage() {
  const videoRef   = useRef<HTMLVideoElement>(null);
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const streamRef  = useRef<MediaStream | null>(null);

  const [active,   setActive]   = useState(false);
  const [sentence, setSentence] = useState('');
  const [sent,     setSent]     = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [cameraErr, setCameraErr] = useState('');

  // Sign detection hook
  const { detected, loading } = useSignDetection(videoRef, canvasRef, active);

  // ── Letter-hold & space logic ──
  const holdRef     = useRef<{ letter: string; start: number } | null>(null);
  const lastAccept  = useRef<number>(0);
  const spaceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [flashLetter, setFlashLetter] = useState(false);

  useEffect(() => {
    if (!detected || !active) return;

    const now = Date.now();
    const cur = detected.letter;

    // Reset space timer
    if (spaceTimerRef.current) clearTimeout(spaceTimerRef.current);
    spaceTimerRef.current = setTimeout(() => {
      setSentence(s => (s.endsWith(' ') ? s : s + ' '));
    }, SPACE_MS);

    if (!holdRef.current || holdRef.current.letter !== cur) {
      holdRef.current = { letter: cur, start: now };
      return;
    }

    const held = now - holdRef.current.start;
    if (held >= HOLD_MS && now - lastAccept.current > HOLD_MS) {
      lastAccept.current = now;
      holdRef.current = null;
      setSentence(s => s + cur);
      setFlashLetter(true);
      setTimeout(() => setFlashLetter(false), 600);
    }
  }, [detected, active]);

  // ── Start / Stop camera ──
  const startCamera = useCallback(async () => {
    setCameraErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setActive(true);
    } catch {
      setCameraErr('Camera access denied. Please allow camera permission and try again.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    setActive(false);
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
  }, []);

  // ── Create session on mount ──
  useEffect(() => {
    fetch('/api/sessions/start', { method: 'POST' })
      .then(r => r.json())
      .then(d => setSessionId(d.session_id))
      .catch(console.error);
  }, []);

  // Cleanup on unmount
  useEffect(() => () => { stopCamera(); }, [stopCamera]);

  // ── Send message ──
  const sendMessage = useCallback(async (text: string, isShortcut = false) => {
    if (!text.trim()) return;
    await fetch('/api/sign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id:     sessionId ?? 1,
        translated_text: text.trim(),
        raw_signs:      [],
        confidence_avg: null,
        is_shortcut:    isShortcut,
      }),
    });
    setSent(true);
    setSentence('');
    setTimeout(() => setSent(false), 2000);
  }, [sessionId]);

  const confidenceColor = (conf: number) => {
    const pct = (conf / 10) * 100;
    if (pct >= 80) return '#198754';
    if (pct >= 60) return '#FFC107';
    return 'transparent';
  };

  return (
    <div className="page-user user-shell" style={{ display: 'flex', flexDirection: 'column', height: '100dvh', overflow: 'hidden' }}>

      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', borderBottom: '2px solid var(--border)', flexShrink: 0 }}>
        <Link href="/">
          <button aria-label="Go back" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.9rem', textTransform: 'uppercase', fontWeight: 700 }}>
            <ArrowLeft size={18} />
          </button>
        </Link>
        <span style={{ color: 'var(--foreground)', fontWeight: 700, fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '-0.02em' }}>SIGNSPEAK</span>
        <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Kiosk Mode — Customer</span>
      </header>

      <div className="user-main-grid" style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '0.75rem', padding: '0.75rem', maxWidth: '95vw', margin: '0 auto', width: '100%', overflow: 'hidden' }}>

        {/* ── Camera Panel ── */}
        <div className="user-left-col" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minHeight: 0, overflow: 'hidden' }}>

          {/* Camera view */}
          <div className="camera-wrap" style={{ position: 'relative', background: 'var(--background)', overflow: 'hidden', border: '2px solid var(--border)', flex: '1 1 auto', minHeight: '260px', width: 'min(100%, calc(52vh * 1.3333))', maxWidth: '100%', maxHeight: '52vh', aspectRatio: '4 / 3', alignSelf: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <video
              ref={videoRef}
              muted
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: active ? 'block' : 'none', transform: 'scaleX(-1)' }}
            />
            <canvas
              ref={canvasRef}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transform: 'scaleX(-1)', pointerEvents: 'none' }}
            />

            {/* Not active state */}
            {!active && !cameraErr && (
              <div style={{ textAlign: 'center', color: 'var(--muted-foreground)' }}>
                <Video size={48} style={{ margin: '0 auto 1rem', display: 'block' }} />
                <p style={{ margin: 0, fontSize: '1rem', textTransform: 'uppercase', fontWeight: 700 }}>Camera is off</p>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: 'var(--muted-foreground)' }}>Click &quot;Start Camera&quot; to begin signing</p>
              </div>
            )}

            {cameraErr && (
              <div style={{ textAlign: 'center', color: '#DC3545', padding: '1rem' }}>
                <p style={{ margin: 0, fontWeight: 600 }}>Camera Error</p>
                <p style={{ margin: '0.5rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>{cameraErr}</p>
              </div>
            )}

            {/* Loading overlay */}
            {loading && active && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.8)', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ width: '3rem', height: '3rem', border: '3px solid #334155', borderTopColor: '#0D6EFD', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.9rem' }}>Loading ML models…</p>
              </div>
            )}

            {/* Detected letter overlay */}
            {detected && !loading && (
              <div
                className={flashLetter ? 'animate-pulse-once' : ''}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  width: '5rem',
                  height: '5rem',
                  background: 'rgba(26,43,83,0.9)',
                  border: `2px solid ${confidenceColor(detected.confidence)}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: confidenceColor(detected.confidence) === 'transparent' ? '#475569' : confidenceColor(detected.confidence),
                }}
              >
                <span className="sign-letter" style={{ fontSize: '2.5rem', color: 'inherit' }}>{detected.letter}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)' }}>{Math.round((detected.confidence / 10) * 100)}%</span>
              </div>
            )}
          </div>

          {/* Camera controls */}
          <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
            {!active ? (
              <button className="btn-primary" onClick={startCamera} aria-label="Start camera" style={{ flex: 1, gap: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '2.75rem' }}>
                <Video size={18} /> Start Camera
              </button>
            ) : (
              <button onClick={stopCamera} aria-label="Stop camera" style={{ flex: 1, background: 'transparent', color: 'var(--foreground)', border: '2px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontWeight: 700, minHeight: '2.75rem', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '-0.02em' }}>
                <VideoOff size={18} /> Stop Camera
              </button>
            )}
          </div>

          {/* Sentence builder */}
          <div className="sentence-card" style={{ background: 'var(--background)', padding: '0.9rem', border: sent ? '2px solid var(--accent)' : '2px solid var(--border)', transition: 'border-color 0.3s', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ color: 'var(--muted-foreground)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>Current Sentence</span>
              {sent && <span style={{ color: 'var(--accent)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase' }}>✓ Sent!</span>}
            </div>
            <p style={{ color: 'var(--foreground)', fontSize: '1.25rem', fontWeight: 700, minHeight: '1.8rem', margin: '0 0 0.75rem', wordBreak: 'break-word', letterSpacing: '0.01em', lineHeight: 1.1 }}>
              {sentence || <span style={{ color: 'var(--muted-foreground)', fontWeight: 500, fontSize: '1rem' }}>Start signing to build a sentence…</span>}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn-primary" onClick={() => sendMessage(sentence)} disabled={!sentence.trim()} aria-label="Send message" style={{ flex: 1, gap: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: sentence.trim() ? 1 : 0.4 }}>
                <Send size={16} /> Send Message
              </button>
              <button onClick={() => setSentence(s => s.slice(0, -1))} aria-label="Backspace" style={{ background: 'transparent', border: '2px solid var(--border)', padding: '0.75rem', cursor: 'pointer', color: 'var(--muted-foreground)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Delete size={18} />
              </button>
              <button onClick={() => setSentence('')} aria-label="Clear sentence" style={{ background: 'transparent', border: '2px solid var(--border)', padding: '0.75rem', cursor: 'pointer', color: 'var(--muted-foreground)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* ── Shortcuts Panel ── */}
        <div className="user-right-col" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minHeight: 0 }}>
          <div className="shortcuts-card" style={{ background: 'var(--background)', padding: '0.9rem', border: '2px solid var(--border)', overflow: 'auto' }}>
            <h2 style={{ color: 'var(--muted-foreground)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, margin: '0 0 1rem' }}>
              Quick Phrases
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {SHORTCUTS.map((phrase) => (
                <button
                  key={phrase}
                  className="btn-shortcut"
                  onClick={() => sendMessage(phrase, true)}
                  aria-label={`Send: ${phrase}`}
                  style={{ textAlign: 'left', minHeight: '44px', padding: '0.55rem 0.75rem', fontSize: '0.85rem' }}
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div className="tips-card" style={{ background: 'var(--background)', padding: '0.9rem', border: '2px solid var(--border)', flexShrink: 0 }}>
            <h2 style={{ color: 'var(--muted-foreground)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, margin: '0 0 0.75rem' }}>
              Tips
            </h2>
            <ul style={{ margin: 0, padding: '0 0 0 1rem', color: 'var(--muted-foreground)', fontSize: '0.85rem', lineHeight: 1.5 }}>
              <li>Hold each sign for <strong style={{ color: 'var(--foreground)' }}>1 second</strong> to accept</li>
              <li>Pause <strong style={{ color: 'var(--foreground)' }}>1.5 seconds</strong> to add a space</li>
              <li>Green border = high confidence</li>
              <li>Ensure good lighting on your hands</li>
            </ul>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (min-width: 1024px) {
          .user-main-grid {
            height: 100%;
            align-items: stretch;
          }
          .user-left-col,
          .user-right-col {
            height: 100%;
          }
          .camera-wrap {
            min-height: 320px;
            max-height: 52vh;
            width: min(100%, calc(52vh * 1.3333));
            aspect-ratio: 4 / 3;
          }
          .shortcuts-card {
            flex: 1;
            min-height: 0;
          }
        }
        @media (max-width: 1023px) {
          .user-shell {
            height: auto !important;
            min-height: 100dvh;
            overflow: auto !important;
          }
          .user-main-grid {
            overflow: visible !important;
          }
        }
        @media (max-width: 640px) {
          div[style*="grid-template-columns"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
