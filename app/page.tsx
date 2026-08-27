'use client';

import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';

const EVENT_DATE = new Date('2026-10-24T19:00:00-03:00').getTime();
const TICKET_SPORTS_URL = 'https://www.ticketsports.com.br/e/HALLOWEEN+RUN+CERQUILHO+2026+-87479';
const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Avenida+Presidente+Washington+Luiz+1250+Cerquilho+SP';
const REGULATIONS_URL = 'https://storagefileta.blob.core.windows.net/ticketagora/arquivos/evento/87479/4ac25ebbecb44e10a57da36255684df8639177476264698775.pdf';
const DEMO_METRICS = { visitors: 1842, registrations: 324, confirmed: 259, checkouts: 286 };
const metricNumber = new Intl.NumberFormat('pt-BR');
type GalleryPhoto = { src: string; label: string; title: string; description: string; alt: string };
type PromoBanner = { slug: string; eyebrow: string; title: string; copy: string; image: string; alt: string; href: string; cta: string };
type Sponsor = { slug: string; title: string; image: string; href: string; alt: string };
type ApiContentItem = { slug: string; title: string; eyebrow: string | null; description: string | null; imageUrl: string; linkUrl: string | null; ctaLabel: string | null; altText: string };
type PhotoFrame = 'largada' | 'fantasma' | 'vampira';

function PlexoStar({ className = '' }: { className?: string }) {
  return <span className={`plexo-star ${className}`.trim()} aria-hidden="true"><span /></span>;
}

const DEFAULT_GALLERY_PHOTOS: GalleryPhoto[] = [
  { src: '/gallery-start-v1.png', label: '01 • LARGADA', title: 'O segundo antes do caos.', description: 'Luzes, fumaça e aquela tensão boa antes do primeiro passo.', alt: 'Imagem conceitual de atletas preparados para a largada noturna' },
  { src: '/gallery-costumes-v1.png', label: '02 • FANTASIAS', title: 'A cidade entra no personagem.', description: 'Criatividade, energia e uma arena inteira vestida para a noite.', alt: 'Imagem conceitual de corredores fantasiados reunidos antes da prova' },
  { src: '/gallery-course-v1.png', label: '03 • PERCURSO', title: 'Quilômetros entre luz e névoa.', description: 'O asfalto ganha cor enquanto cada atleta encontra o próprio ritmo.', alt: 'Imagem conceitual de atletas correndo em uma avenida iluminada à noite' },
  { src: '/gallery-medals-v1.png', label: '04 • MEDALHAS', title: 'A chegada merece ser registrada.', description: 'O esforço vira medalha, abraço e fotografia para guardar.', alt: 'Imagem conceitual de atletas mostrando suas medalhas após a corrida' },
  { src: '/gallery-finish-v1.png', label: '05 • CELEBRAÇÃO', title: 'A linha final acende a festa.', description: 'Depois da prova, a experiência continua com música e encontros.', alt: 'Imagem conceitual de atletas fantasiados celebrando após a chegada' },
] ;

const DEFAULT_PROMO_BANNERS: PromoBanner[] = [
  {
    slug: 'beloto',
    eyebrow: 'ATRAÇÃO CONFIRMADA • 2026',
    title: 'BELOTO COMANDA O RITMO.',
    copy: 'O baterista @mr.beloto entra no percurso para transformar um dos pontos da prova em uma explosão de energia ao vivo.',
    image: '/banner-beloto-instagram.jpg',
    alt: 'Baterista Beloto em apresentação com iluminação roxa e fumaça',
    href: 'https://www.instagram.com/halloweenruncerquilho/p/DboJLoUxhSW/',
    cta: 'VER ANÚNCIO OFICIAL',
  },
  {
    slug: 'fantasias',
    eyebrow: 'CONCURSO DE FANTASIAS',
    title: 'ENTRE NA CORRIDA. ENTRE NO PERSONAGEM.',
    copy: 'Prepare a produção mais criativa da noite e transforme a arena em um desfile de monstros, lendas e personagens inesquecíveis.',
    image: '/gallery-costumes-v1.png',
    alt: 'Corredores fantasiados reunidos em uma corrida noturna temática de Halloween',
    href: TICKET_SPORTS_URL,
    cta: 'GARANTIR MINHA VAGA',
  },
  {
    slug: 'percursos',
    eyebrow: 'CORRIDA 5K • CAMINHADA 3K',
    title: 'DOIS PERCURSOS. UMA NOITE DE ARREPIAR.',
    copy: 'Escolha competir nos 5 km ou viver a caminhada de 3 km. Luz, névoa e adrenalina acompanham cada passo.',
    image: '/gallery-course-v1.png',
    alt: 'Atletas correndo em uma avenida iluminada durante a noite',
    href: TICKET_SPORTS_URL,
    cta: 'ESCOLHER MEU PERCURSO',
  },
  {
    slug: 'trofeus',
    eyebrow: 'TROFÉUS • PREMIAÇÃO',
    title: 'O PÓDIO TAMBÉM VAI ASSOMBRAR.',
    copy: 'A corrida 5K terá classificação geral e por faixa etária, com troféus masculino e feminino para celebrar quem dominar a noite.',
    image: '/gallery-medals-v1.png',
    alt: 'Atletas exibindo medalhas depois de uma corrida noturna',
    href: TICKET_SPORTS_URL,
    cta: 'VER INSCRIÇÃO OFICIAL',
  },
];

const DEFAULT_SPONSORS: Sponsor[] = [
  { slug: 'centope', title: 'Centopé', image: '/sponsor-centope.webp', href: 'https://centope.com.br/', alt: 'Logotipo Centopé' },
  { slug: 'ford', title: 'Ford', image: '/sponsor-ford.png', href: 'https://www.grupoandreta.com.br/', alt: 'Logotipo Ford' },
  { slug: 'grupo-andreta', title: 'Grupo Andreta', image: 'https://production.autoforce.com/uploads/group/logo_white/2872/logo_webp_comprar-grupo-andreta_1950722229.png.webp', href: 'https://www.grupoandreta.com.br/', alt: 'Logotipo Grupo Andreta' },
];

type PulseData = { registrations: number; visitors: number; active: number; checkouts: number };
function countdown() {
  const remaining = Math.max(0, EVENT_DATE - Date.now());
  return {
    dias: Math.floor(remaining / 86_400_000),
    horas: Math.floor((remaining / 3_600_000) % 24),
    min: Math.floor((remaining / 60_000) % 60),
    seg: Math.floor((remaining / 1_000) % 60),
  };
}

function cerquilhoClock() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).formatToParts(new Date());
  const read = (type: 'hour' | 'minute' | 'second') => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { horas: read('hour') % 24, min: read('minute'), seg: read('second') };
}

function getSessionId() {
  const key = 'halloween-run-session';
  const existing = window.sessionStorage.getItem(key);
  if (existing) return existing;
  const next = crypto.randomUUID();
  window.sessionStorage.setItem(key, next);
  return next;
}

function getCampaign() {
  const params = new URLSearchParams(window.location.search);
  return {
    utmSource: params.get('utm_source') ?? '',
    utmMedium: params.get('utm_medium') ?? '',
    utmCampaign: params.get('utm_campaign') ?? '',
  };
}

