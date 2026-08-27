import { NextResponse } from 'next/server';
import { getDb } from '../../../db';
import { ensureDatabase } from '../../../db/ensure';
import { registrations } from '../../../db/schema';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, limit: number) {
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = text(body.name, 120);
    const email = text(body.email, 254).toLowerCase();
    const whatsapp = text(body.whatsapp, 24).replace(/\D/g, '');
    const city = text(body.city, 100);
    const modality = body.modality === '3k' ? '3k' : body.modality === '5k' ? '5k' : null;
    const acceptedTerms = body.acceptedTerms === true;

    if (name.length < 3 || !EMAIL_PATTERN.test(email) || whatsapp.length < 10 || !city || !modality || !acceptedTerms) {
      return NextResponse.json({ ok: false, message: 'Revise os campos obrigatórios.' }, { status: 400 });
    }

    await ensureDatabase();
    const now = new Date();
    const id = crypto.randomUUID();
    const db = getDb();
    const [record] = await db.insert(registrations).values({
      id,
      name,
      email,
      whatsapp,
      city,
      modality,
      team: text(body.team, 120) || null,
      shirtSize: ['PP', 'P', 'M', 'G', 'GG', 'XGG'].includes(body.shirtSize) ? body.shirtSize : null,
      costumeContest: body.costumeContest === true,
      acceptedTerms,
      status: 'lead',
      source: 'site',
      utmSource: text(body.utmSource, 100) || null,
      utmMedium: text(body.utmMedium, 100) || null,
      utmCampaign: text(body.utmCampaign, 120) || null,
      createdAt: now,
      updatedAt: now,
    }).onConflictDoUpdate({
      target: registrations.email,
      set: {
        name,
        whatsapp,
        city,
        modality,
        team: text(body.team, 120) || null,
        shirtSize: ['PP', 'P', 'M', 'G', 'GG', 'XGG'].includes(body.shirtSize) ? body.shirtSize : null,
        costumeContest: body.costumeContest === true,
        acceptedTerms,
        updatedAt: now,
      },
    }).returning({ id: registrations.id });

    return NextResponse.json({ ok: true, id: record?.id ?? id });
  } catch {
    return NextResponse.json({ ok: false, message: 'Não foi possível salvar agora.' }, { status: 500 });
  }
}
