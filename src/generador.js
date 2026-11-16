const catalogoProductos = [
  { producto: "Origen Huila 500 g", precio: 42000 },
  { producto: "Origen Nariño 250 g", precio: 26000 },
  { producto: "Origen Sierra 500 g", precio: 45000 },
  { producto: "Prensa francesa", precio: 95000 },
  { producto: "Molino manual", precio: 120000 }
];

const ciudades = ["Medellín", "Bogotá", "Cali", "Pereira"];

function generarVentas(n) {
  const resultado = [];
  const maxClientes = Math.max(1, Math.floor(n / 3));

  for (let i = 0; i < n; i++) {
    const item = catalogoProductos[Math.floor(Math.random() * catalogoProductos.length)];
    const ciudad = ciudades[Math.floor(Math.random() * ciudades.length)];
    const numCliente = Math.floor(Math.random() * maxClientes) + 1;
    const cliente = `C${String(numCliente).padStart(2, '0')}`;
    const cantidad = Math.floor(Math.random() * 5) + 1; // Entre 1 y 5
    const dia = String((i % 28) + 1).padStart(2, '0');

    resultado.push({
      id: i + 1,
      fecha: `2026-09-${dia}`,
      cliente,
      producto: item.producto,
      ciudad,
      cantidad,
      precio: item.precio
    });
  }

  return resultado;
}

module.exports = { generarVentas };