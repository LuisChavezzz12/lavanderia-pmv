import type { Pedido } from "./tipos.ts";

/** Pedidos FICTICIOS con los que arranca cada demostración. Deben coincidir con supabase/schema.sql */
export function pedidosDemo(ahora = new Date().toISOString()): Pedido[] {
  return [
    { folio: "L024", referencia: "Cliente A", servicio: "Lavado y secado", cantidad: 3, unidad: "kg", precio: 75,
      entrega: "2026-11-30T17:00", ubicacion: "Mesa 2", instrucciones: "No usar secadora para la prenda indicada",
      estado: "Doblado", actualizadoEn: ahora, entregadoEn: null },
    { folio: "L025", referencia: "Cliente B", servicio: "Lavado básico", cantidad: 2, unidad: "kg", precio: 50,
      entrega: "2026-11-30T12:00", ubicacion: "Estante 1", instrucciones: "",
      estado: "Listo", actualizadoEn: ahora, entregadoEn: null },
  ];
}
