import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  // The login page lives under /admin. Send the short URL there.
  async redirects() {
    return [
      {
        source: '/:locale(fr|en)/login',
        destination: '/:locale/admin/login',
        permanent: false,
      },
      {
        source: '/login',
        destination: '/fr/admin/login',
        permanent: false,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
