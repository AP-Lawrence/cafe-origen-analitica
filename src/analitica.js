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

function normalizarCiudad(ciudad) {
  const limpia = ciudad.trim().toLowerCase();
  return limpia.charAt(0).toUpperCase() + limpia.slice(1);
}

function totalVendidoM(ventas) {
  return ventas
    .filter((venta) => venta.cantidad > 0)
    .map((venta) => valorVenta(venta))
    .reduce((acum, valor) => acum + valor, 0);
}

function unidadesVendidasM(ventas) {
  return ventas
    .filter((venta) => venta.cantidad > 0)
    .reduce((acum, venta) => acum + venta.cantidad, 0);
}

function ventasPorCiudadM(ventas, ciudad) {
  const ciudadBuscada = ciudad.trim().toLowerCase();
  return ventas
    .filter((venta) => venta.cantidad > 0 && venta.ciudad.trim().toLowerCase() === ciudadBuscada)
    .reduce((acum, venta) => acum + valorVenta(venta), 0);
}

function totalPorCiudad(ventas) {
  return ventas
    .filter((venta) => venta.cantidad > 0)
    .reduce((agrupado, venta) => {
      const ciudadNorm = normalizarCiudad(venta.ciudad);
      agrupado[ciudadNorm] = (agrupado[ciudadNorm] || 0) + valorVenta(venta);
      return agrupado;
    }, {});
}

function unidadesPorProducto(ventas) {
  return ventas
    .filter((venta) => venta.cantidad > 0)
    .reduce((agrupado, venta) => {
      const prod = venta.producto.trim();
      agrupado[prod] = (agrupado[prod] || 0) + venta.cantidad;
      return agrupado;
    }, {});
}

function topProductosPorValor(ventas, k = 3) {
  const totalesPorProducto = ventas
    .filter((venta) => venta.cantidad > 0)
    .reduce((agrupado, venta) => {
      const prod = venta.producto.trim();
      agrupado[prod] = (agrupado[prod] || 0) + valorVenta(venta);
      return agrupado;
    }, {});

  const listaProductos = Object.entries(totalesPorProducto).map(([producto, total]) => ({
    producto,
    total
  }));

  return [...listaProductos]
    .sort((a, b) => b.total - a.total)
    .slice(0, k);
}

function ventasDelDia(ventas, fecha) {
  const fechaBuscada = fecha.trim();
  const ventasFiltradas = ventas.filter(
    (venta) => venta.fecha.trim() === fechaBuscada && venta.cantidad > 0
  );

  return {
    fecha: fechaBuscada,
    transaccionesValidas: ventasFiltradas.length,
    unidades: unidadesVendidasM(ventasFiltradas),
    total: totalVendidoM(ventasFiltradas),
    ticketPromedio: ticketPromedio(ventasFiltradas)
  };
}

function primeraVenta(ventas, contador = { operaciones: 0 }) {
  contador.operaciones++;
  if (!ventas || ventas.length === 0) {
    return null;
  }
  return ventas[0];
}

function totalVendidoContado(ventas, contador = { operaciones: 0 }) {
  let total = 0;
  for (const venta of ventas) {
    contador.operaciones++; 
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
    }
  }
  return total;
}

function ventaMayorContado(ventas, contador = { operaciones: 0 }) {
  let mayorRegistro = null;
  let mayorValor = 0;

  for (const venta of ventas) {
    contador.operaciones++; 
    const valorActual = valorVenta(venta);
    if (venta.cantidad > 0 && valorActual > mayorValor) {
      mayorValor = valorActual;
      mayorRegistro = venta;
    }
  }
  return mayorRegistro;
}

function totalPorCiudadContado(ventas, contador = { operaciones: 0 }) {
  const agrupado = {};
  for (const venta of ventas) {
    contador.operaciones++; 
    if (venta.cantidad > 0) {
      const ciudadNorm = normalizarCiudad(venta.ciudad);
      agrupado[ciudadNorm] = (agrupado[ciudadNorm] || 0) + valorVenta(venta);
    }
  }
  return agrupado;
}

function clientesRecurrentes(ventas) {
  const recurrentes = [];
  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      if (
        ventas[i].cliente === ventas[j].cliente &&
        !recurrentes.includes(ventas[i].cliente)
      ) {
        recurrentes.push(ventas[i].cliente);
      }
    }
  }
  return recurrentes;
}

function totalCiudadCadena(ventas, ciudad) {
  const ciudadBuscada = ciudad.trim().toLowerCase();

  return ventas
    .map((venta) => ({
      ...venta,
      ciudadNormalizada: venta.ciudad.trim().toLowerCase()
    }))
    .filter((venta) => venta.cantidad > 0 && venta.ciudadNormalizada === ciudadBuscada)
    .map((venta) => valorVenta(venta))
    .reduce((acum, valor) => acum + valor, 0);
}

function totalCiudadUnaPasada(ventas, ciudad) {
  const ciudadBuscada = ciudad.trim().toLowerCase();
  let total = 0;

  for (const venta of ventas) {
    if (
      venta.cantidad > 0 &&
      venta.ciudad.trim().toLowerCase() === ciudadBuscada
    ) {
      total += valorVenta(venta);
    }
  }

  return total;
}

function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();

  for (const venta of ventas) {
    if (vistos.has(venta.cliente)) {
      recurrentes.add(venta.cliente);
    } else {
      vistos.add(venta.cliente);
    }
  }

  return [...recurrentes];
}

