import { eventosACsv } from "../../../lib/csv.ts";
import { almacen, exigirAcceso } from "../../../lib/servidor.ts";

export const dynamic = "force-dynamic";

export async function GET() {
  await exigirAcceso();
  const csv = eventosACsv(await almacen().listarEventos());
  return new Response(csv, { headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="bitacora_lavanderia_${new Date().toISOString().slice(0, 10)}.csv"`,
    "Cache-Control": "no-store",
  } });
}
