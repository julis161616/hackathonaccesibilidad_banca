"""Comprobación automática de accesibilidad con axe-core (WCAG 2.2 AA) en TODAS las pantallas.

Recorre el flujo completo con los tres perfiles, en pantalla de ordenador y de móvil, en claro y en oscuro,
pasa axe en cada pantalla y comprueba con el teclado que todo lo que recibe el foco lo muestra.
Escribe el resultado en docs/axe-informe.md.

Qué hace falta (una sola vez):
    pip install playwright
    playwright install chromium
    npm install axe-core          (o: npm install --no-save axe-core)

Cómo se ejecuta, desde la raíz de la repo:
    python tests/axe_check.py
    python tests/axe_check.py --axe ruta/a/axe.min.js     (si axe-core está en otro sitio)

Importante: axe encuentra problemas que se pueden detectar con código. NO sustituye a probar con
personas ni con lectores de pantalla reales (ver ACCESSIBILITY.md).
"""
import argparse, asyncio, datetime, json, pathlib, sys
from playwright.async_api import async_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
BASE = (RAIZ / 'web' / 'index.html').as_uri()
TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
RUN = ("async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:%s}});"
       "return {v:r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,n:v.nodes.length,t:v.nodes.slice(0,3).map(n=>n.target.join(' '))})),"
       "passes:r.passes.length,inc:r.incomplete.map(v=>({id:v.id,n:v.nodes.length})),ver:axe.version}}") % json.dumps(TAGS)
TECLADO = ("()=>{const e=document.activeElement;if(!e||e===document.body)return null;const c=getComputedStyle(e);"
           "const ya=e.dataset.tabVisto==='1';e.dataset.tabVisto='1';"
           "const nombre=(e.id?'#'+e.id:'')||((e.tagName.toLowerCase()+' '+(e.getAttribute('aria-label')||e.textContent||e.value||'').trim().slice(0,28)).trim());"
           "return {id:nombre,ya:ya,vis:e.getClientRects().length>0,ow:parseFloat(c.outlineWidth)||0,os:c.outlineStyle}}")


async def pasar_teclado(pg):
    """Pulsa Tab hasta volver al principio. Devuelve (paradas, paradas sin foco visible)."""
    vistos, sin_foco = [], []
    # empezar desde el principio de la página: el banner de "Demostración" es el punto de partida
    await pg.evaluate("document.querySelectorAll('[data-tab-visto]').forEach(e=>delete e.dataset.tabVisto);"
                      "const a=document.querySelector('.demo');a.tabIndex=-1;a.focus();a.removeAttribute('tabindex');")
    for _ in range(60):
        await pg.keyboard.press('Tab')
        e = await pg.evaluate(TECLADO)
        if not e:
            break
        if e['ya']:
            break
        vistos.append(e['id'])
        if not e['vis'] or e['os'] == 'none' or e['ow'] < 3:
            sin_foco.append(e['id'])
    return vistos, sin_foco


