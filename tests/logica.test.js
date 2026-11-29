import { describe, it, expect } from 'vitest';
import L from '../web/js/logica.js';

describe('cálculo del préstamo', () => {
  it('8.000 € a 48 meses al 7 %', () => {
    const k = L.calc(8000, 7, 48);
    expect(k.c).toBe(191.57);
    expect(k.tot).toBe(9195.36);
    expect(k.int).toBe(1195.36);
    expect(k.tae).toBeCloseTo(7.23, 2);
  });
  it('6.000 € a 48 meses al 7 %', () => {
    expect(L.calc(6000, 7, 48).c).toBe(143.68);
  });
  it('el interés de demora es el tipo más 2 puntos', () => {
    expect(L.calc(8000, 7, 48).dem).toBe(9);
  });
});

describe('cuadro de amortización', () => {
  it('8.000 € a 48 meses: 48 cuotas iguales que suman el total y dejan la deuda a cero', () => {
    const k = L.calc(8000, 7, 48), f = L.cuadro(8000, 7, 48);
    const suma = (campo) => Math.round(f.reduce((a, x) => a + x[campo] * 100, 0)) / 100;
    expect(f).toHaveLength(48);
    expect(f.every(x => x.cuota === 191.57)).toBe(true);
    expect(suma('cuota')).toBe(k.tot);
    expect(suma('interes')).toBe(k.int);
    expect(suma('capital')).toBe(8000);
    expect(f[47].pendiente).toBe(0);
  });
  it('el primer mes los intereses son el 7 % anual de lo que se debe', () => {
    expect(L.cuadro(8000, 7, 48)[0].interes).toBe(46.67);
  });
  it('cuadra con otros importes y plazos', () => {
    [[1000,7,24],[20000,6.5,72],[12300,6,36]].forEach(([c,t,n]) => {
      const f = L.cuadro(c, t, n);
      expect(f[n - 1].pendiente).toBe(0);
      expect(f.every(x => x.capital > 0 && x.interes >= 0)).toBe(true);
    });
  });
});

describe('de cada 100 € que se devuelven', () => {
  it('8.000 € a 48 meses al 7 %: 13 son intereses y 87 el préstamo', () => {
    const k = L.calc(8000, 7, 48);
    expect(L.repartoCada100(k.tot, k.int)).toEqual({ intereses: 13, capital: 87 });
  });
  it('siempre suma 100', () => {
    [[1000,7,24],[20000,6.5,72],[12300,6,36]].forEach(([c,t,n]) => {
      const k = L.calc(c, t, n), r = L.repartoCada100(k.tot, k.int);
      expect(r.intereses + r.capital).toBe(100);
    });
  });
});

describe('precheck con doble confirmación', () => {
  const ids = ['cuota', 'total'];
  it('no se puede firmar al empezar', () => {
    expect(L.puedeFirmar(L.nuevoEstado(ids), ids)).toBe(false);
  });
  it('no se puede firmar sin términos', () => {
    expect(L.puedeFirmar({}, [])).toBe(false);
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
  it('entendido pero sin confirmar no basta para firmar', () => {
    const st = L.nuevoEstado(ids);
    ids.forEach(id => L.entender(st, id));
    expect(L.puedeFirmar(st, ids)).toBe(false);
  });
  it('al cambiar las cifras, lo confirmado con las cifras viejas vuelve a pendiente', () => {
    const st = L.nuevoEstado(ids), firmas = {};
    ids.forEach(id => { L.entender(st, id); L.confirmar(st, id); });
    firmas.cuota = 'Confirmas que pagarás 191,57 € al mes.';
    firmas.total = 'Confirmas una TAE del 7,23 %.';
    const cambiados = L.revalidar(st, firmas, {
      cuota: 'Confirmas que pagarás 478,92 € al mes.',   // otra cantidad: hay que volver a confirmar
      total: 'Confirmas una TAE del 7,23 %.'             // no cambia: sigue confirmado
    });
    expect(cambiados).toEqual(['cuota']);
    expect(st.cuota).toBe('pendiente');
    expect(st.total).toBe('confirmado');
    expect(L.puedeFirmar(st, ids)).toBe(false);
  });
  it('sin cambios en las cifras no se pierde ninguna confirmación', () => {
    const st = L.nuevoEstado(ids), firmas = { cuota: 'A', total: 'B' };
    ids.forEach(id => { L.entender(st, id); L.confirmar(st, id); });
    expect(L.revalidar(st, firmas, { cuota: 'A', total: 'B' })).toEqual([]);
    expect(L.puedeFirmar(st, ids)).toBe(true);
  });
  it('volver atrás deja el término pendiente', () => {
    const st = L.nuevoEstado(ids);
    ids.forEach(id => { L.entender(st, id); L.confirmar(st, id); });
    L.volver(st, 'total');
    expect(L.puedeFirmar(st, ids)).toBe(false);
  });
});
