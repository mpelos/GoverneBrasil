import type { Conteudo, DeltaRelatado, RelatorioTurno } from '@governe/engine';
import { escolherVariante } from '@governe/engine';

/**
 * Camada 1 de narrativa (ARQUITETURA.md §5.1): templates autorais com slots
 * preenchidos pelo motor e pools de variantes escolhidas deterministicamente.
 * Custo zero, sem LLM — e fallback universal das camadas superiores.
 */

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export function nomeDaData(data: string): string {
  const [ano, mes] = data.split('-');
  return `${MESES[Number(mes) - 1]} de ${ano}`;
}

// --- Pools de variantes (autoral; expandir na Fase 1b com pré-geração curada) ---

const ABERTURAS_ALTA_RUIM = [
  'Os números da semana chegaram ao Planalto antes dos jornais: {NOME} em alta.',
  'O relatório sobre a mesa presidencial não deixa espaço para leitura otimista: {NOME} subiu.',
  '{NOME} voltou a subir — e o noticiário econômico abriu com isso.',
];
const ABERTURAS_QUEDA_BOA = [
  'Um respiro: {NOME} caiu, e o governo trata o número como troféu.',
  '{NOME} recuou — a equipe econômica circula o dado em todos os grupos de imprensa.',
  'Os jornais registram a queda de {NOME}; o Planalto tenta transformar registro em manchete.',
];
const ABERTURAS_ALTA_BOA = [
  '{NOME} avançou — e o governo corre para carimbar o feito como seu.',
  'Dado positivo na mesa: {NOME} em alta, e a articulação já encomendou os cards de comemoração.',
];
const ABERTURAS_QUEDA_RUIM = [
  '{NOME} caiu, e a oposição já transformou o número em palavra de ordem.',
  'O recuo de {NOME} acendeu o alerta nos ministérios da área.',
];

const REACOES_SEGMENTO_QUEDA = [
  'Entre {NOME}, o humor azedou visivelmente.',
  'A insatisfação cresce entre {NOME} — as lideranças do setor já pedem audiência.',
  'Há retirada silenciosa de apoio entre {NOME}; os números internos do Planalto registram a sangria.',
];
const REACOES_SEGMENTO_ALTA = [
  'Entre {NOME}, o governo ganhou terreno.',
  'Entre {NOME}, o gesto foi notado — e devolvido em apoio.',
];

const FECHOS_TURNO = [
  'No cafezinho do Anexo, deputados fazem contas: quanto vale o próximo voto?',
  'A imprensa fecha o mês testando manchetes; a mais dura ainda não foi publicada.',
  'Nos bastidores, todos fazem a mesma pergunta: o milagre de outubro sobrevive ao calendário?',
  'O relógio do mandato corre — e ninguém em Brasília deixa você esquecer.',
];

// --- Renderização ---

function nomeDoAlvo(delta: DeltaRelatado, conteudo: Conteudo): string {
  if (delta.alvo.tipo === 'indicador') {
    return conteudo.indicadores.find((i) => i.id === (delta.alvo as { id: string }).id)?.nome ?? delta.alvo.id;
  }
  if (delta.alvo.tipo === 'segmento') {
    return conteudo.segmentos.find((s) => s.id === (delta.alvo as { id: string }).id)?.nome ?? delta.alvo.id;
  }
  return 'capital político';
}

function fraseDelta(delta: DeltaRelatado, conteudo: Conteudo, chaveTurno: string): string {
  const nome = nomeDoAlvo(delta, conteudo);
  if (delta.alvo.tipo === 'indicador') {
    const def = conteudo.indicadores.find((i) => i.id === (delta.alvo as { id: string }).id)!;
    const piorou = def.bomQuando === 'baixo' ? delta.direcao === 'alta' : delta.direcao === 'queda';
    const pool =
      delta.direcao === 'alta' ? (piorou ? ABERTURAS_ALTA_RUIM : ABERTURAS_ALTA_BOA) : piorou ? ABERTURAS_QUEDA_RUIM : ABERTURAS_QUEDA_BOA;
    return escolherVariante(pool, `${chaveTurno}:${def.id}`).replace('{NOME}', nome);
  }
  const pool = delta.direcao === 'queda' ? REACOES_SEGMENTO_QUEDA : REACOES_SEGMENTO_ALTA;
  return escolherVariante(pool, `${chaveTurno}:${nome}`).replace('{NOME}', nome.toLowerCase());
}

