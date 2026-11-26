import { almacen, exigirAcceso, sesionActual } from "../../lib/servidor.ts";
import { fechaHora } from "../../lib/formato.ts";
import { TIPOS_SESION, type Evento } from "../../lib/tipos.ts";
import { iniciarSesion, reiniciar, terminarSesion } from "../acciones.ts";
import { AvisoModo } from "../components/AvisoModo.tsx";

export const dynamic = "force-dynamic";

const ERRORES: Record<string, string> = {
  codigos: "Usa códigos con formato S01 y P01, no nombres.",
  confirmar: "Marca la casilla para restaurar los pedidos.",
};
const AVISOS: Record<string, string> = { terminada: "Sesión terminada.", reiniciada: "Pedidos iniciales restaurados." };

const ACCIONES: Record<Evento["accion"], string> = {
  buscar: "Búsqueda", registrar: "Registro", actualizar: "Actualización",
  entregar: "Entrega", sesion: "Sesión", reiniciar: "Restauración",
};
/** Texto legible para los códigos de la bitácora. El CSV conserva el código original. */
const DETALLES: Record<string, string> = {
  no_encontrado: "Folio no encontrado",
  formato_invalido: "Folio mal escrito",
  datos_incompletos_o_invalidos: "Faltan datos o no son válidos",
  datos_invalidos: "Datos no válidos",
  no_modificable: "El pedido no se puede modificar",
  no_listo: "El pedido no estaba Listo",
  ya_entregado: "Ya estaba entregado",
  bolsa_incorrecta: "La bolsa no corresponde",
  comprobante_incorrecto: "El comprobante no corresponde",
  sin_confirmar: "Faltó la comprobación física",
  cambio_simultaneo: "El pedido cambió durante la entrega",
  datos_de_demostracion: "Pedidos iniciales",
  inicio: "Inicio",
  fin: "Fin",
};

export default async function Prueba({ searchParams }: { searchParams: Promise<{ error?: string; aviso?: string }> }) {
  await exigirAcceso();
  const { error, aviso } = await searchParams;
  const s = await sesionActual();
  const activa = s.sesion !== "SIN-SESION";
  const todos = await almacen().listarEventos();
  const propios = activa ? todos.filter((e) => e.sesion === s.sesion) : todos;
  const recientes = propios.slice(-10).reverse();
  const conError = propios.filter((e) => e.resultado === "error").length;

  return (
    <>
      <AvisoModo />
      <h1>Pruebas</h1>
      <p className="ayuda">Inicia una sesión antes de cada prueba para identificar sus registros.</p>
      {error && ERRORES[error] && <p className="mensaje error" role="alert">{ERRORES[error]}</p>}
      {aviso && AVISOS[aviso] && <p className="mensaje exito" role="status">{AVISOS[aviso]}</p>}

      {activa ? (
        <section className="tarjeta activa">
          <div className="fila">
            <div>
              <h2>Sesión {s.sesion} en curso</h2>
              <p className="ayuda">Participante {s.participante} · {s.tipo}</p>
            </div>
            <form action={terminarSesion}><button className="boton">Terminar</button></form>
          </div>
        </section>
      ) : (
        <section className="tarjeta">
          <h2>Nueva sesión</h2>
          <form action={iniciarSesion}>
            <div className="dos">
              <label>Sesión<input name="sesion" placeholder="S01" required maxLength={3} autoCapitalize="characters" /></label>
              <label>Participante<input name="participante" placeholder="P01" required maxLength={3} autoCapitalize="characters" /></label>
            </div>
            <label>Tipo<select name="tipo">{TIPOS_SESION.map((t) => <option key={t}>{t}</option>)}</select></label>
            <button className="boton">Iniciar sesión</button>
          </form>
        </section>
      )}

      <section className="tarjeta">
        <div className="fila">
          <h2>{activa ? "Registros de la sesión" : "Registros recientes"}</h2>
          <a className="boton secundario chico" href="/prueba/csv" download>Descargar CSV</a>
        </div>
        {recientes.length === 0 ? <p className="ayuda">Sin registros todavía.</p> : (
          <>
            <p className="ayuda">{propios.length} en total · {conError} con error{propios.length > recientes.length ? ` · se muestran los ${recientes.length} más recientes` : ""}</p>
            <ul className="registros">
              {recientes.map((e, i) => (
                <li key={i}>
                  <div>
                    <b>{ACCIONES[e.accion]} {e.folio}</b>
                    <span>{DETALLES[e.detalle] ?? e.detalle}</span>
                    <small>{fechaHora(e.creadoEn)}{!activa && e.sesion !== "SIN-SESION" ? ` · ${e.sesion}` : ""}</small>
                  </div>
                  <span className={`marcador ${e.resultado}`}>{e.resultado === "ok" ? "Correcto" : "Error"}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <details className="tarjeta" open={error === "confirmar"}>
        <summary>Restaurar pedidos iniciales</summary>
        <p>Elimina los pedidos creados o modificados y vuelve a dejar L024 y L025. Los registros se conservan.</p>
        <form action={reiniciar}>
          <label className="casilla"><input type="checkbox" name="confirmar" value="si" /> Entiendo que se borrarán los pedidos actuales</label>
          <button className="boton secundario">Restaurar pedidos</button>
        </form>
      </details>
    </>
  );
}
