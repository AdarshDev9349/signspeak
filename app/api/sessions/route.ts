// app/api/sessions/route.ts
import db from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page   = parseInt(searchParams.get('page')  || '1');
  const limit  = parseInt(searchParams.get('limit') || '20');
  const offset = (page - 1) * limit;

  const sessions = (db as any)
    .prepare('SELECT * FROM sessions ORDER BY started_at DESC LIMIT ? OFFSET ?')
    .all(limit, offset);

  const { total } = (db as any)
    .prepare('SELECT COUNT(*) as total FROM sessions')
    .get() as { total: number };

  return Response.json({ sessions, total });
}
