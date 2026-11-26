import type { Almacen } from "./almacen.ts";
import { folioValido, normalizarFolio, revisarEntrega, validarActualizacion, validarPedido } from "./reglas.ts";
import { VERSION, type Evento, type Pedido, type Sesion } from "./tipos.ts";

function anotar(a: Almacen, s: Sesion, accion: Evento["accion"], folio: string, resultado: Evento["resultado"], detalle: string) {
  return a.registrarEvento({ ...s, creadoEn: new Date().toISOString(), version: VERSION, accion, folio, resultado, detalle });
}

export async function buscarPedido(a: Almacen, s: Sesion, entrada: string): Promise<{ pedido: Pedido } | { error: string; folio: string }> {
  const folio = normalizarFolio(entrada).slice(0, 20);
  if (!folioValido(folio)) {
    await anotar(a, s, "buscar", "", "error", "formato_invalido");
    return { error: "formato", folio };
  }
  const pedido = await a.obtener(folio);
  await anotar(a, s, "buscar", folio, pedido ? "ok" : "error", pedido ? pedido.estado : "no_encontrado");
  return pedido ? { pedido } : { error: "no_encontrado", folio };
}

export async function registrarPedido(a: Almacen, s: Sesion, campos: Record<string, string>) {
  const v = validarPedido(campos);
  if (!v.ok) {
    await anotar(a, s, "registrar", "", "error", "datos_incompletos_o_invalidos");
    return { ok: false as const, errores: v.errores };
  }
  const pedido = await a.crear(v.datos);
  await anotar(a, s, "registrar", pedido.folio, "ok", pedido.estado);
  return { ok: true as const, pedido };
}

export async function actualizarPedido(a: Almacen, s: Sesion, folio: string, estado: string, ubicacion: string) {
  const v = validarActualizacion(estado, ubicacion);
  if (!v.ok) {
    await anotar(a, s, "actualizar", folio, "error", "datos_invalidos");
    return { ok: false as const, errores: v.errores };
  }
  const pedido = await a.actualizar(folio, v.datos.estado, v.datos.ubicacion);
  await anotar(a, s, "actualizar", folio, pedido ? "ok" : "error",
    pedido ? `${pedido.estado} | ${pedido.ubicacion}` : "no_modificable");
  return pedido ? { ok: true as const, pedido } : { ok: false as const, errores: ["El pedido no existe o ya fue entregado."] };
}

export async function entregarPedido(a: Almacen, s: Sesion, folio: string, bolsa: string, comprobante: string, confirmado: boolean) {
  const actual = await a.obtener(folio);
  if (!actual) {
    await anotar(a, s, "entregar", folio, "error", "no_encontrado");
    return { ok: false as const, mensaje: "El pedido no existe." };
  }
  const problema = revisarEntrega(folio, actual.estado, bolsa, comprobante, confirmado);
  if (problema) {
    await anotar(a, s, "entregar", folio, "error", problema.codigo);
    return { ok: false as const, mensaje: problema.mensaje };
  }
  const pedido = await a.entregar(folio);
  await anotar(a, s, "entregar", folio, pedido ? "ok" : "error", pedido ? "Entregado" : "cambio_simultaneo");
  return pedido ? { ok: true as const, pedido } : { ok: false as const, mensaje: "El pedido cambió. Vuelve a revisarlo." };
}

export async function reiniciarDemo(a: Almacen, s: Sesion) {
  await a.reiniciar();
  await anotar(a, s, "reiniciar", "", "ok", "datos_de_demostracion");
}
