import { conteudo, narrarTurno, type CronicaTurno } from '@governe/content';
import {
  novaPartida,
  resolverTurno,
  type AcaoTurno,
  type ArquetipoId,
  type EstadoJogo,
  type RelatorioTurno,
} from '@governe/engine';

export interface TurnoRegistrado {
  relatorio: RelatorioTurno;
  cronica: CronicaTurno;
}

export interface Partida {
  estado: EstadoJogo;
  historico: TurnoRegistrado[];
}

const CHAVE_SAVE = 'governe-brasil:partida:v1';

export function iniciarPartida(arquetipo: ArquetipoId): Partida {
  const seed = Math.floor(Math.random() * 2 ** 31); // única fonte de acaso: a criação da partida
  return { estado: novaPartida(conteudo, arquetipo, seed), historico: [] };
}

export function jogarTurno(partida: Partida, acao: AcaoTurno): Partida {
  const { estado, relatorio } = resolverTurno(partida.estado, conteudo, acao);
  const cronica = narrarTurno(relatorio, conteudo);
  return { estado, historico: [...partida.historico, { relatorio, cronica }] };
}

export function salvar(partida: Partida | null): void {
  try {
    if (partida) localStorage.setItem(CHAVE_SAVE, JSON.stringify(partida));
    else localStorage.removeItem(CHAVE_SAVE);
  } catch {
    /* armazenamento indisponível: o jogo segue sem save */
  }
}

export function carregar(): Partida | null {
  try {
    const bruto = localStorage.getItem(CHAVE_SAVE);
    if (!bruto) return null;
    const p = JSON.parse(bruto) as Partida;
    if (!p?.estado?.indicadores || !Array.isArray(p.historico)) return null;
    return p;
  } catch {
    return null;
  }
}

export { conteudo };
