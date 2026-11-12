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
  topProductosPorValor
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