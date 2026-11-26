import Link from "next/link";
import { notFound } from "next/navigation";
import { almacen, exigirAcceso } from "../../../../lib/servidor.ts";
import { FormEntrega } from "./FormEntrega.tsx";

export const dynamic = "force-dynamic";

export default async function Entrega({ params }: { params: Promise<{ folio: string }> }) {
  await exigirAcceso();
  const p = await almacen().obtener((await params).folio);
  if (!p) notFound();
  return (
    <>
      <h1>Confirmar entrega {p.folio}</h1>
      {p.estado === "Listo" ? (
        <>
          <p><b>Referencia:</b> {p.referencia} · <b>Ubicación:</b> {p.ubicacion}</p>
          <FormEntrega folio={p.folio} />
        </>
      ) : (
        <>
          <p className="mensaje error" role="alert">{p.estado === "Entregado" ? "Este pedido ya fue entregado." : "El pedido aún no está Listo. No lo entregues."}</p>
          <Link className="boton secundario" href={`/pedido/${p.folio}`}>Volver al pedido</Link>
        </>
      )}
    </>
  );
}
