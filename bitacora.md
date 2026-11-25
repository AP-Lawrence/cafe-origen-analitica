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
   - **Problema:** El registro tiene `"medellín"` en minúscula, mientras que los registros 1, 4 y 11 usan `"Medellín"`. Si se agrupa por ciudad sin normalizar, JavaScript tratará ambas como ciudades distintas y dividirá las métricas de Medellín.
   - **Decisión:** Normalizar las cadenas de texto de `ciudad` (aplicando `trim()` y capitalización estándar) antes de realizar agrupaciones o filtros por ubicación.

2. **Venta con cantidad en cero (`cantidad: 0` en el registro `id: 8`):**
   - **Problema:** El cliente `C06` registra `cantidad: 0` para `"Origen Huila 500 g"` en Cali. Una venta de cero unidades no genera ingresos (`0 * 42000 = 0`), pero si se incluye al contar transacciones válidas o calcular promedios de compra por pedido, distorsionará los resultados.
   - **Decisión:** Filtrar y excluir los registros con `cantidad <= 0` al calcular métricas de ingresos, unidades vendidas y promedios, documentándolos aparte como registros anulados o sin movimiento efectivo.

3. **Clientes recurrentes con múltiples compras (`C01`, `C02`, `C03`):**
   - **Problema:** El campo `cliente` se repite en varios registros (por ejemplo, `C01` aparece 3 veces y `C02` y `C03` aparecen 2 veces cada uno). Contar el total de filas (`ventas.length`) indica el número de transacciones, no el total de clientes únicos.
   - **Decisión:** Utilizar estructuras sin duplicados (como `Set`) o agrupaciones por código de cliente cuando se requiera calcular clientes únicos o el ticket acumulado por comprador.

---

## MiniReto 2: Los números del día (ciclos, trazas y casos borde)

### Pseudocódigo de indicadores

- **`valorVenta(venta)`**: Si `!venta` o `venta.cantidad <= 0`, retorna `0`. De lo contrario, retorna `venta.cantidad * venta.precio`.
- **`totalVendido(ventas)`**: Inicia `total = 0`. Recorre `ventas` con `for...of`; si `venta.cantidad > 0`, suma `valorVenta(venta)` a `total`. Retorna `total`.
- **`unidadesVendidas(ventas)`**: Inicia `unidades = 0`. Recorre `ventas`; si `venta.cantidad > 0`, suma `venta.cantidad` a `unidades`. Retorna `unidades`.
- **`ventaMayor(ventas)`**: Inicia `mayorRegistro = null` y `mayorValor = 0`. Recorre `ventas`; si `venta.cantidad > 0` y `valorVenta(venta) > mayorValor`, actualiza ambas variables. Retorna `mayorRegistro`.
- **`ticketPromedio(ventas)`**: Inicia `total = 0` y `ventasValidas = 0`. Recorre `ventas`; si `venta.cantidad > 0`, acumula `valorVenta(venta)` e incrementa `ventasValidas`. Si `ventasValidas === 0`, retorna `0`; si no, `total / ventasValidas`.
- **`ventasPorCiudad(ventas, ciudad)`**: Inicia `totalCiudad = 0` y `ciudadBuscada = ciudad.trim().toLowerCase()`. Recorre `ventas`; normaliza `venta.ciudad.trim().toLowerCase()`, y si coincide y `venta.cantidad > 0`, suma `valorVenta(venta)`. Retorna `totalCiudad`.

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
- **Síntoma:** Al agrupar ventas por ciudad, `"Bogotá"` aparecía dividida en dos entradas distintas (`"Bogotá"` y `"Bogotá "` o `"medellín"` y `"Medellín"`).
- **Entrada que lo produce:** Registros con diferencias de capitalización o espacios alrededor del texto, como `{ id: 5, ciudad: "medellín" }` frente a `{ id: 1, ciudad: "Medellín" }`, o consultas con `"Bogotá "`.
- **Hipótesis:** Al usar `venta.ciudad` directamente como clave de un objeto diccionario (`agrupado[venta.ciudad]`), JavaScript diferencia mayúsculas, minúsculas y espacios en blanco.
- **Prueba realizada:** Se ejecutó `totalPorCiudad(ventas)` inspeccionando `Object.keys(totalPorCiudad(ventas))` con datos que incluyen `"medellín"` y `"Bogotá "`.
- **Causa:** Falta de normalización previa de las cadenas de texto antes de asignarlas como claves del objeto acumulador.
- **Corrección:** Se implementó la función auxiliar `normalizarCiudad(ciudad)` aplicando `.trim().toLowerCase()` y capitalizando la primera letra (`charAt(0).toUpperCase() + slice(1)`), garantizando exactamente 4 grupos únicos (`Medellín`, `Bogotá`, `Cali`, `Pereira`).

