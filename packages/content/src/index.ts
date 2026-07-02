import type { Conteudo } from '@governe/engine';
import { indicadores } from './indicadores';
import { segmentos } from './segmentos';
import { precedentes } from './precedentes';
import { decisoes } from './decisoes';
import { arquetipos } from './arquetipos';
import { eventos } from './eventos';

export const conteudo: Conteudo = {
  indicadores,
  segmentos,
  precedentes,
  decisoes,
  arquetipos,
  eventos,
};

export { indicadores, segmentos, precedentes, decisoes, arquetipos, eventos };
export * from './narrativa';
export * from './llm';