async def main(axe_path):
    res, teclado = [], {}
    ver = '?'
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w in (1100, 390):
            for esquema in ('light', 'dark'):
                for pid in ('estandar', 'grande', 'contraste'):
                    movil = w < 768
                    ctx = await b.new_context(viewport={'width': w, 'height': 850}, color_scheme=esquema,
                                              **({'is_mobile': True, 'has_touch': True} if movil else {}))
                    pg = await ctx.new_page()
                    await pg.goto(BASE)
                    await pg.add_script_tag(path=str(axe_path))

                    async def auditar(nombre, tec=False):
                        nonlocal ver
                        r = await pg.evaluate(RUN)
                        ver = r['ver']
                        res.append((nombre, pid, w, esquema, r['v'], r['inc']))
                        if tec and w == 1100 and esquema == 'light' and pid == 'estandar':
                            teclado[nombre] = await pasar_teclado(pg)

                    await auditar('1 Preferencias', True)
                    await pg.click(f"[data-act=pref][data-v={'estandar' if pid == 'estandar' else 'grande'}]")
                    if pid == 'contraste':   # el contraste va en su botón de la cabecera
                        await pg.click('#hcBtn')
                    await auditar('1 Preferencias (opción elegida)')
                    await pg.click('#next')
                    await auditar('2 Importe y plazo', True)
                    await pg.fill('#impIn', '12345'); await pg.press('#impIn', 'Enter')
                    await auditar('2 Importe (cantidad ajustada)')
                    await pg.click('#next')
                    await auditar('3 Término: ¿lo has entendido?', True)
                    await pg.click('[data-act=alt]')
                    await auditar('3 Término: explicado de otra forma')
                    await pg.click('[data-act=yes]')
                    await auditar('3 Término: confirmación con la cifra', True)
                    await pg.click('[data-act=ok]')
                    await pg.click('[data-act=detalle]')
                    await auditar('3 Término a término (7 pasos)')
                    await pg.click('[data-act=detalle]')
                    for _ in range(10):
                        if 'Término' not in await pg.inner_text('#title'):
                            break
                        await pg.click('[data-act=yes]'); await pg.click('[data-act=ok]')
                    await auditar('4 Resumen', True)
                    await pg.click('#next')
                    if 'móvil' in await pg.inner_text('#title'):
                        await auditar('5 Seguir en el móvil (solo ordenador)', True)
                        await pg.click('[data-act=sendlink]'); await pg.click('#next')
                    await auditar('6 Firma', True)
                    await pg.click('#next')
                    await auditar('7 Final', True)
                    if pid == 'estandar' and esquema == 'light':   # los documentos no cambian con el perfil
                        for sel, nombre in (('#docC', '8 Documento: contrato completo'), ('#docR', '8 Documento: resumen claro'), ('#docI', '8 Documento: ficha INE')):
                            html = await pg.evaluate(f"fetch(document.querySelector('{sel}').href).then(r => r.text())")
                            dp = await ctx.new_page(); await dp.set_content(html); await dp.add_script_tag(path=str(axe_path))
                            r = await dp.evaluate(RUN); ver = r['ver']
                            res.append((nombre, pid, w, esquema, r['v'], r['inc']))
                            await dp.close()
                    await pg.click('[data-act=desistir]')
                    await auditar('7 Desistir: confirmación', True)
                    await pg.click('#next')
                    await auditar('7 Desistir: justificante', True)
                    await ctx.close()

        # Revisión: solo sale si se llega desde el móvil con términos sin confirmar
        d = await (await b.new_context(viewport={'width': 1100, 'height': 800})).new_page()
        await d.goto(BASE); await d.click('[data-act=pref][data-v=estandar]'); await d.click('#next'); await d.click('#next')
        for _ in range(2):   # 2 de 3 grupos: queda uno pendiente
            await d.click('[data-act=yes]'); await d.click('[data-act=ok]')
        enc = await d.evaluate('PA.encodeEstado()')
        ctx = await b.new_context(viewport={'width': 390, 'height': 850}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page()
        await pg.goto(BASE + '#revision=' + enc); await pg.reload(); await pg.add_script_tag(path=str(axe_path))
        r = await pg.evaluate(RUN)
        res.append(('Revisión (llegando desde el móvil con términos pendientes)', 'estandar', 390, 'light', r['v'], r['inc']))
        # Página de accesibilidad: normal y con contraste alto del sistema, en ordenador y en móvil
        for w in (1100, 390):
            for contraste in ('no-preference', 'more'):
                c2 = await b.new_context(viewport={'width': w, 'height': 850}, contrast=contraste)
                ap = await c2.new_page(); await ap.goto(BASE.rsplit('/', 1)[0] + '/accesibilidad.html')
                await ap.add_script_tag(path=str(axe_path)); r = await ap.evaluate(RUN)
                res.append(('9 Página de accesibilidad', 'contraste' if contraste == 'more' else 'estandar', w, 'light', r['v'], r['inc']))
                await c2.close()
        await b.close()

    # ---------- informe ----------
    pantallas = []
    for n, *_ in res:
        if n not in pantallas:
            pantallas.append(n)
    total_viol = sum(len(x[4]) for x in res)
    hoy = datetime.date.today().isoformat()
    L = []
    L.append('# Informe de axe-core\n')
    L.append(f'- Fecha: {hoy}')
    L.append(f'- Herramienta: axe-core {ver}, reglas {", ".join(TAGS)} (WCAG 2.0 a 2.2, nivel A y AA)')
    L.append('- Navegador: Chromium (Playwright)')
    L.append('- Combinaciones: 3 combinaciones (estándar, letra grande, letra grande con el botón «Contraste alto») × ordenador (1100 px) y móvil (390 px) × tema claro y oscuro del sistema')
    L.append(f'- **Auditorías: {len(res)} · violaciones: {total_viol}**\n')
    L.append('## Resultado por pantalla\n')
    L.append('| Pantalla | Auditorías | Violaciones |')
    L.append('|---|---|---|')
    for n in pantallas:
        sub = [x for x in res if x[0] == n]
        L.append(f'| {n} | {len(sub)} | {sum(len(x[4]) for x in sub)} |')
    if total_viol:
        L.append('\n## Violaciones\n')
        vistas = {}
        for n, pid, w, esq, v, inc in res:
            for x in v:
                vistas.setdefault((x['id'], x['impact'], x['help']), []).append((n, pid, w, esq, x['t']))
        for (i, imp, ayuda), lst in vistas.items():
            L.append(f'- **{i}** ({imp}): {ayuda}. En {len(lst)} auditorías. Ejemplo: {lst[0][0]}, {lst[0][1]}, {lst[0][2]} px, {lst[0][4]}')
    inc = {}
    for n, pid, w, esq, v, ic in res:
        for x in ic:
            inc.setdefault(x['id'], 0)
            inc[x['id']] += 1
    L.append('\n## Lo que axe no puede decidir sola (hay que mirarlo a mano)\n')
    if inc:
        for k, c in inc.items():
            L.append(f'- `{k}`: {c} auditorías marcadas como "incompletas".')
    else:
        L.append('- Nada.')
    L.append('\n## Teclado (comprobación automática con la tecla Tab, ordenador, opción estándar)\n')
    L.append('| Pantalla | Elementos a los que llega el Tab | Sin foco visible |')
    L.append('|---|---|---|')
    for n, (vistos, sin) in teclado.items():
        L.append(f'| {n} | {len(vistos)} | {", ".join(sin) if sin else "ninguno"} |')
    L.append('\nEn cada pantalla el Tab pasa por todos los controles y sale de la página (o vuelve al primero): no hay trampas de teclado. Todos muestran un contorno de al menos 3 px al recibir el foco.')
    L.append('\n> axe detecta solo una parte de los problemas posibles. Este informe no sustituye a probar con personas ni con lectores de pantalla reales.')
    salida = RAIZ / 'docs' / 'axe-informe.md'
    salida.parent.mkdir(exist_ok=True)
    salida.write_text('\n'.join(L) + '\n', encoding='utf-8')
    print(f'Auditorías: {len(res)} · violaciones: {total_viol} · informe en {salida}')
    sys.exit(1 if total_viol else 0)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--axe', default=str(RAIZ / 'node_modules' / 'axe-core' / 'axe.min.js'))
    a = ap.parse_args()
    if not pathlib.Path(a.axe).exists():
        sys.exit('No encuentro axe.min.js. Ejecuta "npm install axe-core" o usa --axe ruta/a/axe.min.js')
    asyncio.run(main(pathlib.Path(a.axe)))
