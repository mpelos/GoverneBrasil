/**
 * Tela de legado (PRD §15): retrato multidimensional, nunca nota única (RQ-L2).
 */

import type { Conteudo, EstadoJogo, IndicadorId, SegmentoId } from './types';
import { calcularAprovacaoGeral, dataDoTurno } from './engine';

export interface LegadoIndicador {
  id: IndicadorId;
  nome: string;
  unidade: string;
  recebido: number;
  entregue: number;
  melhorou: boolean;
  decimais: number;
}

export interface LegadoSegmento {
  id: SegmentoId;
  nome: string;
  aprovacaoFinal: number;
  /** Como o segmento lembra do governo. */
  memoria: 'gratidao' | 'simpatia' | 'indiferenca' | 'magoa' | 'rancor';
}

export interface DecisaoConsequente {
  decisaoId: string;
  titulo: string;
  turno: number;
  aprovada: boolean;
  impactoAbsoluto: number;
}

export interface Legado {
  fim: NonNullable<EstadoJogo['fim']>;
  dataFim: string;
  aprovacaoFinal: number;
  indicadores: LegadoIndicador[];
  segmentos: LegadoSegmento[];
  decisoesMaisConsequentes: DecisaoConsequente[];
  capitalFinal: number;
}

export function calcularLegado(estado: EstadoJogo, conteudo: Conteudo): Legado {
  if (!estado.fim) throw new Error('a partida ainda não terminou');

  const indicadores: LegadoIndicador[] = conteudo.indicadores.map((def) => {
    const entregue = estado.indicadores[def.id];
    const melhorou = def.bomQuando === 'baixo' ? entregue < def.inicial : entregue > def.inicial;
    return {
      id: def.id,
      nome: def.nome,
      unidade: def.unidade,
      recebido: def.inicial,
      entregue,
      melhorou,
      decimais: def.decimais,
    };
  });

  const segmentos: LegadoSegmento[] = conteudo.segmentos.map((def) => {
    const v = estado.segmentos[def.id];
    const memoria = v >= 70 ? 'gratidao' : v >= 55 ? 'simpatia' : v >= 42 ? 'indiferenca' : v >= 25 ? 'magoa' : 'rancor';
    return { id: def.id, nome: def.nome, aprovacaoFinal: v, memoria };
  });

  // Impacto de cada decisão = soma dos |delta × duração| das suas consequências,
  // normalizada pela faixa do alvo — proxy simples e determinística de "consequência".
  const decisoesMaisConsequentes: DecisaoConsequente[] = estado.decisoesTomadas
    .map((reg) => {
      const d = conteudo.decisoes.find((x) => x.id === reg.decisaoId)!;
      let impacto = 0;
      if (reg.aprovadaNoCongresso) {
        for (const c of d.consequencias) {
          const faixa =
            c.alvo.tipo === 'indicador'
              ? (() => {
                  const def = conteudo.indicadores.find((i) => i.id === (c.alvo as { id: IndicadorId }).id)!;
                  return def.max - def.min;
                })()
              : 100;
          impacto += (Math.abs(c.delta) * c.duracao) / faixa;
        }
      }
      return { decisaoId: d.id, titulo: d.titulo, turno: reg.turno, aprovada: reg.aprovadaNoCongresso, impactoAbsoluto: impacto };
    })
    .sort((a, b) => b.impactoAbsoluto - a.impactoAbsoluto)
    .slice(0, 8);

  return {
    fim: estado.fim,
    dataFim: dataDoTurno(estado.fim.turno),
    aprovacaoFinal: calcularAprovacaoGeral(estado, conteudo),
    indicadores,
    segmentos,
    decisoesMaisConsequentes,
    capitalFinal: estado.capitalPolitico,
  };
}
