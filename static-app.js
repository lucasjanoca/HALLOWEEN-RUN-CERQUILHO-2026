'use client';
import React, { useEffect, useMemo, useRef, useState } from 'https://esm.unpkg.com/react@18.3.1';
const EVENT_DATE = new Date('2026-10-24T19:00:00-03:00').getTime();
const TICKET_SPORTS_URL = 'https://www.ticketsports.com.br/e/HALLOWEEN+RUN+CERQUILHO+2026+-87479';
const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Avenida+Presidente+Washington+Luiz+1250+Cerquilho+SP';
const REGULATIONS_URL = 'https://storagefileta.blob.core.windows.net/ticketagora/arquivos/evento/87479/4ac25ebbecb44e10a57da36255684df8639177476264698775.pdf';
const DEMO_METRICS = { visitors: 1842, registrations: 324, confirmed: 259, checkouts: 286 };
const metricNumber = new Intl.NumberFormat('pt-BR');
function PlexoStar({ className = '' }) {
    return React.createElement("span", { className: `plexo-star ${className}`.trim(), "aria-hidden": "true" },
        React.createElement("span", null));
}
const DEFAULT_GALLERY_PHOTOS = [
    { src: './public/gallery-start-v1.png', label: '01 • LARGADA', title: 'O segundo antes do caos.', description: 'Luzes, fumaça e aquela tensão boa antes do primeiro passo.', alt: 'Imagem conceitual de atletas preparados para a largada noturna' },
    { src: './public/gallery-costumes-v1.png', label: '02 • FANTASIAS', title: 'A cidade entra no personagem.', description: 'Criatividade, energia e uma arena inteira vestida para a noite.', alt: 'Imagem conceitual de corredores fantasiados reunidos antes da prova' },
    { src: './public/gallery-course-v1.png', label: '03 • PERCURSO', title: 'Quilômetros entre luz e névoa.', description: 'O asfalto ganha cor enquanto cada atleta encontra o próprio ritmo.', alt: 'Imagem conceitual de atletas correndo em uma avenida iluminada à noite' },
    { src: './public/gallery-medals-v1.png', label: '04 • MEDALHAS', title: 'A chegada merece ser registrada.', description: 'O esforço vira medalha, abraço e fotografia para guardar.', alt: 'Imagem conceitual de atletas mostrando suas medalhas após a corrida' },
    { src: './public/gallery-finish-v1.png', label: '05 • CELEBRAÇÃO', title: 'A linha final acende a festa.', description: 'Depois da prova, a experiência continua com música e encontros.', alt: 'Imagem conceitual de atletas fantasiados celebrando após a chegada' },
];
const DEFAULT_PROMO_BANNERS = [
    {
        slug: 'beloto',
        eyebrow: 'ATRAÇÃO CONFIRMADA • 2026',
        title: 'BELOTO COMANDA O RITMO.',
        copy: 'O baterista @mr.beloto entra no percurso para transformar um dos pontos da prova em uma explosão de energia ao vivo.',
        image: './public/banner-beloto-instagram.jpg',
        alt: 'Baterista Beloto em apresentação com iluminação roxa e fumaça',
        href: 'https://www.instagram.com/halloweenruncerquilho/p/DboJLoUxhSW/',
        cta: 'VER ANÚNCIO OFICIAL',
    },
    {
        slug: 'fantasias',
        eyebrow: 'CONCURSO DE FANTASIAS',
        title: 'ENTRE NA CORRIDA. ENTRE NO PERSONAGEM.',
        copy: 'Prepare a produção mais criativa da noite e transforme a arena em um desfile de monstros, lendas e personagens inesquecíveis.',
        image: './public/gallery-costumes-v1.png',
        alt: 'Corredores fantasiados reunidos em uma corrida noturna temática de Halloween',
        href: TICKET_SPORTS_URL,
        cta: 'GARANTIR MINHA VAGA',
    },
    {
        slug: 'percursos',
        eyebrow: 'CORRIDA 5K • CAMINHADA 3K',
        title: 'DOIS PERCURSOS. UMA NOITE DE ARREPIAR.',
        copy: 'Escolha competir nos 5 km ou viver a caminhada de 3 km. Luz, névoa e adrenalina acompanham cada passo.',
        image: './public/gallery-course-v1.png',
        alt: 'Atletas correndo em uma avenida iluminada durante a noite',
        href: TICKET_SPORTS_URL,
        cta: 'ESCOLHER MEU PERCURSO',
    },
    {
        slug: 'trofeus',
        eyebrow: 'TROFÉUS • PREMIAÇÃO',
        title: 'O PÓDIO TAMBÉM VAI ASSOMBRAR.',
        copy: 'A corrida 5K terá classificação geral e por faixa etária, com troféus masculino e feminino para celebrar quem dominar a noite.',
        image: './public/gallery-medals-v1.png',
        alt: 'Atletas exibindo medalhas depois de uma corrida noturna',
        href: TICKET_SPORTS_URL,
        cta: 'VER INSCRIÇÃO OFICIAL',
    },
];
const DEFAULT_SPONSORS = [
    { slug: 'centope', title: 'Centopé', image: './public/sponsor-centope.webp', href: 'https://centope.com.br/', alt: 'Logotipo Centopé' },
    { slug: 'ford', title: 'Ford', image: './public/sponsor-ford.png', href: 'https://www.grupoandreta.com.br/', alt: 'Logotipo Ford' },
    { slug: 'grupo-andreta', title: 'Grupo Andreta', image: 'https://production.autoforce.com/uploads/group/logo_white/2872/logo_webp_comprar-grupo-andreta_1950722229.png.webp', href: 'https://www.grupoandreta.com.br/', alt: 'Logotipo Grupo Andreta' },
];
function countdown() {
    const remaining = Math.max(0, EVENT_DATE - Date.now());
    return {
        dias: Math.floor(remaining / 86400000),
        horas: Math.floor((remaining / 3600000) % 24),
        min: Math.floor((remaining / 60000) % 60),
        seg: Math.floor((remaining / 1000) % 60),
    };
}
function cerquilhoClock() {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    }).formatToParts(new Date());
    const read = (type) => Number(parts.find((part) => part.type === type)?.value ?? 0);
    return { horas: read('hour') % 24, min: read('minute'), seg: read('second') };
}
function getSessionId() {
    const key = 'halloween-run-session';
    const existing = window.sessionStorage.getItem(key);
    if (existing)
        return existing;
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
function drawCinematicPhotoFrame(context, width, height, frame) {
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
        for (const [x, y, radius] of [[250, 760, 360], [820, 880, 420], [540, 1040, 460]]) {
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
const STATIC_STORAGE_KEY = 'halloween-run-static-metrics-v1';
const STATIC_ACCESS_KEY = 'halloween-run-static-access-until';
const STATIC_CONTENT_KEY = 'halloween-run-static-content-v1';
function readStaticMetrics() {
    try {
        const raw = localStorage.getItem(STATIC_STORAGE_KEY);
        if (raw)
            return { interactions: {}, events: [], visitors: 0, registrations: 0, active: 0, checkouts: 0, ...JSON.parse(raw) };
    }
    catch { }
    return { visitors: 0, registrations: 0, active: 0, checkouts: 0, interactions: {}, events: [] };
}
function writeStaticMetrics(next) {
    try {
        localStorage.setItem(STATIC_STORAGE_KEY, JSON.stringify(next));
    }
    catch { }
}
function markStaticVisit() {
    const key = 'halloween-run-static-visited';
    const metrics = readStaticMetrics();
    if (!sessionStorage.getItem(key)) {
        metrics.visitors += 1;
        sessionStorage.setItem(key, '1');
    }
    metrics.active = 1;
    writeStaticMetrics(metrics);
    return metrics;
}
function staticTrack(type, metadata = '') {
    const metrics = readStaticMetrics();
    metrics.interactions[type] = (metrics.interactions[type] ?? 0) + 1;
    metrics.events = [{ type, metadata, at: Date.now() }, ...(metrics.events ?? [])].slice(0, 250);
    if (type === 'ticket')
        metrics.checkouts += 1;
    writeStaticMetrics(metrics);
}
export default function Home() {
    const [remaining, setRemaining] = useState({ dias: 0, horas: 0, min: 0, seg: 0 });
    const [clock, setClock] = useState({ horas: 0, min: 0, seg: 0 });
    const [soundOn, setSoundOn] = useState(false);
    const [pulse, setPulse] = useState({ registrations: 0, visitors: 0, active: 0, checkouts: 0 });
    const [pace, setPace] = useState(6);
    const [plannerMode, setPlannerMode] = useState('5k');
    const [promoBanners, setPromoBanners] = useState(DEFAULT_PROMO_BANNERS);
    const [galleryPhotos, setGalleryPhotos] = useState(DEFAULT_GALLERY_PHOTOS);
    const [sponsors, setSponsors] = useState(DEFAULT_SPONSORS);
    const [promoIndex, setPromoIndex] = useState(0);
    const [galleryIndex, setGalleryIndex] = useState(null);
    const [photoBoothOpen, setPhotoBoothOpen] = useState(false);
    const [cameraMessage, setCameraMessage] = useState('PREPARANDO CÂMERA…');
    const [cameraReady, setCameraReady] = useState(false);
    const [cameraFacing, setCameraFacing] = useState('user');
    const [capturedPhoto, setCapturedPhoto] = useState(null);
    const [photoFrame, setPhotoFrame] = useState('largada');
    const [footerVisible, setFooterVisible] = useState(false);
    const [portalOpen, setPortalOpen] = useState(true);
    const [siteUnlocked, setSiteUnlocked] = useState(false);
    const [accessChecking, setAccessChecking] = useState(true);
    const [accessPassword, setAccessPassword] = useState('');
    const [accessBusy, setAccessBusy] = useState(false);
    const [accessError, setAccessError] = useState('');
    const soundtrack = useRef(null);
    const cameraStream = useRef(null);
    const cameraVideo = useRef(null);
    const photoCanvas = useRef(null);
    const lastBannerView = useRef('');
    const cursorGhost = useRef(null);
    const footerElement = useRef(null);
    const campaign = useMemo(() => typeof window === 'undefined' ? { utmSource: '', utmMedium: '', utmCampaign: '' } : getCampaign(), []);
    useEffect(() => {
        const tick = () => { setRemaining(countdown()); setClock(cerquilhoClock()); };
        tick();
        const timer = window.setInterval(tick, 1000);
        return () => window.clearInterval(timer);
    }, []);
    useEffect(() => {
        try {
            const until = Number(localStorage.getItem(STATIC_ACCESS_KEY) ?? 0);
            setSiteUnlocked(until > Date.now());
        }
        catch {
            setSiteUnlocked(false);
        }
        setAccessChecking(false);
    }, []);
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
            return;
        if (!promoBanners.length)
            return;
        const timer = window.setTimeout(() => setPromoIndex((current) => (current + 1) % promoBanners.length), 10000);
        return () => window.clearTimeout(timer);
    }, [promoIndex, promoBanners.length]);
    useEffect(() => {
        const footer = footerElement.current;
        if (!footer || !('IntersectionObserver' in window))
            return;
        const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), { threshold: 0.08 });
        observer.observe(footer);
        return () => observer.disconnect();
    }, [portalOpen]);
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STATIC_CONTENT_KEY);
            if (!saved)
                return;
            const data = JSON.parse(saved);
            if (data.banners?.length)
                setPromoBanners(data.banners);
            if (data.photos?.length)
                setGalleryPhotos(data.photos);
            if (data.sponsors?.length)
                setSponsors(data.sponsors);
        }
        catch { }
    }, []);
    useEffect(() => {
        const current = promoBanners[promoIndex];
        if (!current || lastBannerView.current === current.slug)
            return;
        lastBannerView.current = current.slug;
        trackInteraction('banner_view', current.slug);
    }, [promoBanners, promoIndex]);
    useEffect(() => {
        getSessionId();
        setPulse(markStaticVisit());
    }, [campaign]);
    useEffect(() => {
        const refreshPulse = () => setPulse(readStaticMetrics());
        refreshPulse();
        const timer = window.setInterval(refreshPulse, 30000);
        return () => window.clearInterval(timer);
    }, []);
    useEffect(() => {
        if ('serviceWorker' in navigator)
            navigator.serviceWorker.register('./sw.js').catch(() => undefined);
    }, []);
    useEffect(() => {
        const ghost = cursorGhost.current;
        if (!ghost || window.matchMedia('(hover: none)').matches)
            return;
        let frame = 0;
        let x = -40;
        let y = -40;
        const render = () => {
            ghost.style.transform = `translate3d(${x - 9}px, ${y - 10}px, 0)`;
            ghost.classList.add('is-visible');
            frame = 0;
        };
        const move = (event) => {
            if (event.pointerType === 'touch')
                return;
            x = event.clientX;
            y = event.clientY;
            if (!frame)
                frame = window.requestAnimationFrame(render);
        };
        const hide = () => ghost.classList.remove('is-visible');
        window.addEventListener('pointermove', move, { passive: true });
        document.documentElement.addEventListener('mouseleave', hide);
        return () => {
            window.removeEventListener('pointermove', move);
            document.documentElement.removeEventListener('mouseleave', hide);
            if (frame)
                window.cancelAnimationFrame(frame);
        };
    }, [portalOpen]);
    useEffect(() => {
        if (galleryIndex === null)
            return;
        const previousOverflow = document.body.style.overflow;
        const onKeyDown = (event) => {
            if (event.key === 'Escape')
                setGalleryIndex(null);
            if (event.key === 'ArrowLeft')
                setGalleryIndex((current) => current === null ? 0 : (current - 1 + galleryPhotos.length) % galleryPhotos.length);
            if (event.key === 'ArrowRight')
                setGalleryIndex((current) => current === null ? 0 : (current + 1) % galleryPhotos.length);
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKeyDown);
        return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown); };
    }, [galleryIndex, galleryPhotos.length]);
    function toggleSoundscape() {
        const audio = soundtrack.current;
        if (!audio)
            return;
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
    function trackInteraction(eventType, metadata = '') {
        staticTrack(eventType, metadata);
    }
    function shareOnWhatsApp(source) {
        const eventUrl = window.location.href.split('#')[0].split('?')[0];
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
    function changePromo(nextIndex) {
        if (!promoBanners.length)
            return;
        const normalizedIndex = (nextIndex + promoBanners.length) % promoBanners.length;
        setPromoIndex(normalizedIndex);
        trackInteraction('highlight_banner', promoBanners[normalizedIndex].slug);
    }
    function openGallery(index) {
        setGalleryIndex(index);
        trackInteraction('gallery', galleryPhotos[index].label);
    }
    function stepGallery(direction) {
        setGalleryIndex((current) => current === null ? 0 : (current + direction + galleryPhotos.length) % galleryPhotos.length);
    }
    async function startPhotoCamera(facing) {
        cameraStream.current?.getTracks().forEach((track) => track.stop());
        cameraStream.current = null;
        setPhotoBoothOpen(true);
        setCapturedPhoto(null);
        setCameraReady(false);
        setCameraFacing(facing);
        setCameraMessage('SOLICITANDO ACESSO À CÂMERA…');
        trackInteraction('photo_booth', `open:${facing}`);
        try {
            if (!navigator.mediaDevices?.getUserMedia)
                throw new Error('camera unavailable');
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: facing }, width: { ideal: 1440 }, height: { ideal: 1800 } },
                audio: false,
            });
            cameraStream.current = stream;
            await new Promise((resolve) => window.requestAnimationFrame(() => resolve()));
            if (cameraVideo.current) {
                cameraVideo.current.srcObject = stream;
                await cameraVideo.current.play();
            }
            setCameraReady(true);
            setCameraMessage('CÂMERA PRONTA • ENTRE NA MOLDURA');
        }
        catch {
            setCameraReady(false);
            setCameraMessage('NÃO FOI POSSÍVEL ABRIR A CÂMERA • VERIFIQUE A PERMISSÃO');
        }
    }
    function closePhotoBooth() {
        cameraStream.current?.getTracks().forEach((track) => track.stop());
        cameraStream.current = null;
        if (cameraVideo.current)
            cameraVideo.current.srcObject = null;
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
        if (!context)
            return;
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
        if (!capturedPhoto)
            return;
        const link = document.createElement('a');
        link.href = capturedPhoto;
        link.download = 'halloween-run-cerquilho-2026.jpg';
        link.click();
        trackInteraction('photo_booth', 'download');
    }
    async function shareThemedPhoto() {
        if (!capturedPhoto)
            return;
        const blob = await fetch(capturedPhoto).then((response) => response.blob());
        const file = new File([blob], 'halloween-run-cerquilho-2026.jpg', { type: 'image/jpeg' });
        const shareData = { title: 'Halloween Run Cerquilho 2026', text: 'A noite vai correr! 🎃🏃', files: [file] };
        if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
            await navigator.share(shareData).then(() => trackInteraction('photo_booth', 'share')).catch(() => undefined);
            return;
        }
        downloadThemedPhoto();
    }
    function trackTicketSports() {
        staticTrack('ticket', 'ticketsports');
        setPulse(readStaticMetrics());
    }
    async function unlockSite(event) {
        event.preventDefault();
        if (!accessPassword.trim() || accessBusy)
            return;
        setAccessBusy(true);
        setAccessError('');
        try {
            localStorage.setItem(STATIC_ACCESS_KEY, String(Date.now() + 12 * 60 * 60 * 1000));
            setSiteUnlocked(true);
            setAccessPassword('');
            staticTrack('access', 'password-unlocked');
        }
        catch {
            setAccessError('Não foi possível salvar o acesso neste navegador.');
        }
        finally {
            setAccessBusy(false);
        }
    }
    const planDistance = plannerMode === '5k' ? 5 : 3;
    const planSeconds = Math.round(pace * 60 * planDistance);
    const planTime = `${Math.floor(planSeconds / 3600).toString().padStart(2, '0')}:${Math.floor((planSeconds % 3600) / 60).toString().padStart(2, '0')}:${(planSeconds % 60).toString().padStart(2, '0')}`;
    const planLevel = pace <= 4.8 ? 'VELOCIDADE' : pace <= 6.4 ? 'PERFORMANCE' : pace <= 8 ? 'CONFORTO' : 'EXPERIÊNCIA';
    if (accessChecking)
        return (React.createElement("main", { className: "password-gate password-gate-checking" },
            React.createElement("div", { className: "access-portal-background password-gate-background", "aria-hidden": "true" },
                React.createElement("i", null),
                React.createElement("i", null),
                React.createElement("i", null)),
            React.createElement("div", null,
                React.createElement(PlexoStar, null),
                React.createElement("span", null, "VERIFICANDO ACESSO SEGURO\u2026"))));
    if (!siteUnlocked)
        return (React.createElement("main", { className: "password-gate" },
            React.createElement("div", { className: "access-portal-background password-gate-background", "aria-hidden": "true" },
                React.createElement("i", null),
                React.createElement("i", null),
                React.createElement("i", null)),
            React.createElement("header", { className: "access-portal-header password-gate-header" },
                React.createElement("div", { className: "brand" },
                    React.createElement(PlexoStar, null),
                    React.createElement("span", null,
                        "PLEXO.VIVA ",
                        React.createElement("i", null, '// SECURITY GATE'))),
                React.createElement("span", null, "ACESSO RESTRITO \u2022 2026")),
            React.createElement("section", { className: "password-gate-content" },
                React.createElement("div", { className: "password-gate-card" },
                    React.createElement("p", { className: "access-portal-status" },
                        React.createElement("i", null),
                        " PORTAL PROTEGIDO"),
                    React.createElement("span", { className: "password-gate-index" }, "GATE_01"),
                    React.createElement("h1", null,
                        React.createElement("span", null, "ENTRADA"),
                        React.createElement("b", null, "RESTRITA")),
                    React.createElement("p", null, "Digite a senha do projeto piloto para acessar o portal da Halloween Run Cerquilho 2026."),
                    React.createElement("form", { onSubmit: unlockSite },
                        React.createElement("label", { htmlFor: "site-password" }, "SENHA DE ACESSO"),
                        React.createElement("div", { className: "password-gate-field" },
                            React.createElement("input", { id: "site-password", type: "password", value: accessPassword, onChange: (event) => setAccessPassword(event.target.value), autoComplete: "current-password", maxLength: 64, placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", "aria-describedby": "password-status" }),
                            React.createElement("span", { "aria-hidden": "true" }, "\u2022\u2022")),
                        React.createElement("button", { type: "submit", disabled: accessBusy || !accessPassword.trim() },
                            accessBusy ? 'VALIDANDO…' : 'LIBERAR ACESSO',
                            " ",
                            React.createElement("span", { "aria-hidden": "true" }, "\u2192")),
                        React.createElement("p", { className: accessError ? 'has-error' : '', id: "password-status", role: "alert" }, accessError || 'A senha será lembrada com segurança neste aparelho por 12 horas.')))),
            React.createElement("div", { className: "access-portal-footer password-gate-footer" },
                React.createElement("span", null, "PLEXO.VIVA / PROTOCOLO DE ACESSO"),
                React.createElement("span", null, "HALLOWEEN RUN \u2022 CERQUILHO"))));
    if (portalOpen)
        return (React.createElement("main", { className: "access-portal" },
            React.createElement("div", { className: "access-portal-background", "aria-hidden": "true" },
                React.createElement("i", null),
                React.createElement("i", null),
                React.createElement("i", null)),
            React.createElement("header", { className: "access-portal-header" },
                React.createElement("div", { className: "brand" },
                    React.createElement(PlexoStar, null),
                    React.createElement("span", null,
                        "PLEXO.VIVA ",
                        React.createElement("i", null, '// EVENT ACCESS'))),
                React.createElement("span", null, "PORTAL \u2022 24.10.2026")),
            React.createElement("section", { className: "access-portal-content" },
                React.createElement("p", { className: "access-portal-status" },
                    React.createElement("i", null),
                    " ACESSO \u00C0 EXPERI\u00CANCIA LIBERADO"),
                React.createElement("h1", null,
                    React.createElement("b", null, "HALLOWEEN"),
                    React.createElement("strong", null, "RUN_"),
                    React.createElement("span", null, "CERQUILHO")),
                React.createElement("p", { className: "access-portal-copy" }, "Escolha sua entrada. A pista leva ao evento; o acesso administrativo abre o painel de controle."),
                React.createElement("div", { className: "access-portal-facts", "aria-label": "Informa\u00E7\u00F5es do evento" },
                    React.createElement("span", null,
                        React.createElement("small", null, "DATA"),
                        React.createElement("b", null, "24 OUT 2026")),
                    React.createElement("span", null,
                        React.createElement("small", null, "LARGADA"),
                        React.createElement("b", null, "19H")),
                    React.createElement("span", null,
                        React.createElement("small", null, "PERCURSOS"),
                        React.createElement("b", null, "5K + 3K"))),
                React.createElement("div", { className: "access-portal-actions" },
                    React.createElement("button", { type: "button", onClick: () => { trackInteraction('access', 'event'); setPortalOpen(false); } },
                        "ENTRAR NO EVENTO ",
                        React.createElement("span", { "aria-hidden": "true" }, "\u2197")),
                    React.createElement("a", { href: "./admin.html", onClick: () => trackInteraction('access', 'admin') },
                        React.createElement("span", null, "ACESSO ADM"),
                        React.createElement("small", null, "LIBERADO POR ENQUANTO"),
                        React.createElement("b", { "aria-hidden": "true" }, "\u2192")))),
            React.createElement("span", { className: "access-portal-code", "aria-hidden": "true" }, "NIGHT_ENTRY // CERQUILHO.SP"),
            React.createElement("div", { className: "access-portal-footer" },
                React.createElement("span", null, "PLEXO.VIVA / SEUMOMENTO"),
                React.createElement("span", null, "CORRA \u2022 SOBREVIVA \u2022 CELEBRE"))));
    return (React.createElement("main", { className: "event-shell" },
        React.createElement("audio", { ref: soundtrack, src: "./public/halloween-run-soundtrack-v1.wav", loop: true, preload: "metadata", onPlay: () => setSoundOn(true), onPause: () => setSoundOn(false) }),
        React.createElement("span", { className: "cursor-ghost", ref: cursorGhost, "aria-hidden": "true" },
            React.createElement("i", null),
            React.createElement("i", null)),
        React.createElement("header", { className: "site-header" },
            React.createElement("a", { className: "brand", href: "#inicio", "aria-label": "Halloween Run Cerquilho \u2014 in\u00EDcio" },
                React.createElement(PlexoStar, null),
                React.createElement("span", null,
                    "PLEXO.VIVA ",
                    React.createElement("i", null, '// PILOT 01'))),
            React.createElement("nav", { "aria-label": "Navega\u00E7\u00E3o principal" },
                React.createElement("a", { href: "#informacoes" }, "Informa\u00E7\u00F5es"),
                React.createElement("a", { href: "#modalidades" }, "Percursos"),
                React.createElement("a", { href: "#kit" }, "Kit"),
                React.createElement("a", { href: "#premiacao" }, "Premia\u00E7\u00E3o"),
                React.createElement("button", { className: `sound-toggle ${soundOn ? 'is-on' : ''}`, type: "button", onClick: toggleSoundscape, "aria-pressed": soundOn, "aria-label": soundOn ? 'Pausar trilha sonora' : 'Ativar trilha sonora' },
                    React.createElement("span", { "aria-hidden": "true" }),
                    soundOn ? 'TRILHA ON' : 'OUVIR TRILHA'))),
        React.createElement("section", { className: "hero hero-viva", id: "inicio" },
            React.createElement("div", { className: "hero-atmosphere", "aria-hidden": "true" },
                React.createElement("span", { className: "hero-race-image" }),
                React.createElement("span", { className: "fog fog-one" }),
                React.createElement("span", { className: "fog fog-two" }),
                React.createElement("span", { className: "road-line road-line-one" }),
                React.createElement("span", { className: "road-line road-line-two" }),
                React.createElement("span", { className: "scan-line" })),
            React.createElement("div", { className: "hero-copy" },
                React.createElement("div", { className: "system-status" },
                    React.createElement("span", null),
                    React.createElement("b", null, "PORTAL DA PROVA ABERTO"),
                    React.createElement("i", null, "24.10.2026 / CERQUILHO.SP")),
                React.createElement("p", { className: "eyebrow" }, "PLEXO.VIVA APRESENTA \u2022 CORRIDA NOTURNA"),
                React.createElement("h1", null,
                    React.createElement("b", { className: "hero-title-main" }, "HALLOWEEN"),
                    React.createElement("span", null, "RUN_"),
                    React.createElement("small", { className: "hero-city" }, "CERQUILHO")),
                React.createElement("p", { className: "hero-lead" },
                    React.createElement("strong", null, "Corra. Sobreviva. Celebre."),
                    " Uma experi\u00EAncia noturna entre n\u00E9voa, fantasias e quil\u00F4metros de arrepiar."),
                React.createElement("div", { className: "race-facts", "aria-label": "Informa\u00E7\u00F5es principais do evento" },
                    React.createElement("div", null,
                        React.createElement("small", null, "DATA"),
                        React.createElement("b", null, "24 OUT 2026")),
                    React.createElement("div", null,
                        React.createElement("small", null, "START"),
                        React.createElement("b", null, "19:00:00")),
                    React.createElement("div", null,
                        React.createElement("small", null, "MODOS"),
                        React.createElement("b", null, "RUN 5K / WALK 3K"))),
                React.createElement("div", { className: "hero-actions" },
                    React.createElement("a", { className: "primary-cta", href: TICKET_SPORTS_URL, target: "_blank", rel: "noreferrer", onClick: trackTicketSports }, "INSCREVA-SE AGORA"),
                    React.createElement("a", { className: "secondary-cta", href: "#informacoes" }, "VER TODAS AS INFORMA\u00C7\u00D5ES"),
                    React.createElement("button", { className: "whatsapp-cta", type: "button", onClick: () => shareOnWhatsApp('hero') },
                        React.createElement("i", { "aria-hidden": "true" }, "W"),
                        " CHAMAR A GALERA"))),
            React.createElement("aside", { className: "experience-card night-console", "aria-label": "Contagem regressiva" },
                React.createElement("div", { className: "console-head" },
                    React.createElement("span", null, "CONTAGEM PARA A LARGADA"),
                    React.createElement("i", null, "24.10.2026")),
                React.createElement("div", { className: "countdown" },
                    React.createElement("b", null,
                        remaining.dias,
                        React.createElement("small", null, "DIAS")),
                    React.createElement("b", null,
                        String(remaining.horas).padStart(2, '0'),
                        React.createElement("small", null, "HORAS")),
                    React.createElement("b", null,
                        String(remaining.min).padStart(2, '0'),
                        React.createElement("small", null, "MIN")),
                    React.createElement("b", null,
                        String(remaining.seg).padStart(2, '0'),
                        React.createElement("small", null, "SEG"))),
                React.createElement("div", { className: "halloween-clock", role: "img", "aria-label": `Horário atual em Cerquilho: ${String(clock.horas).padStart(2, '0')}:${String(clock.min).padStart(2, '0')}:${String(clock.seg).padStart(2, '0')}` },
                    React.createElement("div", { className: "clock-face", "aria-hidden": "true" },
                        React.createElement("div", { className: "clock-digital" },
                            React.createElement("small", null, "HORA LOCAL"),
                            React.createElement("strong", null,
                                String(clock.horas).padStart(2, '0'),
                                ":",
                                String(clock.min).padStart(2, '0')),
                            React.createElement("em", null,
                                ":",
                                String(clock.seg).padStart(2, '0')),
                            React.createElement("span", null,
                                React.createElement("i", null),
                                " CERQUILHO \u2022 GMT\u22123")))),
                React.createElement("p", null,
                    "UMA NOITE.",
                    React.createElement("br", null),
                    "DOIS PERCURSOS.",
                    React.createElement("br", null),
                    React.createElement("em", null, "NENHUMA DESCULPA.")),
                React.createElement("div", { className: "console-foot" },
                    React.createElement("span", null, "\u25CF REL\u00D3GIO AO VIVO"),
                    React.createElement("span", null, "GMT\u22123 / CERQUILHO"))),
            React.createElement("div", { className: "hero-ticker", "aria-hidden": "true" },
                React.createElement("span", null, "LARGADA \u00C0S 19H"),
                React.createElement("i", null),
                React.createElement("span", null, "CORRIDA 5K"),
                React.createElement("i", null),
                React.createElement("span", null, "CAMINHADA 3K"),
                React.createElement("i", null),
                React.createElement("span", null, "CONCURSO DE FANTASIAS"),
                React.createElement("i", null),
                React.createElement("span", null, "N\u00C9VOA \u2022 LUZ \u2022 SOM"),
                React.createElement("i", null),
                React.createElement("span", null, "CERQUILHO VAI CORRER"))),
        React.createElement("section", { className: "sponsor-strip", id: "parceiros", "aria-label": "Patrocinadores oficiais" },
            React.createElement("span", null, "PATROCINADORES"),
            React.createElement("div", { className: "sponsor-viewport" },
                React.createElement("div", { className: "sponsor-logos" }, [0, 1].map((copy) => React.createElement("div", { className: "sponsor-set", "aria-hidden": copy === 1 ? 'true' : undefined, key: copy }, sponsors.map((sponsor) => React.createElement("a", { href: sponsor.href, target: "_blank", rel: "noreferrer", tabIndex: copy === 1 ? -1 : undefined, key: `${copy}-${sponsor.slug}`, "aria-label": `Abrir site de ${sponsor.title}`, onClick: () => trackInteraction('partner', sponsor.slug) },
                    React.createElement("img", { src: sponsor.image, alt: copy === 1 ? '' : sponsor.alt })))))))),
        React.createElement("section", { className: "event-brief", id: "informacoes" },
            React.createElement("div", { className: "event-brief-head" },
                React.createElement("div", null,
                    React.createElement("p", { className: "section-tag" }, "GUIA OFICIAL DA PROVA"),
                    React.createElement("h2", null, "TUDO O QUE VOC\u00CA PRECISA ANTES DA LARGADA.")),
                React.createElement("p", null, "Informa\u00E7\u00F5es divulgadas para a edi\u00E7\u00E3o 2026. Consulte sempre a p\u00E1gina de inscri\u00E7\u00E3o para eventuais atualiza\u00E7\u00F5es da organiza\u00E7\u00E3o.")),
            React.createElement("div", { className: "event-brief-grid" },
                React.createElement("article", null,
                    React.createElement("small", null, "01 \u2022 DATA"),
                    React.createElement("b", null, "24 OUT"),
                    React.createElement("span", null, "S\u00E1bado, 2026")),
                React.createElement("article", null,
                    React.createElement("small", null, "02 \u2022 ARENA"),
                    React.createElement("b", null, "18H"),
                    React.createElement("span", null, "Abertura ao p\u00FAblico")),
                React.createElement("article", null,
                    React.createElement("small", null, "03 \u2022 LARGADA"),
                    React.createElement("b", null, "19H"),
                    React.createElement("span", null, "Corrida 5K; caminhada na sequ\u00EAncia")),
                React.createElement("article", null,
                    React.createElement("small", null, "04 \u2022 LOCAL"),
                    React.createElement("b", null, "RECANTO"),
                    React.createElement("span", null, "Av. Presidente Washington Luiz, 1250")),
                React.createElement("article", null,
                    React.createElement("small", null, "05 \u2022 INSCRI\u00C7\u00D5ES"),
                    React.createElement("b", null, "AT\u00C9 19/10"),
                    React.createElement("span", null, "Ou enquanto houver vagas")),
                React.createElement("article", null,
                    React.createElement("small", null, "06 \u2022 REALIZA\u00C7\u00C3O"),
                    React.createElement("b", null, "BENETTE"),
                    React.createElement("span", null, "Sports \u2022 Experi\u00EAncias e Eventos Esportivos"))),
            React.createElement("div", { className: "event-brief-actions" },
                React.createElement("a", { href: TICKET_SPORTS_URL, target: "_blank", rel: "noreferrer", onClick: trackTicketSports }, "FAZER INSCRI\u00C7\u00C3O OFICIAL"),
                React.createElement("a", { href: MAPS_URL, target: "_blank", rel: "noreferrer" }, "VER LOCAL DA LARGADA"),
                React.createElement("a", { href: REGULATIONS_URL, target: "_blank", rel: "noreferrer", onClick: () => trackInteraction('regulation', 'event-info') }, "LER REGULAMENTO OFICIAL \u2197"))),
        React.createElement("section", { className: "promo-carousel", id: "destaques", "aria-roledescription": "carrossel", "aria-label": "Destaques da Halloween Run" },
            React.createElement("div", { className: "promo-track", style: { transform: `translateX(-${promoIndex * 100}%)` } }, promoBanners.map((banner, index) => (React.createElement("article", { className: `promo-slide promo-slide-${banner.slug}`, key: banner.slug, "aria-hidden": index !== promoIndex },
                React.createElement("img", { src: banner.image, alt: banner.alt }),
                React.createElement("span", { className: "promo-shadow", "aria-hidden": "true" }),
                React.createElement("span", { className: "promo-fog", "aria-hidden": "true" }),
                React.createElement("div", { className: "promo-copy" },
                    React.createElement("small", null,
                        String(index + 1).padStart(2, '0'),
                        " / ",
                        String(promoBanners.length).padStart(2, '0'),
                        " \u2022 ",
                        banner.eyebrow),
                    React.createElement("h2", null, banner.title),
                    React.createElement("p", null, banner.copy),
                    React.createElement("a", { href: banner.href, target: "_blank", rel: "noreferrer", tabIndex: index === promoIndex ? 0 : -1, onClick: () => trackInteraction('highlight_cta', banner.slug) },
                        banner.cta,
                        React.createElement("i", { "aria-hidden": "true" }, "\u2197"))),
                React.createElement("b", { className: "promo-watermark", "aria-hidden": "true" }, "HALLOWEEN RUN"))))),
            React.createElement("div", { className: "promo-controls" },
                React.createElement("button", { type: "button", onClick: () => changePromo(promoIndex - 1), "aria-label": "Mostrar banner anterior" }, "\u2190"),
                React.createElement("div", { className: "promo-dots", role: "group", "aria-label": "Selecionar destaque" }, promoBanners.map((banner, index) => React.createElement("button", { type: "button", key: banner.slug, className: index === promoIndex ? 'active' : '', "aria-current": index === promoIndex ? 'true' : undefined, "aria-label": `Mostrar destaque ${index + 1}: ${banner.eyebrow}`, onClick: () => changePromo(index) }))),
                React.createElement("span", { className: "promo-progress", key: promoIndex, "aria-hidden": "true" },
                    React.createElement("i", null)),
                React.createElement("button", { type: "button", onClick: () => changePromo(promoIndex + 1), "aria-label": "Mostrar pr\u00F3ximo banner" }, "\u2192"))),
        React.createElement("section", { className: "live-system", id: "night-lab" },
            React.createElement("div", { className: "live-system-head" },
                React.createElement("div", null,
                    React.createElement("p", { className: "section-tag" }, "PLEXO.VIVA // NIGHT SYSTEM"),
                    React.createElement("h2", null, "O EVENTO RESPONDE A VOC\u00CA.")),
                React.createElement("p", null, "Uma camada digital acompanha toda a jornada: descoberta, planejamento, inscri\u00E7\u00E3o, passe, compartilhamento e leitura de dados.")),
            React.createElement("div", { className: "system-grid" },
                React.createElement("article", { className: "pulse-card tech-card" },
                    React.createElement("div", { className: "tech-card-head" },
                        React.createElement("span", null, "DEMO_EVENT_RADAR"),
                        React.createElement("i", null, "CEN\u00C1RIO / PROJETO PILOTO")),
                    React.createElement("div", { className: "pulse-visual", role: "img", "aria-label": "Radar demonstrativo com 259 pessoas confirmadas" },
                        React.createElement("span", { className: "pulse-grid", "aria-hidden": "true" }),
                        React.createElement("span", { className: "pulse-sweep", "aria-hidden": "true" }),
                        React.createElement("span", { className: "pulse-axis pulse-axis-x", "aria-hidden": "true" }),
                        React.createElement("span", { className: "pulse-axis pulse-axis-y", "aria-hidden": "true" }),
                        React.createElement("span", { className: "pulse-blip blip-one", "aria-hidden": "true" }, "\uD83D\uDC7B"),
                        React.createElement("span", { className: "pulse-blip blip-two", "aria-hidden": "true" }, "\uD83C\uDF83"),
                        React.createElement("span", { className: "pulse-blip blip-three", "aria-hidden": "true" }, "\uD83E\uDDDB"),
                        React.createElement("span", { className: "pulse-blip blip-four", "aria-hidden": "true" }, "\uD83E\uDDDF"),
                        React.createElement("span", { className: "pulse-blip blip-five", "aria-hidden": "true" }, "\uD83E\uDD87"),
                        React.createElement("div", { className: "pulse-core" },
                            React.createElement("small", null, "CONFIRMADOS"),
                            React.createElement("b", null, DEMO_METRICS.confirmed),
                            React.createElement("em", null, "PESSOAS")),
                        React.createElement("span", { className: "pulse-coordinates", "aria-hidden": "true" }, "CQL \u2022 15\u00B049'S / 47\u00B016'W")),
                    React.createElement("h3", null, "RADAR DO EVENTO"),
                    React.createElement("p", null, "Simula\u00E7\u00E3o visual de ades\u00E3o em tempo real. O painel p\u00FAblico exibe somente totais agregados, sem revelar dados pessoais."),
                    React.createElement("div", { className: "live-metrics" },
                        React.createElement("div", null,
                            React.createElement("b", null, metricNumber.format(Math.max(DEMO_METRICS.visitors, pulse.visitors))),
                            React.createElement("span", null, "VISITANTES")),
                        React.createElement("div", null,
                            React.createElement("b", null, metricNumber.format(Math.max(DEMO_METRICS.registrations, pulse.registrations))),
                            React.createElement("span", null, "INTERESSADOS")),
                        React.createElement("div", null,
                            React.createElement("b", null, metricNumber.format(Math.max(DEMO_METRICS.checkouts, pulse.checkouts))),
                            React.createElement("span", null, "ACESSOS OFICIAIS")))),
                React.createElement("article", { className: "planner-card tech-card" },
                    React.createElement("div", { className: "tech-card-head" },
                        React.createElement("span", null, "PACE_SIMULATOR"),
                        React.createElement("i", null, "PERSONALIZA\u00C7\u00C3O LOCAL")),
                    React.createElement("h3", null, "SIMULE SUA NOITE"),
                    React.createElement("p", null, "Escolha o percurso e ajuste seu ritmo para receber uma previs\u00E3o instant\u00E2nea."),
                    React.createElement("div", { className: "mode-switch", role: "group", "aria-label": "Escolha do percurso" },
                        React.createElement("button", { className: plannerMode === '5k' ? 'active' : '', type: "button", onClick: () => setPlannerMode('5k') }, "RUN 5K"),
                        React.createElement("button", { className: plannerMode === '3k' ? 'active' : '', type: "button", onClick: () => setPlannerMode('3k') }, "WALK 3K")),
                    React.createElement("label", { className: "pace-control" },
                        "RITMO PREVISTO ",
                        React.createElement("b", null,
                            pace.toFixed(1).replace('.', ','),
                            " min/km"),
                        React.createElement("input", { type: "range", min: "4", max: "11", step: "0.1", value: pace, onChange: (event) => setPace(Number(event.target.value)) })),
                    React.createElement("button", { className: "planner-action", type: "button", onClick: runPlanner }, "PROCESSAR MEU PLANO"),
                    React.createElement("div", { className: "plan-result", id: "race-plan-result" },
                        React.createElement("small", null,
                            "PREVIS\u00C3O / ",
                            planLevel),
                        React.createElement("strong", null, planTime),
                        React.createElement("span", null, "hidrata\u00E7\u00E3o sugerida \u2022 chegada 60 min antes \u2022 aquecimento 15 min"))),
                React.createElement("article", { className: "mobile-card tech-card photo-card" },
                    React.createElement("div", { className: "tech-card-head" },
                        React.createElement("span", null, "HALLOWEEN_PHOTO_BOOTH"),
                        React.createElement("i", null, "C\u00C2MERA / SEM UPLOAD")),
                    React.createElement("div", { className: "photo-booth-preview", "aria-hidden": "true" },
                        React.createElement("img", { src: "./public/gallery-costumes-v1.png", alt: "" }),
                        React.createElement("div", null,
                            React.createElement("b", null, "HALLOWEEN"),
                            React.createElement("strong", null, "RUN_"),
                            React.createElement("span", null, "CERQUILHO"),
                            React.createElement("em", null, "PHOTO BOOTH \u2022 2026"))),
                    React.createElement("h3", null, "SUA FOTO ENTROU NA CORRIDA."),
                    React.createElement("p", null, "Escolha entre tr\u00EAs molduras cinematogr\u00E1ficas, pose para a c\u00E2mera e leve uma lembran\u00E7a tem\u00E1tica pronta para baixar ou compartilhar."),
                    React.createElement("button", { className: "photo-booth-launch", type: "button", onClick: () => startPhotoCamera('user') },
                        "ABRIR C\u00C2MERA TEM\u00C1TICA ",
                        React.createElement("i", { "aria-hidden": "true" }, "\u2197")),
                    React.createElement("small", { className: "photo-privacy" }, "A imagem fica somente no seu aparelho. Nenhuma foto \u00E9 enviada ao site.")))),
        React.createElement("section", { className: "event-gallery", id: "prova" },
            React.createElement("div", { className: "event-gallery-head" },
                React.createElement("div", null,
                    React.createElement("p", { className: "section-tag" }, "GALERIA DA EXPERI\u00CANCIA \u2022 2026"),
                    React.createElement("h2", null,
                        "UMA NOITE PARA",
                        React.createElement("br", null),
                        "VIRAR MEM\u00D3RIA.")),
                React.createElement("div", { className: "gallery-counter" },
                    React.createElement("strong", null, String(galleryPhotos.length).padStart(2, '0')),
                    React.createElement("span", null,
                        "FLASHES",
                        React.createElement("br", null),
                        "DA EXPERI\u00CANCIA"),
                    React.createElement("p", null, "Toque em qualquer imagem para abrir a visualiza\u00E7\u00E3o completa."))),
            React.createElement("div", { className: "event-gallery-grid" }, galleryPhotos.map((photo, index) => React.createElement("button", { className: `event-gallery-shot gallery-frame-${(index % 5) + 1}`, type: "button", key: `${photo.src}-${index}`, onClick: () => openGallery(index), "aria-label": `Abrir foto: ${photo.title}` },
                React.createElement("img", { src: photo.src, alt: photo.alt, loading: "lazy", decoding: "async" }),
                React.createElement("span", { className: "gallery-expand", "aria-hidden": "true" }, "\u2197"),
                React.createElement("div", null,
                    React.createElement("small", null, photo.label),
                    React.createElement("h3", null, photo.title),
                    React.createElement("p", null, photo.description))))),
            React.createElement("div", { className: "event-gallery-foot" },
                React.createElement("small", null, "IMAGENS CONCEITUAIS \u2022 DIRE\u00C7\u00C3O VISUAL PLEXO.VIVA"),
                React.createElement("div", null,
                    React.createElement("button", { type: "button", onClick: () => shareOnWhatsApp('galeria') }, "ENVIAR PARA UM AMIGO"),
                    React.createElement("a", { href: TICKET_SPORTS_URL, target: "_blank", rel: "noreferrer", onClick: trackTicketSports }, "QUERO FAZER PARTE DESSA HIST\u00D3RIA")))),
        galleryIndex !== null && galleryPhotos[galleryIndex] && React.createElement("div", { className: "gallery-lightbox", role: "dialog", "aria-modal": "true", "aria-label": "Visualiza\u00E7\u00E3o ampliada da galeria", onClick: (event) => { if (event.target === event.currentTarget)
                setGalleryIndex(null); } },
            React.createElement("button", { className: "gallery-close", type: "button", onClick: () => setGalleryIndex(null), "aria-label": "Fechar galeria" }, "FECHAR \u00D7"),
            React.createElement("button", { className: "gallery-nav gallery-prev", type: "button", onClick: () => stepGallery(-1), "aria-label": "Foto anterior" }, "\u2190"),
            React.createElement("figure", null,
                React.createElement("img", { src: galleryPhotos[galleryIndex].src, alt: galleryPhotos[galleryIndex].alt }),
                React.createElement("figcaption", null,
                    React.createElement("small", null, galleryPhotos[galleryIndex].label),
                    React.createElement("h3", null, galleryPhotos[galleryIndex].title),
                    React.createElement("p", null, galleryPhotos[galleryIndex].description))),
            React.createElement("button", { className: "gallery-nav gallery-next", type: "button", onClick: () => stepGallery(1), "aria-label": "Pr\u00F3xima foto" }, "\u2192"),
            React.createElement("span", { className: "gallery-position" },
                String(galleryIndex + 1).padStart(2, '0'),
                " / ",
                String(galleryPhotos.length).padStart(2, '0'))),
        React.createElement("section", { className: "modalities-section", id: "modalidades" },
            React.createElement("div", { className: "section-intro light" },
                React.createElement("p", { className: "section-tag" }, "ESCOLHA SEU DESAFIO"),
                React.createElement("h2", null, "DUAS FORMAS DE ENTRAR NESSA HIST\u00D3RIA.")),
            React.createElement("div", { className: "modality-grid" },
                React.createElement("a", { className: "modality-card run-card", "data-bib": "RUN 013", href: TICKET_SPORTS_URL, target: "_blank", rel: "noreferrer", onClick: trackTicketSports, "aria-label": "Abrir inscri\u00E7\u00E3o oficial para a corrida de 5 quil\u00F4metros" },
                    React.createElement("span", { className: "modality-haunt", "aria-hidden": "true" },
                        React.createElement("i", null),
                        React.createElement("i", null),
                        React.createElement("b", null, "\uD83E\uDD87")),
                    React.createElement("div", null,
                        React.createElement("span", null, "MODALIDADE 01 \u2022 RITMO DE FUGA"),
                        React.createElement("strong", null, "5K"),
                        React.createElement("h3", null, "CORRIDA")),
                    React.createElement("ul", null,
                        React.createElement("li", null, "Chip de cronometragem"),
                        React.createElement("li", null, "Classifica\u00E7\u00E3o geral e por faixa et\u00E1ria"),
                        React.createElement("li", null, "Trof\u00E9us masculino e feminino")),
                    React.createElement("span", { className: "modality-cta" },
                        "INSCREVER NA CORRIDA 5K ",
                        React.createElement("i", null, "\u2197"))),
                React.createElement("a", { className: "modality-card walk-card", "data-bib": "WALK 103", href: TICKET_SPORTS_URL, target: "_blank", rel: "noreferrer", onClick: trackTicketSports, "aria-label": "Abrir inscri\u00E7\u00E3o oficial para a caminhada de 3 quil\u00F4metros" },
                    React.createElement("span", { className: "modality-haunt", "aria-hidden": "true" },
                        React.createElement("i", null),
                        React.createElement("i", null),
                        React.createElement("b", null, "\uD83D\uDC7B")),
                    React.createElement("div", null,
                        React.createElement("span", null, "MODALIDADE 02 \u2022 PASSOS NA N\u00C9VOA"),
                        React.createElement("strong", null, "3K"),
                        React.createElement("h3", null, "CAMINHADA")),
                    React.createElement("ul", null,
                        React.createElement("li", null, "Experi\u00EAncia recreativa, sem classifica\u00E7\u00E3o"),
                        React.createElement("li", null, "Para todos os ritmos"),
                        React.createElement("li", null, "Medalha de participa\u00E7\u00E3o")),
                    React.createElement("span", { className: "modality-cta" },
                        "INSCREVER NA CAMINHADA 3K ",
                        React.createElement("i", null, "\u2197"))))),
        React.createElement("section", { className: "kit-section", id: "kit" },
            React.createElement("div", { className: "kit-copy" },
                React.createElement("p", { className: "section-tag" }, "KIT DO ATLETA \u2022 EDI\u00C7\u00C3O 2026"),
                React.createElement("h2", null, "O QUE VEM NO SEU KIT."),
                React.createElement("p", null, "O participante recebe os itens divulgados pela organiza\u00E7\u00E3o, al\u00E9m de estrutura de hidrata\u00E7\u00E3o e seguro atleta. O desenho e as cores finais dos produtos devem ser confirmados na p\u00E1gina oficial."),
                React.createElement("div", { className: "kit-notice" },
                    React.createElement("small", null, "RETIRADA DO KIT"),
                    React.createElement("b", null, "LOCAL E HOR\u00C1RIO EM BREVE"),
                    React.createElement("span", null, "A Benette Sports divulgar\u00E1 os detalhes nos canais oficiais.")),
                React.createElement("a", { className: "section-cta", href: TICKET_SPORTS_URL, target: "_blank", rel: "noreferrer", onClick: trackTicketSports }, "GARANTIR MEU KIT E INSCRI\u00C7\u00C3O")),
            React.createElement("div", { className: "kit-grid" }, [['CAMISETA OFICIAL', 'Item oficial da edição'], ['MEIA OFICIAL', 'Incluída no kit divulgado'], ['MEDALHA', 'Para participantes que concluírem'], ['NÚMERO DE PEITO', 'Identificação obrigatória'], ['CHIP 5K', 'Cronometragem da corrida'], ['HIDRATAÇÃO + SEGURO', 'Apoio durante a experiência']].map(([item, detail], index) => React.createElement("article", { key: item },
                React.createElement("span", null, String(index + 1).padStart(2, '0')),
                React.createElement("div", null,
                    React.createElement("b", null, item),
                    React.createElement("small", null, detail)))))),
        React.createElement("section", { className: "awards-section", id: "premiacao" },
            React.createElement("div", { className: "awards-copy" },
                React.createElement("p", { className: "section-tag" }, "TROF\u00C9US E PREMIA\u00C7\u00C3O"),
                React.createElement("h2", null, "QUEM ENCARA A NOITE DEIXA SUA MARCA."),
                React.createElement("p", null, "A premia\u00E7\u00E3o \u00E9 feita com trof\u00E9us. N\u00E3o h\u00E1 pr\u00EAmio em dinheiro, e a caminhada de 3 km n\u00E3o possui classifica\u00E7\u00E3o por coloca\u00E7\u00E3o."),
                React.createElement("a", { className: "section-cta dark", href: TICKET_SPORTS_URL, target: "_blank", rel: "noreferrer", onClick: trackTicketSports }, "QUERO DISPUTAR ESSE TROF\u00C9U")),
            React.createElement("div", { className: "award-list" },
                React.createElement("article", null,
                    React.createElement("b", null, "1\u00BA\u20145\u00BA"),
                    React.createElement("span", null,
                        React.createElement("strong", null, "GERAL 5K"),
                        "Trof\u00E9u masculino e feminino"),
                    React.createElement("i", null, "TROF\u00C9U")),
                React.createElement("article", null,
                    React.createElement("b", null, "1\u00BA\u20143\u00BA"),
                    React.createElement("span", null,
                        React.createElement("strong", null, "FAIXAS ET\u00C1RIAS 5K"),
                        "Trof\u00E9u masculino e feminino"),
                    React.createElement("i", null, "TROF\u00C9U")),
                React.createElement("article", null,
                    React.createElement("b", null, "TOP 3"),
                    React.createElement("span", null,
                        React.createElement("strong", null, "MELHOR FANTASIA"),
                        "Atividade recreativa aberta ao evento"),
                    React.createElement("i", null, "TROF\u00C9U")),
                React.createElement("article", null,
                    React.createElement("b", null, "01"),
                    React.createElement("span", null,
                        React.createElement("strong", null, "MAIOR EQUIPE"),
                        "Trof\u00E9u para o maior grupo inscrito"),
                    React.createElement("i", null, "TROF\u00C9U")))),
        React.createElement("section", { className: "location-section", id: "local" },
            React.createElement("div", { className: "location-map" },
                React.createElement("iframe", { src: "https://www.google.com/maps?q=Recanto%20do%20Sol%2C%20Avenida%20Presidente%20Washington%20Luiz%2C%201250%2C%20Cerquilho%2C%20SP&z=16&output=embed", title: "Mapa real do Recanto do Sol em Cerquilho", loading: "lazy", referrerPolicy: "no-referrer-when-downgrade", allowFullScreen: true }),
                React.createElement("div", { className: "map-cinema-layer", "aria-hidden": "true" },
                    React.createElement("span", { className: "map-fog map-fog-one" }),
                    React.createElement("span", { className: "map-fog map-fog-two" }),
                    React.createElement("i", { className: "map-corner corner-one" }),
                    React.createElement("i", { className: "map-corner corner-two" }),
                    React.createElement("i", { className: "map-corner corner-three" }),
                    React.createElement("i", { className: "map-corner corner-four" })),
                React.createElement("a", { className: "event-map-marker", href: MAPS_URL, target: "_blank", rel: "noreferrer", "aria-label": "Abrir o local da largada no Google Maps" },
                    React.createElement("span", { className: "marker-pulse marker-pulse-one" }),
                    React.createElement("span", { className: "marker-pulse marker-pulse-two" }),
                    React.createElement("span", { className: "marker-pin" }),
                    React.createElement("b", null, "LOCAL DA LARGADA")),
                React.createElement("div", { className: "map-bats", "aria-hidden": "true" },
                    React.createElement("i", null, "\uD83E\uDD87"),
                    React.createElement("i", null, "\uD83E\uDD87"),
                    React.createElement("i", null, "\uD83E\uDD87")),
                React.createElement("div", { className: "map-live-badge" },
                    React.createElement("i", null),
                    " MAPA REAL \u2022 CERQUILHO"),
                React.createElement("div", { className: "map-place-card" },
                    React.createElement("small", null, "DESTINO DA NOITE"),
                    React.createElement("b", null, "RECANTO DO SOL"),
                    React.createElement("span", null, "AV. PRES. WASHINGTON LUIZ, 1250")),
                React.createElement("div", { className: "map-cinema-code", "aria-hidden": "true" }, "CQL_CAM_01 \u2022 24.10.26 \u2022 REC")),
            React.createElement("div", { className: "location-copy" },
                React.createElement("p", { className: "section-tag" }, "ONDE A NOITE COME\u00C7A"),
                React.createElement("h2", null,
                    "RECANTO DO SOL,",
                    React.createElement("br", null),
                    "CERQUILHO/SP"),
                React.createElement("p", null, "Arena aberta a partir das 18h. Largada \u00E0s 19h na Avenida Presidente Washington Luiz, 1250."),
                React.createElement("div", { className: "location-actions" },
                    React.createElement("a", { href: MAPS_URL, target: "_blank", rel: "noreferrer" }, "Abrir no mapa"),
                    React.createElement("a", { href: "./public/halloween-run-cerquilho-2026.ics" }, "Adicionar \u00E0 agenda")))),
        React.createElement("section", { className: "faq-section" },
            React.createElement("div", null,
                React.createElement("p", { className: "section-tag" }, "D\u00DAVIDAS R\u00C1PIDAS"),
                React.createElement("h2", null, "ANTES DA LARGADA.")),
            React.createElement("div", { className: "faq-list" },
                React.createElement("details", null,
                    React.createElement("summary", null, "Quando e onde acontece?"),
                    React.createElement("p", null, "Dia 24 de outubro de 2026. A arena abre \u00E0s 18h e a corrida de 5 km larga \u00E0s 19h, na Avenida Presidente Washington Luiz, 1250, Recanto do Sol, Cerquilho/SP.")),
                React.createElement("details", null,
                    React.createElement("summary", null, "Como fa\u00E7o a inscri\u00E7\u00E3o?"),
                    React.createElement("p", null, "A vaga \u00E9 garantida somente ap\u00F3s concluir a inscri\u00E7\u00E3o e o pagamento na plataforma oficial Ticket Sports, acess\u00EDvel pelos bot\u00F5es de inscri\u00E7\u00E3o deste site.")),
                React.createElement("details", null,
                    React.createElement("summary", null, "O que est\u00E1 inclu\u00EDdo no kit?"),
                    React.createElement("p", null, "Camiseta oficial, meia oficial, medalha de participa\u00E7\u00E3o, n\u00FAmero de peito e chip para a corrida de 5 km, al\u00E9m de hidrata\u00E7\u00E3o e seguro atleta.")),
                React.createElement("details", null,
                    React.createElement("summary", null, "Quem recebe trof\u00E9u?"),
                    React.createElement("p", null, "Na corrida de 5 km, recebem trof\u00E9us os cinco primeiros da classifica\u00E7\u00E3o geral e os tr\u00EAs primeiros das faixas et\u00E1rias, no masculino e feminino. Tamb\u00E9m h\u00E1 trof\u00E9u para a maior equipe e para o Top 3 do concurso de fantasias.")),
                React.createElement("details", null,
                    React.createElement("summary", null, "A caminhada tem classifica\u00E7\u00E3o?"),
                    React.createElement("p", null, "N\u00E3o. A caminhada de 3 km \u00E9 recreativa, sem classifica\u00E7\u00E3o ou premia\u00E7\u00E3o por coloca\u00E7\u00E3o.")),
                React.createElement("details", null,
                    React.createElement("summary", null, "Quando ser\u00E1 a retirada do kit?"),
                    React.createElement("p", null, "O local e os hor\u00E1rios ser\u00E3o divulgados em breve pelos canais oficiais da Benette Sports.")))),
        React.createElement("footer", { ref: footerElement },
            React.createElement("div", { className: "footer-main" },
                React.createElement("div", { className: "brand" },
                    React.createElement(PlexoStar, null),
                    React.createElement("span", null, "PLEXO.VIVA // HALLOWEEN RUN")),
                React.createElement("p", null, "24 OUT 2026 \u2022 19H \u2022 CERQUILHO/SP"),
                React.createElement("div", { className: "footer-links" },
                    React.createElement("a", { href: TICKET_SPORTS_URL, target: "_blank", rel: "noreferrer", onClick: trackTicketSports }, "Ticket Sports"),
                    React.createElement("a", { href: REGULATIONS_URL, target: "_blank", rel: "noreferrer", onClick: () => trackInteraction('regulation', 'footer') }, "Regulamento"))),
            React.createElement("div", { className: "footer-signatures", "aria-label": "Cr\u00E9ditos de cria\u00E7\u00E3o e tecnologia" },
                React.createElement("span", { className: "footer-credit-label" }, "CRIA\u00C7\u00C3O + TECNOLOGIA"),
                React.createElement("div", { className: "footer-logo plexo-momento-logo", "aria-label": "Plexo Viva Seu Momento" },
                    React.createElement(PlexoStar, { className: "footer-star" }),
                    React.createElement("span", null,
                        React.createElement("strong", null, "PLEXO.VIVA"),
                        React.createElement("small", null, "/ SEUMOMENTO"))),
                React.createElement("i", { "aria-hidden": "true" }),
                React.createElement("div", { className: "footer-logo infotech-logo", "aria-label": "InfoTech ponto Io" },
                    React.createElement("b", null, "IT."),
                    React.createElement("span", null,
                        React.createElement("strong", null, "InfoTech"),
                        React.createElement("small", null, ".Io"))))),
        React.createElement("button", { className: `whatsapp-float ${footerVisible ? 'is-footer-visible' : ''}`, type: "button", onClick: () => shareOnWhatsApp('flutuante'), "aria-label": "Compartilhar a Halloween Run pelo WhatsApp" },
            React.createElement("span", { "aria-hidden": "true" }, "W"),
            React.createElement("b", null, "COMPARTILHAR"),
            React.createElement("small", null, "WHATSAPP")),
        photoBoothOpen && React.createElement("div", { className: "photo-booth", role: "dialog", "aria-modal": "true", "aria-labelledby": "photo-booth-title" },
            React.createElement("div", { className: "photo-booth-head" },
                React.createElement("div", null,
                    React.createElement("small", null, "PLEXO.VIVA / PHOTO_BOOTH"),
                    React.createElement("h2", { id: "photo-booth-title" }, "FOTO FANTASMA")),
                React.createElement("button", { type: "button", onClick: closePhotoBooth, "aria-label": "Fechar c\u00E2mera tem\u00E1tica" }, "FECHAR \u00D7")),
            React.createElement("div", { className: `photo-booth-stage stage-${photoFrame}` },
                React.createElement("video", { className: cameraFacing === 'user' ? 'is-user' : '', ref: cameraVideo, playsInline: true, muted: true }),
                capturedPhoto && React.createElement("img", { className: "photo-result", src: capturedPhoto, alt: "Foto com a moldura Halloween Run Cerquilho 2026" }),
                !capturedPhoto && React.createElement("div", { className: `photo-frame-overlay frame-${photoFrame}`, "aria-hidden": "true" },
                    React.createElement("div", { className: "frame-logo" },
                        React.createElement("b", null, "HALLOWEEN"),
                        React.createElement("strong", null, "RUN_"),
                        React.createElement("span", null, "CERQUILHO")),
                    React.createElement("div", { className: "frame-footer" },
                        React.createElement("small", null, photoFrame === 'largada' ? 'LARGADA NEON' : photoFrame === 'fantasma' ? 'NÉVOA FANTASMA' : 'NOITE VAMPIRA'),
                        React.createElement("b", null, "HALLOWEEN RUN CERQUILHO \u2022 2026"),
                        React.createElement("i", null, "24.10 \u2022 RUN 5K / WALK 3K")),
                    React.createElement("em", null, "\uD83D\uDC7B"),
                    React.createElement("em", null, "\uD83E\uDD87")),
                !cameraReady && !capturedPhoto && React.createElement("div", { className: "camera-wait" },
                    React.createElement("span", null),
                    React.createElement("b", null, cameraMessage))),
            !capturedPhoto && React.createElement("div", { className: "photo-frame-picker", role: "group", "aria-label": "Escolha a moldura da foto" },
                React.createElement("button", { className: photoFrame === 'largada' ? 'active' : '', type: "button", onClick: () => setPhotoFrame('largada') }, "LARGADA NEON"),
                React.createElement("button", { className: photoFrame === 'fantasma' ? 'active' : '', type: "button", onClick: () => setPhotoFrame('fantasma') }, "N\u00C9VOA FANTASMA"),
                React.createElement("button", { className: photoFrame === 'vampira' ? 'active' : '', type: "button", onClick: () => setPhotoFrame('vampira') }, "NOITE VAMPIRA")),
            React.createElement("p", { className: "photo-booth-status", "aria-live": "polite" }, cameraMessage),
            React.createElement("div", { className: "photo-booth-controls" }, capturedPhoto ? React.createElement(React.Fragment, null,
                React.createElement("button", { type: "button", onClick: shareThemedPhoto }, "COMPARTILHAR FOTO"),
                React.createElement("button", { type: "button", onClick: downloadThemedPhoto }, "BAIXAR FOTO"),
                React.createElement("button", { type: "button", onClick: () => startPhotoCamera(cameraFacing) }, "TIRAR OUTRA")) : React.createElement(React.Fragment, null,
                React.createElement("button", { className: "photo-shutter", type: "button", onClick: captureThemedPhoto, disabled: !cameraReady, "aria-label": "Tirar foto" },
                    React.createElement("span", null)),
                React.createElement("button", { type: "button", onClick: () => startPhotoCamera(cameraFacing === 'user' ? 'environment' : 'user') }, "TROCAR C\u00C2MERA"))),
            React.createElement("canvas", { ref: photoCanvas, hidden: true }))));
}
import { createRoot } from 'https://esm.unpkg.com/react-dom@18.3.1/client';
const mount = document.getElementById('root');
if (mount)
    createRoot(mount).render(React.createElement(Home, null));
