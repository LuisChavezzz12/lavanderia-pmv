import type { Almacen } from "./almacen.ts";
import { pedidosDemo } from "./datos-demo.ts";
import type { Evento, Pedido } from "./tipos.ts";

/** Almacén temporal para desarrollo: los datos se pierden al reiniciar el servidor. */
export function crearAlmacenMemoria(): Almacen {
  let pedidos: Pedido[] = pedidosDemo();
  const eventos: Evento[] = [];
  const buscar = (folio: string) => pedidos.find((p) => p.folio === folio) ?? null;
  const copia = (p: Pedido | null) => (p ? { ...p } : null);

  return {
    modo: "memoria",
    async listar() { return pedidos.map((p) => ({ ...p })); },
    async obtener(folio) { return copia(buscar(folio)); },
    async crear(datos) {
      const siguiente = Math.max(25, ...pedidos.map((p) => Number(p.folio.slice(1)))) + 1;
      const pedido: Pedido = { ...datos, folio: `L${String(siguiente).padStart(3, "0")}`, estado: "Recibido",
        actualizadoEn: new Date().toISOString(), entregadoEn: null };
      pedidos.push(pedido);
      return { ...pedido };
    },
    async actualizar(folio, estado, ubicacion) {
      const p = buscar(folio);
      if (!p || p.estado === "Entregado") return null;
      Object.assign(p, { estado, ubicacion, actualizadoEn: new Date().toISOString() });
      return { ...p };
    },
    async entregar(folio) {
      const p = buscar(folio);
      if (!p || p.estado !== "Listo") return null;
      const ahora = new Date().toISOString();
      Object.assign(p, { estado: "Entregado", actualizadoEn: ahora, entregadoEn: ahora });
      return { ...p };
    },
    async registrarEvento(e) { eventos.push({ ...e }); },
    async listarEventos() { return eventos.map((e) => ({ ...e })); },
    async reiniciar() { pedidos = pedidosDemo(); },
  };
}
