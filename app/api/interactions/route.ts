import { NextResponse } from 'next/server';
import { getDb } from '../../../db';
import { ensureDatabase } from '../../../db/ensure';
import { experienceEvents } from '../../../db/schema';

const ALLOWED_EVENTS = new Set([
  'sound', 'share', 'planner', 'ar', 'game', 'pass', 'install',
  'banner_view', 'highlight_banner', 'highlight_cta', 'partner', 'gallery',
  'regulation',
]);

function shortText(value: unknown, limit: number) {
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const sessionId = shortText(body.sessionId, 128);
    const eventType = shortText(body.eventType, 32);
    const metadata = shortText(body.metadata, 220);
    if (sessionId.length < 8 || !ALLOWED_EVENTS.has(eventType)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    await ensureDatabase();
    await getDb().insert(experienceEvents).values({
      id: crypto.randomUUID(),
      sessionId,
      eventType,
      metadata: metadata || null,
      createdAt: new Date(),
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
