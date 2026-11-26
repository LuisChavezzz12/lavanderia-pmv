import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { VERSION } from "../lib/tipos.ts";
import { Nav } from "./components/Nav.tsx";
import "./estilos.css";

export const metadata: Metadata = { title: "Pedidos · Uso del personal", description: "Gestión y seguimiento de pedidos de lavandería" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f3d3a" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body>
        <header className="barra">
          <Link href="/" className="marca"><strong>Pedidos</strong><span>Uso del personal</span></Link>
          <Nav />
        </header>
        <main>{children}</main>
        <footer>Bina 15 · versión {VERSION}</footer>
      </body>
    </html>
  );
}
