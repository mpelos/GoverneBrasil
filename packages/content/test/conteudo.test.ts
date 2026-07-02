import { describe, expect, it } from 'vitest';
import { validarConteudo } from '@governe/engine';
import { conteudo } from '../src/index';

describe('gate de evidência (RQ-P5) e integridade do conteúdo', () => {
  it('conteúdo passa no validador sem nenhum problema', () => {
    const problemas = validarConteudo(conteudo);
    expect(problemas, JSON.stringify(problemas, null, 2)).toEqual([]);
  });

  it('pesos dos segmentos somam 1', () => {
    const soma = conteudo.segmentos.reduce((acc, s) => acc + s.peso, 0);
    expect(soma).toBeCloseTo(1, 5);
  });

  it('catálogo tem simetria de espectro (princípio 5.2)', () => {
    const esq = conteudo.decisoes.filter((d) => d.espectroTese === 'esquerda').length;
    const dir = conteudo.decisoes.filter((d) => d.espectroTese === 'direita').length;
    expect(esq).toBe(dir);
  });

  it('teses polêmicas têm precedentes de matizes distintos (RQ-P6)', () => {
    // Amostra do requisito: congelamento de preços cita casos de centro, direita e esquerda.
    const congelamento = conteudo.decisoes.find((d) => d.id === 'congelamento_precos')!;
    const ids = new Set(congelamento.consequencias.flatMap((c) => c.precedentes));
    const matizes = new Set(conteudo.precedentes.filter((p) => ids.has(p.id)).map((p) => p.matiz));
    expect(matizes.size).toBeGreaterThanOrEqual(3);
  });

  it('todo arquétipo tem promessas executáveis no catálogo', () => {
    const decisaoIds = new Set(conteudo.decisoes.map((d) => d.id));
    for (const a of conteudo.arquetipos) {
      expect(a.promessas.length).toBeGreaterThanOrEqual(2);
      for (const p of a.promessas) expect(decisaoIds.has(p)).toBe(true);
    }
  });
});
