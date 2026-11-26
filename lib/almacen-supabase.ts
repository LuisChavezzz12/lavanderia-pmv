import { createClient } from "@supabase/supabase-js";
import type { Almacen } from "./almacen.ts";
import type { Evento, Pedido } from "./tipos.ts";

type Fila = {
  folio: string; referencia: string; servicio: string; cantidad: number; unidad: string; precio: number;
  entrega: string; ubicacion: string; instrucciones: string; estado: Pedido["estado"];
  actualizado_en: string; entregado_en: string | null;
};

const aPedido = (f: Fila): Pedido => ({
  folio: f.folio, referencia: f.referencia, servicio: f.servicio, cantidad: Number(f.cantidad), unidad: f.unidad,
  precio: Number(f.precio), entrega: f.entrega.slice(0, 16), ubicacion: f.ubicacion, instrucciones: f.instrucciones,
  estado: f.estado, actualizadoEn: f.actualizado_en, entregadoEn: f.entregado_en,
});

function exigir(error: { message: string } | null) {
  if (error) throw new Error(`Supabase: ${error.message}`);
}

export function crearAlmacenSupabase(url: string, clave: string): Almacen {
  const db = createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });

  return {
    modo: "supabase",
    async listar() {
      const { data, error } = await db.from("pedidos").select("*").order("folio");
      exigir(error);
      return (data as Fila[]).map(aPedido);
    },
    async obtener(folio) {
      const { data, error } = await db.from("pedidos").select("*").eq("folio", folio).maybeSingle();
      exigir(error);
      return data ? aPedido(data as Fila) : null;
    },
    async crear(datos) {
      const { data, error } = await db.from("pedidos").insert(datos).select().single();
      exigir(error);
      return aPedido(data as Fila);
    },
    async actualizar(folio, estado, ubicacion) {
      const { data, error } = await db.from("pedidos")
        .update({ estado, ubicacion, actualizado_en: new Date().toISOString() })
        .eq("folio", folio).neq("estado", "Entregado").select().maybeSingle();
      exigir(error);
      return data ? aPedido(data as Fila) : null;
    },
    async entregar(folio) {
      const ahora = new Date().toISOString();
      const { data, error } = await db.from("pedidos")
        .update({ estado: "Entregado", actualizado_en: ahora, entregado_en: ahora })
        .eq("folio", folio).eq("estado", "Listo").select().maybeSingle();
      exigir(error);
      return data ? aPedido(data as Fila) : null;
    },
    async registrarEvento(e) {
      const { error } = await db.from("eventos").insert({
        creado_en: e.creadoEn, version: e.version, sesion: e.sesion, participante: e.participante, tipo: e.tipo,
        accion: e.accion, folio: e.folio, resultado: e.resultado, detalle: e.detalle,
      });
      exigir(error);
    },
    async listarEventos() {
      // Supabase devuelve como máximo 1000 filas por consulta: se leen todas por páginas.
      const filas: Record<string, string>[] = [];
      for (let desde = 0; ; desde += 1000) {
        const { data, error } = await db.from("eventos").select("*").order("id").range(desde, desde + 999);
        exigir(error);
        filas.push(...(data as Record<string, string>[]));
        if ((data?.length ?? 0) < 1000) break;
      }
      return filas.map((f) => ({
        creadoEn: f.creado_en, version: f.version, sesion: f.sesion, participante: f.participante, tipo: f.tipo,
        accion: f.accion as Evento["accion"], folio: f.folio, resultado: f.resultado as Evento["resultado"],
        detalle: f.detalle,
      }));
    },
    async reiniciar() {
      const { error } = await db.rpc("reiniciar_demo");
      exigir(error);
    },
  };
}
