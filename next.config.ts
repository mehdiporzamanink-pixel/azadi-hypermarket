import type { NextConfig } from 'next';

const config: NextConfig = {
  turbopack: { root: import.meta.dirname },
  // نشانی قدیمی قفسه‌ها: ‎/c/dairy?sub=cheese‎
  async redirects() {
    return [{ source: '/c/:cat', has: [{ type: 'query', key: 'sub', value: '(?<sub>[a-z]+)' }], destination: '/c/:cat/:sub', permanent: true }];
  },
  async headers() {
    return [
      { source: '/fonts/:f*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/products/:f*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ];
  },
};
export default config;
