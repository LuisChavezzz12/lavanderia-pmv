import { test } from "node:test";
import assert from "node:assert/strict";
import { crearAlmacenMemoria } from "../lib/almacen-memoria.ts";
import { actualizarPedido, buscarPedido, entregarPedido, registrarPedido, reiniciarDemo } from "../lib/servicio.ts";
import { eventosACsv } from "../lib/csv.ts";

const s = { sesion: "S01", participante: "P01", tipo: "Ensayo interno" };
const l026 = { referencia: "Cliente de prueba", servicio: "Lavado y secado", cantidad: "4", unidad: "kg", precio: "100",
  entrega: "2026-11-30T17:00", ubicacion: "Recepción 1", instrucciones: "Separar prenda delicada" };

test("busca un folio existente y avisa si no existe o está mal escrito", async () => {
  const a = crearAlmacenMemoria();
  const r = await buscarPedido(a, s, " l024 ");
  assert.ok("pedido" in r && r.pedido.estado === "Doblado" && r.pedido.ubicacion === "Mesa 2");
  const n = await buscarPedido(a, s, "L099");
  assert.ok("error" in n && n.error === "no_encontrado");
  const m = await buscarPedido(a, s, "abc");
  assert.ok("error" in m && m.error === "formato");
});

test("registra L026 como Recibido y rechaza datos incompletos", async () => {
  const a = crearAlmacenMemoria();
  const malo = await registrarPedido(a, s, { ...l026, referencia: "", cantidad: "-1" });
  assert.equal(malo.ok, false);
  assert.equal((await a.listar()).length, 2);
  const bueno = await registrarPedido(a, s, l026);
  assert.ok(bueno.ok && bueno.pedido.folio === "L026" && bueno.pedido.estado === "Recibido");
});

test("no entrega antes de Listo ni con una bolsa equivocada", async () => {
  const a = crearAlmacenMemoria();
  assert.equal((await entregarPedido(a, s, "L024", "L024", "L024", true)).ok, false);
  assert.equal((await actualizarPedido(a, s, "L024", "Entregado", "Mesa 2")).ok, false);
  assert.ok((await actualizarPedido(a, s, "L024", "Listo", "Estante A2")).ok);
  assert.equal((await entregarPedido(a, s, "L024", "L025", "L024", true)).ok, false);
  assert.equal((await entregarPedido(a, s, "L024", "L024", "L025", true)).ok, false);
  assert.equal((await entregarPedido(a, s, "L024", "L024", "L024", false)).ok, false);
  assert.equal((await a.obtener("L024"))?.estado, "Listo");
  assert.ok((await entregarPedido(a, s, "L024", "l024", "L024", true)).ok);
  assert.equal((await entregarPedido(a, s, "L024", "L024", "L024", true)).ok, false);
  assert.equal((await actualizarPedido(a, s, "L024", "Lavado", "Mesa 2")).ok, false);
  const codigos = (await a.listarEventos()).filter((e) => e.accion === "entregar").map((e) => e.detalle);
  assert.deepEqual(codigos, ["no_listo", "bolsa_incorrecta", "comprobante_incorrecto", "sin_confirmar", "Entregado", "ya_entregado"]);
});

test("reiniciar restaura los pedidos y conserva la bitácora", async () => {
  const a = crearAlmacenMemoria();
  await registrarPedido(a, s, l026);
  await reiniciarDemo(a, s);
  assert.deepEqual((await a.listar()).map((p) => p.folio), ["L024", "L025"]);
  assert.equal((await a.listarEventos()).length, 2);
});

test("el CSV neutraliza fórmulas y escapa comillas", () => {
  const csv = eventosACsv([{ ...s, creadoEn: "x", version: "0.1.0", accion: "buscar", folio: "=1+1", resultado: "ok", detalle: 'a"b' }]);
  assert.ok(csv.includes(`"'=1+1"`) && csv.includes('"a""b"'));
});
