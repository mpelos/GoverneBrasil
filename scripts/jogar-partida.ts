/**
 * Verificação de jogabilidade: joga uma partida completa no terminal e imprime
 * a crônica de cada mês + o legado. Uso: pnpm exec vitest --run? Não — rode com:
 *   pnpm dlx tsx scripts/jogar-partida.ts [seed] [arquetipo]
 */
import { conteudo, narrarTurno } from '@governe/content';
import { calcularAprovacaoGeral, calcularLegado, novaPartida, resolverTurno, type AcaoTurno } from '@governe/engine';

const seed = Number(process.argv[2] ?? 2027);
const arquetipo = (process.argv[3] ?? 'dissidencia_trabalhista') as Parameters<typeof novaPartida>[1];

// Roteiro de partida: governa como a Dissidente — acordo com o Centrão primeiro,
// depois as promessas de campanha, depois deixa o país reagir.
const roteiro: AcaoTurno[] = [
  { tipo: 'decisao', decisaoId: 'acordo_centrao' },
  { tipo: 'decisao', decisaoId: 'valorizacao_salario_minimo' },
  { tipo: 'passar' },
  { tipo: 'decisao', decisaoId: 'renda_basica' },
  { tipo: 'passar' },
  { tipo: 'decisao', decisaoId: 'congelamento_precos' },
];

let s = novaPartida(conteudo, arquetipo, seed);
console.log(`\n═══ GOVERNE BRASIL — partida seed=${seed}, arquétipo=${arquetipo} ═══`);

let i = 0;
while (!s.fim) {
  const acao = roteiro[i] ?? ({ tipo: 'passar' } as AcaoTurno);
  i++;
  const { estado, relatorio } = resolverTurno(s, conteudo, acao);
  s = estado;
  const cronica = narrarTurno(relatorio, conteudo);
  console.log(`\n── ${cronica.titulo} ──`);
  for (const m of cronica.manchetes) console.log(`  ■ ${m}`);
  for (const p of cronica.paragrafos) console.log(`  ${p}`);
  const fundamentados = relatorio.deltas.filter((d) => d.precedentes.length > 0);
  for (const d of fundamentados) {
    console.log(`  ⎘ fundamento: ${d.precedentes.join(', ')} [${d.confianca}]`);
  }
  console.log(`  [aprovação ${relatorio.aprovacaoGeral.toFixed(1)}% · capital ${s.capitalPolitico.toFixed(0)} · inflação ${s.indicadores.inflacao.toFixed(1)}% · desabastecimento ${s.indicadores.desabastecimento.toFixed(0)}]`);
}

const legado = calcularLegado(s, conteudo);
console.log(`\n═══ LEGADO: ${s.fim!.tipo} em ${legado.dataFim} — aprovação final ${legado.aprovacaoFinal.toFixed(1)}% ═══`);
for (const li of legado.indicadores) {
  console.log(`  ${li.melhorou ? '✓' : '✗'} ${li.nome}: ${li.recebido.toFixed(li.decimais)} → ${li.entregue.toFixed(li.decimais)} ${li.unidade}`);
}
for (const ls of legado.segmentos) console.log(`  ${ls.nome}: ${ls.memoria} (${ls.aprovacaoFinal.toFixed(0)}%)`);
console.log(`  Decisões mais consequentes: ${legado.decisoesMaisConsequentes.map((d) => d.titulo).join(' | ')}`);
console.log(`  Aprovação geral final: ${calcularAprovacaoGeral(s, conteudo).toFixed(1)}%\n`);
