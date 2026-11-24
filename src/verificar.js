const catalogo = require('./catalogo');
const ventas = require('./datos');
const {
  totalVendido,
  totalVendidoM,
  unidadesVendidas,
  unidadesVendidasM,
  ventasPorCiudad,
  ventasPorCiudadM,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  comboRegaloBruta,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico,
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano
} = require('./analitica');

const ordenOriginal = ventas.map((v) => v.id).join(',');

function comparar(nombre, valorCiclo, valorMetodo) {
  const estado = valorCiclo === valorMetodo ? 'OK' : 'DIFERENTE';
  console.log(`[${estado}] ${nombre} -> Ciclo: ${valorCiclo} | Método: ${valorMetodo}`);
}

console.log("=== VERIFICACIÓN CICLOS VS MÉTODOS ===");
comparar("Total vendido (muestra)", totalVendido(ventas), totalVendidoM(ventas));
comparar("Total vendido (vacío)", totalVendido([]), totalVendidoM([]));
comparar("Unidades vendidas (muestra)", unidadesVendidas(ventas), unidadesVendidasM(ventas));
comparar("Unidades vendidas (vacío)", unidadesVendidas([]), unidadesVendidasM([]));
comparar("Ventas Medellín (con espacios/minúscula)", ventasPorCiudad(ventas, " medellín "), ventasPorCiudadM(ventas, "Medellín"));
comparar("Ventas Bogotá", ventasPorCiudad(ventas, "Bogotá"), ventasPorCiudadM(ventas, "bogotá "));
comparar("Ventas Cali", ventasPorCiudad(ventas, "Cali"), ventasPorCiudadM(ventas, "CALI"));
comparar("Ventas Pereira", ventasPorCiudad(ventas, "Pereira"), ventasPorCiudadM(ventas, "pereira"));

console.log("\n=== VERIFICACIÓN DE AGRUPACIONES Y RANKING ===");
const porCiudad = totalPorCiudad(ventas);
console.log("Ciudades agrupadas (deben ser 4):", Object.keys(porCiudad));
console.log(porCiudad);

console.log("\nUnidades por producto:");
console.log(unidadesPorProducto(ventas));

console.log("\nTop 3 productos por valor:");
console.table(topProductosPorValor(ventas, 3));

const ordenFinal = ventas.map((v) => v.id).join(',');
comparar("Inmutabilidad del arreglo ventas", ordenOriginal, ordenFinal);

console.log("\n=== VERIFICACIÓN COMBOS DE REGALO Y FRECUENCIAS ===");
console.log("Combo $87.000 (Bruta):", comboRegaloBruta(catalogo, 87000));
console.log("Combo $87.000 (Map):  ", comboRegalo(catalogo, 87000));
console.log("Combo $61.000 (Map):  ", comboRegalo(catalogo, 61000));
console.log("Combo $50.000 (Map):  ", comboRegalo(catalogo, 50000));

console.log("\nProducto estrella por ciudad (Día 1):");
console.log(productoEstrellaPorCiudad(ventas));

console.log("\nPrimer cliente único (debe ser C04):", primerClienteUnico(ventas));
console.log("Primer cliente único (vacío):", primerClienteUnico([]));

console.log("\n=== VERIFICACIÓN VENTANA DESLIZANTE Y DOS PUNTEROS ===");

const ventasDiarias = [
  320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
  480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
  710, 380, 360, 440, 500, 590, 650, 720, 400, 370
];

const resSepBruta = mejorSemanaBruta(ventasDiarias, 7);
const resSepVentana = mejorSemana(ventasDiarias, 7);
console.log("Septiembre (Bruta):  ", resSepBruta);
console.log("Septiembre (Ventana):", resSepVentana);
comparar("Mejor semana septiembre (total)", resSepBruta.total, resSepVentana.total);
comparar("Mejor semana septiembre (día inicio)", resSepBruta.diaInicio, resSepVentana.diaInicio);
console.log("Caso borde k > días:", mejorSemana(ventasDiarias, 40));

const dias100k = Array.from({ length: 100000 }, () => Math.floor(Math.random() * 500) + 200);
console.log("\nBenchmark 100.000 días (k = 1.000):");
console.time("mejorSemanaBruta O(n*k)");
const r100kBruta = mejorSemanaBruta(dias100k, 1000);
console.timeEnd("mejorSemanaBruta O(n*k)");

console.time("mejorSemana Ventana O(n)");
const r100kVentana = mejorSemana(dias100k, 1000);
console.timeEnd("mejorSemana Ventana O(n)");
comparar("100.000 días (total)", r100kBruta.total, r100kVentana.total);

console.log("\nPruebas parMasCercano (dos punteros):");
console.log("Presupuesto $100.000:", parMasCercano(catalogo, 100000));
console.log("Presupuesto $140.000:", parMasCercano(catalogo, 140000));
console.log("Presupuesto $40.000: ", parMasCercano(catalogo, 40000));