export interface CronicaTurno {
  titulo: string;
  paragrafos: string[];
  manchetes: string[];
}

export function narrarTurno(relatorio: RelatorioTurno, conteudo: Conteudo): CronicaTurno {
  const chave = `t${relatorio.turno}`;
  const paragrafos: string[] = [];
  const manchetes: string[] = [];

  // Votação
  if (relatorio.votacao) {
    const d = conteudo.decisoes.find((x) => x.id === relatorio.votacao!.decisaoId)!;
    if (relatorio.votacao.aprovada) {
      manchetes.push(`Câmara aprova: ${d.titulo}`);
      paragrafos.push(
        `O placar no painel — ${relatorio.votacao.votosFavor} a ${relatorio.votacao.votosContra} — selou a vitória do governo: ${d.titulo.toLowerCase()}. Custou ${relatorio.votacao.capitalGasto} pontos de capital político, e todo mundo no plenário sabe disso.`,
      );
    } else {
      manchetes.push(`Governo derrotado: Congresso barra ${d.titulo.toLowerCase()}`);
      paragrafos.push(
        `A derrota veio com placar e recado: ${relatorio.votacao.votosFavor} votos a favor, ${relatorio.votacao.votosContra} contra. O capital gasto na articulação (${relatorio.votacao.capitalGasto} pontos) não volta — e a oposição comemora em rede nacional.`,
      );
    }
  }

  // Eventos exógenos (sempre sinalizados como exógenos — RQ-C5)
  for (const ev of relatorio.eventos) {
    const def = conteudo.eventos.find((e) => e.id === ev.eventoId)!;
    manchetes.push(def.titulo);
    paragrafos.push(`${def.descricao} (Evento externo: isto não é consequência de decisão sua — mas a resposta é.)`);
  }

  // Deltas mais relevantes (magnitude 2+), com atribuição causal
  const relevantes = relatorio.deltas.filter((d) => d.magnitude >= 2).slice(0, 4);
  for (const delta of relevantes) {
    let frase = fraseDelta(delta, conteudo, chave);
    if (delta.atribuicao && delta.atribuicao.tipo === 'decisao') {
      const dec = conteudo.decisoes.find((x) => x.id === delta.atribuicao!.id);
      frase += ` A origem tem nome e data: "${dec?.titulo}" (${nomeDaData(dataDoTurnoNum(delta.atribuicao.turnoOrigem))}) — ${delta.atribuicao.rotulo}.`;
    }
    paragrafos.push(frase);
  }

  // Rupturas (RQ-A2): o acúmulo virou evento qualitativo
  for (const r of relatorio.rupturas) {
    const seg = conteudo.segmentos.find((s) => s.id === r.segmento)!;
    const descricao =
      r.tipo === 'greve'
        ? `Greve: ${seg.nome.toLowerCase()} cruzaram os braços`
        : r.tipo === 'panelaco'
          ? `Panelaço nas janelas: a ${seg.nome.toLowerCase()} perdeu a paciência`
          : r.tipo === 'debandada'
            ? `Debandada: ${seg.nome.toLowerCase()} rompe com o governo em bloco`
            : `Ruas tomadas: ${seg.nome.toLowerCase()} em protesto`;
    manchetes.push(descricao);
    paragrafos.push(`O limite foi rompido — ${descricao.toLowerCase()}. A imprensa dá cobertura ao vivo, e cada imagem custa apoio.`);
  }

  // Alertas institucionais
  for (const a of relatorio.alertas) paragrafos.push(a);

  paragrafos.push(escolherVariante(FECHOS_TURNO, chave));

  return {
    titulo: `${nomeDaData(relatorio.data)} — ${relatorio.turno}º mês de governo`,
    paragrafos,
    manchetes,
  };
}

function dataDoTurnoNum(turno: number): string {
  const ano = 2027 + Math.floor((turno - 1) / 12);
  const mes = ((turno - 1) % 12) + 1;
  return `${ano}-${String(mes).padStart(2, '0')}`;
}
