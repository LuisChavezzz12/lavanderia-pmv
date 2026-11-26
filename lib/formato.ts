export function fechaHora(iso: string): string {
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Mexico_City" })
    .format(new Date(iso));
}
/** Para fechas locales sin zona (AAAA-MM-DDTHH:MM). */
export function fechaLocal(valor: string): string {
  const [f, h] = valor.split("T");
  const [a, m, d] = f.split("-");
  return `${d}/${m}/${a} ${h}`;
}
