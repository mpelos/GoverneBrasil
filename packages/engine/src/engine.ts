/**
 * Motor de simulação — funções puras sobre EstadoJogo.
 * Fluxo do turno (ARQUITETURA.md §3): aplicar decisão → agendar consequências →
 * aplicar efeitos vencidos → deriva natural → reações mecânicas → limiares/rupturas →
 * capital político → evento exógeno → relatório (fact sheet).
 */

import type {
  ArquetipoId,
  BlocoEstado,
  Confianca,
  Conteudo,
  Consequencia,
  Decisao,
  DeltaRelatado,
  Direcao,
  EfeitoPendente,
  EstadoJogo,
  EventoRegistro,
  IndicadorId,
  RelatorioTurno,
  RupturaRelatada,
  SegmentoId,
  VotacaoRelatada,
} from './types';
import { proximoAleatorio } from './rng';

// ---------------------------------------------------------------------------
// Inicialização — o Milagre de Outubro (PRD §12.2)
// ---------------------------------------------------------------------------

export const MANDATO_TURNOS_MVP = 18;

export function novaPartida(conteudo: Conteudo, arquetipoId: ArquetipoId, seed: number): EstadoJogo {
  const arquetipo = conteudo.arquetipos.find((a) => a.id === arquetipoId);
  if (!arquetipo) throw new Error(`arquétipo desconhecido: ${arquetipoId}`);

  const indicadores = {} as Record<IndicadorId, number>;
  for (const ind of conteudo.indicadores) indicadores[ind.id] = ind.inicial;

  const segmentos = {} as Record<SegmentoId, number>;
  for (const seg of conteudo.segmentos) {
    // Base 50 (país dividido) + ajuste do arquétipo. A lua de mel do milagre
    // entra como bônus transitório aplicado na deriva dos primeiros turnos.
    segmentos[seg.id] = clamp(50 + (arquetipo.aprovacaoInicial[seg.id] ?? 0), 0, 100);
  }

  // Vitória sem estrutura (PRD §12.2): o Congresso pertence aos outros.
  const blocos: BlocoEstado[] = [
    { id: 'base_governo', cadeiras: 0.15, disposicao: 80 },
    { id: 'oposicao', cadeiras: 0.4, disposicao: 15 },
    { id: 'fisiologico', cadeiras: 0.45, disposicao: 45 },
  ];

  return {
    seed,
    rngState: seed,
    turno: 0,
    mandatoTurnos: MANDATO_TURNOS_MVP,
    arquetipo: arquetipoId,
    indicadores,
    segmentos,
    capitalPolitico: arquetipo.capitalInicial,
    blocos,
    tensaoSTF: 20,
    hostilidadeImprensa: 30,
    efeitosPendentes: [],
    decisoesTomadas: [],
    eventosOcorridos: [],
    escandaloAtivo: false,
    processoImpeachment: null,
    fim: null,
  };
}

// ---------------------------------------------------------------------------
// Resolução de turno
// ---------------------------------------------------------------------------

export interface AcaoTurno {
  tipo: 'decisao' | 'passar' | 'renunciar';
  decisaoId?: string;
}

