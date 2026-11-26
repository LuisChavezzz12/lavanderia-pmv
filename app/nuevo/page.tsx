import { exigirAcceso } from "../../lib/servidor.ts";
import { AvisoModo } from "../components/AvisoModo.tsx";
import { FormRegistro } from "./FormRegistro.tsx";

export const dynamic = "force-dynamic";

export default async function Nuevo() {
  await exigirAcceso();
  return (<><AvisoModo /><h1>Registrar pedido</h1><p>El folio se genera al guardar.</p><FormRegistro /></>);
}
