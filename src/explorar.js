const ventas = require('./datos');

console.log("--- EXPLORACIÓN DE DATOS - CAFÉ ORIGEN ---");
console.log("Cantidad total de registros:", ventas.length);

console.log("\nPrimer registro:");
console.log(ventas[0]);

console.log("\nÚltimo registro:");
console.log(ventas[ventas.length - 1]);

console.log("\nPropiedad 'producto' del registro en la posición 4 (índice 4):");
console.log(ventas[4].producto);

console.log("\nTabla completa de ventas:");
console.table(ventas);