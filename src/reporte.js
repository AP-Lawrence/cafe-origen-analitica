const ventas = require('./datos');
const {
  totalVendidoM,
  unidadesVendidasM,
  ventaMayor,
  ticketPromedio,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasDelDia
} = require('./analitica');

function formatoCOP(valor) {
  return `$${Math.round(valor).toLocaleString("es-CO")}`;
}

console.log("============================================================");
console.log("         CAFÉ ORIGEN - REPORTE DE ANALÍTICA v0.1");
console.log("============================================================");

const mayor = ventaMayor(ventas);
console.log("\n1. RESUMEN GENERAL");
console.log("------------------------------------------------------------");
console.log(`Total vendido:        ${formatoCOP(totalVendidoM(ventas))}`);
console.log(`Unidades vendidas:    ${unidadesVendidasM(ventas)} uds`);
console.log(`Ticket promedio:      ${formatoCOP(ticketPromedio(ventas))}`);
if (mayor) {
  console.log(
    `Venta más grande:     ID #${mayor.id} - ${mayor.producto} (${formatoCOP(mayor.cantidad * mayor.precio)})`
  );
}

console.log("\n2. VENTAS POR CIUDAD");
console.log("------------------------------------------------------------");
const resumenCiudades = Object.entries(totalPorCiudad(ventas)).map(([ciudad, total]) => ({
  Ciudad: ciudad,
  "Total Vendido": formatoCOP(total)
}));
console.table(resumenCiudades);

console.log("\n3. UNIDADES POR PRODUCTO");
console.log("------------------------------------------------------------");
const resumenProductos = Object.entries(unidadesPorProducto(ventas)).map(([producto, unidades]) => ({
  Producto: producto,
  "Unidades Vendidas": unidades
}));
console.table(resumenProductos);

console.log("\n4. TOP 3 PRODUCTOS POR VALOR GENERADO");
console.log("------------------------------------------------------------");
const top3 = topProductosPorValor(ventas, 3).map((item, index) => ({
  Posición: `#${index + 1}`,
  Producto: item.producto,
  "Ingresos Generados": formatoCOP(item.total)
}));
console.table(top3);

console.log("\n5. RESUMEN DIARIO (VALIDACIÓN DE CASOS BORDE)");
console.log("------------------------------------------------------------");
const diaConVentas = ventasDelDia(ventas, "2026-09-01");
const diaSinVentas = ventasDelDia(ventas, "2026-09-10");

console.log(
  `Fecha ${diaConVentas.fecha} -> Transacciones: ${diaConVentas.transaccionesValidas} | Unidades: ${diaConVentas.unidades} | Total: ${formatoCOP(diaConVentas.total)} | Ticket promedio: ${formatoCOP(diaConVentas.ticketPromedio)}`
);
console.log(
  `Fecha ${diaSinVentas.fecha} -> Transacciones: ${diaSinVentas.transaccionesValidas} | Unidades: ${diaSinVentas.unidades} | Total: ${formatoCOP(diaSinVentas.total)} | Ticket promedio: ${formatoCOP(diaSinVentas.ticketPromedio)}`
);
console.log("============================================================\n");