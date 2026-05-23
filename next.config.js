/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.amazonaws.com",
      },
      {
        protocol: 'http',
        hostname: '192.168.0.107',
        port: '9000',
        pathname: '/**', // This allows all buckets/paths
      },
    ],
  },
};

module.exports = nextConfig;