### Error 2: `ticketPromedio` devolvía `NaN` en días sin ventas
- **Síntoma:** Al filtrar las ventas de una fecha sin registros (o donde todas las ventas tienen `cantidad: 0`), el indicador de ticket promedio mostraba `NaN` en consola.
- **Entrada que lo produce:** Invocar `ventasDelDia(ventas, "2026-09-10")` o `ticketPromedio([])`.
- **Hipótesis:** Cuando el arreglo filtrado queda vacío (`ventasValidas === 0`), la operación `total / ventasValidas` ejecuta `0 / 0`, cuyo resultado en JavaScript es `NaN`.
- **Prueba realizada:** Se ejecutó `ventasDelDia(ventas, "2026-09-10")` dentro de `src/reporte.js` y se verificó el valor retornado para `ticketPromedio`.
- **Causa:** Ausencia de una guarda condicional que intercepte el divisor en cero antes de efectuar la división.
- **Corrección:** En `ticketPromedio(ventas)` se agregó la validación `if (ventasValidas === 0) return 0;`, asegurando que el reporte imprima `$0` de forma limpia sin propagar `NaN`.

---

## MiniReto 5: ¿Cuánto cuesta cada reporte? (Medición de operaciones y Big O)

### Predicción previa
- **`primeraVenta(ventas)`**: Al acceder directamente al índice `0` sin recorrer el arreglo, si `n` se multiplica por 10, las operaciones **se mantienen constantes en 1** (crecimiento $\times 1$).
- **`totalVendido`, `ventaMayor` y `totalPorCiudad`**: Al depender de un único ciclo que recorre cada elemento de `ventas` una sola vez, si `n` se multiplica por 10, el número de operaciones **se multiplicará exactamente por 10**.

### Resultados obtenidos (`node src/medir.js`)

| Tamaño (`n`) | `primeraVenta` | `totalVendido` | `ventaMayor` | `totalPorCiudad` |
| :---: | :---: | :---: | :---: | :---: |
| `100` | `1` | `100` | `100` | `100` |
| `1.000` | `1` | `1.000` | `1.000` | `1.000` |
| `10.000` | `1` | `10.000` | `10.000` | `10.000` |
| `100.000` | `1` | `100.000` | `100.000` | `100.000` |

### Comparación y clasificación Big O
Las mediciones confirman la predicción: al pasar de `100` a `1.000`, `10.000` y `100.000`, el conteo de operaciones de los tres reportes creció en factor $\times 10$ cada vez, mientras que `primeraVenta` permaneció invariable.

- **`primeraVenta` $\rightarrow O(1)$ (Complejidad Constante):** Realiza un acceso directo por índice (`ventas[0]`) independiente de la longitud del arreglo.
- **`totalVendido` $\rightarrow O(n)$ (Complejidad Lineal):** Ejecuta un único ciclo `for...of` de `n` iteraciones; el trabajo es directamente proporcional al tamaño de entrada.
- **`ventaMayor` $\rightarrow O(n)$ (Complejidad Lineal):** Recorre todo el arreglo una vez comparando cada venta válida contra el máximo acumulado.
- **`totalPorCiudad` $\rightarrow O(n)$ (Complejidad Lineal):** Recorre el arreglo una sola vez y realiza inserciones/actualizaciones en tiempo constante $O(1)$ sobre un objeto diccionario.

---

## MiniReto 6: El reporte que se volvió lento (Complejidad cuadrática $O(n^2)$)

### Traza manual con 5 ventas y fórmula general
Tomando las primeras 5 ventas de la muestra (`i` de `0` a `4` y `j` de `i + 1` a `4`):

| Índice `i` (`cliente`) | Índices `j` comparados (`cliente`) | Comparaciones | `recurrentes` acumulado |
| :---: | :--- | :---: | :--- |
| `0` (`C01`) | `1` (`C02`), `2` (`C03`), `3` (`C01`), `4` (`C04`) | `4` | `['C01']` |
| `1` (`C02`) | `2` (`C03`), `3` (`C01`), `4` (`C04`) | `3` | `['C01']` |
| `2` (`C03`) | `3` (`C01`), `4` (`C04`) | `2` | `['C01']` |
| `3` (`C01`) | `4` (`C04`) | `1` | `['C01']` |
| `4` (`C04`) | Ninguno (`j = 5` no entra al ciclo) | `0` | `['C01']` |

