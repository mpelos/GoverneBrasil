/**
 * Tipos de domínio do Governe Brasil.
 * O motor é a única fonte de verdade dos números (ARQUITETURA.md §1).
 * Conteúdo editorial (decisões, precedentes, templates) implementa estes tipos
 * no pacote @governe/content e é validado pelo gate de evidência (RQ-P5).
 */

// ---------------------------------------------------------------------------
// Identificadores
// ---------------------------------------------------------------------------

export type IndicadorId =
  | 'inflacao'
  | 'desemprego'
  | 'cambio'
  | 'divida_pib'
  | 'risco_pais'
  | 'crescimento'
  | 'homicidios'
  | 'desabastecimento'
  | 'integridade_institucional';

export type SegmentoId =
  | 'base_popular'
  | 'trabalhadores_informais'
  | 'classe_media'
  | 'evangelicos'
  | 'agronegocio'
  | 'empresariado'
  | 'mercado_financeiro'
  | 'funcionalismo'
  | 'movimentos_sociais';

export type BlocoId = 'base_governo' | 'oposicao' | 'fisiologico';

export type ArquetipoId =
  | 'liberal_reformista'
  | 'conservador_moderado'
  | 'dissidencia_trabalhista'
  | 'tecnocrata_apolitico';

export type Confianca = 'consenso_forte' | 'evidencia_mista' | 'projecao_baixa_confianca';

export type Reversibilidade = 'reversivel' | 'reversivel_com_custo' | 'catraca';

export type ViaLegal = 'decreto' | 'projeto_lei' | 'pec';

// ---------------------------------------------------------------------------
// Conteúdo editorial: indicadores, segmentos, precedentes, decisões
// ---------------------------------------------------------------------------

export interface IndicadorDef {
  id: IndicadorId;
  nome: string;
  unidade: string;
  /** Valor no início do jogo (jan/2027, extrapolação documentada do Brasil real). */
  inicial: number;
  min: number;
  max: number;
  decimais: number;
  /** 'baixo' = quanto menor melhor (inflação); 'alto' = quanto maior melhor (crescimento). */
  bomQuando: 'baixo' | 'alto';
  /** Deriva mensal natural na ausência de choques (inércia). */
  derivaMensal: number;
  descricao: string;
}

export interface SegmentoDef {
  id: SegmentoId;
  nome: string;
  /** Peso no cálculo de aprovação geral (soma ~1). */
  peso: number;
  descricao: string;
  /** Indicadores aos quais o segmento é mais sensível (afetam humor mensalmente). */
  sensibilidades: Partial<Record<IndicadorId, number>>;
}

export interface PrecedenteFonte {
  titulo: string;
  autoria: string;
  ano?: number;
  url?: string;
}

export interface Precedente {
  id: string;
  titulo: string;
  pais: string;
  periodo: string;
  /** Matiz político do governo que tomou a decisão — usado pela simetria de rigor (RQ-P6). */
  matiz: 'esquerda' | 'direita' | 'centro' | 'militar' | 'variado';
  contexto: string;
  decisao: string;
  efeitosObservados: string[];
  prazoEfeitos: string;
  fontes: PrecedenteFonte[];
}

/** Alvo de uma consequência: indicador, aprovação de segmento, capital ou disposição de bloco. */
export type AlvoConsequencia =
  | { tipo: 'indicador'; id: IndicadorId }
  | { tipo: 'segmento'; id: SegmentoId }
  | { tipo: 'capital_politico' }
  | { tipo: 'bloco'; id: BlocoId };

export interface Consequencia {
  alvo: AlvoConsequencia;
  /** Turnos (meses) até o efeito começar. 0 = imediato. */
  defasagem: number;
  /** Por quantos turnos o delta é aplicado (1 = pontual; >1 = efeito contínuo). */
  duracao: number;
  /** Delta por turno, na unidade do alvo (pontos de aprovação para segmentos). */
  delta: number;
  /** Explicação causal em linguagem acessível (PRD §10.1). */
  mecanismo: string;
  /** IDs de precedentes que fundamentam o efeito. Vazio só se confianca = projecao. */
  precedentes: string[];
  confianca: Confianca;
  /** Rótulo curto para atribuição causal na UI ("desabastecimento chega às prateleiras"). */
  rotulo: string;
}

export interface Decisao {
  id: string;
  titulo: string;
  resumo: string;
  categoria: 'economia' | 'social' | 'seguranca' | 'institucional' | 'trabalhista';
  /** Espectro popularmente associado à tese — usado no teste de simetria editorial. */
  espectroTese: 'esquerda' | 'direita' | 'transversal';
  via: ViaLegal;
  custoCapital: number;
  reversibilidade: Reversibilidade;
  /** O que a assessoria projeta (com viés realista) — mostrado ANTES de decidir. */
  projecaoAssessoria: string;
  consequencias: Consequencia[];
  /** Como cada bloco tende a votar (bônus/pênalti à disposição na votação). */
  apeloBlocos: Record<BlocoId, number>;
}

