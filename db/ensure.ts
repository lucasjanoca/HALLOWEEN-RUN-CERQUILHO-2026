import { env } from 'cloudflare:workers';

let initialization: Promise<void> | null = null;

export async function ensureDatabase() {
  if (!initialization) {
    initialization = (async () => {
      const d1 = env.DB;
      await d1.batch([
        d1.prepare(`CREATE TABLE IF NOT EXISTS registrations (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          whatsapp TEXT NOT NULL,
          city TEXT NOT NULL,
          modality TEXT NOT NULL,
          team TEXT,
          shirt_size TEXT,
          costume_contest INTEGER DEFAULT false NOT NULL,
          accepted_terms INTEGER NOT NULL,
          status TEXT DEFAULT 'lead' NOT NULL,
          source TEXT DEFAULT 'site' NOT NULL,
          utm_source TEXT,
          utm_medium TEXT,
          utm_campaign TEXT,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        )`),
        d1.prepare(`CREATE TABLE IF NOT EXISTS visits (
          id TEXT PRIMARY KEY NOT NULL,
          session_id TEXT NOT NULL,
          path TEXT NOT NULL,
          referrer TEXT,
          device TEXT DEFAULT 'unknown' NOT NULL,
          utm_source TEXT,
          utm_medium TEXT,
          utm_campaign TEXT,
          created_at INTEGER NOT NULL
        )`),
        d1.prepare(`CREATE TABLE IF NOT EXISTS outbound_clicks (
          id TEXT PRIMARY KEY NOT NULL,
          session_id TEXT NOT NULL,
          destination TEXT NOT NULL,
          registration_id TEXT,
          created_at INTEGER NOT NULL
        )`),
        d1.prepare(`CREATE TABLE IF NOT EXISTS experience_events (
          id TEXT PRIMARY KEY NOT NULL,
          session_id TEXT NOT NULL,
          event_type TEXT NOT NULL,
          metadata TEXT,
          created_at INTEGER NOT NULL
        )`),
        d1.prepare(`CREATE TABLE IF NOT EXISTS content_items (
          id TEXT PRIMARY KEY NOT NULL,
          kind TEXT NOT NULL,
          slug TEXT NOT NULL,
          title TEXT NOT NULL,
          eyebrow TEXT,
          description TEXT,
          image_url TEXT NOT NULL,
          link_url TEXT,
          cta_label TEXT,
          alt_text TEXT NOT NULL,
          position INTEGER DEFAULT 0 NOT NULL,
          is_active INTEGER DEFAULT true NOT NULL,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        )`),
        d1.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_registrations_email ON registrations(email)'),
        d1.prepare('CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON registrations(created_at)'),
        d1.prepare('CREATE INDEX IF NOT EXISTS idx_registrations_status_modality ON registrations(status, modality)'),
        d1.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_visits_session_path ON visits(session_id, path)'),
        d1.prepare('CREATE INDEX IF NOT EXISTS idx_visits_created_at ON visits(created_at)'),
        d1.prepare('CREATE INDEX IF NOT EXISTS idx_visits_utm_source ON visits(utm_source)'),
        d1.prepare('CREATE INDEX IF NOT EXISTS idx_outbound_clicks_created_at ON outbound_clicks(created_at)'),
        d1.prepare('CREATE INDEX IF NOT EXISTS idx_outbound_clicks_destination ON outbound_clicks(destination)'),
        d1.prepare('CREATE INDEX IF NOT EXISTS idx_experience_events_type_created ON experience_events(event_type, created_at)'),
        d1.prepare('CREATE INDEX IF NOT EXISTS idx_experience_events_session ON experience_events(session_id)'),
        d1.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_content_items_slug ON content_items(slug)'),
        d1.prepare('CREATE INDEX IF NOT EXISTS idx_content_items_kind_active_position ON content_items(kind, is_active, position)'),
      ]);

      const seeded = await d1.prepare('SELECT COUNT(*) AS total FROM content_items').first<{ total: number }>();
      if (!seeded?.total) {
        const now = Date.now();
        const defaults = [
          ['banner-beloto', 'banner', 'beloto', 'BELOTO COMANDA O RITMO.', 'ATRAÇÃO CONFIRMADA • 2026', 'O baterista @mr.beloto entra no percurso para transformar um dos pontos da prova em uma explosão de energia ao vivo.', '/banner-beloto-instagram.jpg', 'https://www.instagram.com/halloweenruncerquilho/p/DboJLoUxhSW/', 'VER ANÚNCIO OFICIAL', 'Baterista Beloto em apresentação com iluminação roxa e fumaça', 0],
          ['banner-fantasias', 'banner', 'fantasias', 'ENTRE NA CORRIDA. ENTRE NO PERSONAGEM.', 'CONCURSO DE FANTASIAS', 'Prepare a produção mais criativa da noite e transforme a arena em um desfile de monstros, lendas e personagens inesquecíveis.', '/gallery-costumes-v1.png', 'https://www.ticketsports.com.br/e/HALLOWEEN+RUN+CERQUILHO+2026+-87479', 'GARANTIR MINHA VAGA', 'Corredores fantasiados reunidos em uma corrida noturna temática de Halloween', 1],
          ['banner-percursos', 'banner', 'percursos', 'DOIS PERCURSOS. UMA NOITE DE ARREPIAR.', 'CORRIDA 5K • CAMINHADA 3K', 'Escolha competir nos 5 km ou viver a caminhada de 3 km. Luz, névoa e adrenalina acompanham cada passo.', '/gallery-course-v1.png', 'https://www.ticketsports.com.br/e/HALLOWEEN+RUN+CERQUILHO+2026+-87479', 'ESCOLHER MEU PERCURSO', 'Atletas correndo em uma avenida iluminada durante a noite', 2],
          ['banner-trofeus', 'banner', 'trofeus', 'O PÓDIO TAMBÉM VAI ASSOMBRAR.', 'TROFÉUS • PREMIAÇÃO', 'A corrida 5K terá classificação geral e por faixa etária, com troféus masculino e feminino para celebrar quem dominar a noite.', '/gallery-medals-v1.png', 'https://www.ticketsports.com.br/e/HALLOWEEN+RUN+CERQUILHO+2026+-87479', 'VER INSCRIÇÃO OFICIAL', 'Atletas exibindo medalhas depois de uma corrida noturna', 3],
          ['photo-start', 'photo', 'largada', 'O segundo antes do caos.', '01 • LARGADA', 'Luzes, fumaça e aquela tensão boa antes do primeiro passo.', '/gallery-start-v1.png', null, null, 'Imagem conceitual de atletas preparados para a largada noturna', 0],
          ['photo-costumes', 'photo', 'fantasias-foto', 'A cidade entra no personagem.', '02 • FANTASIAS', 'Criatividade, energia e uma arena inteira vestida para a noite.', '/gallery-costumes-v1.png', null, null, 'Imagem conceitual de corredores fantasiados reunidos antes da prova', 1],
          ['photo-course', 'photo', 'percurso-foto', 'Quilômetros entre luz e névoa.', '03 • PERCURSO', 'O asfalto ganha cor enquanto cada atleta encontra o próprio ritmo.', '/gallery-course-v1.png', null, null, 'Imagem conceitual de atletas correndo em uma avenida iluminada à noite', 2],
          ['photo-medals', 'photo', 'medalhas-foto', 'A chegada merece ser registrada.', '04 • MEDALHAS', 'O esforço vira medalha, abraço e fotografia para guardar.', '/gallery-medals-v1.png', null, null, 'Imagem conceitual de atletas mostrando suas medalhas após a corrida', 3],
          ['photo-finish', 'photo', 'celebracao', 'A linha final acende a festa.', '05 • CELEBRAÇÃO', 'Depois da prova, a experiência continua com música e encontros.', '/gallery-finish-v1.png', null, null, 'Imagem conceitual de atletas fantasiados celebrando após a chegada', 4],
          ['sponsor-centope', 'sponsor', 'centope', 'Centopé', 'PATROCINADOR', null, '/sponsor-centope.webp', 'https://centope.com.br/', null, 'Logotipo Centopé', 0],
          ['sponsor-ford', 'sponsor', 'ford', 'Ford', 'PATROCINADOR', null, '/sponsor-ford.png', 'https://www.grupoandreta.com.br/', null, 'Logotipo Ford', 1],
          ['sponsor-andreta', 'sponsor', 'grupo-andreta', 'Grupo Andreta', 'PATROCINADOR', null, 'https://production.autoforce.com/uploads/group/logo_white/2872/logo_webp_comprar-grupo-andreta_1950722229.png.webp', 'https://www.grupoandreta.com.br/', null, 'Logotipo Grupo Andreta', 2],
        ] as const;
        const insert = d1.prepare(`INSERT OR IGNORE INTO content_items
          (id, kind, slug, title, eyebrow, description, image_url, link_url, cta_label, alt_text, position, is_active, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`);
        await d1.batch(defaults.map((item) => insert.bind(...item, now, now)));
      }
      await d1.prepare('PRAGMA optimize').run();
    })().catch((error) => {
      initialization = null;
      throw error;
    });
  }
  return initialization;
}
