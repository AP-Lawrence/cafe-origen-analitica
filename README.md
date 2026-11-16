# Café Origen - Analítica de Ventas

Proyecto de exploración, limpieza y análisis de datos de ventas de **Café Origen** desarrollado en JavaScript con Node.js.

## Estructura del proyecto

- `src/datos.js`: Arreglo con la muestra cruda de 12 registros de ventas.
- `src/explorar.js`: Script inicial de inspección de estructura, índices y visualización tabular.
- `src/analitica.js`: Módulo destinado a las funciones de limpieza y métricas de negocio.
- `bitacora.md`: Diccionario de datos y registro de decisiones sobre calidad de datos.

### MiniReto 2: Los números del día
Implementación de indicadores básicos de negocio mediante ciclos `for...of` y manejo explícito de casos borde en `src/analitica.js` (`valorVenta`, `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio` y `ventasPorCiudad`).

```bash
node src/analitica.js

### MiniReto 3: Del ciclo al método
Reescritura de indicadores usando `filter`, `map` y `reduce`, junto con agrupaciones por ciudad y producto (`totalPorCiudad`, `unidadesPorProducto`) y ranking ordenado (`topProductosPorValor`). Incluye script de verificación cruzada en `src/verificar.js`.

```bash
node src/verificar.js

### MiniReto 4: Analítica v0.1 - Reporte Ejecutivo
Integración completa del motor analítico en `src/reporte.js` con formato monetario en pesos colombianos (`es-CO`), resumen general, desglose por ciudad, unidades por producto, Top 3 de ingresos y consulta diaria con validación de días sin movimiento (`ventasDelDia`).

#### Preguntas de negocio que responde el motor:
1. ¿Cuál es el ingreso total, las unidades despachadas, la venta máxima y el ticket promedio?
2. ¿Cuánto dinero genera cada ciudad normalizada sin duplicados?
3. ¿Cuántas unidades se han vendido de cada referencia de café o accesorio?
4. ¿Cuáles son los 3 productos que mayor facturación generan?
5. ¿Cuál es el balance de ventas en una fecha específica (incluyendo días sin ventas)?

```bash
node src/reporte.js

### MiniReto 5: ¿Cuánto cuesta cada reporte?
Generador sintético de historiales de ventas (`src/generador.js`) y medición empírica de operaciones básicas (`src/medir.js`) para clasificar las funciones del motor en complejidad temporal $O(1)$ y $O(n)$.

```bash
node src/medir.js