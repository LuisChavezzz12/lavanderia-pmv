export const VERSION = "0.2.0";

export const ESTADOS = ["Recibido", "Lavado", "Secado", "Doblado", "Listo", "Entregado"] as const;
export type Estado = (typeof ESTADOS)[number];
/** Estados que el personal puede elegir al actualizar. "Entregado" solo se alcanza al confirmar la entrega. */
export const ESTADOS_ACTUALIZABLES: readonly Estado[] = ["Recibido", "Lavado", "Secado", "Doblado", "Listo"];

export const SERVICIOS = ["Lavado básico", "Lavado y secado", "Planchado", "Blancos y edredones"] as const;
export const UNIDADES = ["kg", "piezas"] as const;
export const TIPOS_SESION = ["Ensayo interno", "Prueba con participante", "Revisión del docente"] as const;

export type DatosPedido = {
  referencia: string;
  servicio: string;
  cantidad: number;
  unidad: string;
  precio: number;
  /** Fecha y hora local, formato AAAA-MM-DDTHH:MM */
  entrega: string;
  ubicacion: string;
  instrucciones: string;
};

export type Pedido = DatosPedido & {
  folio: string;
  estado: Estado;
  actualizadoEn: string;
  entregadoEn: string | null;
};

export type Sesion = { sesion: string; participante: string; tipo: string };

export type Evento = Sesion & {
  creadoEn: string;
  version: string;
  accion: "buscar" | "registrar" | "actualizar" | "entregar" | "sesion" | "reiniciar";
  folio: string;
  resultado: "ok" | "error";
  detalle: string;
};
