# Informe de axe-core

- Fecha: 2026-11-29
- Herramienta: axe-core 4.14.1, reglas wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa (WCAG 2.0 a 2.2, nivel A y AA)
- Navegador: Chromium (Playwright)
- Combinaciones: 3 combinaciones (estándar, letra grande, letra grande con el botón «Contraste alto») × ordenador (1100 px) y móvil (390 px) × tema claro y oscuro del sistema
- **Auditorías: 173 · violaciones: 0**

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
| 3 Término a término (7 pasos) | 12 | 0 |
| 4 Resumen | 12 | 0 |
| 5 Seguir en el móvil (solo ordenador) | 6 | 0 |
| 6 Firma | 12 | 0 |
| 7 Final | 12 | 0 |
| 8 Documento: contrato completo | 2 | 0 |
| 8 Documento: resumen claro | 2 | 0 |
| 8 Documento: ficha INE | 2 | 0 |
| 7 Desistir: confirmación | 12 | 0 |
| 7 Desistir: justificante | 12 | 0 |
| Revisión (llegando desde el móvil con términos pendientes) | 1 | 0 |
| 9 Página de accesibilidad | 4 | 0 |

## Lo que axe no puede decidir sola (hay que mirarlo a mano)

- `label-content-name-mismatch`: 163 auditorías marcadas como "incompletas".
- `color-contrast`: 88 auditorías marcadas como "incompletas".

## Teclado (comprobación automática con la tecla Tab, ordenador, opción estándar)

| Pantalla | Elementos a los que llega el Tab | Sin foco visible |
|---|---|---|
| 1 Preferencias | 8 | ninguno |
| 2 Importe y plazo | 11 | ninguno |
| 3 Término: ¿lo has entendido? | 10 | ninguno |
| 3 Término: confirmación con la cifra | 9 | ninguno |
| 4 Resumen | 8 | ninguno |
| 5 Seguir en el móvil (solo ordenador) | 8 | ninguno |
| 6 Firma | 9 | ninguno |
| 7 Final | 11 | ninguno |
| 7 Desistir: confirmación | 7 | ninguno |
| 7 Desistir: justificante | 6 | ninguno |

En cada pantalla el Tab pasa por todos los controles y sale de la página (o vuelve al primero): no hay trampas de teclado. Todos muestran un contorno de al menos 3 px al recibir el foco.

> axe detecta solo una parte de los problemas posibles. Este informe no sustituye a probar con personas ni con lectores de pantalla reales.
