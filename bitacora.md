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