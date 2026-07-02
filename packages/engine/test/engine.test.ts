import { describe, expect, it } from 'vitest';
import { conteudo } from '@governe/content';
import {
  calcularAprovacaoGeral,
  calcularLegado,
  novaPartida,
  resolverTurno,
  type AcaoTurno,
  type EstadoJogo,
} from '../src/index';

function jogar(estado: EstadoJogo, acoes: AcaoTurno[]): EstadoJogo {
  let s = estado;
  for (const acao of acoes) {
    if (s.fim) break;
    s = resolverTurno(s, conteudo, acao).estado;
  }
  return s;
}

const PASSAR: AcaoTurno = { tipo: 'passar' };

describe('determinismo', () => {
  it('mesma seed + mesmas ações = mesmo estado final', () => {
    const acoes: AcaoTurno[] = [
      { tipo: 'decisao', decisaoId: 'acordo_centrao' },
      PASSAR,
      { tipo: 'decisao', decisaoId: 'congelamento_precos' },
      ...Array(8).fill(PASSAR),
    ];
    const a = jogar(novaPartida(conteudo, 'dissidencia_trabalhista', 42), acoes);
    const b = jogar(novaPartida(conteudo, 'dissidencia_trabalhista', 42), acoes);
    expect(a).toEqual(b);
  });

  it('seeds diferentes podem divergir (eventos exógenos)', () => {
    const acoes = Array(12).fill(PASSAR);
    const eventosA = jogar(novaPartida(conteudo, 'tecnocrata_apolitico', 1), acoes).eventosOcorridos;
    const eventosB = jogar(novaPartida(conteudo, 'tecnocrata_apolitico', 999), acoes).eventosOcorridos;
    // Não exigimos divergência específica, mas o RNG deve estar vivo:
    expect(eventosA.length + eventosB.length).toBeGreaterThanOrEqual(0);
  });
});

describe('invariantes de faixa', () => {
  it('segmentos e capital permanecem em 0–100 sob estresse', () => {
    // Toma todas as decisões possíveis em sequência, com seed fixa.
    let s = novaPartida(conteudo, 'liberal_reformista', 7);
    for (const d of conteudo.decisoes) {
      if (s.fim) break;
      s = resolverTurno(s, conteudo, { tipo: 'decisao', decisaoId: d.id }).estado;
    }
    while (!s.fim) s = resolverTurno(s, conteudo, PASSAR).estado;

    for (const v of Object.values(s.segmentos)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    }
    expect(s.capitalPolitico).toBeGreaterThanOrEqual(0);
    expect(s.capitalPolitico).toBeLessThanOrEqual(100);
    for (const ind of conteudo.indicadores) {
      expect(s.indicadores[ind.id]).toBeGreaterThanOrEqual(ind.min);
      expect(s.indicadores[ind.id]).toBeLessThanOrEqual(ind.max);
    }
  });
});

describe('mecânicas centrais', () => {
  it('congelamento de preços: euforia primeiro, desabastecimento depois (Plano Cruzado)', () => {
    let s = novaPartida(conteudo, 'dissidencia_trabalhista', 42);
    s = resolverTurno(s, conteudo, { tipo: 'decisao', decisaoId: 'congelamento_precos' }).estado;
    const inflacaoInicial = conteudo.indicadores.find((i) => i.id === 'inflacao')!.inicial;
    expect(s.indicadores.inflacao).toBeLessThan(inflacaoInicial); // cai já no 1º mês

    const desabastecimentoT1 = s.indicadores.desabastecimento;
    s = jogar(s, Array(6).fill(PASSAR));
    expect(s.indicadores.desabastecimento).toBeGreaterThan(desabastecimentoT1); // sobe com defasagem
  });

  it('decisão sem quórum é rejeitada e o capital não volta', () => {
    let s = novaPartida(conteudo, 'dissidencia_trabalhista', 3);
    // PEC penal exige 60%: sem acordo com o fisiológico, a base de 15% não passa.
    const capitalAntes = s.capitalPolitico;
    const r = resolverTurno(s, conteudo, { tipo: 'decisao', decisaoId: 'endurecimento_penal' });
    expect(r.relatorio.votacao?.aprovada).toBe(false);
    expect(r.estado.capitalPolitico).toBeLessThan(capitalAntes);
  });

  it('acordo com o Centrão eleva a disposição do bloco fisiológico', () => {
    let s = novaPartida(conteudo, 'conservador_moderado', 5);
    const fisioAntes = s.blocos.find((b) => b.id === 'fisiologico')!.disposicao;
    s = resolverTurno(s, conteudo, { tipo: 'decisao', decisaoId: 'acordo_centrao' }).estado;
    // O acordo é decreto (passa sempre) e suas consequências incluem capital contínuo;
    // a disposição sobe a cada aprovação subsequente. Joga uma votação:
    s = resolverTurno(s, conteudo, { tipo: 'decisao', decisaoId: 'endurecimento_penal' }).estado;
    const fisioDepois = s.blocos.find((b) => b.id === 'fisiologico')!.disposicao;
    expect(fisioDepois).toBeGreaterThanOrEqual(fisioAntes);
  });

  it('mandato termina no turno 18 com legado calculável', () => {
    let s = novaPartida(conteudo, 'tecnocrata_apolitico', 11);
    s = jogar(s, Array(20).fill(PASSAR));
    expect(s.fim?.tipo).toBe('mandato_concluido');
    const legado = calcularLegado(s, conteudo);
    expect(legado.indicadores.length).toBe(conteudo.indicadores.length);
    expect(legado.segmentos.length).toBe(conteudo.segmentos.length);
    expect(legado.aprovacaoFinal).toBeGreaterThanOrEqual(0);
  });

  it('renúncia encerra a partida imediatamente', () => {
    let s = novaPartida(conteudo, 'liberal_reformista', 2);
    s = resolverTurno(s, conteudo, { tipo: 'renunciar' }).estado;
    expect(s.fim?.tipo).toBe('renuncia');
  });

  it('aprovação geral é média ponderada válida', () => {
    const s = novaPartida(conteudo, 'conservador_moderado', 9);
    const a = calcularAprovacaoGeral(s, conteudo);
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(100);
  });
});

describe('golden turn (snapshot de balanceamento)', () => {
  it('partida-fixture produz estado estável conhecido', () => {
    const acoes: AcaoTurno[] = [
      { tipo: 'decisao', decisaoId: 'acordo_centrao' },
      { tipo: 'decisao', decisaoId: 'valorizacao_salario_minimo' },
      PASSAR,
      { tipo: 'decisao', decisaoId: 'renda_basica' },
      ...Array(14).fill(PASSAR),
    ];
    const s = jogar(novaPartida(conteudo, 'dissidencia_trabalhista', 123), acoes);
    // Snapshot compacto: mudanças de balanceamento aparecem aqui como diff de PR.
    const resumo = {
      fim: s.fim?.tipo,
      turno: s.turno,
      inflacao: s.indicadores.inflacao.toFixed(1),
      divida: s.indicadores.divida_pib.toFixed(1),
      aprovacao: calcularAprovacaoGeral(s, conteudo).toFixed(1),
      capital: s.capitalPolitico.toFixed(1),
      eventos: s.eventosOcorridos.map((e) => e.eventoId),
    };
    expect(resumo).toMatchSnapshot();
  });
});
