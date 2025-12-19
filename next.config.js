const createNextIntlPlugin = require("next-intl/plugin");

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  compiler: {
    styledComponents: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "s3.eu-central-2.wasabisys.com",
        port: "",
        pathname: "/**", // Allow all paths from this domain
      },
      {
        protocol: "https",
        hostname: "storage.screenshotapi.net",
        port: "",
        pathname: "/**", // Allow all paths from this domain
      },
      {
        protocol: "https",
        hostname: "**",
        port: "",
        pathname: "/**", // Allow all paths from this domain
      },
    ],
  },
};

module.exports = withNextIntl(nextConfig);
