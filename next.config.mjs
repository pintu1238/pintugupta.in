/** @type {import('next').NextConfig} */
function getAdminRewrites() {
  const segment = (process.env.ADMIN_SECRET_PATH || 'pk-portfolio-console').replace(/^\//, '').replace(/\/+$/, '');
  if (!segment || segment.includes('..') || segment.includes('/')) return [];
  return [
    { source: `/${segment}`, destination: '/admin-internal' },
    { source: `/${segment}/:path*`, destination: '/admin-internal/:path*' },
  ];
}

const nextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['pg'],
  async rewrites() {
    const adminRewrites = getAdminRewrites();
    // Vercel serves the API functions directly; localhost is only for local hosting.
    if (process.env.VERCEL === '1') return adminRewrites;
    return [
      ...adminRewrites,
      { source: '/api/:path*', destination: `${process.env.API_INTERNAL_URL || 'http://localhost:4000'}/api/:path*` },
    ];
  },
};

export default nextConfig;
