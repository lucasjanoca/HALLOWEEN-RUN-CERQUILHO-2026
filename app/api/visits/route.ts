import { NextResponse } from 'next/server';
import { getDb } from '../../../db';
import { ensureDatabase } from '../../../db/ensure';
import { visits } from '../../../db/schema';

function shortText(value: unknown, limit: number) {
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

function detectDevice(userAgent: string): 'mobile' | 'desktop' | 'tablet' | 'unknown' {
  if (!userAgent) return 'unknown';
  if (/ipad|tablet/i.test(userAgent)) return 'tablet';
  if (/mobile|android|iphone/i.test(userAgent)) return 'mobile';
  return 'desktop';
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const sessionId = shortText(body.sessionId, 128);
    const path = shortText(body.path, 160);
    if (sessionId.length < 8 || !path.startsWith('/')) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    await ensureDatabase();
    const db = getDb();
    await db.insert(visits).values({
      id: crypto.randomUUID(),
      sessionId,
      path,
      referrer: shortText(body.referrer, 320) || null,
      device: detectDevice(request.headers.get('user-agent') ?? ''),
      utmSource: shortText(body.utmSource, 100) || null,
      utmMedium: shortText(body.utmMedium, 100) || null,
      utmCampaign: shortText(body.utmCampaign, 120) || null,
      createdAt: new Date(),
    }).onConflictDoNothing();

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
