/**
 * Gate de evidência (PRD RQ-P5) e integridade referencial do conteúdo.
 * Roda em teste de CI: conteúdo que não passa aqui não entra no jogo.
 */

import type { Conteudo } from './types';

export interface ProblemaConteudo {
  onde: string;
  problema: string;
}

export function validarConteudo(conteudo: Conteudo): ProblemaConteudo[] {
  const problemas: ProblemaConteudo[] = [];
  const precedenteIds = new Set(conteudo.precedentes.map((p) => p.id));
  const decisaoIds = new Set(conteudo.decisoes.map((d) => d.id));

  const validarConsequencias = (onde: string, consequencias: { precedentes: string[]; confianca: string; mecanismo: string }[]) => {
    for (const [i, c] of consequencias.entries()) {
      const local = `${onde}, consequência #${i + 1}`;
      // RQ-P5: sem precedente só com selo explícito de projeção
      if (c.precedentes.length === 0 && c.confianca !== 'projecao_baixa_confianca') {
        problemas.push({ onde: local, problema: 'sem precedente e sem selo de projeção (viola RQ-P5)' });
      }
      for (const pid of c.precedentes) {
        if (!precedenteIds.has(pid)) problemas.push({ onde: local, problema: `precedente inexistente: ${pid}` });
      }
      if (!c.mecanismo || c.mecanismo.length < 20) {
        problemas.push({ onde: local, problema: 'mecanismo ausente ou curto demais para ser explicativo' });
      }
    }
  };

  for (const d of conteudo.decisoes) validarConsequencias(`decisão ${d.id}`, d.consequencias);
  for (const e of conteudo.eventos) validarConsequencias(`evento ${e.id}`, e.consequencias);

  for (const a of conteudo.arquetipos) {
    for (const pid of a.promessas) {
      if (!decisaoIds.has(pid)) problemas.push({ onde: `arquétipo ${a.id}`, problema: `promessa aponta decisão inexistente: ${pid}` });
    }
  }

  for (const p of conteudo.precedentes) {
    if (p.fontes.length === 0) problemas.push({ onde: `precedente ${p.id}`, problema: 'precedente sem fontes (viola RQ-P2)' });
  }

  // Simetria de rigor (princípio 5.2): o catálogo não pode pender para um espectro.
  const esq = conteudo.decisoes.filter((d) => d.espectroTese === 'esquerda').length;
  const dir = conteudo.decisoes.filter((d) => d.espectroTese === 'direita').length;
  if (Math.abs(esq - dir) > 2) {
    problemas.push({ onde: 'catálogo', problema: `desequilíbrio de espectro: ${esq} teses de esquerda × ${dir} de direita` });
  }

  return problemas;
}
