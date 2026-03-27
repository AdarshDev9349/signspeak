'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff, HandMetal } from 'lucide-react';

export default function AdminLoginPage() {
  const [password, setPassword]   = useState('');
  const [showPw,   setShowPw]     = useState(false);
  const [error,    setError]      = useState('');
  const [loading,  setLoading]    = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push('/admin');
      } else {
        setError(data.error || 'Invalid password');
      }
    } catch {
      setError('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-admin" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1.5rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: '520px', border: '2px solid var(--border)', background: 'var(--background)' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', background: 'var(--accent)', padding: '0.75rem', marginBottom: '1rem', border: '2px solid var(--accent)' }}>
            <HandMetal size={32} color="#000" />
          </div>
          <h1 style={{ fontSize: 'clamp(2.5rem,8vw,6rem)', fontWeight: 700, color: 'var(--foreground)', margin: 0, textTransform: 'uppercase', letterSpacing: '-0.04em', lineHeight: 0.85 }}>
            SIGNSPEAK ADMIN
          </h1>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '1.1rem', margin: '0.75rem 0 0', textAlign: 'left' }}>Sign in to access the live translation desk.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Admin Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-foreground)' }} />
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter admin password"
                required
                style={{
                  width: '100%',
                  height: '96px',
                  padding: '0 2.75rem 0 2.5rem',
                  border: 'none',
                  borderBottom: `2px solid ${error ? '#DC3545' : 'var(--border)'}`,
                  fontSize: '2rem',
                  textTransform: 'uppercase',
                  letterSpacing: '-0.03em',
                  fontWeight: 700,
                  outline: 'none',
                  boxSizing: 'border-box',
                  color: 'var(--foreground)',
                  background: 'transparent',
                  transition: 'border-color 0.15s',
                }}
                onFocus={e => { e.target.style.borderBottomColor = 'var(--accent)'; }}
                onBlur={e => { e.target.style.borderBottomColor = error ? '#DC3545' : 'var(--border)'; }}
              />
              <button type="button" onClick={() => setShowPw(v => !v)} aria-label="Toggle password visibility"
                style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', padding: 0, minHeight: 'auto', minWidth: 'auto' }}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {error && <p style={{ color: '#DC3545', fontSize: '0.8rem', margin: '0.4rem 0 0' }}>{error}</p>}
          </div>

          <button type="submit" className="btn-primary" disabled={loading} aria-label="Sign in"
            style={{ width: '100%', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'left', fontSize: '0.9rem', color: 'var(--muted-foreground)', marginTop: '1.5rem', marginBottom: 0 }}>
          Default password: <code style={{ fontFamily: 'var(--font-space-grotesk)', background: 'var(--muted)', border: '1px solid var(--border)', padding: '0.1rem 0.4rem' }}>admin123</code>
        </p>
      </div>
    </div>
  );
}
