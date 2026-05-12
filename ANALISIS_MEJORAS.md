# Análisis del entorno y mejoras propuestas

## Resumen rápido
La aplicación está bien encaminada (React + TypeScript + Vite + Tailwind, UI clara y carrito persistente), pero hay oportunidades importantes para mejorar **consistencia de estado**, **mantenibilidad**, **accesibilidad**, **calidad** y **performance**.

## Hallazgos y mejoras recomendadas

### 1) Estado derivado con dependencias incompletas (alta prioridad)
- `menuById` se memoiza sin depender de `menuItems`.
- `filteredMenu` se memoiza sin depender de `menuItems`.

**Impacto:** cuando cambian los datos del menú (por ejemplo, al cargar desde Google Sheets), pueden mostrarse datos desactualizados en carrito/listado.

**Acción aplicada en este branch:** se corrigieron las dependencias de ambos `useMemo` y se agregó sincronización de `activeCategory` cuando cambian las categorías disponibles.

### 2) Validación/saneamiento de datos externos (alta prioridad)
- El contenido llega desde Google Sheets y se parsea manualmente.
- Conviene centralizar validación de esquemas (por ejemplo con `zod`) para `TEXTOS`, `CATEGORIAS` y `MENU`.

**Beneficio:** evita estados inválidos silenciosos y simplifica debugging.

### 3) Separación de responsabilidades (media)
- `src/App.tsx` concentra muchas responsabilidades: fetch, caché, parse CSV, UI, carrito, render completo.

**Mejora sugerida:** extraer:
- hooks (`useMenuData`, `useCart`),
- utilidades (`csv.ts`, `currency.ts`),
- componentes (`Hero`, `MenuSection`, `CartSheet`, `Footer`).

### 4) Accesibilidad (media)
- Mejorar navegación por teclado y anuncios de cambios dinámicos (por ejemplo con `aria-live` para total del carrito).
- Revisar contraste de algunos textos grises sobre fondos oscuros.

### 5) Calidad y testing (media-alta)
- No hay pruebas automáticas visibles.

**Mejora sugerida:**
- unit tests para `parseCsv`, `clampQty`, y cálculo de totales,
- test de integración para flujo “agregar/quitar/confirmar” con React Testing Library.

### 6) Observabilidad y manejo de errores (media)
- Hoy se usa `console.error` / `console.warn`.

**Mejora sugerida:** establecer una capa mínima de logging y mensajes UI de error/reintento cuando falle carga remota.

### 7) Contenido base de proyecto (baja)
- Persisten archivos de plantilla que ya no aportan (`README` genérico y estilos no usados).

**Acción aplicada en este branch:** se retiró `src/App.css` (no usado).

## Priorización sugerida (próximos pasos)
1. Consolidar estado y dependencias reactivas (ya corregido parcialmente).
2. Extraer módulos/hook para bajar complejidad de `App.tsx`.
3. Introducir tests críticos (utilidades + carrito).
4. Elevar accesibilidad y mensajes de error visibles para usuario.
