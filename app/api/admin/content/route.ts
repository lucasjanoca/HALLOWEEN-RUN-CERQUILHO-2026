import { asc, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getDb } from '../../../../db';
import { ensureDatabase } from '../../../../db/ensure';
import { contentItems } from '../../../../db/schema';
import { getApiAdmin } from '../../../lib/admin';
import { isContentKind, type ContentKind } from '../../../lib/content';

export const dynamic = 'force-dynamic';

function text(value: unknown, max: number, required = false) {
  const normalized = typeof value === 'string' ? value.trim().slice(0, max) : '';
  if (required && !normalized) throw new Error('Preencha todos os campos obrigatórios.');
  return normalized;
}

function safeUrl(value: unknown, required = false) {
  const normalized = text(value, 600, required);
  if (!normalized) return '';
  if (normalized.startsWith('/') || normalized.startsWith('#')) return normalized;
  try {
    const url = new URL(normalized);
    if (url.protocol === 'https:') return normalized;
  } catch {
    // A mensagem segura abaixo também cobre URLs malformadas.
  }
  throw new Error('Use um endereço HTTPS ou um caminho do próprio site iniciado por /.');
}

function slugify(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 54) || 'conteudo';
}

function parseBody(body: Record<string, unknown>, currentKind?: ContentKind) {
  const kind = currentKind ?? body.kind;
  if (!isContentKind(kind)) throw new Error('Tipo de conteúdo inválido.');
  const title = text(body.title, 120, true);
  return {
    kind,
    slug: slugify(text(body.slug, 64) || title),
    title,
    eyebrow: text(body.eyebrow, 100) || null,
    description: text(body.description, 500) || null,
    imageUrl: safeUrl(body.imageUrl, true),
    linkUrl: safeUrl(body.linkUrl) || null,
    ctaLabel: text(body.ctaLabel, 80) || null,
    altText: text(body.altText, 180) || title,
    position: Math.max(0, Math.min(999, Number.isFinite(Number(body.position)) ? Math.round(Number(body.position)) : 0)),
    isActive: body.isActive !== false,
  };
}

async function authorize() {
  const admin = await getApiAdmin();
  return admin.authorized;
}

function apiError(error: unknown) {
  const message = error instanceof Error ? error.message : 'Não foi possível salvar o conteúdo.';
  const conflict = message.toLowerCase().includes('unique');
  return NextResponse.json({ ok: false, error: conflict ? 'Já existe um item com esse identificador.' : message }, { status: conflict ? 409 : 400 });
}

export async function GET() {
  if (!await authorize()) return NextResponse.json({ ok: false }, { status: 403 });
  await ensureDatabase();
  const items = await getDb().select().from(contentItems).orderBy(asc(contentItems.kind), asc(contentItems.position));
  return NextResponse.json({ ok: true, items }, { headers: { 'cache-control': 'no-store' } });
}

export async function POST(request: Request) {
  if (!await authorize()) return NextResponse.json({ ok: false }, { status: 403 });
  try {
    const values = parseBody(await request.json());
    const now = new Date();
    const item = { id: crypto.randomUUID(), ...values, createdAt: now, updatedAt: now };
    await ensureDatabase();
    await getDb().insert(contentItems).values(item);
    revalidatePath('/');
    revalidatePath('/admin');
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request: Request) {
  if (!await authorize()) return NextResponse.json({ ok: false }, { status: 403 });
  try {
    const body = await request.json() as Record<string, unknown>;
    const id = text(body.id, 80, true);
    await ensureDatabase();
    const [existing] = await getDb().select({ kind: contentItems.kind }).from(contentItems).where(eq(contentItems.id, id)).limit(1);
    if (!existing) return NextResponse.json({ ok: false, error: 'Conteúdo não encontrado.' }, { status: 404 });
    const values = parseBody(body, existing.kind);
    await getDb().update(contentItems).set({ ...values, updatedAt: new Date() }).where(eq(contentItems.id, id));
    revalidatePath('/');
    revalidatePath('/admin');
    return NextResponse.json({ ok: true, item: { id, ...values } });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request: Request) {
  if (!await authorize()) return NextResponse.json({ ok: false }, { status: 403 });
  const id = text(new URL(request.url).searchParams.get('id'), 80);
  if (!id) return NextResponse.json({ ok: false }, { status: 400 });
  await ensureDatabase();
  await getDb().delete(contentItems).where(eq(contentItems.id, id));
  revalidatePath('/');
  revalidatePath('/admin');
  return NextResponse.json({ ok: true });
}
