# Auditoría legal del prototipo (España)

- Fecha: 29 de noviembre de 2026
- Alcance: el código de `web/`, los dos documentos que genera (contrato y resumen) y lo que se promete en el README.
- Hay dos preguntas distintas, y las separo en cada punto:
  1. **¿La demo, tal como está, tiene algún problema legal?** Casi ninguno: no recoge datos personales, no firma nada de verdad y avisa de que es una demo.
  2. **¿Cumpliría la ley si el banco lo pusiera en producción?** Aquí sí faltan cosas. Unas las tiene que poner el banco (solvencia, identificación) y otras son del propio middleware.

> Esto no es asesoramiento jurídico. Es una revisión técnica contra las normas públicas, hecha para orientar el proyecto. Antes de producción, la tiene que validar el equipo legal y de cumplimiento del banco.

## Resumen

| Área | Norma principal | Demo | Producción |
|---|---|---|---|
| Accesibilidad de servicios bancarios | Ley 11/2023 (Acta Europea de Accesibilidad) | Bien | Parcial: falta probar con personas (la página de accesibilidad ya está) |
| Información precontractual | Ley 16/2011, art. 10 | Hecho | Hecho: la ficha INE se enseña antes de firmar. Falta el recordatorio del desistimiento |
| Explicaciones adecuadas | Ley 16/2011, art. 11; Orden EHA/2899/2011 | Bien | Bien. Es el punto fuerte del proyecto |
| Publicidad y simulador | Orden EHA/1718/2010; Circular 4/2020 del Banco de España | Arreglado | Arreglado: la TAE va junto al TIN |
| Contenido del contrato | Ley 16/2011, art. 16 | Bien para una demo | Faltan datos menores |
| Solvencia | Ley 16/2011, art. 14 | No aplica | Lo hace el banco; el middleware no se lo puede saltar |
| Desistimiento | Ley 16/2011, art. 28; Directiva 2023/2673 | Hecho | Hecho: «Desistir del préstamo» con confirmación y justificante. El banco tiene que tramitarlo de verdad |
| Firma electrónica | Reglamento eIDAS; Ley 6/2020 | Simulada | Válida con el código de un solo uso del banco |
| Protección de datos | RGPD; LOPDGDD; LSSI art. 22.2 | Bien | Falta el aviso de privacidad y el contrato de encargado (las voces ya son solo locales) |
| Nueva ley de crédito al consumo | Directiva 2023/2225 | No aplica | Vigilar: anteproyecto en trámite |
| Marcas y licencias | Ley de Marcas; licencias OFL y MIT | Bien | Bien |

## 1. Accesibilidad

**Normas:**
- Ley 11/2023, de 8 de mayo, Título I. Incorpora la Directiva (UE) 2019/882, el Acta Europea de Accesibilidad, y se aplica a los servicios bancarios para consumidores desde el 28 de junio de 2025.
- Real Decreto Legislativo 1/2013 (derechos de las personas con discapacidad) y Real Decreto 193/2023 (condiciones básicas de accesibilidad de bienes y servicios a disposición del público).

**Lo que ya cumple:**
- **Información comprensible sin pasar del nivel B2**, que es un requisito específico de la banca en el Acta Europea. Cada término tiene su explicación en lenguaje claro, un ejemplo en euros y un resumen.
- **Accesibilidad técnica:** axe-core da 0 violaciones de WCAG 2.2 A y AA en 143 auditorías, se puede usar todo con teclado, el foco es visible, hay contraste alto y letra grande que respeta el tamaño del navegador.
- **Firma sin dibujar y sin límite de tiempo.** La identificación y la firma electrónica también tienen que ser accesibles según el Acta.
- **No se pregunta por ninguna discapacidad.**

**Lo que falta para producción:**
- **Información sobre la accesibilidad del servicio.** La Ley 11/2023 obliga a explicar en las condiciones generales, o en un documento equivalente, cómo cumple el servicio los requisitos de accesibilidad. **Hecho:** [accesibilidad.html](../web/accesibilidad.html), enlazada desde la franja superior de la app, explica qué se puede hacer, qué normas sigue, cómo se ha comprobado, qué falta y cómo avisar de un problema. El banco tiene que poner sus datos de contacto reales, que ahora son ficticios, y enlazarla también desde sus condiciones generales.
- **Medir el nivel B2.** Las cláusulas legales («devengará», «se amortizará») pasan de B2. El proyecto lo resuelve poniendo al lado la explicación clara, pero hay que medirlo con una revisión de lectura fácil y documentarlo.
- **Pruebas reales.** axe solo detecta una parte de los fallos. Para demostrar el cumplimiento hay que probar con lectores de pantalla (NVDA, JAWS, VoiceOver, TalkBack) y con personas usuarias, y comprobar la norma EN 301 549.

