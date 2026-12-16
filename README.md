# Café Origen - Analítica de Ventas

Proyecto de exploración, limpieza y análisis de datos de ventas de **Café Origen** desarrollado en JavaScript con Node.js.

## Estructura del proyecto

- `src/datos.js`: Arreglo con la muestra cruda de 12 registros de ventas.
- `src/explorar.js`: Script inicial de inspección de estructura, índices y visualización tabular.
- `src/analitica.js`: Módulo destinado a las funciones de limpieza y métricas de negocio.
- `bitacora.md`: Diccionario de datos y registro de decisiones sobre calidad de datos.
- `src/catalogo.js`: Catálogo oficial de 8 productos y precios en COP.
- `src/generador.js`: Generador sintético de historiales de ventas de tamaño `n`.
- `src/verificar.js`: Script de verificación cruzada (ciclos vs. métodos y fuerza bruta vs. optimizado).
- `src/medir.js`: Medición de operaciones, tiempos de ejecución y comparativa v0.1 vs. v1.0.
- `src/reporte.js`: Reporte ejecutivo final v1.0 (admite parámetro `n` por consola).
- `RENDIMIENTO.md`: Clasificación Big O (tiempo y espacio), proyecciones y comparativa v0.1 vs. v1.0.

### MiniReto 2: Los números del día
Implementación de indicadores básicos de negocio mediante ciclos `for...of` y manejo explícito de casos borde en `src/analitica.js` (`valorVenta`, `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio` y `ventasPorCiudad`).

### MiniReto 3: Del ciclo al método
Reescritura de indicadores usando `filter`, `map` y `reduce`, junto con agrupaciones por ciudad y producto (`totalPorCiudad`, `unidadesPorProducto`) y ranking ordenado (`topProductosPorValor`). Incluye script de verificación cruzada en `src/verificar.js`.

### MiniReto 4: Analítica v0.1 - Reporte Ejecutivo
Integración completa del motor analítico en `src/reporte.js` con formato monetario en pesos colombianos (`es-CO`), resumen general, desglose por ciudad, unidades por producto, Top 3 de ingresos y consulta diaria con validación de días sin movimiento (`ventasDelDia`).

---
#### Preguntas de negocio que responde el motor:
1. ¿Cuál es el ingreso total, las unidades despachadas, la venta máxima y el ticket promedio?
2. ¿Cuánto dinero genera cada ciudad normalizada sin duplicados?
3. ¿Cuántas unidades se han vendido de cada referencia de café o accesorio?
4. ¿Cuáles son los 3 productos que mayor facturación generan?
5. ¿Cuál es el balance de ventas en una fecha específica (incluyendo días sin ventas)?
---

### MiniReto 5: ¿Cuánto cuesta cada reporte?
Generador sintético de historiales de ventas (`src/generador.js`) y medición empírica de operaciones básicas (`src/medir.js`) para clasificar las funciones del motor en complejidad temporal $O(1)$ y $O(n)$.

### MiniReto 6: El reporte que se volvió lento
Incorporación y diagnóstico de `clientesRecurrentes(ventas)`, demostrando empíricamente con `console.time` su crecimiento cuadrático $O(n^2)$, el costo oculto de `.includes()` y la proyección de tiempos para volúmenes de hasta 1.000.000 de registros.

### MiniReto 7: Tiempo, memoria y cadenas de métodos
Comparación entre encadenamiento funcional (`totalCiudadCadena`, $O(n)$ en espacio) y recorrido único (`totalCiudadUnaPasada`, $O(1)$ en espacio), junto con la clasificación de complejidad espacial de todas las funciones del motor.

### MiniReto 8: Analítica v0.2 - Informe de Rendimiento
Consolidación del análisis de complejidad temporal y espacial de todo el motor en `RENDIMIENTO.md`, incluyendo mediciones con `10.000` registros, proyecciones a `1.000.000` de ventas, matriz de riesgos y plan de optimización lineal para `clientesRecurrentes`.

### MiniReto 9: Clientes recurrentes en tiempo lineal
Optimización del reporte de recurrencia mediante `Set` (`clientesRecurrentesSet`) y `Map` (`comprasPorCliente`, `clientesRecurrentesMap`), bajando la complejidad de $O(n^2)$ a $O(n)$ y procesando `100.000` ventas en menos de un segundo.

### MiniReto 10: Combos de regalo y frecuencias
Incorporación del catálogo oficial en `src/catalogo.js` y tres análisis comerciales en tiempo lineal $O(n)$ mediante `Map`: búsqueda de complementos (`comboRegalo`), conteo de frecuencias por ciudad (`productoEstrellaPorCiudad`) y detección del primer comprador único (`primerClienteUnico`).

### MiniReto 11: La mejor racha y el presupuesto exacto
Análisis de rachas de ventas con ventana deslizante en tiempo lineal (`mejorSemana`, $O(n)$) y búsqueda del par de productos más cercano a un presupuesto con técnica de dos punteros (`parMasCercano`, $O(n \log n)$ por ordenamiento).

### MiniReto 12: Analítica Café Origen v1.0 - Lanzamiento
Integración final del motor en `src/reporte.js` con todas las funciones optimizadas ($O(n)$ sin algoritmos $O(n^2)$), soporte para parámetros por consola (`process.argv`) y comparativa de rendimiento v0.1 vs. v1.0 en `RENDIMIENTO.md`.

----
#### Preguntas adicionales que responde la v1.0:
6. ¿Quiénes son los clientes recurrentes (en tiempo lineal con `Set`/`Map`)?
7. ¿Cuál es el producto estrella (más frecuente) por ciudad?
8. ¿Qué par de productos suma exactamente una tarjeta regalo (`$87.000`) o se acerca al máximo a un presupuesto corporativo (`$100.000`) sin superarlo?
9. ¿Quién es el primer cliente con una sola compra para enviarle cupón de regreso?
10. ¿Cuál fue la mejor racha de 7 días consecutivos en ventas?
----
