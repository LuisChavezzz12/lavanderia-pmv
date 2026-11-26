import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Almacen } from "./almacen.ts";
import { crearAlmacenMemoria } from "./almacen-memoria.ts";
import { crearAlmacenSupabase } from "./almacen-supabase.ts";
import type { Sesion } from "./tipos.ts";

const global_ = globalThis as unknown as { almacen?: Almacen };

export function almacen(): Almacen {
  if (!global_.almacen) {
    const url = process.env.SUPABASE_URL;
    const clave = process.env.SUPABASE_SECRET_KEY;
    // En Vercel no se permite el modo temporal: los datos no persistirían.
    if (process.env.VERCEL && (!url || !clave)) throw new Error("Falta configurar SUPABASE_URL y SUPABASE_SECRET_KEY.");
    global_.almacen = url && clave ? crearAlmacenSupabase(url, clave) : crearAlmacenMemoria();
  }
  return global_.almacen;
}

export const huella = (codigo: string) => createHash("sha256").update(`lavanderia:${codigo}`).digest("hex");

/** Llamar al inicio de cada página, acción y descarga. */
export async function exigirAcceso(): Promise<void> {
  const codigo = process.env.ACCESS_CODE;
  if (!codigo) {
    if (process.env.VERCEL) throw new Error("Falta configurar ACCESS_CODE.");
    return;
  }
  const c = await cookies();
  if (c.get("acceso")?.value !== huella(codigo)) redirect("/acceso");
}

export async function sesionActual(): Promise<Sesion> {
  const c = await cookies();
  try {
    const s = JSON.parse(c.get("sesion")?.value ?? "") as Sesion;
    if (s.sesion && s.participante && s.tipo) return { sesion: String(s.sesion), participante: String(s.participante), tipo: String(s.tipo) };
  } catch { /* sin sesión de prueba activa */ }
  return { sesion: "SIN-SESION", participante: "-", tipo: "Uso libre" };
}
