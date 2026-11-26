import Link from "next/link";
import { notFound } from "next/navigation";
import { almacen, exigirAcceso } from "../../../../lib/servidor.ts";
import { fechaLocal } from "../../../../lib/formato.ts";

export const dynamic = "force-dynamic";

export default async function Comprobante({ params }: { params: Promise<{ folio: string }> }) {
  await exigirAcceso();
  const p = await almacen().obtener((await params).folio);
  if (!p) notFound();
  return (
    <>
      <Link href={`/pedido/${p.folio}`}>← Volver al pedido</Link>
      <section className="tarjeta comprobante">
        <p>Comprobante de demostración · sin validez comercial</p>
        <h1>{p.folio}</h1>
        <p>{p.referencia}</p>
        <p>{p.servicio} · {p.cantidad} {p.unidad}</p>
        <p>Precio acordado: ${p.precio}</p>
        <p>Entrega: {fechaLocal(p.entrega)}</p>
      </section>
    </>
  );
}
