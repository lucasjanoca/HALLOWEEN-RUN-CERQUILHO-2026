import { count, countDistinct, gte } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getDb } from '../../../db';
import { ensureDatabase } from '../../../db/ensure';
import { outboundClicks, registrations, visits } from '../../../db/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureDatabase();
    const db = getDb();
    const activeSince = new Date(Date.now() - 15 * 60 * 1000);
    const [[registrationCount], [visitorCount], [activeCount], [checkoutCount]] = await Promise.all([
      db.select({ total: count(registrations.id) }).from(registrations),
      db.select({ total: countDistinct(visits.sessionId) }).from(visits),
      db.select({ total: countDistinct(visits.sessionId) }).from(visits).where(gte(visits.createdAt, activeSince)),
      db.select({ total: count(outboundClicks.id) }).from(outboundClicks),
    ]);

    return NextResponse.json({
      registrations: registrationCount?.total ?? 0,
      visitors: visitorCount?.total ?? 0,
      active: activeCount?.total ?? 0,
      checkouts: checkoutCount?.total ?? 0,
      updatedAt: Date.now(),
    }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ registrations: 0, visitors: 0, active: 0, checkouts: 0, updatedAt: Date.now() });
  }
}
