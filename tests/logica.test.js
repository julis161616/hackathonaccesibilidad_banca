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
  it('volver atrás deja el término pendiente', () => {
    const st = L.nuevoEstado(ids);
    ids.forEach(id => { L.entender(st, id); L.confirmar(st, id); });
    L.volver(st, 'total');
    expect(L.puedeFirmar(st, ids)).toBe(false);
  });
});
