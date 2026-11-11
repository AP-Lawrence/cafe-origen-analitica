const ventas = require('./datos');

function valorVenta(venta) {
  if (!venta || venta.cantidad <= 0) {
    return 0;
  }
  return venta.cantidad * venta.precio;
}

function totalVendido(ventas) {
  let total = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
    }
  }
  return total;
}

function unidadesVendidas(ventas) {
  let unidades = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      unidades += venta.cantidad;
    }
  }
  return unidades;
}

function ventaMayor(ventas) {
  let mayorRegistro = null;
  let mayorValor = 0;

  for (const venta of ventas) {
    const valorActual = valorVenta(venta);
    if (venta.cantidad > 0 && valorActual > mayorValor) {
      mayorValor = valorActual;
      mayorRegistro = venta;
    }
  }
  return mayorRegistro;
}

function ticketPromedio(ventas) {
  let total = 0;
  let ventasValidas = 0;

  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
      ventasValidas++;
    }
  }

  if (ventasValidas === 0) {
    return 0;
  }
  return total / ventasValidas;
}

function ventasPorCiudad(ventas, ciudad) {
  let totalCiudad = 0;
  const ciudadBuscada = ciudad.trim().toLowerCase();

  for (const venta of ventas) {
    const ciudadVenta = venta.ciudad.trim().toLowerCase();
    if (venta.cantidad > 0 && ciudadVenta === ciudadBuscada) {
      totalCiudad += valorVenta(venta);
    }
  }
  return totalCiudad;
}

if (require.main === module) {
  const unElemento = [ventas[0]];
  const vacio = [];

  console.log("=== 1. MUESTRA COMPLETA ===");
  console.log("Total vendido:", totalVendido(ventas));
  console.log("Unidades vendidas:", unidadesVendidas(ventas));
  console.log("Venta mayor:", ventaMayor(ventas));
  console.log("Ticket promedio:", ticketPromedio(ventas));
  console.log("Ventas en Medellín:", ventasPorCiudad(ventas, "Medellín"));

  console.log("\n=== 2. UN SOLO ELEMENTO ===");
  console.log("Total vendido:", totalVendido(unElemento));
  console.log("Unidades vendidas:", unidadesVendidas(unElemento));
  console.log("Venta mayor:", ventaMayor(unElemento));
  console.log("Ticket promedio:", ticketPromedio(unElemento));
  console.log("Ventas en Medellín:", ventasPorCiudad(unElemento, "medellín "));

  console.log("\n=== 3. ARREGLO VACÍO [] ===");
  console.log("Total vendido:", totalVendido(vacio));
  console.log("Unidades vendidas:", unidadesVendidas(vacio));
  console.log("Venta mayor:", ventaMayor(vacio));
  console.log("Ticket promedio:", ticketPromedio(vacio));
  console.log("Ventas en Medellín:", ventasPorCiudad(vacio, "Medellín"));
}

module.exports = {
    valorVenta,
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    ticketPromedio,
    ventasPorCiudad
};