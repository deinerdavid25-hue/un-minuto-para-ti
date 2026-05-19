/** @type {import('next').NextConfig} */
const nextConfig = {
  // Polling para file watching en Windows (necesario con Webpack)
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,        // revisa cambios cada 1 segundo
        aggregateTimeout: 300,
      };
    }
    return config;
  },
};

export default nextConfig;