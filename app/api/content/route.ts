import { asc, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getDb } from '../../../db';
import { ensureDatabase } from '../../../db/ensure';
import { contentItems } from '../../../db/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureDatabase();
    const rows = await getDb().select().from(contentItems)
      .where(eq(contentItems.isActive, true))
      .orderBy(asc(contentItems.kind), asc(contentItems.position));
    return NextResponse.json({
      banners: rows.filter((item) => item.kind === 'banner'),
      photos: rows.filter((item) => item.kind === 'photo'),
      sponsors: rows.filter((item) => item.kind === 'sponsor'),
    }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ banners: [], photos: [], sponsors: [] }, { status: 500 });
  }
}