- **Total con 5 ventas:** $4 + 3 + 2 + 1 + 0 = 10$ comparaciones.
- **Generalización para `n` ventas:** El número de comparaciones de pares es $\frac{n(n - 1)}{2} = \frac{n^2 - n}{2}$, lo que pertenece a la clase de complejidad **$O(n^2)$**.

### Tiempos medidos (`node src/medir.js`)

| Tamaño (`n`) | Factor de crecimiento de `n` | Tiempo medido (referencia aprox.) | Factor de tiempo observado |
| :---: | :---: | :---: | :---: |
| `1.000` | Base | ~`2 ms` | Base |
| `2.000` | $\times 2$ | ~`7 ms` | ~$\times 4$ |
| `4.000` | $\times 2$ | ~`28 ms` | ~$\times 4$ |
| `8.000` | $\times 2$ | ~`110 ms` | ~$\times 4$ |
| `16.000` | $\times 2$ | ~`440 ms` | ~$\times 4$ |

### Análisis de crecimiento y proyección a 100.000 y 1.000.000
- **Comportamiento al duplicar `n`:** Cada vez que el tamaño de entrada `n` se multiplica por $2$, el tiempo de ejecución se multiplica aproximadamente por **$4$** ($2^2 = 4$), comportamiento característico de una función cuadrática $O(n^2)$.
- **Proyección matemática:** Usando la medición de `n = 16.000` (~`0,44 s` o `440 ms`):
  - **Para `100.000` ventas:** El tamaño crece por un factor de $\frac{100.000}{16.000} = 6,25$. El tiempo crece por $6,25^2 \approx 39,06$.
    $$\text{Tiempo}(100.000) \approx 0,44\text{ s} \times 39,06 \approx 17,2\text{ segundos}$$
  - **Para `1.000.000` de ventas:** El tamaño crece por un factor de $\frac{1.000.000}{16.000} = 62,5$. El tiempo crece por $62,5^2 \approx 3.906,25$.
    $$\text{Tiempo}(1.000.000) \approx 0,44\text{ s} \times 3.906,25 \approx 1.718\text{ segundos} \approx 28,6\text{ minutos}$$
  *(Nota: No se ejecuta `1.000.000` en consola porque tardaría cerca de media hora).*

### Costo oculto (`recurrentes.includes(...)`)
Dentro de los dos ciclos anidados se ejecuta `!recurrentes.includes(ventas[i].cliente)`. El método `.includes()` realiza una búsqueda lineal desde el inicio hasta el final del arreglo `recurrentes`. En el peor caso (cuando todos los clientes compran exactamente dos veces, por lo que hay $\frac{n}{2}$ clientes recurrentes distintos), `.includes()` recorre hasta $\frac{n}{2}$ elementos en cada coincidencia, degradando la operación hacia un comportamiento cúbico $O(n^3)$ en el peor escenario teórico.

### Conclusión para la gerente (lenguaje de negocio)
El reporte de clientes recurrentes se vuelve lento porque, para encontrar quién compró más de una vez, el sistema actual compara **cada factura contra todas las demás facturas del historial**, una por una. Cuando la tienda tiene pocas ventas, esas comparaciones toman un parpadeo; pero si las ventas del año crecen 10 veces, el trabajo del computador no crece 10 veces, sino **100 veces**. Con un historial anual grande, el programa termina haciendo cientos de millones de revisiones repetidas, haciendo que la pantalla parezca congelada durante varios minutos.

---

## MiniReto 7: Tiempo, memoria y cadenas de métodos (Complejidad espacial)

### Comparación: `totalCiudadCadena` vs `totalCiudadUnaPasada`

