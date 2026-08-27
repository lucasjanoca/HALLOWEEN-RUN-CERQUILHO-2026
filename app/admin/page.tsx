import { asc, count, countDistinct, desc, eq, gte } from 'drizzle-orm';
import Link from 'next/link';
import { chatGPTSignOutPath } from '../chatgpt-auth';
import { getDb } from '../../db';
import { ensureDatabase } from '../../db/ensure';
import { contentItems, experienceEvents, outboundClicks, registrations, visits } from '../../db/schema';
import { requireAdmin } from '../lib/admin';
import { updateRegistrationStatus } from './actions';
import ContentManager from './content-manager';

export const dynamic = 'force-dynamic';

const STATUS_LABEL = {
  lead: 'Interessado',
  checkout: 'Foi para inscrição',
  confirmed: 'Confirmado',
  cancelled: 'Cancelado',
};

const INTERACTION_LABEL: Record<string, string> = {
  sound: 'Paisagem sonora',
  share: 'Compartilhamento',
  planner: 'Simulador de prova',
  ar: 'Portal de câmera',
  game: 'Caçada fantasma',
  pass: 'Passe digital',
  install: 'Instalação do app',
  banner_view: 'Visualizações de banners',
  highlight_banner: 'Navegação nos banners',
  highlight_cta: 'Cliques nos banners',
  partner: 'Cliques em patrocinadores',
  gallery: 'Fotos abertas',
  regulation: 'Regulamento aberto',
};

