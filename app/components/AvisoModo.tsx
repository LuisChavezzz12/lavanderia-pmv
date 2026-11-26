import { almacen } from "../../lib/servidor.ts";
export function AvisoModo() {
  if (almacen().modo === "supabase") return null;
  return <p className="mensaje atencion">Modo local sin base de datos: la información se pierde al reiniciar el servidor.</p>;
}
