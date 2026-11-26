"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [["/", "Buscar"], ["/nuevo", "Nuevo"], ["/prueba", "Pruebas"]];

export function Nav() {
  const ruta = usePathname();
  return (
    <nav>
      {ENLACES.map(([href, texto]) => (
        <Link key={href} href={href} aria-current={ruta === href ? "page" : undefined}>{texto}</Link>
      ))}
    </nav>
  );
}
