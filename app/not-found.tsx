import Link from "next/link";
export default function NoEncontrado() {
  return (<section className="vacio"><h1>Folio no encontrado</h1><p>Revisa el número del comprobante.</p><Link className="boton" href="/">Intentar de nuevo</Link></section>);
}
