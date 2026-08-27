import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Halloween Run Cerquilho — Plexo.VIVA',
    short_name: 'Halloween Run',
    description: 'A experiência digital oficial da Halloween Run Cerquilho 2026.',
    start_url: '/?utm_source=pwa&utm_medium=app',
    display: 'standalone',
    background_color: '#05050b',
    theme_color: '#d9ff43',
    orientation: 'portrait-primary',
    icons: [{ src: '/favicon.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }],
  };
}
