import type { Estado as T } from "../../lib/tipos.ts";
export function Estado({ estado }: { estado: T }) {
  return <span className={`estado ${estado.toLowerCase()}`}>{estado}</span>;
}
