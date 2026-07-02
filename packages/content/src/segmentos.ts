import type { SegmentoDef } from '@governe/engine';

/**
 * Segmentos sociais (PRD §8.1). Pesos aproximam peso eleitoral+influência; somam 1.
 * Sensibilidades: quanto o humor do segmento reage ao desvio de cada indicador
 * em relação à herança recebida (positivo = segmento sofre quando o indicador piora).
 */
export const segmentos: SegmentoDef[] = [
  {
    id: 'base_popular',
    nome: 'Base popular urbana',
    peso: 0.22,
    descricao: 'Trabalhadores de baixa renda das periferias. Sentem inflação de alimentos, desemprego e violência antes de qualquer estatística ser publicada.',
    sensibilidades: { inflacao: 1.6, desemprego: 1.4, desabastecimento: 1.2, homicidios: 0.7 },
  },
  {
    id: 'trabalhadores_informais',
    nome: 'Trabalhadores informais',
    peso: 0.14,
    descricao: 'Quase metade da força de trabalho real. Sem carteira, reagem diferente do trabalhador formal a regulações — e sentem cada solavanco da atividade.',
    sensibilidades: { inflacao: 1.3, crescimento: 1.0, desabastecimento: 0.9 },
  },
  {
    id: 'classe_media',
    nome: 'Classe média urbana',
    peso: 0.16,
    descricao: 'Sensível a impostos, serviços públicos e corrupção. Historicamente volátil: forma ondas de opinião e vai às ruas de panela na mão.',
    sensibilidades: { inflacao: 1.0, desemprego: 0.6, homicidios: 0.8, integridade_institucional: -0.6 },
  },
  {
    id: 'evangelicos',
    nome: 'Evangélicos',
    peso: 0.13,
    descricao: 'Forte coesão de voto e lideranças com mobilização própria. Pauta de costumes cruza com pauta social — crescimento demográfico contínuo.',
    sensibilidades: { inflacao: 0.9, homicidios: 0.9, desemprego: 0.8 },
  },
  {
    id: 'agronegocio',
    nome: 'Agronegócio',
    peso: 0.07,
    descricao: 'Motor exportador com bancada forte. Pauta clara: crédito, câmbio funcional, segurança jurídica fundiária e estradas.',
    sensibilidades: { cambio: -0.5, risco_pais: 0.6, crescimento: 0.5 },
  },
  {
    id: 'empresariado',
    nome: 'Empresariado',
    peso: 0.06,
    descricao: 'Indústria, serviços e comércio. Quer previsibilidade regulatória, crédito e demanda — desconfia de aventuras de qualquer sinal.',
    sensibilidades: { crescimento: 1.2, risco_pais: 0.8, inflacao: 0.6 },
  },
  {
    id: 'mercado_financeiro',
    nome: 'Mercado financeiro',
    peso: 0.05,
    descricao: 'O segmento mais rápido e mais volátil: precifica sinalizações antes dos fatos. Pequeno em votos, gigante em consequências.',
    sensibilidades: { divida_pib: 1.6, risco_pais: 1.2, inflacao: 1.0 },
  },
  {
    id: 'funcionalismo',
    nome: 'Funcionalismo público',
    peso: 0.08,
    descricao: 'Servidores das três esferas. Reagem a reformas administrativas e reajustes — e têm capacidade real de paralisação.',
    sensibilidades: { inflacao: 1.1, integridade_institucional: -0.4 },
  },
  {
    id: 'movimentos_sociais',
    nome: 'Movimentos sociais',
    peso: 0.09,
    descricao: 'Terra, moradia, sindicatos. Capacidade de mobilização de rua e agenda distributiva — cobram promessas com ocupações e marchas.',
    sensibilidades: { desemprego: 1.3, inflacao: 1.0 },
  },
];
