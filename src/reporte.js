const ventasDia1 = require('./datos');
const catalogo = require('./catalogo');
const { generarVentas } = require('./generador');
const {
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasDelDia,
  clientesRecurrentesSet,
  productoEstrellaPorCiudad,
  comboRegalo,
  primerClienteUnico,
  mejorSemana,
  parMasCercano
} = require('./analitica');

const ventasDiariasSeptiembre = [
  320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
  480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
  710, 380, 360, 440, 500, 590, 650, 720, 400, 370
];

function formatoCOP(valor) {
  return `$${Math.round(valor).toLocaleString("es-CO")}`;
}

const argN = parseInt(process.argv[2], 10);
const usandoSinteticos = !isNaN(argN) && argN > 0;
const datos = usandoSinteticos ? generarVentas(argN) : ventasDia1;
const etiquetaDatos = usandoSinteticos
  ? `${argN.toLocaleString("es-CO")} ventas generadas`
  : `${ventasDia1.length} ventas reales (Día 1)`;

console.time("Tiempo total del reporte v1.0");

console.log("============================================================");
console.log("         CAFÉ ORIGEN - REPORTE DE ANALÍTICA ");
console.log(`       Conjunto evaluado: ${etiquetaDatos}`);
console.log("============================================================");

const mayor = ventaMayor(datos);
console.log("\n1. RESUMEN GENERAL");
console.log("------------------------------------------------------------");
console.log(`Total vendido:        ${formatoCOP(totalVendido(datos))}`);
console.log(`Unidades vendidas:    ${unidadesVendidas(datos).toLocaleString("es-CO")}`);
console.log(`Ticket promedio:      ${formatoCOP(ticketPromedio(datos))}`);
if (mayor) {
  console.log(
    `Venta más grande:     ID #${mayor.id} - ${mayor.producto} (${formatoCOP(mayor.cantidad * mayor.precio)})`
  );
}

console.log("\n2. VENTAS POR CIUDAD");
console.log("------------------------------------------------------------");
const resumenCiudades = Object.entries(totalPorCiudad(datos)).map(([ciudad, total]) => ({
  Ciudad: ciudad,
  "Total Vendido": formatoCOP(total)
}));
console.table(resumenCiudades);

console.log("\n3. UNIDADES POR PRODUCTO");
console.log("------------------------------------------------------------");
const resumenProductos = Object.entries(unidadesPorProducto(datos)).map(([producto, unidades]) => ({
  Producto: producto,
  "Unidades Vendidas": unidades.toLocaleString("es-CO")
}));
console.table(resumenProductos);

console.log("\n4. TOP 3 PRODUCTOS POR VALOR GENERADO");
console.log("------------------------------------------------------------");
const top3 = topProductosPorValor(datos, 3).map((item, index) => ({
  Posición: `#${index + 1}`,
  Producto: item.producto,
  "Ingresos Generados": formatoCOP(item.total)
}));
console.table(top3);

console.log("\n5. CLIENTES RECURRENTES (O(n) CON SET)");
console.log("------------------------------------------------------------");
const recurrentes = clientesRecurrentesSet(datos);
const muestraRecurrentes =
  recurrentes.length <= 10
    ? recurrentes.join(", ")
    : `${recurrentes.slice(0, 10).join(", ")} ... (+${(recurrentes.length - 10).toLocaleString("es-CO")} más)`;
console.log(`Total recurrentes:    ${recurrentes.length.toLocaleString("es-CO")}`);
console.log(`Muestra:              ${muestraRecurrentes || "Ninguno"}`);

console.log("\n6. PRODUCTO ESTRELLA POR CIUDAD");
console.log("------------------------------------------------------------");
const estrellas = Object.entries(productoEstrellaPorCiudad(datos)).map(([ciudad, info]) => ({
  Ciudad: ciudad,
  "Producto Estrella": info.producto,
  Apariciones: info.apariciones.toLocaleString("es-CO")
}));
console.table(estrellas);

console.log("\n7. RECOMENDACIONES COMERCIALES Y CUPÓN");
console.log("------------------------------------------------------------");
const combo = comboRegalo(catalogo, 87000);
console.log(
  `Combo regalo ($87.000):     ${combo ? `${combo[0].producto} + ${combo[1].producto}` : "Sin combinación"}`
);
const parCorp = parMasCercano(catalogo, 100000);
console.log(
  `Par presupuesto ($100.000): ${parCorp ? `${parCorp.productos[0].producto} + ${parCorp.productos[1].producto} (${formatoCOP(parCorp.total)})` : "Sin combinación"}`
);
console.log(`Primer cliente para cupón:  ${primerClienteUnico(datos) || "Ninguno en esta muestra"}`);

console.log("\n8. MEJOR SEMANA DE VENTAS (SEPTIEMBRE)");
console.log("------------------------------------------------------------");
const racha = mejorSemana(ventasDiariasSeptiembre, 7);
console.log(
  `Mejor semana (7 días): Inicia día ${racha.diaInicio} (días ${racha.diaInicio} al ${racha.diaInicio + 6}) | Total: ${formatoCOP(racha.total * 1000)}`
);

console.log("\n9. RESUMEN DIARIO (VALIDACIÓN DE CASOS BORDE)");
console.log("------------------------------------------------------------");
const diaConVentas = ventasDelDia(datos, "2026-09-01");
const diaSinVentas = ventasDelDia(datos, "2026-09-30");

console.log(
  `Fecha ${diaConVentas.fecha} -> Transacciones: ${diaConVentas.transaccionesValidas.toLocaleString("es-CO")} | Unidades: ${diaConVentas.unidades.toLocaleString("es-CO")} | Total: ${formatoCOP(diaConVentas.total)} | Ticket promedio: ${formatoCOP(diaConVentas.ticketPromedio)}`
);
console.log(
  `Fecha ${diaSinVentas.fecha} -> Transacciones: ${diaSinVentas.transaccionesValidas} | Unidades: ${diaSinVentas.unidades} | Total: ${formatoCOP(diaSinVentas.total)} | Ticket promedio: ${formatoCOP(diaSinVentas.ticketPromedio)}`
);
console.log("============================================================");
console.timeEnd("Tiempo total del reporte v1.0");