export interface Arquetipo {
  id: ArquetipoId;
  nome: string;
  titulo: string;
  descricao: string;
  /** Plataforma de campanha: expectativas que a base cobra (ids de decisões esperadas). */
  promessas: string[];
  /** Ajustes de aprovação inicial por segmento (sobre a base de 50). */
  aprovacaoInicial: Partial<Record<SegmentoId, number>>;
  capitalInicial: number;
}

export interface EventoExogeno {
  id: string;
  titulo: string;
  descricao: string;
  /** Probabilidade por turno (0–1), sorteada com o RNG da partida. */
  probabilidadePorTurno: number;
  /** Turno mínimo para poder ocorrer. */
  turnoMinimo: number;
  unico: boolean;
  consequencias: Consequencia[];
}

// ---------------------------------------------------------------------------
// Estado da partida (runtime)
// ---------------------------------------------------------------------------

export interface EfeitoPendente {
  consequencia: Consequencia;
  /** Turno em que o efeito começa a ser aplicado. */
  turnoInicio: number;
  turnosRestantes: number;
  origem: { tipo: 'decisao' | 'evento'; id: string; turno: number };
}

export interface BlocoEstado {
  id: BlocoId;
  /** Fração das cadeiras (soma 1). */
  cadeiras: number;
  /** Disposição para com o governo, 0–100. Fisiológico responde a concessões. */
  disposicao: number;
}

export interface RegistroDecisao {
  decisaoId: string;
  turno: number;
  aprovadaNoCongresso: boolean;
}

export interface EventoRegistro {
  eventoId: string;
  turno: number;
}

export interface EstadoJogo {
  seed: number;
  /** Estado interno do RNG (avança a cada sorteio — determinismo total). */
  rngState: number;
  turno: number;
  /** Duração do mandato do MVP em turnos mensais. */
  mandatoTurnos: number;
  arquetipo: ArquetipoId;
  indicadores: Record<IndicadorId, number>;
  /** Aprovação 0–100 por segmento. */
  segmentos: Record<SegmentoId, number>;
  capitalPolitico: number;
  blocos: BlocoEstado[];
  /** Tensão institucional com o STF, 0–100 (alto = risco de derrubada de atos). */
  tensaoSTF: number;
  /** Hostilidade da imprensa, 0–100. */
  hostilidadeImprensa: number;
  efeitosPendentes: EfeitoPendente[];
  decisoesTomadas: RegistroDecisao[];
  eventosOcorridos: EventoRegistro[];
  /** Escândalo ativo aumenta risco de impeachment. */
  escandaloAtivo: boolean;
  processoImpeachment: { aberto: boolean; turnosRestantes: number } | null;
  fim: FimDeJogo | null;
}

export type FimDeJogo =
  | { tipo: 'mandato_concluido'; turno: number }
  | { tipo: 'impeachment'; turno: number; motivo: string }
  | { tipo: 'renuncia'; turno: number };

// ---------------------------------------------------------------------------
// Relatório do turno (fact sheet — ARQUITETURA.md §4.1)
// ---------------------------------------------------------------------------

export type Direcao = 'alta' | 'queda' | 'estavel';

export interface DeltaRelatado {
  alvo: AlvoConsequencia;
  direcao: Direcao;
  /** Magnitude discretizada 0–3 (nunca valor bruto — ARQUITETURA.md §4.1). */
  magnitude: 0 | 1 | 2 | 3;
  valorAnterior: number;
  valorAtual: number;
  /** Atribuição causal explícita (RQ-C2): de onde veio este efeito. */
  atribuicao: { tipo: 'decisao' | 'evento' | 'inercia'; id: string; turnoOrigem: number; rotulo: string } | null;
  precedentes: string[];
  mecanismo: string | null;
  confianca: Confianca | null;
}

export interface VotacaoRelatada {
  decisaoId: string;
  aprovada: boolean;
  votosFavor: number;
  votosContra: number;
  capitalGasto: number;
}

export interface RupturaRelatada {
  segmento: SegmentoId;
  tipo: 'greve' | 'manifestacao' | 'panelaco' | 'debandada';
}

export interface RelatorioTurno {
  turno: number;
  data: string; // "2027-03"
  deltas: DeltaRelatado[];
  votacao: VotacaoRelatada | null;
  eventos: EventoRegistro[];
  rupturas: RupturaRelatada[];
  aprovacaoGeral: number;
  alertas: string[];
  impeachmentAberto: boolean;
}

// ---------------------------------------------------------------------------
// Conteúdo agregado (injetado no motor — o motor não importa dados)
// ---------------------------------------------------------------------------

export interface Conteudo {
  indicadores: IndicadorDef[];
  segmentos: SegmentoDef[];
  precedentes: Precedente[];
  decisoes: Decisao[];
  arquetipos: Arquetipo[];
  eventos: EventoExogeno[];
}
