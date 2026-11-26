import Link from "next/link";
import { almacen, exigirAcceso } from "../lib/servidor.ts";
import { buscar } from "./acciones.ts";
import { Estado } from "./components/Estado.tsx";
import { AvisoModo } from "./components/AvisoModo.tsx";
import type { Pedido } from "../lib/tipos.ts";

export const dynamic = "force-dynamic";

function Tarjeta({ p }: { p: Pedido }) {
  return (
    <li className="tarjeta">
      <div className="fila"><strong className="folio">{p.folio}</strong><Estado estado={p.estado} /></div>
      <p><b>Ubicación:</b> {p.ubicacion} · {p.referencia}</p>
      <Link className="boton secundario" href={`/pedido/${p.folio}`}>Ver detalle</Link>
    </li>
  );
}

export default async function Inicio({ searchParams }: { searchParams: Promise<{ error?: string; folio?: string }> }) {
  await exigirAcceso();
  const { error, folio = "" } = await searchParams;
  const pedidos = await almacen().listar();
  const activos = pedidos.filter((p) => p.estado !== "Entregado");
  const entregados = pedidos.filter((p) => p.estado === "Entregado");

  return (
    <>
      <AvisoModo />
      <h1>Buscar pedido</h1>
      <form action={buscar} className="busqueda">
        <label htmlFor="folio">Folio del comprobante</label>
        <div className="fila">
          <input id="folio" name="folio" placeholder="L024" autoComplete="off" autoCapitalize="characters" required maxLength={20} key={folio} defaultValue={folio} />
          <button className="boton">Buscar</button>
        </div>
      </form>

      {error === "no_encontrado" && (
        <section className="vacio" role="alert">
          <h2>Folio no encontrado</h2>
          <p>No existe el folio <b>{folio}</b>. Revisa el número del comprobante.</p>
          <Link className="boton" href="/">Intentar de nuevo</Link>
        </section>
      )}
      {error === "formato" && <p className="mensaje error" role="alert">Escribe el folio con una L y al menos tres números, por ejemplo L024.</p>}

      <h2>Pedidos activos ({activos.length})</h2>
      {activos.length === 0 ? <p>No hay pedidos activos.</p> : <ul className="lista">{activos.map((p) => <Tarjeta key={p.folio} p={p} />)}</ul>}
      {entregados.length > 0 && (
        <details><summary>Entregados ({entregados.length})</summary><ul className="lista">{entregados.map((p) => <Tarjeta key={p.folio} p={p} />)}</ul></details>
      )}
    </>
  );
}
