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