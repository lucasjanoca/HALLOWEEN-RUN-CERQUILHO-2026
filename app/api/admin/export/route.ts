import { desc } from 'drizzle-orm';
import { getDb } from '../../../../db';
import { ensureDatabase } from '../../../../db/ensure';
import { registrations } from '../../../../db/schema';
import { getApiAdmin } from '../../../lib/admin';

function csvCell(value: unknown) {
  let text = value == null ? '' : String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  const admin = await getApiAdmin();
  if (!admin.authorized) return new Response('Não autorizado', { status: 403 });

  await ensureDatabase();
  const rows = await getDb().select().from(registrations).orderBy(desc(registrations.createdAt));
  const header = ['Nome', 'E-mail', 'WhatsApp', 'Cidade', 'Modalidade', 'Equipe', 'Camiseta', 'Fantasia', 'Status', 'Cadastro'];
  const lines = rows.map((row) => [
    row.name,
    row.email,
    row.whatsapp,
    row.city,
    row.modality,
    row.team,
    row.shirtSize,
    row.costumeContest ? 'Sim' : 'Não',
    row.status,
    row.createdAt.toISOString(),
  ].map(csvCell).join(','));
  const csv = `\uFEFF${header.map(csvCell).join(',')}\n${lines.join('\n')}`;

  return new Response(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="inscritos-halloween-run.csv"',
      'cache-control': 'no-store',
    },
  });
}