| Criterio | `totalCiudadCadena` | `totalCiudadUnaPasada` |
| :--- | :--- | :--- |
| **Recorridos completos** | **4 pasadas** (`map` $\rightarrow$ `filter` $\rightarrow$ `map` $\rightarrow$ `reduce`). | **1 pasada** (un único ciclo `for...of`). |
| **Arreglos intermedios creados** | **3 arreglos nuevos** (uno por el primer `map` con `n` objetos clonados, uno por `filter` de tamaño $\le n$, y uno por el segundo `map` de números). | **0 arreglos intermedios** (solo usa la variable escalar `total`). |
| **Complejidad temporal** | $O(n)$ (exactamente $O(4n)$). | $O(n)$ (exactamente $O(n)$). |
| **Complejidad espacial adicional** | **$O(n)$** (proporcional al tamaño de entrada `n`). | **$O(1)$** (memoria constante independiente de `n`). |

### ¿Por qué ambas son $O(n)$ en tiempo si una recorre 4 veces el arreglo?
En notación Big O se analiza la **tasa de crecimiento asintótica** cuando $n \to \infty$, por lo que **se eliminan las constantes multiplicativas**. Aunque `totalCiudadCadena` realiza $4n$ iteraciones y `totalCiudadUnaPasada` realiza $1n$, en ambos casos el tiempo crece de manera estrictamente lineal respecto a $n$ (si $n$ se multiplica por 10, ambas multiplican su trabajo por 10). Por regla de simplificación: $O(4n) = O(n)$.

### Clasificación de complejidad espacial del motor completo

- **Complejidad espacial constante — $O(1)$** (solo almacenan variables primitivas o una referencia fija, sin crear estructuras que crezcan con `n`):
  - `valorVenta(venta)`
  - `primeraVenta(ventas)`
  - `totalVendido(ventas)`
  - `unidadesVendidas(ventas)`
  - `ventaMayor(ventas)`
  - `ticketPromedio(ventas)`
  - `ventasPorCiudad(ventas, ciudad)`
  - `totalCiudadUnaPasada(ventas, ciudad)`

- **Complejidad espacial lineal — $O(n)$ o proporcional a los elementos distintos $O(k)$:**
  - `totalVendidoM(ventas)`: **$O(n)$** porque `.filter()` y `.map()` crean arreglos intermedios del tamaño de las ventas válidas.
  - `unidadesVendidasM(ventas)` y `ventasPorCiudadM(ventas, ciudad)`: **$O(n)$** en el peor caso debido al arreglo nuevo que genera `.filter()` antes de reducir.
  - `totalCiudadCadena(ventas, ciudad)`: **$O(n)$** porque reserva memoria para 3 arreglos intermedios en cadena.
  - `ventasDelDia(ventas, fecha)`: **$O(n)$** en el peor caso (si todas las ventas ocurrieron el mismo día) al crear `ventasFiltradas` con `.filter()`.
  - `clientesRecurrentes(ventas)`: **$O(n)$** en el peor caso (si todos los clientes se repiten, el arreglo `recurrentes` puede almacenar hasta $n / 2$ códigos).
  - `totalPorCiudad(ventas)`: **$O(c)$**, donde $c$ es el número de ciudades distintas (en nuestro dominio $c = 4$, por lo que en la práctica se acota como **$O(1)$**, aunque teóricamente crece según las claves únicas).
  - `unidadesPorProducto(ventas)` y `topProductosPorValor(ventas, k)`: **$O(p)$**, donde $p$ es el número de productos distintos en el catálogo (crea el objeto diccionario por producto y en el top además copia la lista de $p$ elementos para ordenarla con `[...listaProductos].sort()`).

### Decisión de diseño en el motor
Se conserva **`totalCiudadUnaPasada`** (equivalente a `ventasPorCiudad`) como implementación principal para el servidor de producción del marketplace. Aunque la cadena de métodos resulta declarativa, en un servidor con memoria limitada clonar objetos y crear tres arreglos por consulta desperdicia memoria $O(n)$ y exige trabajo extra al recolector de basura (*Garbage Collector*), mientras que la versión de una pasada mantiene claridad de lectura con memoria $O(1)$ y una cuarta parte de iteraciones.

---

## MiniReto 8: Revisión por pares del informe de rendimiento (v0.2)

### Observación recibida durante la revisión
> *"En la tabla de `RENDIMIENTO.md`, clasificas `topProductosPorValor` con complejidad $O(n + p \log p)$, pero no aclaras qué pasaría si en el futuro el catálogo deja de tener 5 productos y crece al mismo ritmo que las ventas ($p \approx n$)."*

