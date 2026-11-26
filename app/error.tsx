"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="vacio" role="alert">
      <h1>No se pudo completar la operación</h1>
      <p>Anota la incidencia, usa el registro en papel y vuelve a intentar.</p>
      <button className="boton" onClick={reset}>Reintentar</button>
    </section>
  );
}
