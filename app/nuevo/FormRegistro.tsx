"use client";
import Link from "next/link";
import { useActionState } from "react";
import { registrar, type EstadoRegistro } from "../acciones.ts";
import { SERVICIOS, UNIDADES } from "../../lib/tipos.ts";

const inicial: EstadoRegistro = { errores: [], valores: {} };

export function FormRegistro() {
  const [estado, accion, enviando] = useActionState(registrar, inicial);
  const v = estado.valores;
  return (
    <form action={accion} className="tarjeta" noValidate>
      {estado.errores.length > 0 && (
        <ul className="mensaje error" role="alert">{estado.errores.map((e) => <li key={e}>{e}</li>)}</ul>
      )}
      <label>Referencia del cliente<input name="referencia" defaultValue={v.referencia} maxLength={60} placeholder="Alias, por ejemplo Cliente C" /></label>
      <label>Servicio
        <select name="servicio" key={v.servicio} defaultValue={v.servicio ?? ""}><option value="" disabled>Elige…</option>{SERVICIOS.map((s) => <option key={s}>{s}</option>)}</select>
      </label>
      <div className="dos">
        <label>Cantidad<input name="cantidad" type="number" min="0.1" step="0.1" inputMode="decimal" defaultValue={v.cantidad} /></label>
        <label>Unidad<select name="unidad" key={v.unidad} defaultValue={v.unidad ?? "kg"}>{UNIDADES.map((u) => <option key={u}>{u}</option>)}</select></label>
      </div>
      <label>Precio acordado (MXN)<input name="precio" type="number" min="0" step="0.5" inputMode="decimal" defaultValue={v.precio} /></label>
      <label>Fecha y hora de entrega<input name="entrega" type="datetime-local" defaultValue={v.entrega} /></label>
      <label>Ubicación inicial<input name="ubicacion" maxLength={40} defaultValue={v.ubicacion} placeholder="Recepción 1" /></label>
      <label>Instrucciones especiales<textarea name="instrucciones" maxLength={200} rows={2} defaultValue={v.instrucciones} /></label>
      <p className="estado-inicial"><b>Estado inicial: Recibido</b>. Se asigna al guardar.</p>
      <div className="acciones">
        <button className="boton" disabled={enviando}>{enviando ? "Guardando…" : "Guardar pedido"}</button>
        <Link className="boton secundario" href="/">Cancelar</Link>
      </div>
    </form>
  );
}
