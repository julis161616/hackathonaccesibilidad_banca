# Accesibilidad

Objetivo: **WCAG 2.2 nivel AA**. Todavía **no declaramos conformidad completa**: hemos pasado la parte que se puede comprobar con código, y la parte con personas y lectores de pantalla reales está pendiente. Esta página dice con claridad qué está hecho y qué no.

Última actualización: 28 de noviembre de 2026.

## Qué está comprobado y qué no

| Comprobación | Estado | Cómo |
|---|---|---|
| Errores detectables con axe-core (WCAG 2.0 a 2.2, A y AA) | **Hecho · 0 violaciones** | 127 auditorías: todas las pantallas × 3 opciones × ordenador y móvil × tema claro y oscuro. Informe en [`docs/axe-informe.md`](docs/axe-informe.md) |
| Contraste de colores | **Hecho** | Calculado a mano, ver la tabla de abajo |
| Pantalla estrecha y zoom (reflow) | **Hecho** | Sin scroll horizontal a 320, 390 y 1100 px, también con letra grande. 320 px equivale a un zoom del 400 % en una pantalla de 1280 px |
| Teclado | **Hecho (automático)** | El Tab recorre los controles de cada pantalla, todos muestran un contorno de al menos 3 px al recibir el foco y no hay trampas de teclado. Falta probarlo a mano |
| Voz (botón "Escuchar") | **Hecho (simulado)** | Con una voz simulada se comprobó que nunca habla sola, que se para al tocar cualquier cosa y que no lee cifras que ya han cambiado |
| Lector de pantalla real (NVDA, VoiceOver, TalkBack) | **Pendiente** | |
| Prueba con personas | **Pendiente** | Ver "Pruebas con personas" |
| Navegadores | **Parcial** | Solo se ha probado en Chromium. Falta Safari, Firefox y los móviles reales |
| NaviLens | **Pendiente** | En la demo es un QR normal. Falta el código NaviLens real y comprobar si se pueden generar códigos distintos para cada sesión |

axe solo detecta una parte de los problemas posibles. Un resultado de 0 violaciones **no** significa que la web sea accesible, solo que no hay errores de los que axe sabe detectar.

### Lo que axe marca como "incompleto" y revisamos a mano

- **`color-contrast`**: en algunos elementos axe no puede calcular el fondo porque quedan tapados por la barra fija de abajo o porque el contenido es un símbolo ("−"). Los contrastes están calculados en la tabla de abajo.
- **`label-content-name-mismatch`**: el botón "Aa" tiene el nombre accesible "Aa, letra grande", que empieza por el texto visible. Los botones "−" y "+" se llaman "500 euros menos" y "500 euros más". El símbolo no es texto, y la palabra "menos" o "más" está en el nombre, así que una persona que use control por voz puede decirla.

### Contraste calculado (mínimo exigido: 4,5 a 1 en texto y 3 a 1 en contornos y foco)

| Combinación | Contraste |
|---|---|
| Texto negro sobre blanco / sobre tarjeta / sobre fondo de página | 21,0 / 19,1 / 18,0 a 1 |
| Texto secundario (#262626) sobre blanco / tarjeta / fondo de página | 15,1 / 13,7 / 13,0 a 1 |
| Texto blanco sobre el botón principal (#0b3d91) | 10,0 a 1 |
| Foco azul (#0b3d91) sobre blanco / fondo de página | 10,0 / 8,6 a 1 |
| Contraste alto: amarillo sobre negro / blanco sobre negro | 16,6 / 21,0 a 1 |
| Contraste alto: amarillo sobre tarjeta (#111) | 14,9 a 1 |
| Contraste alto: foco cian sobre negro | 13,7 a 1 |

Si se cambian los colores de `web/css/theme.css`, hay que volver a calcular estos números.

## Decisiones de diseño

- **No se pregunta por ninguna discapacidad.** La persona elige cómo prefiere ver la app (letra grande o estándar; el contraste alto tiene su propio botón en la cabecera) y ve el resultado al instante, antes de empezar.
- **Una decisión por pantalla**, con "Paso X de Y" dentro del título para los lectores de pantalla, y el foco se coloca en el título al cambiar de pantalla.
- **El botón "Escuchar" está en todas las opciones y en todas las pantallas.** La voz solo suena cuando la persona lo pide, se para en cuanto toca algo, y "Léemelo otra vez" y "Explícamelo de otra forma" solo hablan si ya ha pulsado "Escuchar".
- **Precheck de doble confirmación** en cada término legal: primero "¿Lo has entendido?" y después una frase con la cifra exacta. No se firma si falta alguno.
- **La cuota se queda visible** mientras se elige el importe y el plazo, y el resumen separa lo que se devuelve en el dinero prestado y los intereses, en euros, con una barra que usa trama y no solo color.
- **El importe se puede escribir o ajustar con botones**, de 1.000 a 20.000 €. Si lo escrito se sale del rango, se ajusta y se le dice a la persona.
- **Letra grande** que respeta el tamaño de letra del navegador (usa `rem`).
- **Contraste alto** si el sistema lo pide (`prefers-contrast: more`), o, en cualquier pantalla, con el botón "Contraste alto" de la cabecera (junto a "Aa" y "Voz"; dice si está pulsado). No se activa solo por usar el tema oscuro.
- **Salto al móvil** con código NaviLens (en la demo, QR), opción de enviar el enlace y opción de terminar en el ordenador.
- **Firma** con un botón y un código de un solo uso, sin dibujar nada ni límite de tiempo visible.
- **Sin datos de salud:** el registro de confirmaciones que recibiría el banco recoge solo el proceso, nunca preferencias de accesibilidad.

## Pruebas con personas

Aún no se han hecho. Cuando se hagan, rellenad esta tabla **solo con lo que haya pasado de verdad**:

| Persona (perfil, sin datos personales) | Cómo lo usó (teclado, voz, lector…) | Tiempo en completarlo | ¿Supo decir cuánto paga al mes y en total? | Qué cambiamos gracias a esto |
|---|---|---|---|---|
| _por rellenar_ | | | | |

Y estas pruebas con lector de pantalla:

- [ ] NVDA con Chrome o Firefox (Windows)
- [ ] VoiceOver con Safari (iPhone)
- [ ] TalkBack con Chrome (Android)
- [ ] Todo el flujo con el teclado, sin ratón
- [ ] Zoom del 200 % en el navegador del ordenador
- [ ] El QR se lee desde lejos y abre la revisión con los datos correctos

## Limitaciones conocidas

- El banco, el contrato, la firma y el envío del código por SMS son **simulaciones**.
- El código NaviLens es un marcador: falta el código real.
- La voz depende de las voces que traiga el navegador o el móvil; no hemos comprobado cómo suena en cada dispositivo.
- La web está solo en español.
- Los textos de "Explícamelo de otra forma" están escritos por el equipo y no han sido validados por ninguna entidad de lectura fácil.
- El enlace del salto al móvil lleva el estado dentro de la dirección. Es una simulación: en un producto real la sesión estaría en el servidor y el enlace llevaría solo un identificador firmado y de corta duración.
- Las animaciones del README respetan `prefers-reduced-motion`; la web no tiene animaciones.

## Cómo repetir las comprobaciones

```
npm install
npm test                      # reglas del precheck y cálculo del préstamo
pip install playwright
playwright install chromium
python tests/axe_check.py     # axe en todas las pantallas; actualiza docs/axe-informe.md
```

## Contacto

Si encuentras un problema de accesibilidad en la demo, cuéntanoslo: _[correo o enlace de contacto del equipo]_.
