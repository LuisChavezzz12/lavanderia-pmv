import { almacen } from "../../lib/servidor.ts";
export function AvisoModo() {
  if (almacen().modo === "supabase") return null;
  return <p className="ayuda">Modo local: los cambios no se guardan al cerrar el servidor.</p>;
}
