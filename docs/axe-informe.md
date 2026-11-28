# Informe de axe-core

- Fecha: 2026-11-28
- Herramienta: axe-core 4.14.1, reglas wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa (WCAG 2.0 a 2.2, nivel A y AA)
- Navegador: Chromium (Playwright)
- Combinaciones: 3 opciones (estándar, letra grande, contraste alto) × ordenador (1100 px) y móvil (390 px) × tema claro y oscuro del sistema
- **Auditorías: 127 · violaciones: 0**

## Resultado por pantalla

| Pantalla | Auditorías | Violaciones |
|---|---|---|
| 1 Preferencias | 12 | 0 |
| 1 Preferencias (opción elegida) | 12 | 0 |
| 2 Importe y plazo | 12 | 0 |
| 2 Importe (cantidad ajustada) | 12 | 0 |
| 3 Término: ¿lo has entendido? | 12 | 0 |
| 3 Término: explicado de otra forma | 12 | 0 |
| 3 Término: confirmación con la cifra | 12 | 0 |
| 4 Resumen | 12 | 0 |
| 5 Seguir en el móvil (solo ordenador) | 6 | 0 |
| 6 Firma | 12 | 0 |
| 7 Final | 12 | 0 |
| Revisión (llegando desde el móvil con términos pendientes) | 1 | 0 |

## Lo que axe no puede decidir sola (hay que mirarlo a mano)

- `color-contrast`: 121 auditorías marcadas como "incompletas".
- `label-content-name-mismatch`: 127 auditorías marcadas como "incompletas".

## Teclado (comprobación automática con la tecla Tab, ordenador, opción estándar)

| Pantalla | Elementos a los que llega el Tab | Sin foco visible |
|---|---|---|
| 1 Preferencias | 6 | ninguno |
| 2 Importe y plazo | 8 | ninguno |
| 3 Término: ¿lo has entendido? | 6 | ninguno |
| 3 Término: confirmación con la cifra | 5 | ninguno |
| 4 Resumen | 4 | ninguno |
| 5 Seguir en el móvil (solo ordenador) | 5 | ninguno |
| 6 Firma | 6 | ninguno |
| 7 Final | 4 | ninguno |

En cada pantalla el Tab pasa por todos los controles y sale de la página (o vuelve al primero): no hay trampas de teclado. Todos muestran un contorno de al menos 3 px al recibir el foco.

> axe detecta solo una parte de los problemas posibles. Este informe no sustituye a probar con personas ni con lectores de pantalla reales.
