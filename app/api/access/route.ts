import { env } from 'cloudflare:workers';

const ACCESS_COOKIE = 'plexo_run_access';
const COOKIE_MAX_AGE = 60 * 60 * 12;

async function accessToken(password: string) {
  const value = new TextEncoder().encode(`plexo-halloween-run-2026:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', value);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function readCookie(request: Request, name: string) {
  const cookie = request.headers.get('cookie') ?? '';
  return cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1) ?? '';
}

function json(body: unknown, status = 200, headers?: HeadersInit) {
  return Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });
}

export async function GET(request: Request) {
  const password = (env.SITE_ACCESS_PASSWORD ?? '').trim();
  if (!password) return json({ unlocked: false }, 503);
  const expected = await accessToken(password);
  return json({ unlocked: readCookie(request, ACCESS_COOKIE) === expected });
}

export async function POST(request: Request) {
  const expectedPassword = (env.SITE_ACCESS_PASSWORD ?? '').trim();
  if (!expectedPassword) return json({ error: 'Acesso temporariamente indisponível.' }, 503);

  const body = await request.json().catch(() => ({})) as { password?: string };
  if ((body.password ?? '').trim() !== expectedPassword) return json({ error: 'Senha incorreta. Tente novamente.' }, 401);

  const token = await accessToken(expectedPassword);
  return json(
    { unlocked: true },
    200,
    { 'set-cookie': `${ACCESS_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${COOKIE_MAX_AGE}` },
  );
}