function comprasPorCliente(ventas) {
  const conteo = new Map();

  for (const venta of ventas) {
    const actual = conteo.get(venta.cliente) || 0;
    conteo.set(venta.cliente, actual + 1);
  }

  return conteo;
}

function clientesRecurrentesMap(ventas) {
  const conteo = comprasPorCliente(ventas);
  const recurrentes = [];

  for (const [cliente, compras] of conteo.entries()) {
    if (compras > 1) {
      recurrentes.push(cliente);
    }
  }

  return recurrentes;
}

function comboRegaloBruta(catalogo, valor) {
  for (let i = 0; i < catalogo.length; i++) {
    for (let j = i + 1; j < catalogo.length; j++) {
      if (catalogo[i].precio + catalogo[j].precio === valor) {
        return [catalogo[i], catalogo[j]];
      }
    }
  }
  return null;
}

function comboRegalo(catalogo, valor) {
  const vistos = new Map();

  for (const item of catalogo) {
    const complemento = valor - item.precio;
    if (vistos.has(complemento)) {
      return [vistos.get(complemento), item];
    }
    vistos.set(item.precio, item);
  }

  return null;
}

function productoEstrellaPorCiudad(ventas) {
  const frecuenciasPorCiudad = new Map();

  for (const venta of ventas) {
    if (venta.cantidad <= 0) continue;

    const ciudad = normalizarCiudad(venta.ciudad);
    const producto = venta.producto.trim();

    if (!frecuenciasPorCiudad.has(ciudad)) {
      frecuenciasPorCiudad.set(ciudad, new Map());
    }

    const conteoProductos = frecuenciasPorCiudad.get(ciudad);
    conteoProductos.set(producto, (conteoProductos.get(producto) || 0) + 1);
  }

  const resultado = {};
  for (const [ciudad, conteoProductos] of frecuenciasPorCiudad.entries()) {
    let estrella = null;
    let maxApariciones = 0;

    for (const [producto, apariciones] of conteoProductos.entries()) {
      if (apariciones > maxApariciones) {
        maxApariciones = apariciones;
        estrella = { producto, apariciones };
      }
    }

    resultado[ciudad] = estrella;
  }

  return resultado;
}

function primerClienteUnico(ventas) {
  const frecuencias = new Map();

  for (const venta of ventas) {
    frecuencias.set(venta.cliente, (frecuencias.get(venta.cliente) || 0) + 1);
  }

  for (const venta of ventas) {
    if (frecuencias.get(venta.cliente) === 1) {
      return venta.cliente;
    }
  }

  return null;
}

function mejorSemanaBruta(dias, k = 7) {
  if (!dias || k <= 0 || k > dias.length) {
    return null;
  }

  let maxTotal = -Infinity;
  let diaInicio = 1;

  for (let i = 0; i <= dias.length - k; i++) {
    let sumaActual = 0;
    for (let j = i; j < i + k; j++) {
      sumaActual += dias[j];
    }
    if (sumaActual > maxTotal) {
      maxTotal = sumaActual;
      diaInicio = i + 1;
    }
  }

  return { diaInicio, total: maxTotal };
}

function mejorSemana(dias, k = 7) {
  if (!dias || k <= 0 || k > dias.length) {
    return null;
  }

  let sumaVentana = 0;
  for (let i = 0; i < k; i++) {
    sumaVentana += dias[i];
  }

  let maxTotal = sumaVentana;
  let diaInicio = 1;

  for (let i = k; i < dias.length; i++) {
    sumaVentana = sumaVentana + dias[i] - dias[i - k];
    if (sumaVentana > maxTotal) {
      maxTotal = sumaVentana;
      diaInicio = i - k + 2;
    }
  }

  return { diaInicio, total: maxTotal };
}

function parMasCercano(catalogo, presupuesto) {
  if (!catalogo || catalogo.length < 2) {
    return null;
  }

  const ordenados = [...catalogo].sort((a, b) => a.precio - b.precio);

  let izq = 0;
  let der = ordenados.length - 1;
  let mejorSuma = -1;
  let mejorPar = null;

  while (izq < der) {
    const suma = ordenados[izq].precio + ordenados[der].precio;

    if (suma <= presupuesto) {
      if (suma > mejorSuma) {
        mejorSuma = suma;
        mejorPar = {
          productos: [ordenados[izq], ordenados[der]],
          total: suma
        };
      }
      if (suma === presupuesto) break;
      izq++;
    } else {
      der--;
    }
  }

  return mejorPar;
}

if (require.main === module) {
  console.log("=== TOTAL POR CIUDAD ===");
  console.log(totalPorCiudad(ventas));

  console.log("\n=== UNIDADES POR PRODUCTO ===");
  console.log(unidadesPorProducto(ventas));

  console.log("\n=== TOP 3 PRODUCTOS POR VALOR ===");
  console.table(topProductosPorValor(ventas, 3));
}

module.exports = {
    valorVenta,
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    ticketPromedio,
    ventasPorCiudad,
    totalVendidoM,
    unidadesVendidasM,
    ventasPorCiudadM,
    totalPorCiudad,
    unidadesPorProducto,
    topProductosPorValor,
    ventasDelDia,
    primeraVenta,
    totalVendidoContado,
    ventaMayorContado,
    totalPorCiudadContado,
    clientesRecurrentes,
    totalCiudadCadena,
    totalCiudadUnaPasada,
    clientesRecurrentesSet,
    comprasPorCliente,
    clientesRecurrentesMap,
    comboRegaloBruta,
    comboRegalo,
    productoEstrellaPorCiudad,
    primerClienteUnico,
    mejorSemanaBruta,
    mejorSemana,
    parMasCercano
};