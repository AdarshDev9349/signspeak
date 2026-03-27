// app/api/sign/route.ts
import db from '@/lib/db';

export async function POST(request: Request) {
  const {
    session_id, translated_text,
    raw_signs, confidence_avg, is_shortcut
  } = await request.json();

  const result = (db as any).prepare(`
    INSERT INTO messages
      (session_id, translated_text, raw_signs, confidence_avg, is_shortcut)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    session_id,
    translated_text,
    JSON.stringify(raw_signs ?? []),
    confidence_avg ?? null,
    is_shortcut ? 1 : 0
  );

  // Push to admin in real time via Socket.io
  (global as any).io?.emit('new_message', {
    id:              result.lastInsertRowid,
    session_id,
    translated_text,
    is_shortcut:     !!is_shortcut,
    created_at:      new Date().toISOString(),
  });

  return Response.json({ success: true, message_id: result.lastInsertRowid });
}
