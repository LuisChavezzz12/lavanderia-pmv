/** @type {import('next').NextConfig} */
const nextConfig = {
  // Solo desarrollo: permite abrir la app desde la red local (otra computadora o celular en el mismo wifi).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      // "same-origin" y no "no-referrer": con no-referrer el navegador envía "Origin: null" y Next rechaza los formularios.
      { key: "Referrer-Policy", value: "same-origin" },
      { key: "X-Robots-Tag", value: "noindex" },
    ] }];
  },
};
export default nextConfig;
