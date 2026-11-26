import type { Evento } from "./tipos.ts";

const COLUMNAS: (keyof Evento)[] = ["creadoEn", "version", "sesion", "participante", "tipo", "accion", "folio", "resultado", "detalle"];

function celda(valor: string): string {
  // Evita que una hoja de cálculo interprete el texto como fórmula.
  const seguro = /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : valor;
  return `"${seguro.replaceAll('"', '""')}"`;
}

export function eventosACsv(eventos: Evento[]): string {
  const filas = eventos.map((e) => COLUMNAS.map((c) => celda(String(e[c]))).join(","));
  return "﻿" + [COLUMNAS.join(","), ...filas].join("\r\n") + "\r\n";
}
