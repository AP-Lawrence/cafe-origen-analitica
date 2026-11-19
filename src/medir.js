const ventasDia1 = require('./datos');
const { generarVentas } = require('./generador');
const {
  primeraVenta,
  totalVendidoContado,
  ventaMayorContado,
  totalPorCiudadContado, 
  clientesRecurrentes,
  totalCiudadCadena,
  totalCiudadUnaPasada
} = require('./analitica');

const tamanos = [100, 1000, 10000, 100000];
const resultados = [];

for (const n of tamanos) {
  const datosPrueba = generarVentas(n);

  const cPrimera = { operaciones: 0 };
  primeraVenta(datosPrueba, cPrimera);

  const cTotal = { operaciones: 0 };
  totalVendidoContado(datosPrueba, cTotal);

  const cMayor = { operaciones: 0 };
  ventaMayorContado(datosPrueba, cMayor);

  const cCiudad = { operaciones: 0 };
  totalPorCiudadContado(datosPrueba, cCiudad);

  resultados.push({
    "Tamaño (n)": n,
    "primeraVenta O(1)": cPrimera.operaciones,
    "totalVendido O(n)": cTotal.operaciones,
    "ventaMayor O(n)": cMayor.operaciones,
    "totalPorCiudad O(n)": cCiudad.operaciones
  });
}

console.log("=== CONTEO DE OPERACIONES POR TAMAÑO DE ENTRADA ===");
console.table(resultados);

console.log("\n=== VALIDACIÓN CLIENTES RECURRENTES (DÍA 1) ===");
console.log("Resultado (debe ser ['C01', 'C02', 'C03']):", clientesRecurrentes(ventasDia1));

console.log("\n=== MEDICIÓN DE TIEMPO: clientesRecurrentes O(n²) ===");
const tamanosCuadraticos = [1000, 2000, 4000, 8000, 16000];

for (const n of tamanosCuadraticos) {
  const muestra = generarVentas(n);
  const etiqueta = `n = ${n.toLocaleString("es-CO")}`;
  console.time(etiqueta);
  clientesRecurrentes(muestra);
  console.timeEnd(etiqueta);
}

console.log("\n=== COMPARACIÓN CADENA VS UNA PASADA (10.000 VENTAS) ===");
const muestra10k = generarVentas(10000);

console.time("totalCiudadCadena (4 pasadas, 3 arreglos)");
const resCadena = totalCiudadCadena(muestra10k, "Medellín");
console.timeEnd("totalCiudadCadena (4 pasadas, 3 arreglos)");

console.time("totalCiudadUnaPasada (1 pasada, 0 arreglos)");
const resUnaPasada = totalCiudadUnaPasada(muestra10k, "Medellín");
console.timeEnd("totalCiudadUnaPasada (1 pasada, 0 arreglos)");

console.log(`Resultado cadena:     ${resCadena}`);
console.log(`Resultado una pasada: ${resUnaPasada}`);
console.log(`¿Coinciden exactamente?: ${resCadena === resUnaPasada ? "SÍ (OK)" : "NO"}`);