# Bitácora de Analítica - Café Origen

## Diccionario de datos

| Propiedad | Tipo de dato | Significado |
| :--- | :--- | :--- |
| `id` | `number` | Identificador numérico único y secuencial de cada registro de venta. |
| `fecha` | `string` | Fecha en la que se realizó la transacción en formato ISO (`YYYY-MM-DD`). |
| `cliente` | `string` | Código identificador único del cliente comprador (ej. `C01` a `C08`). |
| `producto` | `string` | Nombre comercial y presentación del café o accesorio vendido. |
| `ciudad` | `string` | Ciudad donde se registró o despachó la venta. |
| `cantidad` | `number` | Número de unidades adquiridas en la transacción. |
| `precio` | `number` | Precio unitario del producto en pesos colombianos (COP). |

---

## Casos borde detectados

1. **Inconsistencia de mayúsculas/minúsculas en `ciudad` (Registro `id: 5`):**
   * **Problema:** El registro tiene `"medellín"` en minúscula, mientras que los registros 1, 4 y 11 usan `"Medellín"`. Si se agrupa por ciudad sin normalizar, JavaScript tratará ambas como ciudades distintas y dividirá las métricas de Medellín.
   * **Decisión:** Normalizar las cadenas de texto de `ciudad` (aplicando `trim()` y capitalización estándar) antes de realizar agrupaciones o filtros por ubicación.

2. **Venta con cantidad en cero (`cantidad: 0` en el registro `id: 8`):**
   * **Problema:** El cliente `C06` registra `cantidad: 0` para `"Origen Huila 500 g"` en Cali. Una venta de cero unidades no genera ingresos (`0 * 42000 = 0`), pero si se incluye al contar transacciones válidas o calcular promedios de compra por pedido, distorsionará los resultados.
   * **Decisión:** Filtrar y excluir los registros con `cantidad <= 0` al calcular métricas de ingresos, unidades vendidas y promedios, documentándolos aparte como registros anulados o sin movimiento efectivo.

3. **Clientes recurrentes con múltiples compras (`C01`, `C02`, `C03`):**
   * **Problema:** El campo `cliente` se repite en varios registros (por ejemplo, `C01` aparece 3 veces y `C02` y `C03` aparecen 2 veces cada uno). Contar el total de filas (`ventas.length`) indica el número de transacciones, no el total de clientes únicos.
   * **Decisión:** Utilizar estructuras sin duplicados (como `Set`) o agrupaciones por código de cliente cuando se requiera calcular clientes únicos o el ticket acumulado por comprador.

---

## MiniReto 2: Los números del día (ciclos, trazas y casos borde)

### Pseudocódigo de indicadores

* **`valorVenta(venta)`**: Si `!venta` o `venta.cantidad <= 0`, retorna `0`. De lo contrario, retorna `venta.cantidad * venta.precio`.
* **`totalVendido(ventas)`**: Inicia `total = 0`. Recorre `ventas` con `for...of`; si `venta.cantidad > 0`, suma `valorVenta(venta)` a `total`. Retorna `total`.
* **`unidadesVendidas(ventas)`**: Inicia `unidades = 0`. Recorre `ventas`; si `venta.cantidad > 0`, suma `venta.cantidad` a `unidades`. Retorna `unidades`.
* **`ventaMayor(ventas)`**: Inicia `mayorRegistro = null` y `mayorValor = 0`. Recorre `ventas`; si `venta.cantidad > 0` y `valorVenta(venta) > mayorValor`, actualiza ambas variables. Retorna `mayorRegistro`.
* **`ticketPromedio(ventas)`**: Inicia `total = 0` y `ventasValidas = 0`. Recorre `ventas`; si `venta.cantidad > 0`, acumula `valorVenta(venta)` e incrementa `ventasValidas`. Si `ventasValidas === 0`, retorna `0`; si no, `total / ventasValidas`.
* **`ventasPorCiudad(ventas, ciudad)`**: Inicia `totalCiudad = 0` y `ciudadBuscada = ciudad.trim().toLowerCase()`. Recorre `ventas`; normaliza `venta.ciudad.trim().toLowerCase()`, y si coincide y `venta.cantidad > 0`, suma `valorVenta(venta)`. Retorna `totalCiudad`.

### Manejo de arreglo vacío `[]`

| Función | Retorno con `[]` | Motivo |
| :--- | :---: | :--- |
| `totalVendido([])` | `0` | Neutro aditivo; representa cero ingresos. |
| `unidadesVendidas([])` | `0` | Cero unidades vendidas manteniendo tipo numérico. |
| `ventaMayor([])` | `null` | Ausencia explícita de un objeto de venta. |
| `ticketPromedio([])` | `0` | Evita división `0 / 0` (`NaN`). |
| `ventasPorCiudad([], c)` | `0` | Sin coincidencias ni ventas registradas. |