## 2. Crédito al consumo

**Normas:**
- Ley 16/2011, de 24 de junio, de contratos de crédito al consumo.
- Orden EHA/2899/2011, de transparencia.
- Circular 5/2012 del Banco de España.

### 2.1 Información precontractual: hecho

El artículo 10 obliga a entregar la **Información normalizada europea sobre el crédito al consumo** (INE, conocida como SECCI) antes de que la persona se obligue, en papel o en otro soporte duradero. La app enseña un resumen claro, que es un buen añadido, pero **no sustituye a la INE**.

- **Hecho:** `PA.docINE()` en [documentos.js](../web/js/documentos.js) genera la ficha con los apartados del Anexo II de la Ley 16/2011: prestamista, características, costes con ejemplo representativo, aspectos jurídicos e información para la contratación a distancia. Se enseña en la pantalla de resumen, antes de firmar, y también al final junto al contrato. El contrato dice que se entregó (cláusula duodécima). El resumen ahora se titula «Esto es lo que vas a contratar» y no «has contratado», porque sale antes de la firma.
- En producción, la INE tiene que llegar además en soporte duradero (un PDF por correo o en el área del cliente) y con los datos reales del banco.
- Plazo: ahora se pasa del resumen a la firma sin espera. La Ley 16/2011 pide entregar la información «con la debida antelación». La Directiva 2023/2225 añade que, si se entrega menos de un día antes, hay que recordar después el derecho de desistimiento. Propuesta: que el banco envíe ese recordatorio.

### 2.2 Explicaciones adecuadas: cumple, y es lo mejor del proyecto

El artículo 11 de la Ley 16/2011 y el artículo 9 de la Orden EHA/2899/2011 obligan a explicar el producto para que la persona pueda decidir. Lo que hace el proyecto va más allá de lo habitual:
- La doble confirmación: primero «¿Lo has entendido?» y después una frase con la cifra exacta.
- «Léemelo otra vez» y «Explícamelo de otra forma».
- Las confirmaciones dejan de valer si cambian las cifras.
- Un registro del proceso, sin datos de salud.

Además sirve como **prueba de transparencia material**: si un juez revisa las cláusulas, el banco puede demostrar que la persona entendió la carga económica. Ojo: el registro ayuda, pero no garantiza por sí solo que una cláusula supere ese control.

### 2.3 TAE en la pantalla de importe: arreglado

La pantalla «¿Cuánto necesitas?» dice «Interés fijo del 7,00 %», que es el TIN, y la cuota, pero **no dice la TAE**. Las normas de publicidad bancaria (Orden EHA/1718/2010 y Circular 4/2020 del Banco de España) piden que, si se da un dato de coste, la TAE aparezca con al menos el mismo protagonismo. Un simulador dentro del proceso de contratación está en una zona gris, pero el arreglo cuesta una línea.

- **Hecho:** la pantalla dice «Interés fijo: TIN 7,00 %, TAE 7,23 %», con el mismo tamaño para los dos, y la voz también dice la TAE ([pantallas.js](../web/js/pantallas.js)).

### 2.4 Contenido del contrato (documento de demo)

El contrato que genera [documentos.js](../web/js/documentos.js) recoge lo esencial del artículo 16:
- Importe, TIN, TAE, plazo, cuotas, importe total, cuadro de amortización y demora.
- Desistimiento en 14 días naturales, con devolución en 30.
- Reembolso anticipado y reclamaciones.

El cálculo de la TAE es correcto, sin comisiones: (1 + TIN/12)^12 − 1 = 7,23 %. El tipo es fijo y está lejos de cualquier límite de usura.

Para que se pareciera más a un contrato real faltaría:
- El domicilio y los datos registrales de las partes.
- ~~La autoridad supervisora y la referencia a la INE~~ Ya están.

