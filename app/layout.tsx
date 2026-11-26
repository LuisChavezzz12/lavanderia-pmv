import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { VERSION } from "../lib/tipos.ts";
import "./estilos.css";

export const metadata: Metadata = { title: "Pedidos · Uso del personal", description: "PMV académico con datos ficticios" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f3d3a" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body>
        <header className="barra">
          <Link href="/" className="marca"><strong>Pedidos</strong><span>Uso del personal</span></Link>
          <nav>
            <Link href="/">Buscar</Link>
            <Link href="/nuevo">Nuevo</Link>
            <Link href="/prueba">Prueba</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>PMV académico · Bina 15 · versión {VERSION} · Datos ficticios, no capturar datos reales</footer>
      </body>
    </html>
  );
}