export function resolverTurno(estado: EstadoJogo, conteudo: Conteudo, acao: AcaoTurno): { estado: EstadoJogo; relatorio: RelatorioTurno } {
  if (estado.fim) throw new Error('partida encerrada');

  let s: EstadoJogo = structuredClone(estado);
  s.turno += 1;
  const antes = snapshot(s);
  const alertas: string[] = [];
  let votacao: VotacaoRelatada | null = null;
  const eventosDoTurno: EventoRegistro[] = [];

  if (acao.tipo === 'renunciar') {
    s.fim = { tipo: 'renuncia', turno: s.turno };
    return { estado: s, relatorio: relatorioVazio(s, antes, conteudo) };
  }

  // 1. Decisão do jogador
  if (acao.tipo === 'decisao' && acao.decisaoId) {
    const decisao = conteudo.decisoes.find((d) => d.id === acao.decisaoId);
    if (!decisao) throw new Error(`decisão desconhecida: ${acao.decisaoId}`);
    if (s.decisoesTomadas.some((r) => r.decisaoId === decisao.id)) throw new Error('decisão já tomada');

    const resultado = tramitar(s, decisao);
    s = resultado.estado;
    votacao = resultado.votacao;
    if (resultado.aprovada) {
      s.decisoesTomadas.push({ decisaoId: decisao.id, turno: s.turno, aprovadaNoCongresso: true });
      for (const c of decisao.consequencias) {
        s.efeitosPendentes.push({
          consequencia: c,
          turnoInicio: s.turno + c.defasagem,
          turnosRestantes: c.duracao,
          origem: { tipo: 'decisao', id: decisao.id, turno: s.turno },
        });
      }
    } else {
      s.decisoesTomadas.push({ decisaoId: decisao.id, turno: s.turno, aprovadaNoCongresso: false });
      alertas.push(`Derrota no Congresso: ${decisao.titulo} rejeitada. O capital gasto não volta.`);
    }
  }

  // 2. Efeitos pendentes vencidos
  const atribuicoes = new Map<string, EfeitoPendente>();
  for (const ef of s.efeitosPendentes) {
    if (ef.turnoInicio <= s.turno && ef.turnosRestantes > 0) {
      aplicarConsequencia(s, ef.consequencia);
      ef.turnosRestantes -= 1;
      atribuicoes.set(chaveAlvo(ef.consequencia.alvo), ef);
    }
  }
  s.efeitosPendentes = s.efeitosPendentes.filter((ef) => ef.turnosRestantes > 0);

  // 3. Deriva natural dos indicadores (inércia)
  for (const ind of conteudo.indicadores) {
    s.indicadores[ind.id] = clamp(s.indicadores[ind.id] + ind.derivaMensal, ind.min, ind.max);
  }

  // 4. Humor dos segmentos reage aos indicadores (sensibilidades)
  for (const seg of conteudo.segmentos) {
    let delta = 0;
    for (const [indId, sens] of Object.entries(seg.sensibilidades)) {
      const def = conteudo.indicadores.find((i) => i.id === indId)!;
      const v = s.indicadores[indId as IndicadorId];
      const faixa = def.max - def.min;
      const normalizado = (v - def.inicial) / faixa; // desvio da herança
      const dor = def.bomQuando === 'baixo' ? normalizado : -normalizado;
      delta -= dor * (sens ?? 0) * 10;
    }
    // Lua de mel decrescente do Milagre (intensa e curtíssima — PRD §12.2)
    if (s.turno <= 3) delta += 1.5 - 0.5 * s.turno;
    if (s.turno > s.mandatoTurnos - 4) delta -= 0.5; // desgaste de fim de mandato
    s.segmentos[seg.id] = clamp(s.segmentos[seg.id] + delta, 0, 100);
  }

  // 5. Mercado reage a sinal fiscal (reação mecânica, não sensibilidade lenta)
  const dividaDelta = s.indicadores.divida_pib - antes.indicadores.divida_pib;
  if (dividaDelta > 0.4) {
    s.indicadores.risco_pais = clamp(s.indicadores.risco_pais + dividaDelta * 18, 0, 2000);
    s.indicadores.cambio = clamp(s.indicadores.cambio + dividaDelta * 0.06, 1, 20);
  }

  // 6. Rupturas por limiar (RQ-A2) — disparam no CRUZAMENTO do limiar, não a cada turno
  const rupturas: RupturaRelatada[] = [];
  for (const seg of conteudo.segmentos) {
    if (s.segmentos[seg.id] < 20 && antes.segmentos[seg.id] >= 20) {
      const tipo =
        seg.id === 'funcionalismo' || seg.id === 'movimentos_sociais'
          ? 'greve'
          : seg.id === 'classe_media'
            ? 'panelaco'
            : seg.id === 'mercado_financeiro' || seg.id === 'empresariado' || seg.id === 'agronegocio'
              ? 'debandada'
              : 'manifestacao';
      rupturas.push({ segmento: seg.id, tipo });
      s.hostilidadeImprensa = clamp(s.hostilidadeImprensa + 3, 0, 100);
    }
  }

  // 7. Capital político: regenera com aprovação, sofre com derrotas e rupturas
  const aprovacaoGeral = calcularAprovacaoGeral(s, conteudo);
  const regen = 2 + (aprovacaoGeral - 50) / 12 - rupturas.length;
  s.capitalPolitico = clamp(s.capitalPolitico + regen, 0, 100);

  // 8. Evento exógeno (RNG determinístico; claramente sinalizado — RQ-C5)
  for (const ev of conteudo.eventos) {
    if (s.turno < ev.turnoMinimo) continue;
    if (ev.unico && s.eventosOcorridos.some((e) => e.eventoId === ev.id)) continue;
    const sorteio = proximoAleatorio(s.rngState);
    s.rngState = sorteio.state;
    if (sorteio.valor < ev.probabilidadePorTurno) {
      s.eventosOcorridos.push({ eventoId: ev.id, turno: s.turno });
      eventosDoTurno.push({ eventoId: ev.id, turno: s.turno });
      for (const c of ev.consequencias) {
        s.efeitosPendentes.push({
          consequencia: c,
          turnoInicio: s.turno + c.defasagem,
          turnosRestantes: c.duracao,
          origem: { tipo: 'evento', id: ev.id, turno: s.turno },
        });
      }
      break; // no máximo um evento exógeno por turno
    }
  }

  // 9. Impeachment: condições legíveis (PRD §12.3)
  s = avancarImpeachment(s, aprovacaoGeral, alertas);

  // 10. Fim de mandato
  if (!s.fim && s.turno >= s.mandatoTurnos) {
    s.fim = { tipo: 'mandato_concluido', turno: s.turno };
  }

  const relatorio = montarRelatorio(s, antes, conteudo, votacao, eventosDoTurno, rupturas, alertas, atribuicoes, aprovacaoGeral);
  return { estado: s, relatorio };
}