En una demo no importa, porque el banco pondrá su propio contrato. El aviso «sin valor legal» está bien visible.

### 2.5 Solvencia e identificación (producción, lo hace el banco)

- Antes de conceder el préstamo hay que evaluar la solvencia (art. 14 de la Ley 16/2011; art. 18 de la Directiva 2023/2225).
- Hay que identificar a la persona según la Ley 10/2010 de prevención del blanqueo.

La demo no hace ninguna de las dos, y es lógico. En producción, **el middleware tiene que esperar la respuesta del banco antes de la firma** y explicar una denegación con el mismo lenguaje claro.

### 2.6 Nueva ley de crédito al consumo

La Directiva (UE) 2023/2225 se aplica desde el 20 de noviembre de 2026. España aprobó el anteproyecto de ley el 7 de enero de 2026, pero no he encontrado su publicación en el BOE. Mientras tanto sigue vigente la Ley 16/2011. Cosas de la nueva norma que afectan al proyecto:
- Información clave en la primera página.
- Explicaciones adecuadas, que el proyecto ya tiene.
- Nada de casillas premarcadas, y tampoco las tiene.
- Recordatorio del desistimiento.

Hay que revisarla cuando se publique.

## 3. Desistimiento

- **Lo que hay:** la pantalla final y los dos documentos explican bien los 14 días (art. 28 de la Ley 16/2011).
- **Lo que se recomienda:** la Directiva (UE) 2023/2673 obliga, desde el 19 de junio de 2026, a que quien contrata a distancia por una web pueda **desistir desde la misma web** con una «función de desistimiento», y a que reciba un acuse de recibo. Según la OCU, España aún no la ha incorporado. Además, puede que los créditos al consumo se rijan por su propia norma de desistimiento.
- Aun así, recomiendo añadirla: es barata, encaja con el proyecto («cancelar tan fácil como contratar») y evita el riesgo.
- **Hecho:** botón «Desistir del préstamo» en la pantalla final. Lleva a una confirmación que explica qué hay que devolver (el capital y los intereses de cada día: 1,53 € por día con 8.000 € al 7 %) y en qué plazo, y después enseña un justificante con número, fecha y hora. Queda en el registro. El contrato y la INE explican que se puede desistir desde la web.
- En producción, el banco tiene que tramitarlo, mandar el justificante en soporte duradero y ofrecer el mismo botón en el área del cliente durante los 14 días.

## 4. Firma electrónica

- El código de un solo uso enviado al móvil es una firma electrónica válida según el Reglamento eIDAS (art. 25) y la Ley 6/2020. Si se discute, el banco tiene que probar quién firmó, y para eso le sirven el registro del proceso y el número de móvil verificado.
- **Demo:** el código viene escrito ya. Está bien para enseñar el producto, pero en producción tiene que rellenarlo la persona o el sistema del móvil (`autocomplete="one-time-code"`, que ya está puesto), nunca la página.
- **Salto al móvil:** ahora el QR lleva las cifras del préstamo en la dirección. Está marcado como simulación. En producción tiene que llevar solo un identificador firmado, de un solo uso y que caduque pronto, y el README ya lo dice. Pasa lo mismo con NaviLens: el código lleva a la firma, no firma.

## 5. Protección de datos

**Normas:** Reglamento (UE) 2016/679 (RGPD); Ley Orgánica 3/2018 (LOPDGDD); artículo 22.2 de la Ley 34/2002 (LSSI).

**Demo:**
- No recoge datos personales y no envía nada a ningún servidor (no hay `fetch` ni formularios).
- Solo guarda en el navegador si la voz automática está encendida (`pa_autovoz`). Es una preferencia que pide la propia persona, así que no necesita aviso de cookies, según la guía de cookies de la AEPD.
- No guarda el perfil elegido (letra grande o contraste). Está bien así, porque **la preferencia de accesibilidad puede revelar una discapacidad**, que es un dato de salud de categoría especial (art. 9 del RGPD).