### Respuesta y ajuste documentado
La observación es acertada: en el escenario actual de Café Origen, el catálogo es fijo ($p = 5$), por lo que $p \log p$ es una constante pequeña y el término dominante es $O(n)$. Sin embargo, en un marketplace abierto donde cada venta pudiera corresponder a un producto único ($p = n$), el ordenamiento `.sort()` dominaría la ejecución y la complejidad general pasaría a ser **$O(n \log n)$** en tiempo y **$O(n)$** en espacio. Se deja documentada esta distinción en la bitácora como parámetro de monitoreo cuando crezca el catálogo.

---

## MiniReto 9: Clientes recurrentes en tiempo lineal (Set y Map)

### Método de resolución (6 fases)

1. **Entender:**
   - **Entrada:** Arreglo `ventas` de objetos con propiedad `cliente` (`string`).
   - **Salida:** Arreglo con los códigos únicos de clientes que aparecen más de una vez.
   - **Restricción:** Responder en menos de 1 segundo para `100.000` ventas.
2. **Ejemplos y casos borde:**
   - Muestra Día 1 (12 registros) $\rightarrow$ `['C01', 'C02', 'C03']`.
   - Arreglo vacío `[]` o de 1 venta $\rightarrow$ `[]`.
   - Todas las ventas del mismo cliente (`['C01', 'C01', 'C01']`) $\rightarrow$ `['C01']` (sin repetirlo en el resultado).
   - Ningún cliente repetido $\rightarrow$ `[]`.
3. **Fuerza bruta y complejidad:**
   - La versión original (`clientesRecurrentes`) compara cada venta `i` con todas las posteriores `j` y verifica duplicados con `.includes()`.
   - Complejidad: **$O(n^2)$** en tiempo (hasta $O(n^3)$ en el peor caso por `.includes()`).
4. **Idea de optimización:**
   - Eliminar la búsqueda repetida guardando los clientes ya vistos en una estructura con acceso/consulta en tiempo constante **$O(1)$**:
     - **Con `Set`:** Un `Set` `vistos` y un `Set` `recurrentes`. En una sola pasada, si el cliente ya está en `vistos`, se inserta en `recurrentes`.
     - **Con `Map`:** `comprasPorCliente(ventas)` acumula el conteo por cliente en una pasada y luego filtra las claves con conteo `> 1`.
5. **Implementación:** Funciones `clientesRecurrentesSet`, `comprasPorCliente` y `clientesRecurrentesMap` en `src/analitica.js`.
6. **Pruebas y verificación:** Comparación de resultados ordenados (`sort().join(',')`) en `src/medir.js` confirmando `[OK]` tanto con los 12 registros del Día 1 como con `5.000` ventas generadas.

### Comparativa de tiempos (`node src/medir.js`)

| Tamaño (`n`) | Original $O(n^2)$ | Con `Set` $O(n)$ | Con `Map` $O(n)$ |
| :---: | :---: | :---: | :---: |
| `1.000` | ~`2 ms` | ~`0.3 ms` | ~`0.4 ms` |
| `10.000` | ~`170 ms` | ~`2 ms` | ~`3 ms` |
| `100.000` | Omitida (>15 s) | ~`25 ms` | ~`35 ms` |

### Intercambio entre tiempo y memoria (*Time-Space Tradeoff*)
- Al cambiar de ciclos anidados a `Set` y `Map`, reducimos el tiempo de ejecución de **$O(n^2)$ a $O(n)$**, procesando `100.000` ventas en pocas decenas de milisegundos (muy por debajo del límite de 1 segundo del marketplace).
- El costo es en **memoria adicional $O(n)$**: en el peor caso (si casi todos los clientes son distintos o se repiten), `vistos`, `recurrentes` o el `Map` de conteos almacenan una entrada por cada cliente único. Ese consumo de memoria es acotado y totalmente justificable para evitar el bloqueo del servidor.

---

## MiniReto 10: Combos de regalo y frecuencias (`Map`)

### Traza manual de `comboRegalo(catalogo, 87000)` (versión optimizada con `Map`)

| Paso | Producto actual | `precio` | `complemento` (`87000 - precio`) | `¿vistos.has(complemento)?` | Estado de `vistos` / Retorno |
| :---: | :--- | :---: | :---: | :---: | :--- |
| 1 | Origen Nariño 250 g | `26000` | `61000` | No | `{ 26000 => Nariño 250 g }` |
| 2 | Origen Huila 500 g | `42000` | `45000` | No | `{ 26000 => Nariño, 42000 => Huila 500 g }` |
| 3 | Origen Sierra 500 g | `45000` | `42000` | **Sí** | Retorna `[Origen Huila 500 g, Origen Sierra 500 g]` |