// ---------------------------------------------------------------------------
// Tramitação no Congresso
// ---------------------------------------------------------------------------

const QUORUM: Record<Decisao['via'], number> = { decreto: 0, projeto_lei: 0.5, pec: 0.6 };

function tramitar(s: EstadoJogo, decisao: Decisao): { estado: EstadoJogo; aprovada: boolean; votacao: VotacaoRelatada | null } {
  const custo = decisao.custoCapital;
  s.capitalPolitico = clamp(s.capitalPolitico - custo, 0, 100);

  if (decisao.via === 'decreto') {
    // Decreto não passa pelo Congresso, mas decretos agressivos elevam tensão com o STF.
    if (decisao.categoria === 'institucional') s.tensaoSTF = clamp(s.tensaoSTF + 10, 0, 100);
    return { estado: s, aprovada: true, votacao: null };
  }

  let votosFavor = 0;
  for (const bloco of s.blocos) {
    const apelo = decisao.apeloBlocos[bloco.id] ?? 0;
    // Voto = disposição construída + apelo da pauta. Capital paga a tramitação,
    // não compra bancada: maioria se constrói (acordo com o Centrão), não se aluga.
    const tendencia = bloco.disposicao + apelo;
    if (tendencia >= 55) votosFavor += bloco.cadeiras;
  }
  const aprovada = votosFavor >= QUORUM[decisao.via];

  // O fisiológico lembra de ser cortejado; a oposição endurece a cada vitória do governo.
  const fisio = s.blocos.find((b) => b.id === 'fisiologico')!;
  fisio.disposicao = clamp(fisio.disposicao + (aprovada ? 2 : -4), 0, 100);

  return {
    estado: s,
    aprovada,
    votacao: {
      decisaoId: decisao.id,
      aprovada,
      votosFavor: Math.round(votosFavor * 513),
      votosContra: Math.round((1 - votosFavor) * 513),
      capitalGasto: custo,
    },
  };
}

