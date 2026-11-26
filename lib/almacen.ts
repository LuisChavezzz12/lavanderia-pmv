import type { DatosPedido, Estado, Evento, Pedido } from "./tipos.ts";

export interface Almacen {
  modo: "supabase" | "memoria";
  listar(): Promise<Pedido[]>;
  obtener(folio: string): Promise<Pedido | null>;
  crear(datos: DatosPedido): Promise<Pedido>;
  /** Solo modifica pedidos no entregados. */
  actualizar(folio: string, estado: Estado, ubicacion: string): Promise<Pedido | null>;
  /** Solo entrega pedidos en estado Listo (operación condicional). */
  entregar(folio: string): Promise<Pedido | null>;
  registrarEvento(evento: Evento): Promise<void>;
  listarEventos(): Promise<Evento[]>;
  /** Restaura los pedidos de demostración. Nunca borra eventos. */
  reiniciar(): Promise<void>;
}