- **Pruebas adicionales:**
  - `$61.000` $\rightarrow$ `[Origen Nariño 250 g ($26.000), Taza de cerámica ($35.000)]`.
  - `$50.000` (sin combinación) $\rightarrow$ `null`.

### Regla de desempate en `productoEstrellaPorCiudad(ventas)`
Al comparar las apariciones de cada producto dentro de una ciudad se utiliza comparación estricta (`apariciones > maxApariciones`). En caso de empate (por ejemplo, en Cali tanto `Prensa francesa` como `Origen Sierra 500 g` aparecen 1 vez), **se conserva el primer producto que apareció en el historial de ventas**.

### Clasificación de complejidad

| Función | Temporal | Espacial | Justificación |
| :--- | :---: | :---: | :--- |
| `comboRegaloBruta` | $O(n^2)$ | $O(1)$ | Dos ciclos anidados prueban todos los pares posibles del catálogo sin memoria extra. |
| `comboRegalo` (Map) | **$O(n)$** | $O(n)$ | Recorre el catálogo una sola vez; buscar (`has`) e insertar (`set`) en `Map` son operaciones $O(1)$. |
| `productoEstrellaPorCiudad` | **$O(n)$** | $O(c \cdot p)$ | Un recorrido sobre las `n` ventas para contar frecuencias en `Map` anidados, seguido de un recorrido por los productos distintos de cada ciudad (siempre $\le n$). |
| `primerClienteUnico` | **$O(n)$** | $O(n)$ | Realiza dos recorridos secuenciales sobre `ventas` ($O(2n) = O(n)$) apoyados en un `Map` de conteo con lecturas $O(1)$. |

---

## MiniReto 11: La mejor racha y el presupuesto exacto (Ventana deslizante y Dos punteros)

### Las tres primeras posiciones de la ventana deslizante (`k = 7`, septiembre)

- **Posición 1 (Días 1 al 7):** `[320, 410, 280, 390, 510, 620, 700]`
  - Cálculo inicial: $320 + 410 + 280 + 390 + 510 + 620 + 700 = \mathbf{3.230}$ (máximo parcial: `3.230`, inicia día `1`).
- **Posición 2 (Días 2 al 8):** `[410, 280, 390, 510, 620, 700, 300]`
  - Sale `320` (día 1), entra `300` (día 8): $3.230 - 320 + 300 = \mathbf{3.210}$.
- **Posición 3 (Días 3 al 9):** `[280, 390, 510, 620, 700, 300, 290]`
  - Sale `410` (día 2), entra `290` (día 9): $3.210 - 410 + 290 = \mathbf{3.090}$.

- **Mejor semana de septiembre:** Inicia en el **Día 24** (del 24 al 30 de septiembre: `[440, 500, 590, 650, 720, 400, 370]`) con un total de **`3.670`** (miles de pesos, es decir, `$3.670.000`).

### Traza de dos punteros: `parMasCercano(catalogo, 100000)`
Catálogo ordenado ascendente por precio:
`[0: 18k (Filtros), 1: 26k (Nariño), 2: 35k (Taza), 3: 42k (Huila 500g), 4: 45k (Sierra), 5: 79k (Huila 1kg), 6: 95k (Prensa), 7: 120k (Molino)]`

| Paso | `izq` (precio) | `der` (precio) | Suma | Decisión y motivo del movimiento | Mejor par guardado |
| :---: | :---: | :---: | :---: | :--- | :--- |
| 1 | `0` (`18k`) | `7` (`120k`) | `138k` | Supera `100k`: se reduce el tope moviendo `der--` para bajar la suma. | `null` |
| 2 | `0` (`18k`) | `6` (`95k`) | `113k` | Supera `100k`: se mueve `der--` porque cualquier `izq` mayor daría más. | `null` |
| 3 | `0` (`18k`) | `5` (`79k`) | `97k` | $\le 100k$ y supera el mejor actual: se guarda y se mueve `izq++` buscando acercarse más. | `Filtros + Huila 1kg (97k)` |
| 4 | `1` (`26k`) | `5` (`79k`) | `105k` | Supera `100k`: se mueve `der--` para reducir la suma. | `Filtros + Huila 1kg (97k)` |
| 5 | `1` (`26k`) | `4` (`45k`) | `71k` | $\le 100k$ (no mejora `97k`): se mueve `izq++` para subir la suma. | `Filtros + Huila 1kg (97k)` |
| 6 | `2` (`35k`) | `4` (`45k`) | `80k` | $\le 100k$ (no mejora `97k`): se mueve `izq++`. | `Filtros + Huila 1kg (97k)` |
| 7 | `3` (`42k`) | `4` (`45k`) | `87k` | $\le 100k$ (no mejora `97k`): se mueve `izq++` $\rightarrow$ `izq === der` (fin). | **`Filtros + Huila 1kg (97k)`** |