// ---------------------------------------------------------------------------
// Impeachment
// ---------------------------------------------------------------------------

function avancarImpeachment(s: EstadoJogo, aprovacaoGeral: number, alertas: string[]): EstadoJogo {
  const fisio = s.blocos.find((b) => b.id === 'fisiologico')!;
  const condicoes = aprovacaoGeral < 25 && s.escandaloAtivo && fisio.disposicao < 30;

  if (!s.processoImpeachment && condicoes) {
    s.processoImpeachment = { aberto: true, turnosRestantes: 3 };
    alertas.push('A Câmara aceitou um pedido de impeachment. Você tem três meses para reverter o quadro.');
  } else if (s.processoImpeachment?.aberto) {
    if (aprovacaoGeral >= 32 || fisio.disposicao >= 45) {
      s.processoImpeachment = null;
      alertas.push('O processo de impeachment perdeu força e foi arquivado.');
    } else {
      s.processoImpeachment.turnosRestantes -= 1;
      if (s.processoImpeachment.turnosRestantes <= 0) {
        s.fim = { tipo: 'impeachment', turno: s.turno, motivo: 'aprovação em colapso, escândalo ativo e Centrão hostil' };
      } else {
        alertas.push(`Impeachment em tramitação: ${s.processoImpeachment.turnosRestantes} mês(es) para o desfecho.`);
      }
    }
  } else if (!s.processoImpeachment && aprovacaoGeral < 30 && s.escandaloAtivo) {
    alertas.push('Bastidores: líderes do Centrão sondam apoio para um pedido de impeachment.');
  }
  return s;
}

// ---------------------------------------------------------------------------
// Aplicação de consequências e relatório
// ---------------------------------------------------------------------------

function aplicarConsequencia(s: EstadoJogo, c: Consequencia): void {
  switch (c.alvo.tipo) {
    case 'indicador':
      s.indicadores[c.alvo.id] = s.indicadores[c.alvo.id] + c.delta;
      break;
    case 'segmento':
      s.segmentos[c.alvo.id] = clamp(s.segmentos[c.alvo.id] + c.delta, 0, 100);
      break;
    case 'capital_politico':
      s.capitalPolitico = clamp(s.capitalPolitico + c.delta, 0, 100);
      break;
    case 'bloco': {
      const bloco = s.blocos.find((b) => b.id === (c.alvo as { id: string }).id);
      if (bloco) bloco.disposicao = clamp(bloco.disposicao + c.delta, 0, 100);
      break;
    }
  }
  // Efeitos institucionais especiais sinalizados por convenção de rótulo
  if (c.rotulo.startsWith('escandalo:')) s.escandaloAtivo = true;
  if (c.rotulo.startsWith('fim_escandalo:')) s.escandaloAtivo = false;
}

export function calcularAprovacaoGeral(s: EstadoJogo, conteudo: Conteudo): number {
  let total = 0;
  let pesoTotal = 0;
  for (const seg of conteudo.segmentos) {
    total += s.segmentos[seg.id] * seg.peso;
    pesoTotal += seg.peso;
  }
  return pesoTotal > 0 ? total / pesoTotal : 0;
}

function snapshot(s: EstadoJogo): { indicadores: Record<IndicadorId, number>; segmentos: Record<SegmentoId, number> } {
  return { indicadores: { ...s.indicadores }, segmentos: { ...s.segmentos } };
}

function chaveAlvo(alvo: Consequencia['alvo']): string {
  return alvo.tipo === 'capital_politico' ? 'capital' : `${alvo.tipo}:${alvo.id}`;
}

function direcaoDe(delta: number, epsilon: number): Direcao {
  if (delta > epsilon) return 'alta';
  if (delta < -epsilon) return 'queda';
  return 'estavel';
}

