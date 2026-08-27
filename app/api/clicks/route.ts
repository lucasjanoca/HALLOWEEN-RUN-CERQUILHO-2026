import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getDb } from '../../../db';
import { ensureDatabase } from '../../../db/ensure';
import { outboundClicks, registrations } from '../../../db/schema';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const sessionId = typeof body.sessionId === 'string' ? body.sessionId.slice(0, 128) : '';
    const registrationId = typeof body.registrationId === 'string' ? body.registrationId.slice(0, 80) : null;
    if (sessionId.length < 8) return NextResponse.json({ ok: false }, { status: 400 });

    await ensureDatabase();
    const db = getDb();
    await db.insert(outboundClicks).values({
      id: crypto.randomUUID(),
      sessionId,
      destination: 'ticketsports',
      registrationId,
      createdAt: new Date(),
    });
    if (registrationId) {
      await db.update(registrations).set({ status: 'checkout', updatedAt: new Date() }).where(eq(registrations.id, registrationId));
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
