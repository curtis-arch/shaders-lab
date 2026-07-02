// @ts-check

/**
 * @type {import('next').NextConfig}
 */
const config = {
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default config;
