"use client";
import Link from "next/link";
import { useActionState } from "react";
import { entregar } from "../../../acciones.ts";

export function FormEntrega({ folio }: { folio: string }) {
  const [estado, accion, enviando] = useActionState(entregar, { error: "", intento: 0 });
  return (
    <form action={accion} className="tarjeta">
      {estado.error && <p className="mensaje error" role="alert" key={estado.intento}>{estado.error}</p>}
      <input type="hidden" name="folio" value={folio} />
      <label>Folio que aparece en la bolsa<input name="bolsa" autoComplete="off" autoCapitalize="characters" required maxLength={20} /></label>
      <label>Folio del comprobante del cliente<input name="comprobante" autoComplete="off" autoCapitalize="characters" required maxLength={20} /></label>
      <label className="casilla"><input type="checkbox" name="confirmado" value="si" /> Comprobé físicamente que corresponden al pedido {folio}</label>
      <div className="acciones">
        <button className="boton" disabled={enviando}>{enviando ? "Confirmando…" : "Confirmar entrega"}</button>
        <Link className="boton secundario" href={`/pedido/${folio}`}>Volver sin entregar</Link>
      </div>
    </form>
  );
}
