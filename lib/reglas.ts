import { ESTADOS_ACTUALIZABLES, SERVICIOS, UNIDADES, type DatosPedido, type Estado } from "./tipos.ts";

export function normalizarFolio(valor: string): string {
  return valor.trim().toUpperCase().replace(/\s+/g, "");
}

export function folioValido(folio: string): boolean {
  return /^L\d{3,6}$/.test(folio);
}

type Validacion<T> = { ok: true; datos: T } | { ok: false; errores: string[] };

export function validarPedido(c: Record<string, string>): Validacion<DatosPedido> {
  const errores: string[] = [];
  const texto = (k: string) => (c[k] ?? "").trim();
  const referencia = texto("referencia");
  const servicio = texto("servicio");
  const unidad = texto("unidad");
  const cantidad = Number(texto("cantidad"));
  const precio = Number(texto("precio"));
  const entrega = texto("entrega");
  const ubicacion = texto("ubicacion");
  const instrucciones = texto("instrucciones");

  if (!referencia) errores.push("Escribe la referencia del pedido.");
  if (referencia.length > 60) errores.push("La referencia admite hasta 60 caracteres.");
  if (!(SERVICIOS as readonly string[]).includes(servicio)) errores.push("Elige un servicio.");
  if (!texto("cantidad") || !Number.isFinite(cantidad) || cantidad <= 0 || cantidad > 1000)
    errores.push("La cantidad debe ser mayor que 0 y no pasar de 1000.");
  if (!(UNIDADES as readonly string[]).includes(unidad)) errores.push("Elige la unidad.");
  if (!texto("precio") || !Number.isFinite(precio) || precio < 0 || precio > 100000)
    errores.push("El precio debe estar entre 0 y 100000.");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(entrega) || Number.isNaN(Date.parse(entrega)))
    errores.push("Indica la fecha y hora de entrega.");
  if (!ubicacion) errores.push("Indica la ubicación inicial.");
  if (ubicacion.length > 40) errores.push("La ubicación admite hasta 40 caracteres.");
  if (instrucciones.length > 200) errores.push("Las instrucciones admiten hasta 200 caracteres.");

  if (errores.length) return { ok: false, errores };
  return { ok: true, datos: { referencia, servicio, cantidad, unidad, precio, entrega, ubicacion, instrucciones } };
}

export function validarActualizacion(estado: string, ubicacion: string): Validacion<{ estado: Estado; ubicacion: string }> {
  const errores: string[] = [];
  const lugar = ubicacion.trim();
  if (!(ESTADOS_ACTUALIZABLES as readonly string[]).includes(estado)) errores.push("Elige un estado válido.");
  if (!lugar) errores.push("Indica la ubicación.");
  if (lugar.length > 40) errores.push("La ubicación admite hasta 40 caracteres.");
  if (errores.length) return { ok: false, errores };
  return { ok: true, datos: { estado: estado as Estado, ubicacion: lugar } };
}

/** Devuelve el motivo por el que no se puede entregar, o null si todo coincide. */
export function revisarEntrega(
  folio: string, estado: Estado, folioBolsa: string, folioComprobante: string, confirmado: boolean,
): { codigo: string; mensaje: string } | null {
  if (estado === "Entregado") return { codigo: "ya_entregado", mensaje: "Este pedido ya fue entregado." };
  if (estado !== "Listo") return { codigo: "no_listo", mensaje: "El pedido aún no está Listo. No lo entregues." };
  if (normalizarFolio(folioBolsa) !== folio)
    return { codigo: "bolsa_incorrecta", mensaje: `El folio de la bolsa no corresponde a ${folio}. No entregues esa bolsa.` };
  if (normalizarFolio(folioComprobante) !== folio)
    return { codigo: "comprobante_incorrecto", mensaje: `El folio del comprobante no corresponde a ${folio}.` };
  if (!confirmado) return { codigo: "sin_confirmar", mensaje: "Marca la casilla de comprobación física." };
  return null;
}
