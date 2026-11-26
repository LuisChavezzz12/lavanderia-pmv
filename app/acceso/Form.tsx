"use client";
import { useActionState } from "react";
import { entrar } from "../acciones.ts";
export function Form() {
  const [estado, accion, enviando] = useActionState(entrar, { error: "" });
  return (
    <form action={accion} className="tarjeta">
      {estado.error && <p className="mensaje error" role="alert">{estado.error}</p>}
      <label>Código de acceso<input name="codigo" type="password" required autoComplete="current-password" /></label>
      <button className="boton" disabled={enviando}>Entrar</button>
    </form>
  );
}
