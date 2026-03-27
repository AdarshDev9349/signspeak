// app/api/admin/login/route.ts
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  const { password } = await request.json();

  // For the local prototype, use a fixed admin password.
  // This avoids any issues with env loading or hashing.
  const valid = (password ?? '').trim() === 'admin123';

  if (!valid) {
    return Response.json({ error: 'Invalid password' }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set('admin_session', 'authenticated', {
    httpOnly: true,
    maxAge:   60 * 60 * 8,   // 8 hours
    path:     '/',
  });
  return Response.json({ success: true });
}
