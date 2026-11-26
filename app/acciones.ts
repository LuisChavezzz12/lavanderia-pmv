"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { almacen, exigirAcceso, huella, sesionActual } from "../lib/servidor.ts";
import { actualizarPedido, buscarPedido, entregarPedido, registrarPedido, reiniciarDemo } from "../lib/servicio.ts";
import { TIPOS_SESION, VERSION, type Sesion } from "../lib/tipos.ts";

const texto = (f: FormData, k: string) => String(f.get(k) ?? "");
const opcionesCookie = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production" && !!process.env.VERCEL, path: "/", maxAge: 60 * 60 * 12 };

export async function entrar(_: { error: string }, f: FormData) {
  const codigo = process.env.ACCESS_CODE;
  if (codigo && texto(f, "codigo").trim() !== codigo) {
    await new Promise((r) => setTimeout(r, 800));
    return { error: "Código incorrecto." };
  }
  if (codigo) (await cookies()).set("acceso", huella(codigo), opcionesCookie);
  redirect("/");
}

export async function buscar(f: FormData) {
  await exigirAcceso();
  const r = await buscarPedido(almacen(), await sesionActual(), texto(f, "folio"));
  if ("pedido" in r) redirect(`/pedido/${r.pedido.folio}`);
  redirect(`/?error=${r.error}&folio=${encodeURIComponent(r.folio)}`);
}

export type EstadoRegistro = { errores: string[]; valores: Record<string, string> };

export async function registrar(_: EstadoRegistro, f: FormData): Promise<EstadoRegistro> {
  await exigirAcceso();
  const valores = Object.fromEntries([...f.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)]));
  const r = await registrarPedido(almacen(), await sesionActual(), valores);
  if (!r.ok) return { errores: r.errores, valores };
  redirect(`/pedido/${r.pedido.folio}?aviso=registrado`);
}

export async function actualizar(f: FormData) {
  await exigirAcceso();
  const folio = texto(f, "folio");
  const r = await actualizarPedido(almacen(), await sesionActual(), folio, texto(f, "estado"), texto(f, "ubicacion"));
  redirect(`/pedido/${encodeURIComponent(folio)}?${r.ok ? "aviso=actualizado" : `error=${encodeURIComponent(r.errores.join(" "))}`}`);
}

export async function entregar(_: { error: string; intento: number }, f: FormData) {
  await exigirAcceso();
  const folio = texto(f, "folio");
  const r = await entregarPedido(almacen(), await sesionActual(), folio, texto(f, "bolsa"), texto(f, "comprobante"), f.get("confirmado") === "si");
  if (!r.ok) return { error: r.mensaje, intento: _.intento + 1 };
  redirect(`/pedido/${folio}?aviso=entregado`);
}

export async function iniciarSesion(f: FormData) {
  await exigirAcceso();
  const s: Sesion = { sesion: texto(f, "sesion").trim().toUpperCase(), participante: texto(f, "participante").trim().toUpperCase(), tipo: texto(f, "tipo") };
  // Solo códigos: impide capturar nombres u otros datos personales.
  if (!/^S\d{2}$/.test(s.sesion) || !/^P\d{2}$/.test(s.participante) || !(TIPOS_SESION as readonly string[]).includes(s.tipo))
    redirect("/prueba?error=codigos");
  (await cookies()).set("sesion", JSON.stringify(s), opcionesCookie);
  await almacen().registrarEvento({ ...s, creadoEn: new Date().toISOString(), version: VERSION, accion: "sesion", folio: "", resultado: "ok", detalle: "inicio" });
  redirect("/");
}

export async function terminarSesion() {
  await exigirAcceso();
  const s = await sesionActual();
  if (s.sesion !== "SIN-SESION")
    await almacen().registrarEvento({ ...s, creadoEn: new Date().toISOString(), version: VERSION, accion: "sesion", folio: "", resultado: "ok", detalle: "fin" });
  (await cookies()).delete("sesion");
  redirect("/prueba?aviso=terminada");
}

export async function reiniciar(f: FormData) {
  await exigirAcceso();
  if (f.get("confirmar") !== "si") redirect("/prueba?error=confirmar");
  await reiniciarDemo(almacen(), await sesionActual());
  redirect("/prueba?aviso=reiniciada");
}