function drawCinematicPhotoFrame(context: CanvasRenderingContext2D, width: number, height: number, frame: PhotoFrame) {
  const palette = frame === 'fantasma'
    ? { primary: '#d9ff43', secondary: '#7658ff', tint: 'rgba(117,88,255,.12)', label: 'NÉVOA FANTASMA' }
    : frame === 'vampira'
      ? { primary: '#ff5a18', secondary: '#b33cff', tint: 'rgba(127,0,42,.16)', label: 'NOITE VAMPIRA' }
      : { primary: '#d9ff43', secondary: '#ff5a18', tint: 'rgba(118,88,255,.10)', label: 'LARGADA NEON' };

  context.fillStyle = palette.tint;
  context.fillRect(0, 0, width, height);
  const topShade = context.createLinearGradient(0, 0, 0, 390);
  topShade.addColorStop(0, 'rgba(3,3,8,.88)');
  topShade.addColorStop(1, 'rgba(3,3,8,0)');
  context.fillStyle = topShade;
  context.fillRect(0, 0, width, 390);
  const bottomShade = context.createLinearGradient(0, height - 430, 0, height);
  bottomShade.addColorStop(0, 'rgba(3,3,8,0)');
  bottomShade.addColorStop(1, 'rgba(3,3,8,.94)');
  context.fillStyle = bottomShade;
  context.fillRect(0, height - 430, width, 430);

  if (frame === 'largada') {
    context.save();
    context.globalAlpha = 0.32;
    context.strokeStyle = '#ff5a18';
    context.lineWidth = 6;
    for (let index = 0; index < 7; index += 1) {
      context.beginPath();
      context.moveTo(width - 40 - index * 42, 360);
      context.lineTo(width - 260 - index * 58, 760);
      context.stroke();
    }
    context.restore();
  }
  if (frame === 'fantasma') {
    for (const [x, y, radius] of [[250, 760, 360], [820, 880, 420], [540, 1040, 460]] as const) {
      const fog = context.createRadialGradient(x, y, 0, x, y, radius);
      fog.addColorStop(0, 'rgba(217,255,67,.16)');
      fog.addColorStop(0.45, 'rgba(210,220,255,.08)');
      fog.addColorStop(1, 'rgba(210,220,255,0)');
      context.fillStyle = fog;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    context.font = '86px "Segoe UI Emoji", sans-serif';
    context.globalAlpha = 0.72;
    context.fillText('👻', 128, 760);
    context.fillText('🦇', width - 170, 910);
    context.globalAlpha = 1;
  }
  if (frame === 'vampira') {
    const moon = context.createRadialGradient(width - 190, 380, 8, width - 190, 380, 145);
    moon.addColorStop(0, 'rgba(255,236,210,.88)');
    moon.addColorStop(0.55, 'rgba(255,90,24,.38)');
    moon.addColorStop(1, 'rgba(179,60,255,0)');
    context.fillStyle = moon;
    context.beginPath();
    context.arc(width - 190, 380, 145, 0, Math.PI * 2);
    context.fill();
    context.font = '68px "Segoe UI Emoji", sans-serif';
    context.fillText('🦇', width - 310, 410);
    context.fillText('🦇', width - 125, 520);
  }

  context.lineWidth = 30;
  context.strokeStyle = palette.primary;
  context.strokeRect(25, 25, width - 50, height - 50);
  context.lineWidth = 8;
  context.strokeStyle = palette.secondary;
  context.strokeRect(64, 64, width - 128, height - 128);
  context.fillStyle = palette.secondary;
  context.fillRect(82, 82, 280, 12);
  context.fillRect(width - 362, height - 94, 280, 12);

  context.textAlign = 'left';
  context.shadowColor = 'rgba(0,0,0,.85)';
  context.shadowBlur = 18;
  context.fillStyle = '#f5f1e8';
  context.font = '900 88px Arial, sans-serif';
  context.fillText('HALLOWEEN', 82, 174);
  context.save();
  context.shadowColor = '#7658ff';
  context.shadowBlur = 0;
  context.shadowOffsetX = 15;
  context.shadowOffsetY = 13;
  context.fillStyle = '#211342';
  context.strokeStyle = '#ff5a18';
  context.lineWidth = 8;
  context.font = 'italic 900 126px Arial, sans-serif';
  context.fillText('RUN_', 77, 292);
  context.strokeText('RUN_', 77, 292);
  context.restore();
  context.shadowBlur = 12;
  context.shadowOffsetX = 0;
  context.shadowOffsetY = 0;
  context.fillStyle = '#d9ff43';
  context.font = '900 29px Arial, sans-serif';
  context.fillText('CERQUILHO', 88, 338);

  context.textAlign = 'center';
  context.fillStyle = palette.primary;
  context.font = '900 29px Arial, sans-serif';
  context.fillText(palette.label, width / 2, height - 166);
  context.fillStyle = '#f5f1e8';
  context.font = '900 48px Arial, sans-serif';
  context.fillText('HALLOWEEN RUN CERQUILHO • 2026', width / 2, height - 112);
  context.fillStyle = '#ff5a18';
  context.font = '900 25px Arial, sans-serif';
  context.fillText('24.10 • RUN 5K / WALK 3K', width / 2, height - 70);
  context.shadowColor = 'transparent';
}

export default function Home() {
  const [remaining, setRemaining] = useState({ dias: 0, horas: 0, min: 0, seg: 0 });
  const [clock, setClock] = useState({ horas: 0, min: 0, seg: 0 });
  const [soundOn, setSoundOn] = useState(false);
  const [pulse, setPulse] = useState<PulseData>({ registrations: 0, visitors: 0, active: 0, checkouts: 0 });
  const [pace, setPace] = useState(6);
  const [plannerMode, setPlannerMode] = useState<'5k' | '3k'>('5k');
  const [promoBanners, setPromoBanners] = useState<PromoBanner[]>(DEFAULT_PROMO_BANNERS);
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhoto[]>(DEFAULT_GALLERY_PHOTOS);
  const [sponsors, setSponsors] = useState<Sponsor[]>(DEFAULT_SPONSORS);
  const [promoIndex, setPromoIndex] = useState(0);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [photoBoothOpen, setPhotoBoothOpen] = useState(false);
  const [cameraMessage, setCameraMessage] = useState('PREPARANDO CÂMERA…');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'user' | 'environment'>('user');
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [photoFrame, setPhotoFrame] = useState<PhotoFrame>('largada');
  const [footerVisible, setFooterVisible] = useState(false);
  const [portalOpen, setPortalOpen] = useState(true);
  const [siteUnlocked, setSiteUnlocked] = useState(false);
  const [accessChecking, setAccessChecking] = useState(true);
  const [accessPassword, setAccessPassword] = useState('');
  const [accessBusy, setAccessBusy] = useState(false);
  const [accessError, setAccessError] = useState('');
  const soundtrack = useRef<HTMLAudioElement | null>(null);
  const cameraStream = useRef<MediaStream | null>(null);
  const cameraVideo = useRef<HTMLVideoElement | null>(null);
  const photoCanvas = useRef<HTMLCanvasElement | null>(null);
  const lastBannerView = useRef('');
  const cursorGhost = useRef<HTMLSpanElement | null>(null);
  const footerElement = useRef<HTMLElement | null>(null);
  const campaign = useMemo(() => typeof window === 'undefined' ? { utmSource: '', utmMedium: '', utmCampaign: '' } : getCampaign(), []);

  useEffect(() => {
    const tick = () => { setRemaining(countdown()); setClock(cerquilhoClock()); };
    tick();
    const timer = window.setInterval(tick, 1_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/access', { cache: 'no-store' })
      .then((response) => response.ok ? response.json() : { unlocked: false })
      .then((data: { unlocked?: boolean }) => { if (active) setSiteUnlocked(Boolean(data.unlocked)); })
      .catch(() => undefined)
      .finally(() => { if (active) setAccessChecking(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!promoBanners.length) return;
    const timer = window.setTimeout(() => setPromoIndex((current) => (current + 1) % promoBanners.length), 10_000);
    return () => window.clearTimeout(timer);
  }, [promoIndex, promoBanners.length]);

  useEffect(() => {
    const footer = footerElement.current;
    if (!footer || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), { threshold: 0.08 });
    observer.observe(footer);
    return () => observer.disconnect();
  }, [portalOpen]);

  useEffect(() => {
    let active = true;
    fetch('/api/content', { cache: 'no-store' })
      .then((response) => response.json())
      .then((data: { banners?: ApiContentItem[]; photos?: ApiContentItem[]; sponsors?: ApiContentItem[] }) => {
        if (!active) return;
        if (data.banners?.length) setPromoBanners(data.banners.map((item) => ({ slug: item.slug, eyebrow: item.eyebrow ?? '', title: item.title, copy: item.description ?? '', image: item.imageUrl, alt: item.altText, href: item.linkUrl ?? '#destaques', cta: item.ctaLabel ?? 'SAIBA MAIS' })));
        if (data.photos?.length) setGalleryPhotos(data.photos.map((item) => ({ src: item.imageUrl, label: item.eyebrow ?? '', title: item.title, description: item.description ?? '', alt: item.altText })));
        if (data.sponsors?.length) setSponsors(data.sponsors.map((item) => ({ slug: item.slug, title: item.title, image: item.imageUrl, href: item.linkUrl ?? '#parceiros', alt: item.altText })));
        setPromoIndex(0);
        setGalleryIndex(null);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const current = promoBanners[promoIndex];
    if (!current || lastBannerView.current === current.slug) return;
    lastBannerView.current = current.slug;
    trackInteraction('banner_view', current.slug);
  }, [promoBanners, promoIndex]);

  useEffect(() => {
    const sessionId = getSessionId();
    fetch('/api/visits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sessionId, path: window.location.pathname, referrer: document.referrer, ...campaign }),
      keepalive: true,
    }).catch(() => undefined);
  }, [campaign]);

  useEffect(() => {
    let active = true;
    const refreshPulse = () => fetch('/api/pulse', { cache: 'no-store' })
      .then((response) => response.json())
      .then((data) => { if (active) setPulse(data); })
      .catch(() => undefined);
    refreshPulse();
    const timer = window.setInterval(refreshPulse, 30_000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  }, []);

  useEffect(() => {
    const ghost = cursorGhost.current;
    if (!ghost || window.matchMedia('(hover: none)').matches) return;
    let frame = 0;
    let x = -40;
    let y = -40;
    const render = () => {
      ghost.style.transform = `translate3d(${x - 9}px, ${y - 10}px, 0)`;
      ghost.classList.add('is-visible');
      frame = 0;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(render);
    };
    const hide = () => ghost.classList.remove('is-visible');
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('mouseleave', hide);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('mouseleave', hide);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [portalOpen]);

  useEffect(() => {
    if (galleryIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setGalleryIndex(null);
      if (event.key === 'ArrowLeft') setGalleryIndex((current) => current === null ? 0 : (current - 1 + galleryPhotos.length) % galleryPhotos.length);
      if (event.key === 'ArrowRight') setGalleryIndex((current) => current === null ? 0 : (current + 1) % galleryPhotos.length);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown); };
  }, [galleryIndex, galleryPhotos.length]);

  function toggleSoundscape() {
    const audio = soundtrack.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      setSoundOn(false);
      trackInteraction('sound', 'off');
      return;
    }
    audio.volume = 0.28;
    audio.play()
      .then(() => {
        setSoundOn(true);
        trackInteraction('sound', 'soundtrack:on');
      })
      .catch(() => setSoundOn(false));
  }

  function trackInteraction(eventType: string, metadata = '') {
    fetch('/api/interactions', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sessionId: getSessionId(), eventType, metadata }),
      keepalive: true,
    }).catch(() => undefined);
  }

  function shareOnWhatsApp(source: string) {
    const eventUrl = `${window.location.origin}/`;
    const message = [
      '🎃 *Halloween Run Cerquilho 2026* 🏃‍♀️🌙',
      '',
      'Bora encarar essa noite comigo?',
      '',
      '📅 24 de outubro de 2026',
      '⏰ Arena às 18h • Largada às 19h',
      '📍 Recanto do Sol — Cerquilho/SP',
      '🏃 Corrida 5K + Caminhada 3K',
      '👻 Concurso de fantasias, luzes, névoa e muita adrenalina',
      '',
      'Veja todos os detalhes e faça sua inscrição:',
      eventUrl,
    ].join('\n');
    trackInteraction('share', `whatsapp:${source}`);
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }

  function runPlanner() {
    trackInteraction('planner', `${plannerMode}:${pace}`);
    document.querySelector('#race-plan-result')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function changePromo(nextIndex: number) {
    if (!promoBanners.length) return;
    const normalizedIndex = (nextIndex + promoBanners.length) % promoBanners.length;
    setPromoIndex(normalizedIndex);
    trackInteraction('highlight_banner', promoBanners[normalizedIndex].slug);
  }

  function openGallery(index: number) {
    setGalleryIndex(index);
    trackInteraction('gallery', galleryPhotos[index].label);
  }

  function stepGallery(direction: number) {
    setGalleryIndex((current) => current === null ? 0 : (current + direction + galleryPhotos.length) % galleryPhotos.length);
  }

  async function startPhotoCamera(facing: 'user' | 'environment') {
    cameraStream.current?.getTracks().forEach((track) => track.stop());
    cameraStream.current = null;
    setPhotoBoothOpen(true);
    setCapturedPhoto(null);
    setCameraReady(false);
    setCameraFacing(facing);
    setCameraMessage('SOLICITANDO ACESSO À CÂMERA…');
    trackInteraction('photo_booth', `open:${facing}`);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('camera unavailable');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facing }, width: { ideal: 1440 }, height: { ideal: 1800 } },
        audio: false,
      });
      cameraStream.current = stream;
      await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
      if (cameraVideo.current) {
        cameraVideo.current.srcObject = stream;
        await cameraVideo.current.play();
      }
      setCameraReady(true);
      setCameraMessage('CÂMERA PRONTA • ENTRE NA MOLDURA');
    } catch {
      setCameraReady(false);
      setCameraMessage('NÃO FOI POSSÍVEL ABRIR A CÂMERA • VERIFIQUE A PERMISSÃO');
    }
  }

  function closePhotoBooth() {
    cameraStream.current?.getTracks().forEach((track) => track.stop());
    cameraStream.current = null;
    if (cameraVideo.current) cameraVideo.current.srcObject = null;
    setPhotoBoothOpen(false);
    setCapturedPhoto(null);
    setCameraReady(false);
  }

  function captureThemedPhoto() {
    const video = cameraVideo.current;
    const canvas = photoCanvas.current;
    if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
      setCameraMessage('AGUARDE A CÂMERA FICAR PRONTA…');
      return;
    }
    const width = 1080;
    const height = 1350;
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return;
    const scale = Math.max(width / video.videoWidth, height / video.videoHeight);
    const sourceWidth = width / scale;
    const sourceHeight = height / scale;
    const sourceX = (video.videoWidth - sourceWidth) / 2;
    const sourceY = (video.videoHeight - sourceHeight) / 2;
    context.save();
    if (cameraFacing === 'user') {
      context.translate(width, 0);
      context.scale(-1, 1);
    }
    context.drawImage(video, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);
    context.restore();

    drawCinematicPhotoFrame(context, width, height, photoFrame);

    setCapturedPhoto(canvas.toDataURL('image/jpeg', 0.92));
    cameraStream.current?.getTracks().forEach((track) => track.stop());
    cameraStream.current = null;
    setCameraReady(false);
    setCameraMessage('FOTO PRONTA • BAIXE OU COMPARTILHE');
    trackInteraction('photo_booth', `capture:${photoFrame}`);
  }

  function downloadThemedPhoto() {
    if (!capturedPhoto) return;
    const link = document.createElement('a');
    link.href = capturedPhoto;
    link.download = 'halloween-run-cerquilho-2026.jpg';
    link.click();
    trackInteraction('photo_booth', 'download');
  }

  async function shareThemedPhoto() {
    if (!capturedPhoto) return;
    const blob = await fetch(capturedPhoto).then((response) => response.blob());
    const file = new File([blob], 'halloween-run-cerquilho-2026.jpg', { type: 'image/jpeg' });
    const shareData: ShareData = { title: 'Halloween Run Cerquilho 2026', text: 'A noite vai correr! 🎃🏃', files: [file] };
    if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
      await navigator.share(shareData).then(() => trackInteraction('photo_booth', 'share')).catch(() => undefined);
      return;
    }
    downloadThemedPhoto();
  }

  function trackTicketSports() {
    fetch('/api/clicks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sessionId: getSessionId() }),
      keepalive: true,
    }).catch(() => undefined);
  }

  async function unlockSite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessPassword.trim() || accessBusy) return;
    setAccessBusy(true);
    setAccessError('');
    try {
      const response = await fetch('/api/access', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password: accessPassword }),
      });
      const data = await response.json().catch(() => ({})) as { unlocked?: boolean; error?: string };
      if (!response.ok || !data.unlocked) {
        setAccessError(data.error ?? 'Não foi possível liberar o acesso.');
        setAccessPassword('');
        return;
      }
      setSiteUnlocked(true);
      setAccessPassword('');
      trackInteraction('access', 'password-unlocked');
    } catch {
      setAccessError('Falha de conexão. Tente novamente.');
    } finally {
      setAccessBusy(false);
    }
  }

  const planDistance = plannerMode === '5k' ? 5 : 3;
  const planSeconds = Math.round(pace * 60 * planDistance);
  const planTime = `${Math.floor(planSeconds / 3600).toString().padStart(2, '0')}:${Math.floor((planSeconds % 3600) / 60).toString().padStart(2, '0')}:${(planSeconds % 60).toString().padStart(2, '0')}`;
  const planLevel = pace <= 4.8 ? 'VELOCIDADE' : pace <= 6.4 ? 'PERFORMANCE' : pace <= 8 ? 'CONFORTO' : 'EXPERIÊNCIA';

  if (accessChecking) return (
    <main className="password-gate password-gate-checking">
      <div className="access-portal-background password-gate-background" aria-hidden="true"><i /><i /><i /></div>
      <div><PlexoStar /><span>VERIFICANDO ACESSO SEGURO…</span></div>
    </main>
  );

  if (!siteUnlocked) return (
    <main className="password-gate">
      <div className="access-portal-background password-gate-background" aria-hidden="true"><i /><i /><i /></div>
      <header className="access-portal-header password-gate-header">
        <div className="brand"><PlexoStar /><span>PLEXO.VIVA <i>{'// SECURITY GATE'}</i></span></div>
        <span>ACESSO RESTRITO • 2026</span>
      </header>
      <section className="password-gate-content">
        <div className="password-gate-card">
          <p className="access-portal-status"><i /> PORTAL PROTEGIDO</p>
          <span className="password-gate-index">GATE_01</span>
          <h1><span>ENTRADA</span><b>RESTRITA</b></h1>
          <p>Digite a senha do projeto piloto para acessar o portal da Halloween Run Cerquilho 2026.</p>
          <form onSubmit={unlockSite}>
            <label htmlFor="site-password">SENHA DE ACESSO</label>
            <div className="password-gate-field"><input id="site-password" type="password" value={accessPassword} onChange={(event) => setAccessPassword(event.target.value)} autoComplete="current-password" maxLength={64} placeholder="••••••••" aria-describedby="password-status" /><span aria-hidden="true">••</span></div>
            <button type="submit" disabled={accessBusy || !accessPassword.trim()}>{accessBusy ? 'VALIDANDO…' : 'LIBERAR ACESSO'} <span aria-hidden="true">→</span></button>
            <p className={accessError ? 'has-error' : ''} id="password-status" role="alert">{accessError || 'A senha será lembrada com segurança neste aparelho por 12 horas.'}</p>
          </form>
        </div>
      </section>
      <div className="access-portal-footer password-gate-footer"><span>PLEXO.VIVA / PROTOCOLO DE ACESSO</span><span>HALLOWEEN RUN • CERQUILHO</span></div>
    </main>
  );

  if (portalOpen) return (
    <main className="access-portal">
      <div className="access-portal-background" aria-hidden="true"><i /><i /><i /></div>
      <header className="access-portal-header">
        <div className="brand"><PlexoStar /><span>PLEXO.VIVA <i>{'// EVENT ACCESS'}</i></span></div>
        <span>PORTAL • 24.10.2026</span>
      </header>
      <section className="access-portal-content">
        <p className="access-portal-status"><i /> ACESSO À EXPERIÊNCIA LIBERADO</p>
        <h1><b>HALLOWEEN</b><strong>RUN_</strong><span>CERQUILHO</span></h1>
        <p className="access-portal-copy">Escolha sua entrada. A pista leva ao evento; o acesso administrativo abre o painel de controle.</p>
        <div className="access-portal-facts" aria-label="Informações do evento"><span><small>DATA</small><b>24 OUT 2026</b></span><span><small>LARGADA</small><b>19H</b></span><span><small>PERCURSOS</small><b>5K + 3K</b></span></div>
        <div className="access-portal-actions">
          <button type="button" onClick={() => { trackInteraction('access', 'event'); setPortalOpen(false); }}>ENTRAR NO EVENTO <span aria-hidden="true">↗</span></button>
          <a href="/admin" onClick={() => trackInteraction('access', 'admin')}><span>ACESSO ADM</span><small>LIBERADO POR ENQUANTO</small><b aria-hidden="true">→</b></a>
        </div>
      </section>
      <span className="access-portal-code" aria-hidden="true">NIGHT_ENTRY // CERQUILHO.SP</span>
      <div className="access-portal-footer"><span>PLEXO.VIVA / SEUMOMENTO</span><span>CORRA • SOBREVIVA • CELEBRE</span></div>
    </main>
  );

  return (
    <main className="event-shell">
      <audio ref={soundtrack} src="/halloween-run-soundtrack-v1.wav" loop preload="metadata" onPlay={() => setSoundOn(true)} onPause={() => setSoundOn(false)} />
      <span className="cursor-ghost" ref={cursorGhost} aria-hidden="true"><i /><i /></span>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Halloween Run Cerquilho — início">
          <PlexoStar /><span>PLEXO.VIVA <i>{'// PILOT 01'}</i></span>
        </a>
        <nav aria-label="Navegação principal">
          <a href="#informacoes">Informações</a><a href="#modalidades">Percursos</a><a href="#kit">Kit</a><a href="#premiacao">Premiação</a>
          <button className={`sound-toggle ${soundOn ? 'is-on' : ''}`} type="button" onClick={toggleSoundscape} aria-pressed={soundOn} aria-label={soundOn ? 'Pausar trilha sonora' : 'Ativar trilha sonora'}>
            <span aria-hidden="true" />{soundOn ? 'TRILHA ON' : 'OUVIR TRILHA'}
          </button>
        </nav>
      </header>

      <section className="hero hero-viva" id="inicio">
        <div className="hero-atmosphere" aria-hidden="true">
          <span className="hero-race-image" /><span className="fog fog-one" /><span className="fog fog-two" />
          <span className="road-line road-line-one" /><span className="road-line road-line-two" /><span className="scan-line" />
        </div>
        <div className="hero-copy">
          <div className="system-status"><span /><b>PORTAL DA PROVA ABERTO</b><i>24.10.2026 / CERQUILHO.SP</i></div>
          <p className="eyebrow">PLEXO.VIVA APRESENTA • CORRIDA NOTURNA</p>
          <h1><b className="hero-title-main">HALLOWEEN</b><span>RUN_</span><small className="hero-city">CERQUILHO</small></h1>
          <p className="hero-lead"><strong>Corra. Sobreviva. Celebre.</strong> Uma experiência noturna entre névoa, fantasias e quilômetros de arrepiar.</p>
          <div className="race-facts" aria-label="Informações principais do evento">
            <div><small>DATA</small><b>24 OUT 2026</b></div><div><small>START</small><b>19:00:00</b></div><div><small>MODOS</small><b>RUN 5K / WALK 3K</b></div>
          </div>
          <div className="hero-actions">
            <a className="primary-cta" href={TICKET_SPORTS_URL} target="_blank" rel="noreferrer" onClick={trackTicketSports}>INSCREVA-SE AGORA</a>
            <a className="secondary-cta" href="#informacoes">VER TODAS AS INFORMAÇÕES</a>
            <button className="whatsapp-cta" type="button" onClick={() => shareOnWhatsApp('hero')}><i aria-hidden="true">W</i> CHAMAR A GALERA</button>
          </div>
        </div>
        <aside className="experience-card night-console" aria-label="Contagem regressiva">
          <div className="console-head"><span>CONTAGEM PARA A LARGADA</span><i>24.10.2026</i></div>
          <div className="countdown"><b>{remaining.dias}<small>DIAS</small></b><b>{String(remaining.horas).padStart(2, '0')}<small>HORAS</small></b><b>{String(remaining.min).padStart(2, '0')}<small>MIN</small></b><b>{String(remaining.seg).padStart(2, '0')}<small>SEG</small></b></div>
          <div className="halloween-clock" role="img" aria-label={`Horário atual em Cerquilho: ${String(clock.horas).padStart(2, '0')}:${String(clock.min).padStart(2, '0')}:${String(clock.seg).padStart(2, '0')}`}>
            <div className="clock-face" aria-hidden="true">
              <div className="clock-digital"><small>HORA LOCAL</small><strong>{String(clock.horas).padStart(2, '0')}:{String(clock.min).padStart(2, '0')}</strong><em>:{String(clock.seg).padStart(2, '0')}</em><span><i /> CERQUILHO • GMT−3</span></div>
            </div>
          </div>
          <p>UMA NOITE.<br />DOIS PERCURSOS.<br /><em>NENHUMA DESCULPA.</em></p>
          <div className="console-foot"><span>● RELÓGIO AO VIVO</span><span>GMT−3 / CERQUILHO</span></div>
        </aside>
        <div className="hero-ticker" aria-hidden="true"><span>LARGADA ÀS 19H</span><i /><span>CORRIDA 5K</span><i /><span>CAMINHADA 3K</span><i /><span>CONCURSO DE FANTASIAS</span><i /><span>NÉVOA • LUZ • SOM</span><i /><span>CERQUILHO VAI CORRER</span></div>
      </section>

      <section className="sponsor-strip" id="parceiros" aria-label="Patrocinadores oficiais">
        <span>PATROCINADORES</span>
        <div className="sponsor-viewport">
          <div className="sponsor-logos">
            {[0, 1].map((copy) => <div className="sponsor-set" aria-hidden={copy === 1 ? 'true' : undefined} key={copy}>
              {sponsors.map((sponsor) => <a href={sponsor.href} target="_blank" rel="noreferrer" tabIndex={copy === 1 ? -1 : undefined} key={`${copy}-${sponsor.slug}`} aria-label={`Abrir site de ${sponsor.title}`} onClick={() => trackInteraction('partner', sponsor.slug)}><img src={sponsor.image} alt={copy === 1 ? '' : sponsor.alt} /></a>)}
            </div>)}
          </div>
        </div>
      </section>

      <section className="event-brief" id="informacoes">
        <div className="event-brief-head"><div><p className="section-tag">GUIA OFICIAL DA PROVA</p><h2>TUDO O QUE VOCÊ PRECISA ANTES DA LARGADA.</h2></div><p>Informações divulgadas para a edição 2026. Consulte sempre a página de inscrição para eventuais atualizações da organização.</p></div>
        <div className="event-brief-grid">
          <article><small>01 • DATA</small><b>24 OUT</b><span>Sábado, 2026</span></article>
          <article><small>02 • ARENA</small><b>18H</b><span>Abertura ao público</span></article>
          <article><small>03 • LARGADA</small><b>19H</b><span>Corrida 5K; caminhada na sequência</span></article>
          <article><small>04 • LOCAL</small><b>RECANTO</b><span>Av. Presidente Washington Luiz, 1250</span></article>
          <article><small>05 • INSCRIÇÕES</small><b>ATÉ 19/10</b><span>Ou enquanto houver vagas</span></article>
          <article><small>06 • REALIZAÇÃO</small><b>BENETTE</b><span>Sports • Experiências e Eventos Esportivos</span></article>
        </div>
        <div className="event-brief-actions"><a href={TICKET_SPORTS_URL} target="_blank" rel="noreferrer" onClick={trackTicketSports}>FAZER INSCRIÇÃO OFICIAL</a><a href={MAPS_URL} target="_blank" rel="noreferrer">VER LOCAL DA LARGADA</a><a href={REGULATIONS_URL} target="_blank" rel="noreferrer" onClick={() => trackInteraction('regulation', 'event-info')}>LER REGULAMENTO OFICIAL ↗</a></div>
      </section>

      <section className="promo-carousel" id="destaques" aria-roledescription="carrossel" aria-label="Destaques da Halloween Run">
        <div className="promo-track" style={{ transform: `translateX(-${promoIndex * 100}%)` }}>
          {promoBanners.map((banner, index) => (
            <article className={`promo-slide promo-slide-${banner.slug}`} key={banner.slug} aria-hidden={index !== promoIndex}>
              <img src={banner.image} alt={banner.alt} />
              <span className="promo-shadow" aria-hidden="true" />
              <span className="promo-fog" aria-hidden="true" />
              <div className="promo-copy">
                <small>{String(index + 1).padStart(2, '0')} / {String(promoBanners.length).padStart(2, '0')} • {banner.eyebrow}</small>
                <h2>{banner.title}</h2>
                <p>{banner.copy}</p>
                <a href={banner.href} target="_blank" rel="noreferrer" tabIndex={index === promoIndex ? 0 : -1} onClick={() => trackInteraction('highlight_cta', banner.slug)}>{banner.cta}<i aria-hidden="true">↗</i></a>
              </div>
              <b className="promo-watermark" aria-hidden="true">HALLOWEEN RUN</b>
            </article>
          ))}
        </div>
        <div className="promo-controls">
          <button type="button" onClick={() => changePromo(promoIndex - 1)} aria-label="Mostrar banner anterior">←</button>
          <div className="promo-dots" role="group" aria-label="Selecionar destaque">
            {promoBanners.map((banner, index) => <button type="button" key={banner.slug} className={index === promoIndex ? 'active' : ''} aria-current={index === promoIndex ? 'true' : undefined} aria-label={`Mostrar destaque ${index + 1}: ${banner.eyebrow}`} onClick={() => changePromo(index)} />)}
          </div>
          <span className="promo-progress" key={promoIndex} aria-hidden="true"><i /></span>
          <button type="button" onClick={() => changePromo(promoIndex + 1)} aria-label="Mostrar próximo banner">→</button>
        </div>
      </section>

      <section className="live-system" id="night-lab">
        <div className="live-system-head">
          <div><p className="section-tag">PLEXO.VIVA // NIGHT SYSTEM</p><h2>O EVENTO RESPONDE A VOCÊ.</h2></div>
          <p>Uma camada digital acompanha toda a jornada: descoberta, planejamento, inscrição, passe, compartilhamento e leitura de dados.</p>
        </div>

        <div className="system-grid">
          <article className="pulse-card tech-card">
            <div className="tech-card-head"><span>DEMO_EVENT_RADAR</span><i>CENÁRIO / PROJETO PILOTO</i></div>
            <div className="pulse-visual" role="img" aria-label="Radar demonstrativo com 259 pessoas confirmadas">
              <span className="pulse-grid" aria-hidden="true" />
              <span className="pulse-sweep" aria-hidden="true" />
              <span className="pulse-axis pulse-axis-x" aria-hidden="true" />
              <span className="pulse-axis pulse-axis-y" aria-hidden="true" />
              <span className="pulse-blip blip-one" aria-hidden="true">👻</span><span className="pulse-blip blip-two" aria-hidden="true">🎃</span><span className="pulse-blip blip-three" aria-hidden="true">🧛</span><span className="pulse-blip blip-four" aria-hidden="true">🧟</span><span className="pulse-blip blip-five" aria-hidden="true">🦇</span>
              <div className="pulse-core"><small>CONFIRMADOS</small><b>{DEMO_METRICS.confirmed}</b><em>PESSOAS</em></div>
              <span className="pulse-coordinates" aria-hidden="true">CQL • 15°49&apos;S / 47°16&apos;W</span>
            </div>
            <h3>RADAR DO EVENTO</h3>
            <p>Simulação visual de adesão em tempo real. O painel público exibe somente totais agregados, sem revelar dados pessoais.</p>
            <div className="live-metrics">
              <div><b>{metricNumber.format(Math.max(DEMO_METRICS.visitors, pulse.visitors))}</b><span>VISITANTES</span></div>
              <div><b>{metricNumber.format(Math.max(DEMO_METRICS.registrations, pulse.registrations))}</b><span>INTERESSADOS</span></div>
              <div><b>{metricNumber.format(Math.max(DEMO_METRICS.checkouts, pulse.checkouts))}</b><span>ACESSOS OFICIAIS</span></div>
            </div>
          </article>

          <article className="planner-card tech-card">
            <div className="tech-card-head"><span>PACE_SIMULATOR</span><i>PERSONALIZAÇÃO LOCAL</i></div>
            <h3>SIMULE SUA NOITE</h3>
            <p>Escolha o percurso e ajuste seu ritmo para receber uma previsão instantânea.</p>
            <div className="mode-switch" role="group" aria-label="Escolha do percurso">
              <button className={plannerMode === '5k' ? 'active' : ''} type="button" onClick={() => setPlannerMode('5k')}>RUN 5K</button>
              <button className={plannerMode === '3k' ? 'active' : ''} type="button" onClick={() => setPlannerMode('3k')}>WALK 3K</button>
            </div>
            <label className="pace-control">RITMO PREVISTO <b>{pace.toFixed(1).replace('.', ',')} min/km</b><input type="range" min="4" max="11" step="0.1" value={pace} onChange={(event) => setPace(Number(event.target.value))} /></label>
            <button className="planner-action" type="button" onClick={runPlanner}>PROCESSAR MEU PLANO</button>
            <div className="plan-result" id="race-plan-result"><small>PREVISÃO / {planLevel}</small><strong>{planTime}</strong><span>hidratação sugerida • chegada 60 min antes • aquecimento 15 min</span></div>
          </article>

          <article className="mobile-card tech-card photo-card">
            <div className="tech-card-head"><span>HALLOWEEN_PHOTO_BOOTH</span><i>CÂMERA / SEM UPLOAD</i></div>
            <div className="photo-booth-preview" aria-hidden="true">
              <img src="/gallery-costumes-v1.png" alt="" />
              <div><b>HALLOWEEN</b><strong>RUN_</strong><span>CERQUILHO</span><em>PHOTO BOOTH • 2026</em></div>
            </div>
            <h3>SUA FOTO ENTROU NA CORRIDA.</h3>
            <p>Escolha entre três molduras cinematográficas, pose para a câmera e leve uma lembrança temática pronta para baixar ou compartilhar.</p>
            <button className="photo-booth-launch" type="button" onClick={() => startPhotoCamera('user')}>ABRIR CÂMERA TEMÁTICA <i aria-hidden="true">↗</i></button>
            <small className="photo-privacy">A imagem fica somente no seu aparelho. Nenhuma foto é enviada ao site.</small>
          </article>
        </div>
      </section>

      <section className="event-gallery" id="prova">
        <div className="event-gallery-head">
          <div><p className="section-tag">GALERIA DA EXPERIÊNCIA • 2026</p><h2>UMA NOITE PARA<br />VIRAR MEMÓRIA.</h2></div>
          <div className="gallery-counter"><strong>{String(galleryPhotos.length).padStart(2, '0')}</strong><span>FLASHES<br />DA EXPERIÊNCIA</span><p>Toque em qualquer imagem para abrir a visualização completa.</p></div>
        </div>
        <div className="event-gallery-grid">
          {galleryPhotos.map((photo, index) => <button className={`event-gallery-shot gallery-frame-${(index % 5) + 1}`} type="button" key={`${photo.src}-${index}`} onClick={() => openGallery(index)} aria-label={`Abrir foto: ${photo.title}`}>
            <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
            <span className="gallery-expand" aria-hidden="true">↗</span>
            <div><small>{photo.label}</small><h3>{photo.title}</h3><p>{photo.description}</p></div>
          </button>)}
        </div>
        <div className="event-gallery-foot"><small>IMAGENS CONCEITUAIS • DIREÇÃO VISUAL PLEXO.VIVA</small><div><button type="button" onClick={() => shareOnWhatsApp('galeria')}>ENVIAR PARA UM AMIGO</button><a href={TICKET_SPORTS_URL} target="_blank" rel="noreferrer" onClick={trackTicketSports}>QUERO FAZER PARTE DESSA HISTÓRIA</a></div></div>
      </section>

      {galleryIndex !== null && galleryPhotos[galleryIndex] && <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Visualização ampliada da galeria" onClick={(event) => { if (event.target === event.currentTarget) setGalleryIndex(null); }}>
        <button className="gallery-close" type="button" onClick={() => setGalleryIndex(null)} aria-label="Fechar galeria">FECHAR ×</button>
        <button className="gallery-nav gallery-prev" type="button" onClick={() => stepGallery(-1)} aria-label="Foto anterior">←</button>
        <figure>
          <img src={galleryPhotos[galleryIndex].src} alt={galleryPhotos[galleryIndex].alt} />
          <figcaption><small>{galleryPhotos[galleryIndex].label}</small><h3>{galleryPhotos[galleryIndex].title}</h3><p>{galleryPhotos[galleryIndex].description}</p></figcaption>
        </figure>
        <button className="gallery-nav gallery-next" type="button" onClick={() => stepGallery(1)} aria-label="Próxima foto">→</button>
        <span className="gallery-position">{String(galleryIndex + 1).padStart(2, '0')} / {String(galleryPhotos.length).padStart(2, '0')}</span>
      </div>}

      <section className="modalities-section" id="modalidades">
        <div className="section-intro light"><p className="section-tag">ESCOLHA SEU DESAFIO</p><h2>DUAS FORMAS DE ENTRAR NESSA HISTÓRIA.</h2></div>
        <div className="modality-grid">
          <a className="modality-card run-card" data-bib="RUN 013" href={TICKET_SPORTS_URL} target="_blank" rel="noreferrer" onClick={trackTicketSports} aria-label="Abrir inscrição oficial para a corrida de 5 quilômetros">
            <span className="modality-haunt" aria-hidden="true"><i /><i /><b>🦇</b></span><div><span>MODALIDADE 01 • RITMO DE FUGA</span><strong>5K</strong><h3>CORRIDA</h3></div><ul><li>Chip de cronometragem</li><li>Classificação geral e por faixa etária</li><li>Troféus masculino e feminino</li></ul><span className="modality-cta">INSCREVER NA CORRIDA 5K <i>↗</i></span>
          </a>
          <a className="modality-card walk-card" data-bib="WALK 103" href={TICKET_SPORTS_URL} target="_blank" rel="noreferrer" onClick={trackTicketSports} aria-label="Abrir inscrição oficial para a caminhada de 3 quilômetros">
            <span className="modality-haunt" aria-hidden="true"><i /><i /><b>👻</b></span><div><span>MODALIDADE 02 • PASSOS NA NÉVOA</span><strong>3K</strong><h3>CAMINHADA</h3></div><ul><li>Experiência recreativa, sem classificação</li><li>Para todos os ritmos</li><li>Medalha de participação</li></ul><span className="modality-cta">INSCREVER NA CAMINHADA 3K <i>↗</i></span>
          </a>
        </div>
      </section>

      <section className="kit-section" id="kit">
        <div className="kit-copy"><p className="section-tag">KIT DO ATLETA • EDIÇÃO 2026</p><h2>O QUE VEM NO SEU KIT.</h2><p>O participante recebe os itens divulgados pela organização, além de estrutura de hidratação e seguro atleta. O desenho e as cores finais dos produtos devem ser confirmados na página oficial.</p><div className="kit-notice"><small>RETIRADA DO KIT</small><b>LOCAL E HORÁRIO EM BREVE</b><span>A Benette Sports divulgará os detalhes nos canais oficiais.</span></div><a className="section-cta" href={TICKET_SPORTS_URL} target="_blank" rel="noreferrer" onClick={trackTicketSports}>GARANTIR MEU KIT E INSCRIÇÃO</a></div>
        <div className="kit-grid">
          {[['CAMISETA OFICIAL','Item oficial da edição'],['MEIA OFICIAL','Incluída no kit divulgado'],['MEDALHA','Para participantes que concluírem'],['NÚMERO DE PEITO','Identificação obrigatória'],['CHIP 5K','Cronometragem da corrida'],['HIDRATAÇÃO + SEGURO','Apoio durante a experiência']].map(([item, detail], index) => <article key={item}><span>{String(index + 1).padStart(2, '0')}</span><div><b>{item}</b><small>{detail}</small></div></article>)}
        </div>
      </section>

      <section className="awards-section" id="premiacao">
        <div className="awards-copy"><p className="section-tag">TROFÉUS E PREMIAÇÃO</p><h2>QUEM ENCARA A NOITE DEIXA SUA MARCA.</h2><p>A premiação é feita com troféus. Não há prêmio em dinheiro, e a caminhada de 3 km não possui classificação por colocação.</p><a className="section-cta dark" href={TICKET_SPORTS_URL} target="_blank" rel="noreferrer" onClick={trackTicketSports}>QUERO DISPUTAR ESSE TROFÉU</a></div>
        <div className="award-list">
          <article><b>1º—5º</b><span><strong>GERAL 5K</strong>Troféu masculino e feminino</span><i>TROFÉU</i></article>
          <article><b>1º—3º</b><span><strong>FAIXAS ETÁRIAS 5K</strong>Troféu masculino e feminino</span><i>TROFÉU</i></article>
          <article><b>TOP 3</b><span><strong>MELHOR FANTASIA</strong>Atividade recreativa aberta ao evento</span><i>TROFÉU</i></article>
          <article><b>01</b><span><strong>MAIOR EQUIPE</strong>Troféu para o maior grupo inscrito</span><i>TROFÉU</i></article>
        </div>
      </section>

      <section className="location-section" id="local">
        <div className="location-map">
          <iframe src="https://www.google.com/maps?q=Recanto%20do%20Sol%2C%20Avenida%20Presidente%20Washington%20Luiz%2C%201250%2C%20Cerquilho%2C%20SP&z=16&output=embed" title="Mapa real do Recanto do Sol em Cerquilho" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          <div className="map-cinema-layer" aria-hidden="true"><span className="map-fog map-fog-one" /><span className="map-fog map-fog-two" /><i className="map-corner corner-one" /><i className="map-corner corner-two" /><i className="map-corner corner-three" /><i className="map-corner corner-four" /></div>
          <a className="event-map-marker" href={MAPS_URL} target="_blank" rel="noreferrer" aria-label="Abrir o local da largada no Google Maps">
            <span className="marker-pulse marker-pulse-one" />
            <span className="marker-pulse marker-pulse-two" />
            <span className="marker-pin" />
            <b>LOCAL DA LARGADA</b>
          </a>
          <div className="map-bats" aria-hidden="true"><i>🦇</i><i>🦇</i><i>🦇</i></div>
          <div className="map-live-badge"><i /> MAPA REAL • CERQUILHO</div>
          <div className="map-place-card"><small>DESTINO DA NOITE</small><b>RECANTO DO SOL</b><span>AV. PRES. WASHINGTON LUIZ, 1250</span></div>
          <div className="map-cinema-code" aria-hidden="true">CQL_CAM_01 • 24.10.26 • REC</div>
        </div>
        <div className="location-copy"><p className="section-tag">ONDE A NOITE COMEÇA</p><h2>RECANTO DO SOL,<br />CERQUILHO/SP</h2><p>Arena aberta a partir das 18h. Largada às 19h na Avenida Presidente Washington Luiz, 1250.</p><div className="location-actions"><a href={MAPS_URL} target="_blank" rel="noreferrer">Abrir no mapa</a><a href="/halloween-run-cerquilho-2026.ics">Adicionar à agenda</a></div></div>
      </section>

      <section className="faq-section"><div><p className="section-tag">DÚVIDAS RÁPIDAS</p><h2>ANTES DA LARGADA.</h2></div><div className="faq-list">
        <details><summary>Quando e onde acontece?</summary><p>Dia 24 de outubro de 2026. A arena abre às 18h e a corrida de 5 km larga às 19h, na Avenida Presidente Washington Luiz, 1250, Recanto do Sol, Cerquilho/SP.</p></details>
        <details><summary>Como faço a inscrição?</summary><p>A vaga é garantida somente após concluir a inscrição e o pagamento na plataforma oficial Ticket Sports, acessível pelos botões de inscrição deste site.</p></details>
        <details><summary>O que está incluído no kit?</summary><p>Camiseta oficial, meia oficial, medalha de participação, número de peito e chip para a corrida de 5 km, além de hidratação e seguro atleta.</p></details>
        <details><summary>Quem recebe troféu?</summary><p>Na corrida de 5 km, recebem troféus os cinco primeiros da classificação geral e os três primeiros das faixas etárias, no masculino e feminino. Também há troféu para a maior equipe e para o Top 3 do concurso de fantasias.</p></details>
        <details><summary>A caminhada tem classificação?</summary><p>Não. A caminhada de 3 km é recreativa, sem classificação ou premiação por colocação.</p></details>
        <details><summary>Quando será a retirada do kit?</summary><p>O local e os horários serão divulgados em breve pelos canais oficiais da Benette Sports.</p></details>
      </div></section>

      <footer ref={footerElement}>
        <div className="footer-main">
          <div className="brand"><PlexoStar /><span>PLEXO.VIVA // HALLOWEEN RUN</span></div>
          <p>24 OUT 2026 • 19H • CERQUILHO/SP</p>
          <div className="footer-links"><a href={TICKET_SPORTS_URL} target="_blank" rel="noreferrer" onClick={trackTicketSports}>Ticket Sports</a><a href={REGULATIONS_URL} target="_blank" rel="noreferrer" onClick={() => trackInteraction('regulation', 'footer')}>Regulamento</a></div>
        </div>
        <div className="footer-signatures" aria-label="Créditos de criação e tecnologia">
          <span className="footer-credit-label">CRIAÇÃO + TECNOLOGIA</span>
          <div className="footer-logo plexo-momento-logo" aria-label="Plexo Viva Seu Momento">
            <PlexoStar className="footer-star" /><span><strong>PLEXO.VIVA</strong><small>/ SEUMOMENTO</small></span>
          </div>
          <i aria-hidden="true" />
          <div className="footer-logo infotech-logo" aria-label="InfoTech ponto Io">
            <b>IT.</b><span><strong>InfoTech</strong><small>.Io</small></span>
          </div>
        </div>
      </footer>

      <button className={`whatsapp-float ${footerVisible ? 'is-footer-visible' : ''}`} type="button" onClick={() => shareOnWhatsApp('flutuante')} aria-label="Compartilhar a Halloween Run pelo WhatsApp">
        <span aria-hidden="true">W</span><b>COMPARTILHAR</b><small>WHATSAPP</small>
      </button>

      {photoBoothOpen && <div className="photo-booth" role="dialog" aria-modal="true" aria-labelledby="photo-booth-title">
        <div className="photo-booth-head"><div><small>PLEXO.VIVA / PHOTO_BOOTH</small><h2 id="photo-booth-title">FOTO FANTASMA</h2></div><button type="button" onClick={closePhotoBooth} aria-label="Fechar câmera temática">FECHAR ×</button></div>
        <div className={`photo-booth-stage stage-${photoFrame}`}>
          <video className={cameraFacing === 'user' ? 'is-user' : ''} ref={cameraVideo} playsInline muted />
          {capturedPhoto && <img className="photo-result" src={capturedPhoto} alt="Foto com a moldura Halloween Run Cerquilho 2026" />}
          {!capturedPhoto && <div className={`photo-frame-overlay frame-${photoFrame}`} aria-hidden="true"><div className="frame-logo"><b>HALLOWEEN</b><strong>RUN_</strong><span>CERQUILHO</span></div><div className="frame-footer"><small>{photoFrame === 'largada' ? 'LARGADA NEON' : photoFrame === 'fantasma' ? 'NÉVOA FANTASMA' : 'NOITE VAMPIRA'}</small><b>HALLOWEEN RUN CERQUILHO • 2026</b><i>24.10 • RUN 5K / WALK 3K</i></div><em>👻</em><em>🦇</em></div>}
          {!cameraReady && !capturedPhoto && <div className="camera-wait"><span /><b>{cameraMessage}</b></div>}
        </div>
        {!capturedPhoto && <div className="photo-frame-picker" role="group" aria-label="Escolha a moldura da foto"><button className={photoFrame === 'largada' ? 'active' : ''} type="button" onClick={() => setPhotoFrame('largada')}>LARGADA NEON</button><button className={photoFrame === 'fantasma' ? 'active' : ''} type="button" onClick={() => setPhotoFrame('fantasma')}>NÉVOA FANTASMA</button><button className={photoFrame === 'vampira' ? 'active' : ''} type="button" onClick={() => setPhotoFrame('vampira')}>NOITE VAMPIRA</button></div>}
        <p className="photo-booth-status" aria-live="polite">{cameraMessage}</p>
        <div className="photo-booth-controls">
          {capturedPhoto ? <>
            <button type="button" onClick={shareThemedPhoto}>COMPARTILHAR FOTO</button>
            <button type="button" onClick={downloadThemedPhoto}>BAIXAR FOTO</button>
            <button type="button" onClick={() => startPhotoCamera(cameraFacing)}>TIRAR OUTRA</button>
          </> : <>
            <button className="photo-shutter" type="button" onClick={captureThemedPhoto} disabled={!cameraReady} aria-label="Tirar foto"><span /></button>
            <button type="button" onClick={() => startPhotoCamera(cameraFacing === 'user' ? 'environment' : 'user')}>TROCAR CÂMERA</button>
          </>}
        </div>
        <canvas ref={photoCanvas} hidden />
      </div>}
    </main>
  );
}