### Trazas manuales

**Traza 1: `totalVendido(ventas)`**

| `id` | `producto` | `cantidad` | `precio` | `¿cantidad > 0?` | `valorVenta` | `total` acumulado |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| 1 | Origen Huila 500 g | 2 | 42000 | Sí | 84000 | `84000` |
| 2 | Origen Nariño 250 g | 1 | 26000 | Sí | 26000 | `110000` |
| 3 | Prensa francesa | 1 | 95000 | Sí | 95000 | `205000` |
| 4 | Origen Huila 500 g | 1 | 42000 | Sí | 42000 | `247000` |
| 5 | Origen Sierra 500 g | 3 | 45000 | Sí | 135000 | `382000` |
| 6 | Origen Nariño 250 g | 2 | 26000 | Sí | 52000 | `434000` |
| 7 | Molino manual | 1 | 120000 | Sí | 120000 | `554000` |
| 8 | Origen Huila 500 g | 0 | 42000 | **No** | 0 | `554000` |
| 9 | Origen Sierra 500 g | 2 | 45000 | Sí | 90000 | `644000` |
| 10 | Origen Huila 500 g | 4 | 42000 | Sí | 168000 | `812000` |
| 11 | Prensa francesa | 1 | 95000 | Sí | 95000 | `907000` |
| 12 | Origen Nariño 250 g | 3 | 26000 | Sí | 78000 | **`985000`** |

**Traza 2: `ventasPorCiudad(ventas, "Medellín")`**

| `id` | `ciudad` original | Normalizada | `¿Coincide y cantidad > 0?` | `valorVenta` | `totalCiudad` |
| :---: | :--- | :--- | :---: | :---: | :---: |
| 1 | `"Medellín"` | `"medellín"` | Sí | 84000 | `84000` |
| 4 | `"Medellín"` | `"medellín"` | Sí | 42000 | `126000` |
| 5 | `"medellín"` | `"medellín"` | **Sí** | 135000 | `261000` |
| 11 | `"Medellín"` | `"medellín"` | Sí | 95000 | **`356000`** |

---

## MiniReto 3: Del ciclo al método (preguntas sobre colecciones)

| Función | ¿Qué recorro? | ¿Qué filtro? | ¿Qué transformo? | ¿Qué acumulo? | ¿Cómo agrupo? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `totalVendidoM` | El arreglo `ventas`. | Registros con `venta.cantidad > 0`. | Cada venta válida a su valor monetario (`valorVenta(venta)`). | La suma total de los valores partiendo de `0`. | No agrupa; retorna un escalar numérico. |
| `unidadesVendidasM` | El arreglo `ventas`. | Registros con `venta.cantidad > 0`. | Extraigo la propiedad `venta.cantidad` al sumar. | La suma total de unidades partiendo de `0`. | No agrupa; retorna un escalar numérico. |
| `ventasPorCiudadM` | El arreglo `ventas`. | Registros con `cantidad > 0` y `ciudad` normalizada igual a la buscada. | Cada venta coincidente a su ingreso (`valorVenta(venta)`). | La suma de ingresos de esa ciudad partiendo de `0`. | Filtra por una sola ciudad; retorna un número. |
| `totalPorCiudad` | El arreglo `ventas`. | Registros con `venta.cantidad > 0`. | Normalizo el nombre de `ciudad` (capitalizada y sin espacios). | El dinero vendido por cada ciudad dentro de un diccionario `{}`. | Usando la ciudad normalizada como clave del objeto acumulador. |
| `unidadesPorProducto` | El arreglo `ventas`. | Registros con `venta.cantidad > 0`. | Limpio el nombre del `producto` con `trim()`. | La suma de `cantidad` por producto dentro de un objeto `{}`. | Usando el nombre del `producto` como clave del objeto acumulador. |
| `topProductosPorValor` | `ventas` y luego `Object.entries()` del diccionario agrupado. | Registros con `venta.cantidad > 0` y luego tomo los primeros `k` con `slice(0, k)`. | Convierto `[producto, total]` en objetos `{ producto, total }` y ordeno una copia con `[...lista].sort()`. | El dinero total generado por cada producto. | Primero en diccionario por `producto`, luego en arreglo ordenado descendente. |

---

## MiniReto 4: Registro de depuración sistemática (v0.1)