- **Pruebas adicionales:**
  - `$140.000` $\rightarrow$ `Origen Sierra 500 g ($45.000) + Prensa francesa ($95.000) = $140.000`.
  - `$40.000` $\rightarrow$ `null` (el par más económico suma `$44.000`).

### Clasificación de complejidad

| Función | Temporal | Espacial | Justificación |
| :--- | :---: | :---: | :--- |
| `mejorSemanaBruta(dias, k)` | $O(n \cdot k)$ | $O(1)$ | Por cada posición válida recalcula `k` sumas desde cero (con `k` grande se comporta como $O(n^2)$). |
| `mejorSemana(dias, k)` | **$O(n)$** | $O(1)$ | Suma los primeros `k` días una vez y luego hace exactamente una suma y una resta por cada día restante (`n` pasos totales). |
| `parMasCercano(catalogo, p)` | **$O(n \log n)$** | $O(n)$ | El recorrido de dos punteros es $O(n)$, pero ordenar la copia del catálogo con `.sort()` cuesta $O(n \log n)$, término dominante en tiempo; copiar el arreglo cuesta $O(n)$ en memoria. |

---

## MiniReto 12: Cierre de la semana — Resumen de los 12 MiniRetos (v1.0)

| MiniReto | Qué se construyó | Estrategia / Técnica aplicada |
| :---: | :--- | :--- |
| **1** | Repositorio, `datos.js`, `explorar.js` y diccionario de datos. | Exploración previa e identificación explícita de casos borde (`medellín`, `cantidad: 0`). |
| **2** | Indicadores básicos con ciclos en `analitica.js` y trazas manuales. | Patrones acumulador, contador y máximo con `for...of` y manejo de arreglo vacío sin `NaN`. |
| **3** | Versiones con métodos, agrupaciones, top 3 y `verificar.js`. | `filter`, `map`, `reduce`, diccionarios, inmutabilidad (`[...]`) y verificación cruzada. |
| **4** | Reporte ejecutivo v0.1 (`reporte.js`) y depuración sistemática. | Formato `es-CO`, normalización de texto y protocolo síntoma-hipótesis-causa-corrección. |
| **5** | `generador.js`, funciones instrumentadas y `medir.js`. | Conteo de operaciones por referencia para demostrar $O(1)$ vs $O(n)$. |
| **6** | Diagnóstico de `clientesRecurrentes` con tiempos reales. | Medición con `console.time`, análisis cuadrático $O(n^2)$ y detección del costo de `.includes()`. |
| **7** | Comparación `totalCiudadCadena` vs `totalCiudadUnaPasada`. | Análisis de complejidad espacial ($O(n)$ vs $O(1)$) y simplificación Big O ($O(4n) = O(n)$). |
| **8** | Informe técnico `RENDIMIENTO.md` (v0.2) y matriz de riesgos. | Proyección matemática a `1.000.000` de ventas y priorización de optimizaciones. |
| **9** | `clientesRecurrentesSet`, `comprasPorCliente` y versión `Map`. | Intercambio tiempo-memoria: búsqueda $O(1)$ con `Set`/`Map` para bajar de $O(n^2)$ a $O(n)$. |
| **10** | `catalogo.js`, `comboRegalo`, `productoEstrellaPorCiudad`, `primerClienteUnico`. | Patrón de búsqueda de complementos y conteo de frecuencias en tiempo lineal $O(n)$. |
| **11** | `mejorSemana` y `parMasCercano` sobre datos de septiembre y catálogo. | Ventana deslizante de tamaño fijo ($O(n)$) y técnica de dos punteros tras ordenamiento ($O(n \log n)$). |
| **12** | Lanzamiento v1.0: `reporte.js` parametrizable, `README.md` y comparativa final. | Integración modular con `process.argv`, eliminación total de algoritmos $O(n^2)$ y evidencia v0.1 vs v1.0. |