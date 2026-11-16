const { generarVentas } = require('./generador');
const {
  primeraVenta,
  totalVendidoContado,
  ventaMayorContado,
  totalPorCiudadContado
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