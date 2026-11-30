/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            // script-src kept as is for now (Next.js inline scripts); the other
            // directives forbid framing, plugins, <base> hijacking and off-site form posts.
            key: "Content-Security-Policy",
            value: "script-src 'self' 'unsafe-eval' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self';",
          },
          // Never display Wallert inside another site (clickjacking), for older browsers.
          { key: "X-Frame-Options", value: "DENY" },
          // Do not let the browser guess content types.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Do not leak full URLs (which can hold tokens) to other sites.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Always use HTTPS for one year.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          // Wallert needs none of these browser features.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        ],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: "/fr/login",
        destination: "/login",
        permanent: false,
      },
      {
        source: "/fr/register",
        destination: "/register",
        permanent: false,
      },
      {
        source: "/fr/my-account",
        destination: "/my-account",
        permanent: false,
      },
    ]
  },
}
module.exports = nextConfig
