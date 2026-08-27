'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getDb } from '../../db';
import { ensureDatabase } from '../../db/ensure';
import { registrations } from '../../db/schema';
import { requireAdmin } from '../lib/admin';

const ALLOWED_STATUS = ['lead', 'checkout', 'confirmed', 'cancelled'] as const;

export async function updateRegistrationStatus(formData: FormData) {
  const admin = await requireAdmin('/admin');
  if (!admin.authorized) throw new Error('Acesso não autorizado.');

  const id = String(formData.get('id') ?? '').slice(0, 80);
  const status = String(formData.get('status') ?? '');
  if (!id || !ALLOWED_STATUS.includes(status as (typeof ALLOWED_STATUS)[number])) return;

  await ensureDatabase();
  await getDb().update(registrations).set({
    status: status as (typeof ALLOWED_STATUS)[number],
    updatedAt: new Date(),
  }).where(eq(registrations.id, id));
  revalidatePath('/admin');
}