function magnitudeDe(delta: number, faixa: number): 0 | 1 | 2 | 3 {
  const p = Math.abs(delta) / faixa;
  if (p >= 0.06) return 3;
  if (p >= 0.025) return 2;
  if (p >= 0.008) return 1;
  return 0;
}

function montarRelatorio(
  s: EstadoJogo,
  antes: ReturnType<typeof snapshot>,
  conteudo: Conteudo,
  votacao: VotacaoRelatada | null,
  eventos: EventoRegistro[],
  rupturas: RupturaRelatada[],
  alertas: string[],
  atribuicoes: Map<string, EfeitoPendente>,
  aprovacaoGeral: number,
): RelatorioTurno {
  const deltas: DeltaRelatado[] = [];

  for (const ind of conteudo.indicadores) {
    const dv = s.indicadores[ind.id] - antes.indicadores[ind.id];
    const faixa = ind.max - ind.min;
    const mag = magnitudeDe(dv, faixa);
    if (mag === 0) continue;
    const ef = atribuicoes.get(`indicador:${ind.id}`);
    deltas.push({
      alvo: { tipo: 'indicador', id: ind.id },
      direcao: direcaoDe(dv, faixa * 0.001),
      magnitude: mag,
      valorAnterior: antes.indicadores[ind.id],
      valorAtual: s.indicadores[ind.id],
      atribuicao: ef
        ? { tipo: ef.origem.tipo, id: ef.origem.id, turnoOrigem: ef.origem.turno, rotulo: ef.consequencia.rotulo }
        : { tipo: 'inercia', id: ind.id, turnoOrigem: s.turno, rotulo: 'tendência corrente' },
      precedentes: ef ? ef.consequencia.precedentes : [],
      mecanismo: ef ? ef.consequencia.mecanismo : null,
      confianca: ef ? ef.consequencia.confianca : null,
    });
  }

  for (const seg of conteudo.segmentos) {
    const dv = s.segmentos[seg.id] - antes.segmentos[seg.id];
    const mag = magnitudeDe(dv, 100);
    if (mag === 0) continue;
    const ef = atribuicoes.get(`segmento:${seg.id}`);
    deltas.push({
      alvo: { tipo: 'segmento', id: seg.id },
      direcao: direcaoDe(dv, 0.1),
      magnitude: mag,
      valorAnterior: antes.segmentos[seg.id],
      valorAtual: s.segmentos[seg.id],
      atribuicao: ef ? { tipo: ef.origem.tipo, id: ef.origem.id, turnoOrigem: ef.origem.turno, rotulo: ef.consequencia.rotulo } : null,
      precedentes: ef ? ef.consequencia.precedentes : [],
      mecanismo: ef ? ef.consequencia.mecanismo : null,
      confianca: ef ? ef.consequencia.confianca : null,
    });
  }

  return {
    turno: s.turno,
    data: dataDoTurno(s.turno),
    deltas,
    votacao,
    eventos,
    rupturas,
    aprovacaoGeral,
    alertas,
    impeachmentAberto: s.processoImpeachment?.aberto ?? false,
  };
}

export function dataDoTurno(turno: number): string {
  // Turno 1 = janeiro de 2027 (posse — PRD §12.2)
  const ano = 2027 + Math.floor((turno - 1) / 12);
  const mes = ((turno - 1) % 12) + 1;
  return `${ano}-${String(mes).padStart(2, '0')}`;
}

function relatorioVazio(s: EstadoJogo, antes: ReturnType<typeof snapshot>, conteudo: Conteudo): RelatorioTurno {
  return {
    turno: s.turno,
    data: dataDoTurno(s.turno),
    deltas: [],
    votacao: null,
    eventos: [],
    rupturas: [],
    aprovacaoGeral: calcularAprovacaoGeral(s, conteudo),
    alertas: [],
    impeachmentAberto: false,
  };
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
