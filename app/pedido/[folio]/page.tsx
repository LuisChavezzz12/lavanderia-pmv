import Link from "next/link";
import { notFound } from "next/navigation";
import { almacen, exigirAcceso } from "../../../lib/servidor.ts";
import { ESTADOS_ACTUALIZABLES } from "../../../lib/tipos.ts";
import { fechaHora, fechaLocal } from "../../../lib/formato.ts";
import { actualizar } from "../../acciones.ts";
import { Estado } from "../../components/Estado.tsx";

export const dynamic = "force-dynamic";

const AVISOS: Record<string, string> = {
  registrado: "Pedido guardado. Coloca el folio en la bolsa.",
  actualizado: "Pedido actualizado.",
  entregado: "Entrega confirmada. El pedido salió de la lista de activos.",
};

export default async function Detalle({ params, searchParams }: {
  params: Promise<{ folio: string }>; searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await exigirAcceso();
  const { folio } = await params;
  const { aviso, error } = await searchParams;
  const p = await almacen().obtener(folio);
  if (!p) notFound();
  const abierto = p.estado !== "Entregado";

  return (
    <>
      <Link href="/">← Volver a buscar</Link>
      {aviso && AVISOS[aviso] && <p className="mensaje exito" role="status">{AVISOS[aviso]}</p>}
      {error && <p className="mensaje error" role="alert">{error}</p>}
      <div className="fila"><h1>Pedido {p.folio}</h1><Estado estado={p.estado} /></div>

      <section className="ubicacion"><span>Ubicación</span><strong>{p.ubicacion}</strong></section>

      {p.estado === "Listo" && <section className="aviso listo"><b>Listo para comprobar y entregar</b><span>Compara los folios de la bolsa y del comprobante.</span></section>}
      {abierto && p.estado !== "Listo" && <section className="aviso pendiente"><b>Revisión pendiente</b><span>Aún no está listo para entregar.</span></section>}
      {p.entregadoEn && <section className="aviso listo"><b>Entregado</b><span>{fechaHora(p.entregadoEn)}</span></section>}

      <section className="tarjeta">
        <p><b>Instrucciones:</b> {p.instrucciones || "Sin instrucción especial"}</p>
        <p><b>Referencia:</b> {p.referencia}</p>
        <p><b>Servicio:</b> {p.servicio} · {p.cantidad} {p.unidad} · ${p.precio}</p>
        <p><b>Entrega acordada:</b> {fechaLocal(p.entrega)}</p>
        <p><b>Última actualización:</b> {fechaHora(p.actualizadoEn)}</p>
      </section>

      {abierto && p.estado !== "Listo" && <p className="ayuda">«Marcar como Listo» cambia el estado de {p.estado} a Listo antes de entregar. Hazlo solo después de revisar el pedido.</p>}

      <div className="acciones">
        {p.estado === "Listo" && <Link className="boton" href={`/pedido/${p.folio}/entregar`}>Iniciar entrega</Link>}
        {abierto && p.estado !== "Listo" && (
          <form action={actualizar}>
            <input type="hidden" name="folio" value={p.folio} />
            <input type="hidden" name="estado" value="Listo" />
            <input type="hidden" name="ubicacion" value={p.ubicacion} />
            <button className="boton">Marcar como Listo</button>
          </form>
        )}
        <Link className="boton secundario" href={`/pedido/${p.folio}/comprobante`}>Ver comprobante</Link>
      </div>

      {abierto && (
        <section className="tarjeta">
          <h2>Actualizar estado y ubicación</h2>
          <form action={actualizar} key={`${p.estado}-${p.ubicacion}`}>
            <input type="hidden" name="folio" value={p.folio} />
            <label>Estado
              <select name="estado" defaultValue={p.estado}>{ESTADOS_ACTUALIZABLES.map((e) => <option key={e}>{e}</option>)}</select>
            </label>
            <label>Ubicación
              <input name="ubicacion" defaultValue={p.ubicacion} required maxLength={40} />
            </label>
            <button className="boton">Guardar cambios</button>
          </form>
        </section>
      )}
    </>
  );
}
