import { almacen, exigirAcceso, sesionActual } from "../../lib/servidor.ts";
import { fechaHora } from "../../lib/formato.ts";
import { TIPOS_SESION } from "../../lib/tipos.ts";
import { iniciarSesion, reiniciar, terminarSesion } from "../acciones.ts";
import { AvisoModo } from "../components/AvisoModo.tsx";

export const dynamic = "force-dynamic";

const ERRORES: Record<string, string> = {
  codigos: "Usa códigos con formato S01 y P01. No escribas nombres.",
  confirmar: "Marca la casilla para reiniciar los pedidos.",
};
const AVISOS: Record<string, string> = { terminada: "Sesión terminada.", reiniciada: "Pedidos de demostración restaurados. La bitácora se conservó." };

export default async function Prueba({ searchParams }: { searchParams: Promise<{ error?: string; aviso?: string }> }) {
  await exigirAcceso();
  const { error, aviso } = await searchParams;
  const s = await sesionActual();
  const activa = s.sesion !== "SIN-SESION";
  const eventos = (await almacen().listarEventos()).filter((e) => e.sesion === s.sesion).reverse().slice(0, 20);

  return (
    <>
      <AvisoModo />
      <h1>Control de la prueba</h1>
      {error && ERRORES[error] && <p className="mensaje error" role="alert">{ERRORES[error]}</p>}
      {aviso && AVISOS[aviso] && <p className="mensaje exito" role="status">{AVISOS[aviso]}</p>}

      <section className="tarjeta">
        <h2>{activa ? `Sesión ${s.sesion} activa` : "Iniciar sesión de prueba"}</h2>
        {activa ? (
          <>
            <p>Participante {s.participante} · {s.tipo}</p>
            <form action={terminarSesion}><button className="boton">Terminar sesión</button></form>
          </>
        ) : (
          <form action={iniciarSesion}>
            <div className="dos">
              <label>Código de sesión<input name="sesion" placeholder="S01" required maxLength={3} /></label>
              <label>Código de participante<input name="participante" placeholder="P01" required maxLength={3} /></label>
            </div>
            <label>Tipo<select name="tipo">{TIPOS_SESION.map((t) => <option key={t}>{t}</option>)}</select></label>
            <button className="boton">Iniciar</button>
          </form>
        )}
      </section>

      <section className="tarjeta">
        <h2>Bitácora {activa ? `de ${s.sesion}` : "sin sesión"}</h2>
        {eventos.length === 0 ? <p>Sin registros todavía.</p> : (
          <div className="tabla"><table>
            <thead><tr><th>Momento</th><th>Acción</th><th>Folio</th><th>Resultado</th><th>Detalle</th></tr></thead>
            <tbody>{eventos.map((e, i) => <tr key={i}><td>{fechaHora(e.creadoEn)}</td><td>{e.accion}</td><td>{e.folio || "-"}</td><td>{e.resultado}</td><td>{e.detalle}</td></tr>)}</tbody>
          </table></div>
        )}
        <a className="boton secundario" href="/prueba/csv" download>Descargar bitácora completa (CSV)</a>
      </section>

      <section className="tarjeta">
        <h2>Reiniciar la demostración</h2>
        <p>Borra los pedidos creados o modificados y restaura L024 y L025. La bitácora no se borra.</p>
        <form action={reiniciar}>
          <label className="casilla"><input type="checkbox" name="confirmar" value="si" /> Quiero restaurar los pedidos ficticios</label>
          <button className="boton secundario">Reiniciar pedidos</button>
        </form>
      </section>
    </>
  );
}
