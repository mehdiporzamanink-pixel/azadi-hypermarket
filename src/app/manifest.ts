import type { MetadataRoute } from 'next';
import { SHOP } from '../lib/shop';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SHOP.name, short_name: 'آزادی', description: SHOP.slogan, start_url: '/', display: 'standalone', lang: 'fa', dir: 'rtl',
    background_color: '#FF8F02', theme_color: '#FF8F02',
    icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }],
  };
}
