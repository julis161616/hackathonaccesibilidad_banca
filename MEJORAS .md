# Mejoras para `hackathonaccesibilidad_banca`

Revisión del código de `web/` (28 de noviembre de 2026). Ordenada por prioridad para llegar a la entrega del **lunes 30 a las 13:00**.

> **Decisión:** no migramos a otro framework. El código está bien organizado; rinde más corregir lo de abajo, sacar la lógica del precheck a un archivo propio y añadir pruebas.

Los fragmentos de código siguen el estilo actual del proyecto (ES5, `var`, sin compilación), así que la web sigue funcionando con doble clic en `index.html`. El módulo `logica.js` está probado; el resto se ha revisado leyendo el código, pero hay que probarlo en el navegador al aplicarlo.

## Índice

1. [Nuestro código clave](#1-nuestro-código-clave)
2. [Prioridad 1 · antes del lunes](#2-prioridad-1--antes-del-lunes)
3. [Prioridad 2 · accesibilidad](#3-prioridad-2--accesibilidad)
4. [Prioridad 3 · lo que valora quien revisa el código](#4-prioridad-3--lo-que-valora-quien-revisa-el-código)
5. [Checklist](#5-checklist)

---

## 1. Nuestro código clave

La idea entera del proyecto está en dos piezas.

**Cada término legal tiene tres capas** (`web/js/terminos.js`):

| Campo | Qué es | Ejemplo (coste total) |
|---|---|---|
| `cl` | Texto del contrato. No se toca: es el que vale legalmente | "El importe total adeudado, con los intereses, es de 9.195,36 euros." |
| `alt` | Explicación en lenguaje claro, escrita y revisada por personas | "Pides 8.000 € y devolverás 9.195,36 €. La diferencia, 1.195,36 €, son los intereses." |
| `ac` | Segunda confirmación, con la cifra exacta | "Confirmas que devolverás 9.195,36 € en total." |

**Y una regla:** cada término pasa por **pendiente → entendido → confirmado**, y no se puede firmar hasta que todos estén confirmados.

- **Versión sencilla:** "No simplificamos el contrato: lo dividimos. Cada término importante se dice como es, se explica de otra forma si hace falta y se confirma con su cifra. Sin todo confirmado, no se firma."
- **Versión técnica:** "Los términos son datos y el precheck es una máquina de estados por término, con una condición de firma que se comprueba con pruebas automáticas."

Hoy esa regla está repartida entre los manejadores de clic de `app.js` (`yes`, `ok`, `volver`) y `pantallas.js:95`. La mejora 4.1 la reúne en un solo archivo.

---

## 2. Prioridad 1 · antes del lunes

### 2.1 El salto al móvil confirma todo sin que la persona confirme nada

**Dónde:** `web/js/app.js:283-286` y `web/js/pantallas.js:33`.

**Problema:** al abrir la web con `#revision`, todos los términos se marcan como confirmados y se pierden el préstamo, el importe y el plazo elegidos (el móvil vuelve a 8.000 € y préstamo personal). En un proyecto sobre consentimiento informado, es lo primero que señalaría un revisor.

**Solución:** el QR lleva el estado en el enlace y el móvil solo marca como confirmados los términos que vienen en él, después de validar cada dato.

En `web/js/core.js`, añadir:

```js
/* Estado para el salto al móvil. SIMULACIÓN: en producción la sesión vive en el
   middleware y el enlace solo lleva un identificador firmado y de corta duración. */
PA.encodeEstado = function(){
  var S = PA.S, conf = Object.keys(S.st).filter(function(k){ return S.st[k] === 'confirmado'; });
  var d = {p: S.prod.id, i: S.imp, n: S.plazo, d: S.demo ? 1 : 0, c: conf};
  return btoa(JSON.stringify(d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

PA.decodeEstado = function(txt){
  try{
    var d = JSON.parse(atob(txt.replace(/-/g, '+').replace(/_/g, '/')));
    var prod = PA.PRODS.filter(function(p){ return p.id === d.p; })[0];
    if(!prod) return false;
    if(typeof d.i !== 'number' || d.i < 1000 || d.i > 20000 || d.i % 500 !== 0) return false;
    if(PA.PLAZOS.indexOf(d.n) < 0 || !Array.isArray(d.c)) return false;
    var S = PA.S;
    S.prod = prod; S.imp = d.i; S.plazo = d.n; S.demo = d.d === 1;
    var validos = PA.terms().map(function(t){ return t.id; });
    d.c.forEach(function(id){ if(validos.indexOf(id) >= 0) S.st[id] = 'confirmado'; });
    return true;
  }catch(e){ return false; }
};
```

En `web/js/pantallas.js`, dentro de `PA.drawQR`, cambiar la línea del enlace:

```js
var url = location.href.split('#')[0] + '#revision=' + PA.encodeEstado();
```

En `web/js/app.js`, sustituir el bloque de arranque de `#revision`:

```js
var m = hash.match(/^#revision=([A-Za-z0-9_-]+)$/);
if(m){
  if(PA.decodeEstado(m[1])){ S.fromMobile = true; S.step = 'revision'; }
  else { msg.textContent = 'El enlace no es válido. Empieza de nuevo.'; }
}
```

Si falta algún término por confirmar, la pantalla de revisión ya lo muestra como pendiente y no deja firmar.

### 2.2 El indicador de foco no tiene contraste suficiente

**Dónde:** `web/css/app.css`, variable `--focus`.

**Problema:** el naranja `#ff8a00` da **2,36:1** sobre blanco y **2,14:1** sobre las tarjetas. WCAG 2.2 AA pide 3:1 para elementos que no son texto (criterio 1.4.11). Quien navega con teclado puede perder dónde está.

**Solución:** usar el azul oscuro de la marca, que da 10:1 sobre blanco. El modo de contraste alto mantiene su cian.

```css
:root{ /* ... */ --focus:#0b3d91; /* ... */ }
```

Si cambiáis los colores de marca en `theme.css`, volved a comprobar este contraste.

### 2.3 El botón "Aa" incumple el criterio 2.5.3 (nombre y etiqueta)

**Dónde:** `web/index.html:17` y `web/js/app.js` (`applyPrefs`).

**Problema:** el texto visible es "Aa", pero el nombre accesible es "Letra grande y voz". Quien usa control por voz dirá "pulsa Aa" y no funcionará, y ese es justo nuestro perfil de discapacidad motora.

**Solución:** que el nombre empiece por el texto visible.

```html
<button id="prefBtn" type="button" class="pbtn" aria-pressed="false"
        aria-label="Aa, letra grande y voz" title="Letra grande y voz">Aa</button>
```

### 2.4 Ampliar la pantalla cambia el recorrido

**Dónde:** `web/js/core.js` (`PA.desktop`) y `web/js/app.js:277`.

**Problema:** "es ordenador" se decide por el ancho de la ventana (768 px). Si una persona con baja visión amplía el navegador al 200 %, la app cree que es un móvil, se salta la pantalla del salto y, si estaba en ella, la manda a firmar.

**Solución:** decidirlo por el tipo de puntero, que no cambia con el zoom, y no volver a pintar la pantalla al redimensionar.

```js
/* core.js */
PA.desktop = function(){ return window.matchMedia('(hover: hover) and (pointer: fine)').matches; };
```

```js
/* app.js: sustituye la línea del evento resize */
window.addEventListener('resize', fitBar);
```

### 2.5 README desactualizado

- Sustituir `TU_USUARIO/prestamo-accesible` y `USUARIO_1…4` por los datos reales, o quitar esa sección.
- Cambiar "la demo de 4:30" por: **4 minutos de presentación y 1 minuto en el que el jurado prueba la demo escaneando el QR**.
- Añadir cómo ejecutar las pruebas (sección 4.2).

---

## 3. Prioridad 2 · accesibilidad

### 3.1 El contraste alto se activa solo por estar en modo oscuro

**Dónde:** `web/js/app.js:169`.

**Problema:** quien usa el modo oscuro no tiene por qué querer amarillo sobre negro. Y no hay forma de elegir el contraste alto a mano, que para baja visión es de lo más útil.

**Solución:** activarlo solo con `prefers-contrast: more` o con un perfil nuevo.

```js
/* perfiles.js: añadir el perfil y su id en PA.PERFILES_ORDEN */
contraste: {id:'contraste', nombre:'Contraste alto',
            desc:'Letras amarillas sobre fondo negro, letra grande y voz',
            large:true, voice:true, hc:true},

/* perfiles.js, dentro de PA.setPerfil */
PA.S.hc = !!p.hc;
```

```js
/* app.js */
function autoTheme(){ document.body.classList.toggle('hc', !!S.hc || mqC.matches); }
try{ mqC.addEventListener('change', autoTheme); }catch(e){}
/* y llamar a autoTheme() al final de applyPrefs() */
```

Añadid también `hc:false` al estado inicial `PA.S` de `core.js`.

### 3.2 Cada cambio de importe se anuncia dos veces

**Dónde:** `web/js/pantallas.js:65` y `:70`. Tanto `#imp` como `#res` tienen `aria-live="polite"`.

**Solución:** quitar `aria-live` del `<output id="imp">`. El resultado (`#res`) ya anuncia la cuota.

### 3.3 "Repítelo" no repite si la voz está sonando

**Dónde:** `web/js/app.js:239`. `speak` interpreta una segunda llamada como "parar".

**Solución:** solo el botón "Escuchar" alterna; "Repítelo" y "Explícamelo" siempre cortan y vuelven a hablar.

```js
function speak(text, alternar){
  if(!synth){ msg.textContent = 'Este navegador no puede leer en voz alta.'; return; }
  try{
    if(alternar && synth.speaking){ synth.cancel(); setListen(false); return; }
    synth.cancel();
    var u = new SpeechSynthesisUtterance(text); u.lang = 'es-ES'; u.rate = 0.95;
    var v = (synth.getVoices() || []).filter(function(x){ return x.lang && x.lang.toLowerCase().indexOf('es') === 0; })[0];
    if(v) u.voice = v; u.onend = u.onerror = function(){ setListen(false); };
    setListen(true); synth.speak(u);
  }catch(e){ msg.textContent = 'No se pudo activar la voz en este navegador.'; setListen(false); }
}
listenB.addEventListener('click', function(){ speak(main.innerText, true); });
```

### 3.4 El QR depende de un servidor externo

**Dónde:** `web/index.html:38`. Si la wifi del evento falla, el QR no se dibuja, y el script no lleva `integrity`.

**Solución:** guardar la librería en el repositorio.

```bash
mkdir -p web/vendor
curl -o web/vendor/qrcode.min.js https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js
```

```html
<script src="vendor/qrcode.min.js"></script>
```

---

## 4. Prioridad 3 · lo que valora quien revisa el código

### 4.1 Sacar la lógica a `web/js/logica.js`

Funciones puras (sin pantalla), probadas con Node. Usa el patrón UMD para funcionar igual en el navegador (doble clic) y en las pruebas.

```js
/* logica.js · cálculo del préstamo y reglas del precheck. Sin DOM: se prueba con Vitest. */
(function(root){
  'use strict';

  /* Sistema francés: cuota constante */
  function calc(C, tin, n){
    var i = tin/1200, f = Math.pow(1+i, n);
    var c = Math.round(C*i*f/(f-1)*100)/100, tot = Math.round(c*n*100)/100;
    return {c:c, tot:tot, int:Math.round((tot-C)*100)/100, tae:(Math.pow(1+i,12)-1)*100, dem:tin+2};
  }

  /* Precheck: pendiente → entendido → confirmado */
  function nuevoEstado(ids){ var st = {}; ids.forEach(function(id){ st[id] = 'pendiente'; }); return st; }
  function entender(st, id){ st[id] = 'entendido'; return st; }
  function confirmar(st, id){
    if(st[id] !== 'entendido') throw new Error('Primero hay que confirmar que se ha entendido: ' + id);
    st[id] = 'confirmado'; return st;
  }
  function volver(st, id){ st[id] = 'pendiente'; return st; }
  function puedeFirmar(st, ids){
    return ids.length > 0 && ids.every(function(id){ return st[id] === 'confirmado'; });
  }

  var L = {calc:calc, nuevoEstado:nuevoEstado, entender:entender, confirmar:confirmar, volver:volver, puedeFirmar:puedeFirmar};
  if(typeof module !== 'undefined' && module.exports) module.exports = L;
  else { root.PA = root.PA || {}; root.PA.logica = L; }
})(this);
```

Para conectarlo:

1. En `index.html`, cargar `js/logica.js` **antes** de `js/core.js`.
2. En `core.js`, `PA.calc` llama a `PA.logica.calc(S.imp, S.prod.tin, S.plazo)` y le añade `tin` y `n`.
3. En `app.js`: `yes` usa `PA.logica.entender(S.st, id)`, `ok` usa `PA.logica.confirmar(S.st, id)` y `volver` usa `PA.logica.volver(S.st, id)`.
4. En `pantallas.js:95`: `canNext: function(){ return PA.logica.puedeFirmar(S.st, PA.terms().map(function(t){ return t.id; })); }`.

`confirmar` lanza un error si el término no se ha entendido antes. Esa es la regla de la doble confirmación escrita en el código.

### 4.2 Pruebas y CI

Crear `package.json` en la raíz:

```json
{
  "name": "prestamo-accesible",
  "private": true,
  "scripts": {
    "test": "vitest run",
    "test:e2e": "playwright test",
    "serve": "http-server web -p 4173 -c-1"
  },
  "devDependencies": {
    "vitest": "latest",
    "@playwright/test": "latest",
    "@axe-core/playwright": "latest",
    "http-server": "latest"
  }
}
```

Ejecutad `npm install` una vez en local para generar el `package-lock.json` y subidlo también (lo necesita el CI). Después, cambiad los `latest` por las versiones que se instalen.

**`tests/logica.test.js`** (pruebas unitarias):

```js
import { describe, it, expect } from 'vitest';
import L from '../web/js/logica.js';

describe('cálculo del préstamo', () => {
  it('8.000 € a 48 meses al 7 %', () => {
    const k = L.calc(8000, 7, 48);
    expect(k.c).toBe(191.57);
    expect(k.tot).toBe(9195.36);
    expect(k.int).toBe(1195.36);
  });
  it('6.000 € a 48 meses al 7 % (ejemplo del pitch)', () => {
    expect(L.calc(6000, 7, 48).c).toBe(143.68);
  });
});

describe('precheck con doble confirmación', () => {
  const ids = ['cuota', 'total'];
  it('no se puede firmar al empezar', () => {
    expect(L.puedeFirmar(L.nuevoEstado(ids), ids)).toBe(false);
  });
  it('no se puede confirmar sin haber entendido antes', () => {
    expect(() => L.confirmar(L.nuevoEstado(ids), 'cuota')).toThrow();
  });
  it('solo se firma con todos los términos confirmados', () => {
    const st = L.nuevoEstado(ids);
    L.entender(st, 'cuota'); L.confirmar(st, 'cuota');
    expect(L.puedeFirmar(st, ids)).toBe(false);
    L.entender(st, 'total'); L.confirmar(st, 'total');
    expect(L.puedeFirmar(st, ids)).toBe(true);
  });
  it('volver atrás deja el término pendiente', () => {
    const st = L.nuevoEstado(ids);
    ids.forEach(id => { L.entender(st, id); L.confirmar(st, id); });
    L.volver(st, 'total');
    expect(L.puedeFirmar(st, ids)).toBe(false);
  });
});
```

**`playwright.config.js`**:

```js
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4173' },
  webServer: { command: 'npm run serve', url: 'http://localhost:4173', reuseExistingServer: true }
});
```

**`e2e/flujo.spec.js`** (recorre el modo rápido y pasa axe en cada pantalla):

```js
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function sinErrores(page) {
  const r = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(r.violations, JSON.stringify(r.violations, null, 2)).toEqual([]);
}

test('se contrata el préstamo de principio a fin sin errores de accesibilidad', async ({ page }) => {
  await page.goto('/#demo');
  await sinErrores(page);
  await page.getByRole('button', { name: /Letra grande y voz/ }).first().click();
  await page.getByRole('button', { name: /Préstamo personal/ }).click();
  await sinErrores(page);
  await page.locator('#next').click();                      // importe y plazo
  for (let i = 0; i < 2; i++) {                             // modo rápido: 2 términos
    await sinErrores(page);
    await page.getByRole('button', { name: 'Sí, lo entiendo' }).click();
    await page.getByRole('button', { name: 'Confirmo' }).click();
  }
  await sinErrores(page);
  await page.locator('#next').click();                      // revisión
  await page.locator('#next').click();                      // resumen
  if (await page.getByRole('heading', { name: /Sigue en tu móvil/ }).isVisible()) {
    await page.locator('#next').click();                    // salto (solo en ordenador)
  }
  await page.locator('#next').click();                      // firmar
  await expect(page.getByRole('heading', { name: /Lo has hecho tú/ })).toBeVisible();
  await sinErrores(page);
});
```

**`.github/workflows/ci.yml`**:

```yaml
name: CI
on: [push, pull_request]
jobs:
  pruebas:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm test
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e
```

Añadid al README la insignia del CI:

```markdown
![CI](https://github.com/julis161616/hackathonaccesibilidad_banca/actions/workflows/ci.yml/badge.svg)
```

Si axe encuentra errores la primera vez, es normal: corregidlos o, si alguno es un falso positivo, documentadlo en `ACCESSIBILITY.md`.

### 4.3 `ACCESSIBILITY.md`

A quien revise accesibilidad le dice más que el propio código. Rellenad **solo lo que hayáis probado de verdad**.

```markdown
# Accesibilidad

Objetivo: WCAG 2.2 nivel AA.

## Cómo lo comprobamos
- Automático: axe en cada pantalla del flujo, en cada push (ver CI).
- Manual: [lectores de pantalla y navegadores probados, con fecha].
- Con personas: [número y perfil de las personas que lo probaron, y qué cambiamos gracias a ellas].

## Decisiones
- No se pregunta por ninguna discapacidad: la persona elige cómo prefiere usar la app.
- Letra grande que respeta el tamaño del navegador; contraste alto por preferencia del sistema o a mano.
- Voz solo al pulsar un botón.
- Una decisión por pantalla y "Paso X de Y" dentro del título.
- Precheck con doble confirmación en cada término legal obligatorio.
- Salto al móvil con código NaviLens, QR y código hablado; se puede terminar en el ordenador.
- Firma con botón y código, sin dibujar ni límite de tiempo.

## Limitaciones conocidas
- Banco, contrato y firma simulados.
- El código NaviLens es un marcador: falta el código real.
- [Lo que no hayáis podido probar.]
```

### 4.4 Limpieza

- **`prototipo/`:** son 452 líneas que duplican la web. Moverlo a `archivo/prototipo-v4/` o borrarlo, para que quede claro cuál es el código bueno.
- **`innerHTML`:** ahora todo se pinta concatenando cadenas. No es un riesgo porque los datos son nuestros, pero cuando vengan de una API real hay que usar `textContent` o escapar los valores. Dejad una nota en el README como siguiente paso.
- **Siguiente paso, después del hackathon:** pasar a módulos ES (`<script type="module">`). Ojo: los módulos no funcionan abriendo el archivo con doble clic (`file://`), necesitan un servidor local como `npm run serve` o Vercel.

---

## 5. Checklist

**Prioridad 1 (antes del lunes)**
- [x] 2.1 Salto al móvil con el estado en el enlace, sin confirmar nada automáticamente
- [x] 2.2 Color de foco `#0b3d91`
- [x] 2.3 `aria-label="Aa, letra grande y voz"`
- [x] 2.4 Detectar ordenador por el puntero, no por el ancho
- [x] 2.5 README actualizado (faltan los usuarios del equipo en la sección Equipo)

**Prioridad 2 (accesibilidad)**
- [x] 3.1 Contraste alto solo por preferencia y como perfil
- [x] 3.2 Quitar `aria-live` de `#imp`
- [x] 3.3 "Repítelo" siempre repite
- [x] 3.4 Librería del QR en `web/vendor/`

**Prioridad 3 (para quien revisa)**
- [x] 4.1 `logica.js` conectado
- [x] 4.2 Pruebas unitarias (`npm test`) y comprobación con axe (`python tests/axe_check.py`, 0 violaciones). Falta el CI
- [x] 4.3 `ACCESSIBILITY.md` hecho con lo comprobado. Faltan las pruebas con personas y lectores de pantalla (están como pendientes)
- [ ] 4.4 `prototipo/` archivado y nota sobre `innerHTML`

**Antes de entregar**
- [ ] Probado con teclado, VoiceOver (iPhone), TalkBack (Android) y NVDA (Windows)
- [ ] Probado al 200 % de zoom
- [ ] El QR se lee desde el fondo de la sala y abre la revisión con los datos correctos