export default async function AdminPage() {
  const access = await requireAdmin('/admin');
  if (!access.configured || !access.authorized) {
    return (
      <main className="admin-lock">
        <div className="admin-lock-card">
          <span>PAINEL PROTEGIDO</span>
          <h1>{access.configured ? 'Acesso não autorizado' : 'Administrador ainda não configurado'}</h1>
          <p>
            {access.configured
              ? `A conta ${access.user.email} não está autorizada para visualizar os dados do evento.`
              : 'O painel permanece bloqueado até o e-mail do organizador ser configurado com segurança.'}
          </p>
          <Link href="/">Voltar ao evento</Link>
        </div>
      </main>
    );
  }

  await ensureDatabase();
  const db = getDb();
  // A página é dinâmica; este instante ancora todas as métricas da mesma renderização.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const sevenDaysAgo = new Date(now - 6 * 24 * 60 * 60 * 1000);
  const activeCutoff = new Date(now - 15 * 60 * 1000);
  const [visitSummary] = await db.select({ views: count(visits.id), uniqueVisitors: countDistinct(visits.sessionId) }).from(visits);
  const [registrationSummary] = await db.select({ total: count(registrations.id) }).from(registrations);
  const [confirmedSummary] = await db.select({ total: count(registrations.id) }).from(registrations).where(eq(registrations.status, 'confirmed'));
  const [clickSummary] = await db.select({ total: count(outboundClicks.id) }).from(outboundClicks);
  const interactionRows = await db.select({ eventType: experienceEvents.eventType, total: count(experienceEvents.id) }).from(experienceEvents).groupBy(experienceEvents.eventType);
  const modalityRows = await db.select({ modality: registrations.modality, total: count(registrations.id) }).from(registrations).groupBy(registrations.modality);
  const recentVisits = await db.select({ createdAt: visits.createdAt }).from(visits).where(gte(visits.createdAt, sevenDaysAgo));
  const latest = await db.select().from(registrations).orderBy(desc(registrations.createdAt)).limit(100);
  const [activeSummary] = await db.select({ total: countDistinct(visits.sessionId) }).from(visits).where(gte(visits.createdAt, activeCutoff));
  const deviceRows = await db.select({ device: visits.device, total: count(visits.id) }).from(visits).groupBy(visits.device);
  const sourceRows = await db.select({ source: visits.utmSource, total: count(visits.id) }).from(visits).groupBy(visits.utmSource);
  const managedItems = await db.select().from(contentItems).orderBy(asc(contentItems.kind), asc(contentItems.position));

  const daily = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(now - (6 - offset) * 24 * 60 * 60 * 1000);
    const key = date.toISOString().slice(0, 10);
    return {
      key,
      label: new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(date).replace('.', ''),
      total: recentVisits.filter((visit) => visit.createdAt.toISOString().slice(0, 10) === key).length,
    };
  });
  const maxDay = Math.max(1, ...daily.map((day) => day.total));
  const uniqueVisitors = visitSummary?.uniqueVisitors ?? 0;
  const totalRegistrations = registrationSummary?.total ?? 0;
  const conversion = uniqueVisitors ? ((totalRegistrations / uniqueVisitors) * 100).toFixed(1) : '0,0';
  const fiveK = modalityRows.find((row) => row.modality === '5k')?.total ?? 0;
  const threeK = modalityRows.find((row) => row.modality === '3k')?.total ?? 0;
  const totalInteractions = interactionRows.reduce((sum, row) => sum + row.total, 0);
  const outboundTotal = clickSummary?.total ?? 0;
  const clickRate = uniqueVisitors ? ((outboundTotal / uniqueVisitors) * 100).toFixed(1).replace('.', ',') : '0,0';
  const engagementRate = uniqueVisitors ? ((totalInteractions / uniqueVisitors) * 100).toFixed(1).replace('.', ',') : '0,0';
  const topSources = sourceRows.sort((a, b) => b.total - a.total).slice(0, 5);
  const contentData = managedItems.map((item) => ({
    ...item,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  }));

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div><span>PLEXO.VIVA • PILOT 01</span><h1>Central de inteligência</h1></div>
        <div className="admin-user"><small>ACESSO</small><b>{access.user.email}</b><a href={chatGPTSignOutPath('/admin')}>Sair</a></div>
      </header>

      <section className="kpi-grid" aria-label="Indicadores principais">
        <article><small>VISITAS</small><strong>{visitSummary?.views ?? 0}</strong><span>{uniqueVisitors} visitantes únicos</span></article>
        <article><small>ATIVOS AGORA</small><strong>{activeSummary?.total ?? 0}</strong><span>últimos 15 minutos</span></article>
        <article><small>CLIQUES OFICIAIS</small><strong>{outboundTotal}</strong><span>{clickRate}% dos visitantes</span></article>
        <article><small>INTERAÇÕES</small><strong>{totalInteractions}</strong><span>taxa de {engagementRate}%</span></article>
        <article><small>INTERESSADOS</small><strong>{totalRegistrations}</strong><span>{fiveK} corrida • {threeK} caminhada</span></article>
        <article><small>CONFIRMADOS</small><strong>{confirmedSummary?.total ?? 0}</strong><span>conversão histórica de {conversion}%</span></article>
      </section>

      <section className="admin-grid">
        <article className="chart-card">
          <div className="card-heading"><div><small>TRÁFEGO</small><h2>Visitas nos últimos 7 dias</h2></div><span>Atualização em tempo real</span></div>
          <div className="bar-chart">
            {daily.map((day) => (
              <div className="bar-column" key={day.key}>
                <b>{day.total}</b>
                <span style={{ height: `${Math.max(5, (day.total / maxDay) * 100)}%` }} />
                <small>{day.label}</small>
              </div>
            ))}
          </div>
        </article>
        <article className="funnel-card">
          <small>FUNIL</small><h2>Jornada do participante</h2>
          <div><span>Visitantes</span><b>{uniqueVisitors}</b></div>
          <div><span>Cadastros</span><b>{totalRegistrations}</b></div>
          <div><span>Ticket Sports</span><b>{clickSummary?.total ?? 0}</b></div>
          <div><span>Confirmados</span><b>{confirmedSummary?.total ?? 0}</b></div>
        </article>
        <article className="interaction-card">
          <div className="card-heading"><div><small>EXPERIÊNCIA DIGITAL</small><h2>Interações com a tecnologia</h2></div><strong>{totalInteractions}</strong></div>
          <div className="interaction-bars">
            {Object.entries(INTERACTION_LABEL).map(([eventType, label]) => {
              const total = interactionRows.find((row) => row.eventType === eventType)?.total ?? 0;
              const maximum = Math.max(1, ...interactionRows.map((row) => row.total));
              return <div key={eventType}><span>{label}</span><i><b style={{ width: `${(total / maximum) * 100}%` }} /></i><strong>{total}</strong></div>;
            })}
          </div>
        </article>
      </section>

      <section className="audience-grid" aria-label="Origem e dispositivos do público">
        <article>
          <div className="card-heading"><div><small>DISPOSITIVOS</small><h2>Como o público acessa</h2></div></div>
          <div className="insight-list">{deviceRows.sort((a, b) => b.total - a.total).map((row) => <div key={row.device}><span>{row.device}</span><b>{row.total}</b></div>)}</div>
        </article>
        <article>
          <div className="card-heading"><div><small>AQUISIÇÃO</small><h2>Principais origens</h2></div></div>
          <div className="insight-list">{topSources.map((row, index) => <div key={`${row.source}-${index}`}><span>{row.source || 'Direto / sem UTM'}</span><b>{row.total}</b></div>)}</div>
        </article>
        <article>
          <div className="card-heading"><div><small>CONTEÚDO</small><h2>Peças no ar</h2></div></div>
          <div className="insight-list">
            <div><span>Banners ativos</span><b>{managedItems.filter((item) => item.kind === 'banner' && item.isActive).length}</b></div>
            <div><span>Fotos ativas</span><b>{managedItems.filter((item) => item.kind === 'photo' && item.isActive).length}</b></div>
            <div><span>Patrocinadores ativos</span><b>{managedItems.filter((item) => item.kind === 'sponsor' && item.isActive).length}</b></div>
          </div>
        </article>
      </section>

      <ContentManager initialItems={contentData} />

      <section className="registrations-card">
        <div className="card-heading">
          <div><small>PARTICIPANTES</small><h2>Cadastros mais recentes</h2></div>
          <a className="export-button" href="/api/admin/export">Exportar CSV</a>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Participante</th><th>Contato</th><th>Modalidade</th><th>Origem</th><th>Status</th></tr></thead>
            <tbody>
              {latest.length ? latest.map((row) => (
                <tr key={row.id}>
                  <td><b>{row.name}</b><span>{row.city}{row.team ? ` • ${row.team}` : ''}</span></td>
                  <td><b>{row.whatsapp}</b><span>{row.email}</span></td>
                  <td><b>{row.modality === '5k' ? 'Corrida 5K' : 'Caminhada 3K'}</b><span>{row.costumeContest ? 'Concurso de fantasia' : 'Sem fantasia'}</span></td>
                  <td><b>{row.utmSource || row.source}</b><span>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(row.createdAt)}</span></td>
                  <td>
                    <form action={updateRegistrationStatus}>
                      <input type="hidden" name="id" value={row.id} />
                      <select name="status" defaultValue={row.status} aria-label={`Status de ${row.name}`}>
                        {Object.entries(STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                      <button type="submit">Salvar</button>
                    </form>
                  </td>
                </tr>
              )) : <tr><td colSpan={5} className="empty-table">Os primeiros cadastros aparecerão aqui.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
