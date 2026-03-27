// app/api/sessions/start/route.ts
import db from '@/lib/db';

export async function POST() {
  const result = (db as any)
    .prepare("INSERT INTO sessions (status) VALUES ('active')")
    .run();
  return Response.json({ session_id: result.lastInsertRowid });
}
