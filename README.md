<!--
  ANTES DE SUBIR: busca y sustituye en este archivo
    julis161616/hackathonaccesibilidad_banca   →  tu usuario de GitHub y el nombre real del repositorio
    USUARIO_1, USUARIO_2 ...        →  los usuarios de GitHub de cada persona del equipo
-->

<p align="center">
  <img src="assets/hero.svg" alt="Préstamo accesible. Reto Banca con NaviLens. Contratar un préstamo sin pedir ayuda, entendiendo cada paso. Una propuesta para Banco Sabadell." width="100%">
</p>

<p align="center">
  <img alt="Hackathon de Tecnologías Accesibles e Inclusivas" src="https://img.shields.io/badge/Hackathon-Accesibilidad%20e%20inclusi%C3%B3n-0b3d91?style=for-the-badge">
  <img alt="Reto Banca con NaviLens" src="https://img.shields.io/badge/Reto-Banca%20%C2%B7%20NaviLens-ffe600?style=for-the-badge&labelColor=000000">
  <img alt="Datos inventados, banco ficticio" src="https://img.shields.io/badge/Demo-banco%20ficticio-555555?style=for-the-badge">
</p>

> **Que una persona con baja visión o ciega pueda contratar un préstamo de principio a fin, ella sola, entendiendo lo que firma y sintiéndose segura.**

---

## 🎯 Por qué esta propuesta, y por qué para Banco Sabadell

<p align="center">
  <img src="assets/contexto.svg" alt="Línea de tiempo. 28 de junio de 2025: la Ley 11/2023 obliga a que los contratos bancarios no superen el nivel B2. Banco Sabadell: primera entidad en desplegar códigos NaviLens en oficinas y cajeros accesibles. 20 de noviembre de 2026: la Directiva 2023/2225 de crédito al consumo es aplicable y la ley española está en trámite. Este proyecto: contratar un préstamo sin ayuda, de la web al móvil, con NaviLens." width="100%">
</p>

Poder **abrir la puerta** de un canal digital (que funcione el lector de pantalla, que se vean los contrastes) no basta: hace falta que la persona pueda **cruzarla sola**, entendiendo lo que hace y decidiendo por sí misma. Eso es la inclusividad, y ahí todavía falla la contratación de productos financieros.

Cuando el proceso no está bien diseñado, la persona con discapacidad visual acaba:

- necesitando que alguien se siente a su lado,
- firmando sin entender del todo lo que firma, o
- abandonando porque no se fía.

Y pierde autonomía sobre sus propias decisiones financieras.

**Banco Sabadell ya dio el primer paso:** fue la primera entidad en desplegar códigos NaviLens en sus oficinas y cajeros accesibles, para que sus clientes con discapacidad visual se muevan con más autonomía. Nuestra propuesta es el **siguiente tramo del mismo camino**: que esa autonomía no se acabe en la puerta de la oficina y llegue hasta la firma de un contrato desde el móvil o el ordenador.

