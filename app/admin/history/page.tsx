'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronDown, ChevronRight, Download } from 'lucide-react';

interface Message {
  id: number;
  session_id: number;
  created_at: string;
  translated_text: string;
  raw_signs: string;
  confidence_avg: number | null;
  is_shortcut: number;
}

interface Session {
  id: number;
  started_at: string;
  ended_at: string | null;
  status: string;
}

export default function HistoryPage() {
  const [sessions,  setSessions]  = useState<Session[]>([]);
  const [total,     setTotal]     = useState(0);
  const [page,      setPage]      = useState(1);
  const [expanded,  setExpanded]  = useState<Record<number, Message[]>>({});
  const [loading,   setLoading]   = useState(true);
  const limit = 15;

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    const res  = await fetch(`/api/sessions?page=${page}&limit=${limit}`);
    const data = await res.json();
    setSessions(data.sessions);
    setTotal(data.total);
    setLoading(false);
  }, [page]);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const toggleSession = async (id: number) => {
    if (expanded[id]) {
      const { [id]: _, ...rest } = expanded;
      setExpanded(rest);
      return;
    }
    const res  = await fetch(`/api/sessions/${id}/messages`);
    const data = await res.json();
    setExpanded(prev => ({ ...prev, [id]: data.messages }));
  };

  const exportCSV = () => {
    const rows: string[][] = [
      ['Session ID', 'Started At', 'Status', 'Message ID', 'Created At', 'Text', 'Is Shortcut', 'Confidence'],
    ];
    for (const s of sessions) {
      const msgs = expanded[s.id] || [];
      if (msgs.length === 0) {
        rows.push([String(s.id), s.started_at, s.status, '', '', '', '', '']);
      } else {
        for (const m of msgs) {
          rows.push([String(s.id), s.started_at, s.status, String(m.id), m.created_at, m.translated_text, m.is_shortcut ? 'Yes' : 'No', String(m.confidence_avg ?? '')]);
        }
      }
    }
    const csv  = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `signspeak-history-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="page-admin" style={{ minHeight: '100vh' }}>
      <nav style={{ background: 'var(--background)', borderBottom: '2px solid var(--border)', padding: '0 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', height: '64px' }}>
        <Link href="/admin">
          <button aria-label="Back to dashboard" style={{ background: 'none', border: '2px solid var(--border)', cursor: 'pointer', color: 'var(--foreground)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', minHeight: 'auto', textTransform: 'uppercase', fontWeight: 700, padding: '0.5rem 0.75rem' }}>
            <ArrowLeft size={16} /> Dashboard
          </button>
        </Link>
        <h1 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--foreground)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Session History</h1>
        <button onClick={exportCSV} className="btn-primary" aria-label="Export CSV" style={{ marginLeft: 'auto', gap: '0.4rem', display: 'flex', alignItems: 'center', padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
          <Download size={14} /> Export CSV
        </button>
      </nav>

      <div style={{ maxWidth: '95vw', margin: '0 auto', padding: '1.5rem' }}>
        <p style={{ color: 'var(--muted-foreground)', fontSize: '0.9rem', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
          {total} session{total !== 1 ? 's' : ''} total
        </p>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted-foreground)' }}>Loading…</div>
        ) : sessions.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted-foreground)' }}>No sessions recorded yet.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {sessions.map(session => (
              <div key={session.id} className="card" style={{ padding: 0, overflow: 'hidden', border: '2px solid var(--border)' }}>
                <button onClick={() => toggleSession(session.id)} aria-label={`Toggle session ${session.id}`}
                  style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', textAlign: 'left', minHeight: 'auto' }}>
                  {expanded[session.id] ? <ChevronDown size={16} color="var(--muted-foreground)" /> : <ChevronRight size={16} color="var(--muted-foreground)" />}
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 700, color: 'var(--foreground)', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Session #{session.id}</span>
                    <span style={{ marginLeft: '1rem', fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                      {new Date(session.started_at).toLocaleString()}
                    </span>
                  </div>
                  <span style={{
                    fontSize: '0.75rem', fontWeight: 700, padding: '0.15rem 0.6rem', border: '2px solid var(--border)',
                    background: session.status === 'active' ? 'var(--accent)' : 'var(--background)',
                    color:      session.status === 'active' ? 'var(--accent-foreground)' : 'var(--foreground)',
                    textTransform: 'uppercase',
                  }}>
                    {session.status}
                  </span>
                </button>

                {expanded[session.id] && (
                  <div style={{ borderTop: '2px solid var(--border)', padding: '0.75rem 1.25rem 1.25rem' }}>
                    {expanded[session.id].length === 0 ? (
                      <p style={{ color: 'var(--muted-foreground)', fontSize: '0.85rem', margin: 0 }}>No messages in this session.</p>
                    ) : (
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                        <thead>
                          <tr style={{ background: 'var(--muted)' }}>
                            <th style={{ padding: '0.5rem', textAlign: 'left', color: 'var(--foreground)', fontWeight: 700, textTransform: 'uppercase' }}>Time</th>
                            <th style={{ padding: '0.5rem', textAlign: 'left', color: 'var(--foreground)', fontWeight: 700, textTransform: 'uppercase' }}>Message</th>
                            <th style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--foreground)', fontWeight: 700, textTransform: 'uppercase' }}>Source</th>
                          </tr>
                        </thead>
                        <tbody>
                          {expanded[session.id].map(msg => (
                            <tr key={msg.id} style={{ borderTop: '1px solid var(--border)' }}>
                              <td style={{ padding: '0.5rem', color: 'var(--muted-foreground)', whiteSpace: 'nowrap' }}>{new Date(msg.created_at).toLocaleTimeString()}</td>
                              <td style={{ padding: '0.5rem', color: 'var(--foreground)' }}>{msg.translated_text}</td>
                              <td style={{ padding: '0.5rem', textAlign: 'center' }}>
                                <span style={{
                                  fontSize: '0.7rem', fontWeight: 700, padding: '0.1rem 0.5rem', border: '2px solid var(--border)',
                                  background: msg.is_shortcut ? 'var(--accent)' : 'var(--background)',
                                  color:      msg.is_shortcut ? 'var(--accent-foreground)'  : 'var(--foreground)',
                                  textTransform: 'uppercase',
                                }}>
                                  {msg.is_shortcut ? 'Shortcut' : 'Signed'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1.5rem' }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', opacity: page === 1 ? 0.4 : 1 }}>Prev</button>
            <span style={{ display: 'flex', alignItems: 'center', fontSize: '0.9rem', color: 'var(--muted-foreground)' }}>{page} / {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-ghost" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', opacity: page === totalPages ? 0.4 : 1 }}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
