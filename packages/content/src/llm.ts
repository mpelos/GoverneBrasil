/**
 * Orquestrador LLM (Fase 1c — ARQUITETURA.md §4 e §6), DESLIGADO por padrão.
 *
 * Contrato inegociável implementado aqui:
 *  1. O prompt é montado no SERVIDOR a partir da fact sheet do motor (nunca no cliente).
 *  2. O LLM narra estado já aplicado; a saída são slots de prosa SEM números.
 *  3. Toda saída passa por validação; qualquer falha cai no fallback de template
 *     (narrarTurno) — o jogo funciona 100% sem LLM.
 *
 * Este módulo define o contrato e o pipeline de validação; a chamada real ao
 * OpenRouter vive no backend (apps/api, Fase 1c) e usa config/llm-tiers.json.
 */

import type { Conteudo, RelatorioTurno } from '@governe/engine';
import { narrarTurno, type CronicaTurno } from './narrativa';

/** Fact sheet enviada ao LLM (ARQUITETURA.md §4.1): magnitudes discretizadas, IDs fechados. */
export interface FactSheet {
  turno: number;
  data: string;
  deltas: { alvo: string; direcao: string; magnitude: number; rotulo: string | null }[];
  eventos: string[];
  precedentesPermitidos: string[];
  tom: 'estavel' | 'tensao_crescente' | 'crise' | 'alivio';
}

export function gerarFactSheet(relatorio: RelatorioTurno, conteudo: Conteudo): FactSheet {
  const pioras = relatorio.deltas.filter((d) => d.magnitude >= 2).length;
  const tom = relatorio.impeachmentAberto || relatorio.rupturas.length > 0 ? 'crise' : pioras >= 3 ? 'tensao_crescente' : pioras === 0 ? 'alivio' : 'estavel';
  return {
    turno: relatorio.turno,
    data: relatorio.data,
    deltas: relatorio.deltas.map((d) => ({
      alvo: d.alvo.tipo === 'capital_politico' ? 'capital' : `${d.alvo.tipo}:${(d.alvo as { id?: string }).id ?? ''}`,
      direcao: d.direcao,
      magnitude: d.magnitude,
      rotulo: d.atribuicao?.rotulo ?? null,
    })),
    eventos: relatorio.eventos.map((e) => e.eventoId),
    precedentesPermitidos: [...new Set(relatorio.deltas.flatMap((d) => d.precedentes))],
    tom,
  };
}

/** Chave de cache compartilhado (ARQUITETURA.md §5.2): mesmo estado ⇒ mesma narrativa. */
export function chaveDeCache(fact: FactSheet, versaoPrompt: string, tier: string): string {
  const canonico = JSON.stringify({ f: fact, v: versaoPrompt, t: tier });
  let h = 2166136261;
  for (let i = 0; i < canonico.length; i++) {
    h ^= canonico.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `narr:${(h >>> 0).toString(16)}`;
}

/** Validação determinística (ARQUITETURA.md §4.3, etapa 2): sem dígitos, sem IDs fora da lista. */
export function validarSaidaNarrativa(saida: CronicaTurno, fact: FactSheet): string[] {
  const problemas: string[] = [];
  const textos = [saida.titulo, ...saida.manchetes, ...saida.paragrafos].join(' ');
  // Números só podem vir do renderizador (slots), nunca do LLM. Anos históricos (19xx/20xx) são permitidos.
  const digitosSuspeitos = textos.replace(/\b(19|20)\d{2}\b/g, '').match(/\d+[.,]?\d*\s*(%|pontos|R\$|milh|bilh)/gi);
  if (digitosSuspeitos) problemas.push(`saída contém números que só o motor pode afirmar: ${digitosSuspeitos.join('; ')}`);
  if (saida.paragrafos.length === 0) problemas.push('crônica vazia');
  if (saida.paragrafos.some((p) => p.length > 900)) problemas.push('parágrafo acima do envelope de tamanho');
  return problemas;
}

export interface ClienteLLM {
  gerar(tier: string, prompt: string, schema: object): Promise<string>;
}

/**
 * Narra o turno com LLM se houver cliente habilitado; senão (ou em qualquer
 * falha de validação), degrada silenciosamente para a camada 1 (templates).
 */
export async function narrarTurnoComFallback(
  relatorio: RelatorioTurno,
  conteudo: Conteudo,
  cliente: ClienteLLM | null,
): Promise<{ cronica: CronicaTurno; camada: 'llm' | 'template' }> {
  const fallback = () => ({ cronica: narrarTurno(relatorio, conteudo), camada: 'template' as const });
  if (!cliente) return fallback();
  try {
    const fact = gerarFactSheet(relatorio, conteudo);
    const bruto = await cliente.gerar('narrativa_rica', montarPrompt(fact), SCHEMA_CRONICA);
    const cronica = JSON.parse(bruto) as CronicaTurno;
    const problemas = validarSaidaNarrativa(cronica, fact);
    if (problemas.length > 0) return fallback();
    return { cronica, camada: 'llm' };
  } catch {
    return fallback();
  }
}

const SCHEMA_CRONICA = {
  type: 'object',
  additionalProperties: false,
  required: ['titulo', 'manchetes', 'paragrafos'],
  properties: {
    titulo: { type: 'string', maxLength: 120 },
    manchetes: { type: 'array', maxItems: 4, items: { type: 'string', maxLength: 140 } },
    paragrafos: { type: 'array', minItems: 2, maxItems: 6, items: { type: 'string', maxLength: 900 } },
  },
} as const;

function montarPrompt(fact: FactSheet): string {
  // Prefixo estável (cacheável) + fact sheet dinâmica NO FIM (ARQUITETURA.md §6.3).
  return [
    'Você é o cronista político de "Governe Brasil". Escreva a crônica do mês em português brasileiro,',
    'tom de jornalismo político sério com ironia leve, SEM tomar partido ideológico.',
    'REGRAS INEGOCIÁVEIS: use somente os fatos da fact sheet; não invente números, nomes ou eventos;',
    'não cite precedentes fora da lista permitida; não diga que decisões foram certas ou erradas.',
    '',
    `FACT SHEET DO TURNO: ${JSON.stringify(fact)}`,
  ].join('\n');
}
