import type { Arquetipo } from '@governe/engine';

/**
 * Os quatro rostos possíveis do candidato-milagre (PRD §12.3, decisão Q2/Q7):
 * qual plataforma improvável derrotou os dois polos em outubro de 2026.
 * Promessas = decisões que a base espera ver; aprovações iniciais somam a base 50.
 */
export const arquetipos: Arquetipo[] = [
  {
    id: 'liberal_reformista',
    nome: 'A Reformista',
    titulo: 'Liberal na economia, pragmática no resto',
    descricao:
      'Ex-executiva que prometeu "destravar o Brasil": Estado menor, impostos menores, previsibilidade. Venceu com o voto de quem cansou de pagar a conta — e agora precisa entregar sem quebrar a máquina.',
    promessas: ['privatizacao_ampla', 'corte_impostos', 'austeridade_radical'],
    aprovacaoInicial: {
      mercado_financeiro: 25,
      empresariado: 22,
      agronegocio: 15,
      classe_media: 10,
      funcionalismo: -15,
      movimentos_sociais: -18,
      base_popular: -5,
    },
    capitalInicial: 32,
  },
  {
    id: 'conservador_moderado',
    nome: 'O Conciliador',
    titulo: 'Conservador de fora do clã',
    descricao:
      'Governador do interior, conservador nos costumes e moderado no tom, que prometeu ordem sem radicalismo. Roubou do herdeiro do clã o eleitorado que queria firmeza sem barraco.',
    promessas: ['endurecimento_penal', 'intervencao_seguranca', 'liberacao_armas'],
    aprovacaoInicial: {
      evangelicos: 22,
      agronegocio: 18,
      base_popular: 5,
      classe_media: 8,
      movimentos_sociais: -15,
      mercado_financeiro: 5,
      funcionalismo: -5,
    },
    capitalInicial: 35,
  },
  {
    id: 'dissidencia_trabalhista',
    nome: 'A Dissidente',
    titulo: 'Esquerda fora da máquina',
    descricao:
      'Sindicalista que rompeu com o ex-presidente histórico e prometeu "a justiça social sem os vícios da velha esquerda". Tirou do mito o voto popular — e herdou a cobrança dobrada.',
    promessas: ['valorizacao_salario_minimo', 'renda_basica', 'imposto_grandes_fortunas'],
    aprovacaoInicial: {
      base_popular: 20,
      trabalhadores_informais: 15,
      movimentos_sociais: 18,
      funcionalismo: 12,
      mercado_financeiro: -18,
      empresariado: -12,
      agronegocio: -10,
    },
    capitalInicial: 30,
  },
  {
    id: 'tecnocrata_apolitico',
    nome: 'O Tecnocrata',
    titulo: 'O apolítico que os políticos odeiam',
    descricao:
      'Ex-presidente de banco público sem partido de verdade, eleito com o discurso "chega de ideologia, vamos ao que funciona". Não deve nada a ninguém — o que também significa que ninguém lhe deve nada.',
    promessas: ['austeridade_radical', 'descriminalizacao_drogas', 'renda_basica'],
    aprovacaoInicial: {
      classe_media: 15,
      mercado_financeiro: 12,
      empresariado: 10,
      base_popular: 2,
      evangelicos: -8,
      movimentos_sociais: -5,
    },
    capitalInicial: 28,
  },
];