### Error 1: Duplicación de la ciudad "Bogotá" en agrupaciones
* **Síntoma:** Al agrupar ventas por ciudad, `"Bogotá"` aparecía dividida en dos entradas distintas (`"Bogotá"` y `"Bogotá "` o `"medellín"` y `"Medellín"`).
* **Entrada que lo produce:** Registros con diferencias de capitalización o espacios alrededor del texto, como `{ id: 5, ciudad: "medellín" }` frente a `{ id: 1, ciudad: "Medellín" }`, o consultas con `"Bogotá "`.
* **Hipótesis:** Al usar `venta.ciudad` directamente como clave de un objeto diccionario (`agrupado[venta.ciudad]`), JavaScript diferencia mayúsculas, minúsculas y espacios en blanco.
* **Prueba realizada:** Se ejecutó `totalPorCiudad(ventas)` inspeccionando `Object.keys(totalPorCiudad(ventas))` con datos que incluyen `"medellín"` y `"Bogotá "`.
* **Causa:** Falta de normalización previa de las cadenas de texto antes de asignarlas como claves del objeto acumulador.
* **Corrección:** Se implementó la función auxiliar `normalizarCiudad(ciudad)` aplicando `.trim().toLowerCase()` y capitalizando la primera letra (`charAt(0).toUpperCase() + slice(1)`), garantizando exactamente 4 grupos únicos (`Medellín`, `Bogotá`, `Cali`, `Pereira`).

### Error 2: `ticketPromedio` devolvía `NaN` en días sin ventas
* **Síntoma:** Al filtrar las ventas de una fecha sin registros (o donde todas las ventas tienen `cantidad: 0`), el indicador de ticket promedio mostraba `NaN` en consola.
* **Entrada que lo produce:** Invocar `ventasDelDia(ventas, "2026-09-10")` o `ticketPromedio([])`.
* **Hipótesis:** Cuando el arreglo filtrado queda vacío (`ventasValidas === 0`), la operación `total / ventasValidas` ejecuta `0 / 0`, cuyo resultado en JavaScript es `NaN`.
* **Prueba realizada:** Se ejecutó `ventasDelDia(ventas, "2026-09-10")` dentro de `src/reporte.js` y se verificó el valor retornado para `ticketPromedio`.
* **Causa:** Ausencia de una guarda condicional que intercepte el divisor en cero antes de efectuar la división.
* **Corrección:** En `ticketPromedio(ventas)` se agregó la validación `if (ventasValidas === 0) return 0;`, asegurando que el reporte imprima `$0` de forma limpia sin propagar `NaN`.

---

## MiniReto 5: ¿Cuánto cuesta cada reporte? (Medición de operaciones y Big O)

### Predicción previa
* **`primeraVenta(ventas)`**: Al acceder directamente al índice `0` sin recorrer el arreglo, si `n` se multiplica por 10, las operaciones **se mantienen constantes en 1** (crecimiento $\times 1$).
* **`totalVendido`, `ventaMayor` y `totalPorCiudad`**: Al depender de un único ciclo que recorre cada elemento de `ventas` una sola vez, si `n` se multiplica por 10, el número de operaciones **se multiplicará exactamente por 10**.

### Resultados obtenidos (`node src/medir.js`)

| Tamaño (`n`) | `primeraVenta` | `totalVendido` | `ventaMayor` | `totalPorCiudad` |
| :---: | :---: | :---: | :---: | :---: |
| `100` | `1` | `100` | `100` | `100` |
| `1.000` | `1` | `1.000` | `1.000` | `1.000` |
| `10.000` | `1` | `10.000` | `10.000` | `10.000` |
| `100.000` | `1` | `100.000` | `100.000` | `100.000` |

### Comparación y clasificación Big O
Las mediciones confirman la predicción: al pasar de `100` a `1.000`, `10.000` y `100.000`, el conteo de operaciones de los tres reportes creció en factor $\times 10$ cada vez, mientras que `primeraVenta` permaneció invariable.

* **`primeraVenta` $\rightarrow O(1)$ (Complejidad Constante):** Realiza un acceso directo por índice (`ventas[0]`) independiente de la longitud del arreglo.
* **`totalVendido` $\rightarrow O(n)$ (Complejidad Lineal):** Ejecuta un único ciclo `for...of` de `n` iteraciones; el trabajo es directamente proporcional al tamaño de entrada.
* **`ventaMayor` $\rightarrow O(n)$ (Complejidad Lineal):** Recorre todo el arreglo una vez comparando cada venta válida contra el máximo acumulado.
* **`totalPorCiudad` $\rightarrow O(n)$ (Complejidad Lineal):** Recorre el arreglo una sola vez y realiza inserciones/actualizaciones en tiempo constante $O(1)$ sobre un objeto diccionario.