Además, el marco normativo empuja en esa dirección (ver [Fuentes](#-fuentes)): la Ley 11/2023 ya exige que los contratos y la documentación bancaria no superen el nivel B2, y la nueva directiva europea de crédito al consumo ya es aplicable.

---

## 💡 La idea

Un **middleware** se coloca entre el banco y la persona: toma el proceso de contratación del banco y lo presenta en un modo accesible: una decisión por pantalla, lenguaje claro, resumen antes del contrato, voz a un botón y un salto fácil del ordenador al móvil con NaviLens.

<p align="center">
  <img src="assets/flujo.svg" alt="Flujo del prototipo: preferencias, importe y plazo, precheck de cada término, resumen, salto al móvil y firma." width="100%">
</p>

La frase que queremos poder decir al final:

> *«Lo he hecho yo. He entendido lo que necesitaba entender. Sé qué he contratado. Sentí seguridad tomando mi decisión.»*

### Flujo del prototipo

1. **Preferencias**: dos opciones (letra grande, modo estándar). El contraste alto no es una opción de aquí: tiene su botón «Contraste alto» en la cabecera, junto a «Aa» y «Voz», para activarlo o quitarlo en cualquier pantalla. Al tocar una, la pantalla cambia al instante para ver cómo queda, y la persona pulsa **Empezar** cuando quiere. No se pregunta por ninguna discapacidad.
2. **Importe y plazo** (préstamo personal): la persona escribe la cantidad (de 1.000 a 20.000 €, de 100 en 100; si escribe otra, se ajusta y se le dice) o usa los botones +/− de 500 €. Plazos de 24 a 72 meses. **La cuota se queda fija en pantalla** mientras se elige, y se actualiza al momento. La voz se para en cuanto la persona cambia algo y nunca habla sola.
3. **Contrato con precheck de doble confirmación**: por cada término obligatorio, primero "¿Lo has entendido?" (Sí / Léemelo otra vez / Explícamelo de otra forma) y después "Confirmas que pagarás 191,57 € al mes". Los 7 términos obligatorios (cuota, número de cuotas, coste total, TAE, interés de demora, desistimiento y reembolso anticipado) se confirman en **3 grupos**: lo que pagas, si te retrasas y tus derechos. Con 7 confirmaciones dobles eran 14 pulsaciones y cansaban. Quien prefiera ir despacio pulsa «Prefiero verlo término a término» y salen los 7 por separado; el contrato completo tiene siempre las 7 cláusulas. Al confirmar el último se pasa directamente al resumen. Solo aparece una pantalla de **revisión** si falta algún término por confirmar (por ejemplo, al llegar desde el móvil con la solicitud a medias); no se puede firmar con ninguno pendiente.
4. **Resumen en lenguaje claro**, con una barra que separa lo que devuelves en **lo que te prestan (8.000 €) y los intereses (1.195,36 €)** la **ficha INE** (Información normalizada europea) para abrir antes de firmar y el aviso de que el documento legal es el contrato original.
5. **Continuar en el móvil** (solo en ordenador): tres pasos escritos (abrir NaviLens, apuntar sin enfocar, NaviLens lo lee y abre la firma), un único código (en la demo, un QR normal; en la versión real, NaviLens), "Enviarme el enlace al móvil" para quien no pueda escanear, y el botón "Terminar en este ordenador".
6. **Firma** con código de un solo uso y pantalla final "Lo has hecho tú", con el contrato completo, el resumen claro y la ficha INE para abrir, el registro de confirmaciones y el botón **"Desistir del préstamo"** (confirmación y justificante, como pide la Directiva 2023/2673).

Para simplificar, el prototipo ya no tiene pantalla de catálogo de préstamos: empieza directamente con el préstamo personal. Los otros dos productos siguen en `js/core.js` por si se quiere volver a ofrecerlos.

**Modo demo** (solo con `#demo` al final de la URL; no aparece en la pantalla): muestra al final cuánto se ha tardado, para la demo (4 minutos de presentación y 1 minuto en el que el jurado prueba la demo escaneando el QR).

### Decisiones de accesibilidad

- Letra grande por defecto, respetando el tamaño de letra del navegador.
- Contraste alto si el sistema lo pide (`prefers-contrast: more`), o en cualquier momento con el botón "Contraste alto" de la cabecera, junto a "Aa" y "Voz". "Aa" y contraste se cambian por separado: uno no quita el otro.
- "Paso X de Y" dentro del título de cada pantalla, para que lo lea el lector de pantalla.
- Botones "Atrás" y "Escuchar" siempre en el mismo sitio.
- El botón "Escuchar" está en todas las opciones y en todas las pantallas. La voz solo suena al pulsarlo (nunca sola), se para en cuanto la persona toca algo y, una vez pedida, también lee "Léemelo otra vez" y "Explícamelo de otra forma".
- Nada depende de ver la pantalla: el salto al móvil ofrece un único código NaviLens y, para quien no pueda escanear, "Enviarme el enlace al móvil".
- Qué se ha comprobado de verdad y qué falta: [`ACCESSIBILITY.md`](ACCESSIBILITY.md) y el informe automático [`docs/axe-informe.md`](docs/axe-informe.md).
- Las animaciones de este README respetan `prefers-reduced-motion`.

---

## 🚀 Probarlo

```
web/                     La web (aquí se trabaja)
  index.html             Estructura de la página
  css/theme.css          Colores de marca, tipografía, bordes
  css/app.css            Diseño y componentes
  js/logica.js           Cálculo del préstamo y reglas del precheck (sin pantalla, con pruebas)
  js/core.js             Datos, estado y enlace del salto al móvil
  js/perfiles.js         Perfiles de usuario (letra, voz, ...)
  js/terminos.js         Términos legales del precheck
  js/pantallas.js        Contenido de cada pantalla
  js/app.js              Navegación, eventos, voz y arranque
  vendor/qrcode.js       Librería del QR (MIT), guardada en la repo
tests/                   Pruebas de la lógica (npm test) y de accesibilidad con axe (tests/axe_check.py)
docs/axe-informe.md      Último informe de axe: 127 pantallas, 0 violaciones
ACCESSIBILITY.md         Qué se ha comprobado, qué no y cómo repetirlo
docs/auditoria-legal.md  Revisión legal (España): qué cumple y qué falta para producción
web/accesibilidad.html   Información de accesibilidad del servicio (Ley 11/2023)
prototipo/               Versión v4 en un solo archivo (referencia, no se toca)
assets/                  Animaciones (SVG) de este README
```

Abre `web/index.html` en el navegador (doble clic). No hace falta instalar nada. Con `#demo` en la URL se muestra al final el tiempo que se ha tardado. El QR del salto al móvil lleva en la dirección el préstamo elegido y los términos ya confirmados (simulación: en producción la sesión vive en el middleware y el enlace solo lleva un identificador de corta duración). 

> Todos los datos de la demo son inventados. No es un banco real ni un contrato real.

### 🧪 Pruebas

La lógica del precheck (no se puede firmar sin confirmar cada término) y el cálculo del préstamo tienen pruebas automáticas. Hace falta Node.js:

```
npm install
npm test
```

La comprobación de accesibilidad (axe-core) recorre el flujo completo con las tres opciones, en ordenador y móvil, en claro y oscuro, y comprueba el teclado:

```
npm install
pip install playwright
playwright install chromium
python tests/axe_check.py
```

El resultado se guarda en `docs/axe-informe.md`. Lee `ACCESSIBILITY.md` para saber qué cubre y qué no.

### 👥 Quién toca qué

| Quién | Archivos | Para qué |
|---|---|---|
| Diseño | `css/theme.css`, `css/app.css`, `index.html` | Aspecto, logo, tamaños, contraste |
| Funcionalidades por usuario | `js/perfiles.js`, `js/terminos.js` | Perfiles, textos, ajustes por usuario |
| Compartidos (avisad antes) | `js/pantallas.js`, `js/app.js` | Pantallas y lógica |

Si cada uno se queda en su zona casi nunca habrá conflictos al hacer `git pull`.

### ➕ Añadir un perfil de usuario

Abre `web/js/perfiles.js`. Allí hay una lista de perfiles y los pasos para añadir uno nuevo. Los perfiles se nombran por el uso ("Letra grande"), nunca por la discapacidad.

### 🎨 Tema y marca

Los colores salen de `web/css/theme.css`. Ahora lleva un estilo bancario neutro con "Banco Ejemplo". Si la organización facilita la guía de marca de un banco y confirma que se puede usar en la propuesta, se cambian los valores allí (y el logo de la cabecera de `web/index.html`). Comprobad el contraste después de cambiar colores. El modo de contraste alto no depende del tema.

---

## 👥 Equipo

Los contribuidores se leen **automáticamente** del historial de GitHub: cada persona que haga *commits* aparecerá aquí con su foto.

<p align="center">
  <a href="https://github.com/julis161616/hackathonaccesibilidad_banca/graphs/contributors">
    <img src="https://contrib.rocks/image?repo=julis161616/hackathonaccesibilidad_banca" alt="Foto de cada contribuidor del proyecto" />
  </a>
</p>

> El servicio de avatares solo funciona con repositorios **públicos**. Si el repositorio es privado, usad la tabla de abajo.

### Quién hace qué

<table align="center">
  <tr>
    <td align="center" width="170">
      <a href="https://github.com/USUARIO_1">
        <img src="https://github.com/USUARIO_1.png?size=120" width="110" alt="Foto de perfil de USUARIO_1"><br>
        <sub><b>Nombre 1</b></sub>
      </a><br>
      <sub>Diseño web</sub>
    </td>
    <td align="center" width="170">
      <a href="https://github.com/USUARIO_2">
        <img src="https://github.com/USUARIO_2.png?size=120" width="110" alt="Foto de perfil de USUARIO_2"><br>
        <sub><b>Nombre 2</b></sub>
      </a><br>
      <sub>Funcionalidades por perfil de usuario</sub>
    </td>
    <td align="center" width="170">
      <a href="https://github.com/USUARIO_3">
        <img src="https://github.com/USUARIO_3.png?size=120" width="110" alt="Foto de perfil de USUARIO_3"><br>
        <sub><b>Nombre 3</b></sub>
      </a><br>
      <sub>Rol</sub>
    </td>
    <td align="center" width="170">
      <a href="https://github.com/USUARIO_4">
        <img src="https://github.com/USUARIO_4.png?size=120" width="110" alt="Foto de perfil de USUARIO_4"><br>
        <sub><b>Nombre 4</b></sub>
      </a><br>
      <sub>Rol</sub>
    </td>
  </tr>
</table>

---

## ✅ Pendiente

- [ ] Preguntar a NaviLens si un código puede llevar un enlace distinto por sesión (o si son fijos)
- [ ] Comprobar que el QR se dibuja (la librería está en `web/vendor/`, no necesita internet)
- [ ] Probar con lector de pantalla real (VoiceOver, TalkBack, NVDA)
- [ ] Probar con una persona con baja visión o ciega
- [ ] Definir los perfiles de usuario (baja visión / ciego) y sus diferencias
- [ ] Confirmar criterios de evaluación, formato de entrega y duración del pitch
- [ ] Pedir la guía de marca del banco y su permiso de uso
- [ ] Preparar el pitch y el guion de la demo

## 🤝 Cómo trabajamos

- Una rama por persona (`diseno`, `funcionalidades`...) y *pull request* a `main`.
- Repartid archivos para no pisaros: diseño en `theme.css` y estilos; funcionalidades en el JavaScript.
- Commits pequeños y con mensaje claro.

## 📚 Fuentes

- [La accesibilidad, otro de los conceptos que llegan a los servicios financieros](https://finreg360.com/la-accesibilidad-otro-de-los-conceptos-que-llegan-a-los-servicios-financieros/) (finReg360): entrada en vigor de la Ley 11/2023 y requisito de nivel B2.
- [Banco Sabadell, primera entidad en incorporar los códigos NaviLens para unas oficinas accesibles](https://alicanteplaza.es/alicanteplaza/tierra-de-empresas-alicante/banco-sabadell-primera-entidad-en-incorporar-los-codigos-navilens-para-unas-oficinas-accesibles) (Alicante Plaza).
- [Bruselas da dos meses a España para adaptar el crédito al consumo](https://www.economistjurist.es/?p=255650) (Economist & Jurist): aplicación de la Directiva (UE) 2023/2225 desde el 20 de noviembre de 2026 y estado de la transposición en España. **Comprobar el estado actual antes del pitch.**