**Producción:**
1. **Aviso de privacidad** visible antes de empezar: quién trata los datos, para qué, con qué base legal y por cuánto tiempo.
2. **Contrato de encargado del tratamiento** (art. 28 del RGPD) entre el banco y quien opere el middleware.
3. **Registro de comprensión:** su base legal es la obligación de dar explicaciones adecuadas y de poder probarlo (art. 6.1.c del RGPD). Hay que mantener la regla actual de no registrar el perfil de accesibilidad.
4. **Voz:** en Chrome y en Edge, algunas voces («Google español», «Online (Natural)») son **de red**: el texto que se lee se manda a Google o a Microsoft. **Hecho:** con `PA.VOZ_SOLO_LOCAL = true` ([core.js](../web/js/core.js)) solo se usan voces del propio dispositivo. Si no hay ninguna en español, se lee con una voz local de otro idioma y se avisa de cómo instalar la española. Si el banco contrata un servicio de voz con contrato de encargado, puede cambiar ese ajuste.
5. **«Enviarme el enlace al móvil»** necesitará el número de teléfono: hay que informar y limitarlo a esa finalidad.
6. Valorar una **evaluación de impacto** (art. 35 del RGPD) si el registro de comprensión se usa para algo más que como prueba.

## 6. Marcas, nombres y licencias

- **Banco Sabadell:** se nombra solo para decir a quién va dirigida la propuesta, con «demo no oficial · datos inventados» siempre visible. El logo es propio y genérico, y no se copian ni el logo ni la marca. Es correcto. Para presentarlo como producto del banco hará falta su permiso.
- **NaviLens:** es una marca y un software de pago de Neosistec. Nombrarla está bien. Para usar sus códigos de verdad hace falta una licencia.
- **Libre Franklin:** licencia OFL, con su texto en `web/vendor/fonts/OFL.txt`. Correcto.
- **qrcode-generator:** licencia MIT, y el aviso de copyright se mantiene en `web/vendor/qrcode.js`. Correcto.
- **axe-core** (MPL-2.0): solo se usa en las pruebas y no se distribuye con la app.
- **El repositorio no tiene archivo `LICENSE`.** No es un incumplimiento, pero significa que nadie más puede reutilizar el código legalmente. Si se quiere abrir para el jurado o para el banco, hay que elegir una licencia.

## Lista de arreglos, por prioridad

| # | Arreglo | Quién | Esfuerzo |
|---|---|---|---|
| 1 | ~~Poner la TAE junto al TIN en la pantalla de importe~~ Hecho | Middleware | Una línea |
| 2 | ~~Generar y enseñar la INE (SECCI) antes de firmar~~ Hecho | Middleware, con datos del banco | Medio |
| 3 | ~~Página «Accesibilidad» con la declaración y un contacto~~ Hecho (contacto ficticio) | Middleware | Bajo |
| 4 | ~~Usar solo voces del dispositivo~~ Hecho | Middleware | Bajo |
| 5 | ~~Función «Desistir del préstamo» con acuse de recibo~~ Hecho en la demo; el banco lo tramita | Middleware y banco | Medio |
| 6 | Aviso de privacidad y contrato de encargado | Banco | Legal |
| 7 | Esperar la evaluación de solvencia antes de firmar | Banco | Integración |
| 8 | Elegir una licencia para el repositorio | Equipo | Bajo |

## Fuentes consultadas sobre el estado de las normas

- [Finreg360: el Gobierno aprueba el anteproyecto de ley de contratos de crédito al consumo](https://finreg360.com/alerta/el-gobierno-aprueba-el-anteproyecto-de-ley-y-el-borrador-de-real-decreto-de-contratos-de-credito-al-consumo/)
- [CMS: la reforma del régimen jurídico del crédito al consumo en España](https://cms.law/es/esp/publication/la-reforma-del-regimen-juridico-del-credito-al-consumo-en-espana)
- [RSM: anteproyecto de Ley de Contratos de Crédito al Consumo](https://www.rsm.global/spain/es/insights/anteproyecto-ley-contratos-credito-consumo)
- [OCU: retraso de España en la norma del botón de desistimiento](https://www.ocu.org/organizacion/prensa/notas-de-prensa/2026/normabotondesistimiento190626)
- [Auris Legal: análisis de la Directiva (UE) 2023/2673](https://auris.legal/en/la-nueva-funcion-de-desistimiento-en-linea-analisis-doctrinal-de-la-directiva-ue-2023-2673/)

Antes de producción hay que confirmar en el BOE y en EUR-Lex el estado de la nueva ley de crédito al consumo y de la incorporación de la Directiva 2023/2673. Las fuentes de arriba no son oficiales.
