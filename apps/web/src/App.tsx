import { useEffect, useMemo, useState } from 'react';
import type { Decisao, DeltaRelatado, Precedente } from '@governe/engine';
import { calcularAprovacaoGeral, calcularLegado } from '@governe/engine';
import { nomeDaData } from '@governe/content';
import { carregar, conteudo, iniciarPartida, jogarTurno, salvar, type Partida } from './partida';

type Aba = 'cronica' | 'pais' | 'decisoes';

export function App() {
  const [partida, setPartida] = useState<Partida | null>(() => carregar());
  const [aba, setAba] = useState<Aba>('cronica');
  const [fichaAberta, setFichaAberta] = useState<Decisao | null>(null);
  const [precedenteAberto, setPrecedenteAberto] = useState<Precedente | null>(null);

  useEffect(() => salvar(partida), [partida]);

  if (!partida) {
    return (
      <div className="app">
        <Intro aoEscolher={(id) => setPartida(iniciarPartida(id))} />
      </div>
    );
  }

  if (partida.estado.fim) {
    return (
      <div className="app">
        <TelaLegado partida={partida} aoReiniciar={() => { setPartida(null); setAba('cronica'); }} />
      </div>
    );
  }

  const agir = (acao: Parameters<typeof jogarTurno>[1]) => {
    setPartida(jogarTurno(partida, acao));
    setFichaAberta(null);
    setAba('cronica');
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="app">
      <Topo partida={partida} />
      {aba === 'cronica' && <AbaCronica partida={partida} aoVerPrecedente={setPrecedenteAberto} />}
      {aba === 'pais' && <AbaPais partida={partida} />}
      {aba === 'decisoes' && (
        <AbaDecisoes partida={partida} aoAbrirFicha={setFichaAberta} aoPassar={() => agir({ tipo: 'passar' })} aoRenunciar={() => agir({ tipo: 'renunciar' })} />
      )}
      <nav className="abas">
        <div className="abas-inner">
          {(
            [
              ['cronica', 'Crônica'],
              ['pais', 'O País'],
              ['decisoes', 'Decisões'],
            ] as const
          ).map(([id, nome]) => (
            <button key={id} className={`aba ${aba === id ? 'ativa' : ''}`} onClick={() => setAba(id)}>
              {nome}
            </button>
          ))}
        </div>
      </nav>
      {fichaAberta && (
        <FichaDecisao
          decisao={fichaAberta}
          partida={partida}
          aoFechar={() => setFichaAberta(null)}
          aoExecutar={() => agir({ tipo: 'decisao', decisaoId: fichaAberta.id })}
          aoVerPrecedente={setPrecedenteAberto}
        />
      )}
      {precedenteAberto && <FichaPrecedente precedente={precedenteAberto} aoFechar={() => setPrecedenteAberto(null)} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Intro — O Milagre de Outubro
// ---------------------------------------------------------------------------

function Intro({ aoEscolher }: { aoEscolher: (id: (typeof conteudo.arquetipos)[number]['id']) => void }) {
  return (
    <section className="intro">
      <span className="intro-selo">Brasília · Janeiro de 2027</span>
      <h1>
        Governe <em>Brasil</em>
      </h1>
      <p className="intro-lede">
        Em outubro de 2026, contra todas as pesquisas, você derrotou <strong>o ex-presidente histórico da esquerda</strong> e{' '}
        <strong>o herdeiro do clã conservador</strong>. A imprensa chamou de Milagre de Outubro. Você ganhou a eleição — não o poder: o
        Congresso pertence aos outros, e metade do país espera vê-lo falhar. <strong>Agora governe.</strong>
      </p>
      <h2>Quem é você?</h2>
      <div className="arquetipos">
        {conteudo.arquetipos.map((a) => (
          <button key={a.id} className="arquetipo" onClick={() => aoEscolher(a.id)}>
            <div className="nome">{a.nome}</div>
            <div className="cargo">{a.titulo}</div>
            <div className="bio">{a.descricao}</div>
            <div className="promessas">
              Sua base cobra: {a.promessas.map((p) => conteudo.decisoes.find((d) => d.id === p)?.titulo.toLowerCase()).join(' · ')}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Cabeçalho fixo
// ---------------------------------------------------------------------------

function Topo({ partida }: { partida: Partida }) {
  const { estado } = partida;
  const aprovacao = calcularAprovacaoGeral(estado, conteudo);
  const proximoMes = nomeDaData(dataDoProximoTurno(estado.turno));
  return (
    <header className="topo">
      <div className="topo-linha">
        <div>
          <div className="topo-data">{proximoMes}</div>
          <div className="topo-mes">
            {estado.turno === 0 ? 'posse — 1º mês de governo' : `${estado.turno + 1}º mês · mandato de ${estado.mandatoTurnos}`}
          </div>
        </div>
      </div>
      <div className="medidores">
        <Medidor rotulo="Aprovação" valor={aprovacao} sufixo="%" />
        <Medidor rotulo="Capital político" valor={estado.capitalPolitico} sufixo=" pts" />
      </div>
      {estado.processoImpeachment?.aberto && (
        <div className="alerta-impeachment">⚠ impeachment em tramitação — {estado.processoImpeachment.turnosRestantes} mês(es) para o desfecho</div>
      )}
    </header>
  );
}

function Medidor({ rotulo, valor, sufixo }: { rotulo: string; valor: number; sufixo: string }) {
  return (
    <div className="medidor">
      <div className="rotulo">{rotulo}</div>
      <div className="valor">
        {valor.toFixed(0)}
        {sufixo}
      </div>
      <div className="trilha">
        <div className={`barra ${valor < 30 ? 'baixa' : ''}`} style={{ width: `${Math.min(100, valor)}%` }} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Aba: Crônica
// ---------------------------------------------------------------------------

function AbaCronica({ partida, aoVerPrecedente }: { partida: Partida; aoVerPrecedente: (p: Precedente) => void }) {
  const ultimo = partida.historico[partida.historico.length - 1];

  if (!ultimo) {
    return (
      <section className="secao">
        <article className="cronica">
          <div className="cabecalho">
            <span>O País — edição da posse</span>
            <span>jan 2027</span>
          </div>
          <h3>O improvável toma posse</h3>
          <p>
            A faixa cruzou o peito de quem ninguém esperava. Na Esplanada, a multidão que gritava "milagre" dividia espaço com o silêncio
            calculado dos dois blocos derrotados — que, juntos, ainda controlam quase tudo nesta capital.
          </p>
          <p>
            Seu governo começa com popularidade alta, caixa apertado e nenhuma bancada própria. Os líderes do Centrão já mandaram o recado
            de praxe: "estamos à disposição para conversar". Todos sabem o preço da conversa.
          </p>
          <p>Vá em <strong>Decisões</strong> e comece a governar. O país — e a história — reagem a cada escolha.</p>
        </article>
      </section>
    );
  }

  const { relatorio, cronica } = ultimo;
  const deltasComFundamento = relatorio.deltas.filter((d) => d.mecanismo);

  return (
    <section className="secao">
      <article className="cronica">
        <div className="cabecalho">
          <span>O País — crônica do mês</span>
          <span>{relatorio.data}</span>
        </div>
        <h3>{cronica.titulo}</h3>
        {cronica.manchetes.map((m) => (
          <div key={m} className="manchete">
            {m}
          </div>
        ))}
        {cronica.paragrafos.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>

      {deltasComFundamento.length > 0 && (
        <>
          <div className="secao-titulo">Consequências e fundamentos</div>
          {deltasComFundamento.map((d, i) => (
            <CartaoDelta key={i} delta={d} aoVerPrecedente={aoVerPrecedente} />
          ))}
        </>
      )}
      {relatorio.eventos.length > 0 && (
        <div className="aviso-exogeno">
          ◈ Eventos externos são sinalizados como tal: não são consequência de decisão sua — mas a resposta a eles é.
        </div>
      )}
    </section>
  );
}

function CartaoDelta({ delta, aoVerPrecedente }: { delta: DeltaRelatado; aoVerPrecedente: (p: Precedente) => void }) {
  const nome = nomeDoAlvo(delta);
  const piora = pioraDoDelta(delta);
  const setas = delta.direcao === 'alta' ? '▲'.repeat(delta.magnitude) : delta.direcao === 'queda' ? '▼'.repeat(delta.magnitude) : '–';
  const rotuloConfianca =
    delta.confianca === 'consenso_forte'
      ? 'consenso histórico forte'
      : delta.confianca === 'evidencia_mista'
        ? 'evidência mista'
        : 'projeção de baixa confiança';
  return (
    <div className="delta">
      <div className="linha1">
        <span className="alvo">{nome}</span>
        <span className={`seta ${piora ? 'piora' : 'melhora'}`}>{setas}</span>
      </div>
      {delta.atribuicao && delta.atribuicao.tipo !== 'inercia' && <div className="origem">← {delta.atribuicao.rotulo}</div>}
      {delta.mecanismo && <div className="mecanismo">{delta.mecanismo}</div>}
      {delta.precedentes.length > 0 && (
        <div>
          {delta.precedentes.map((pid) => {
            const p = conteudo.precedentes.find((x) => x.id === pid);
            if (!p) return null;
            return (
              <button key={pid} className="precedente-link" onClick={() => aoVerPrecedente(p)}>
                ⎘ {p.titulo} ({p.pais}, {p.periodo})
              </button>
            );
          })}
        </div>
      )}
      {delta.confianca && <div className="confianca">{rotuloConfianca}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Aba: O País
// ---------------------------------------------------------------------------

function AbaPais({ partida }: { partida: Partida }) {
  const { estado } = partida;
  const anterior = partida.historico.length > 1 ? partida.historico[partida.historico.length - 2] : null;
  return (
    <section className="secao">
      <div className="secao-titulo">Indicadores</div>
      <div className="indicadores">
        {conteudo.indicadores.map((def) => {
          const v = estado.indicadores[def.id];
          const delta = ultimoDeltaDoIndicador(partida, def.id);
          const piora = delta !== 0 && (def.bomQuando === 'baixo' ? delta > 0 : delta < 0);
          return (
            <div key={def.id} className="indicador" title={def.descricao}>
              <div className="nome">{def.nome}</div>
              <div className="valor">
                {v.toFixed(def.decimais)} <span className="unidade">{def.unidade}</span>
              </div>
              <div className={`tendencia ${delta === 0 ? 'estavel' : piora ? 'piora' : 'melhora'}`}>
                {delta === 0 ? '— estável' : `${delta > 0 ? '▲' : '▼'} ${Math.abs(delta).toFixed(def.decimais)} no mês`}
              </div>
            </div>
          );
        })}
      </div>

      <div className="secao-titulo">Congresso</div>
      <div className="blocos">
        {estado.blocos.map((b) => (
          <div key={b.id} className="bloco">
            <div className="nome">{b.id === 'base_governo' ? 'Sua base' : b.id === 'oposicao' ? 'Oposição' : 'Centrão'}</div>
            <div className="num">{b.disposicao.toFixed(0)}</div>
            <div className="cadeiras">{Math.round(b.cadeiras * 100)}% das cadeiras</div>
          </div>
        ))}
      </div>

      <div className="secao-titulo">Como cada Brasil vê o governo</div>
      <div>
        {conteudo.segmentos.map((seg) => {
          const v = estado.segmentos[seg.id];
          const cor = v >= 55 ? 'var(--positivo)' : v >= 35 ? 'var(--ouro)' : 'var(--alerta)';
          return (
            <div key={seg.id} className="segmento" title={seg.descricao}>
              <div className="linha1">
                <span className="nome">{seg.nome}</span>
                <span className="num">{v.toFixed(0)}%</span>
              </div>
              <div className="trilha">
                <div className="barra" style={{ width: `${v}%`, background: cor }} />
              </div>
            </div>
          );
        })}
      </div>
      {anterior && <div className="aviso-exogeno">Toque num indicador ou segmento para ver o que ele mede.</div>}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Aba: Decisões
// ---------------------------------------------------------------------------

function AbaDecisoes({
  partida,
  aoAbrirFicha,
  aoPassar,
  aoRenunciar,
}: {
  partida: Partida;
  aoAbrirFicha: (d: Decisao) => void;
  aoPassar: () => void;
  aoRenunciar: () => void;
}) {
  const { estado } = partida;
  const tomadas = new Set(estado.decisoesTomadas.map((r) => r.decisaoId));
  const arquetipo = conteudo.arquetipos.find((a) => a.id === estado.arquetipo)!;
  const disponiveis = useMemo(() => conteudo.decisoes.filter((d) => !tomadas.has(d.id)), [estado.decisoesTomadas.length]);

  return (
    <section className="secao">
      <div className="secao-titulo">Pautas na sua mesa</div>
      {disponiveis.map((d) => {
        const semCapital = estado.capitalPolitico < d.custoCapital;
        const prometida = arquetipo.promessas.includes(d.id);
        return (
          <button key={d.id} className={`decisao-item ${semCapital ? 'desabilitada' : ''}`} onClick={() => aoAbrirFicha(d)}>
            <div className="titulo">{d.titulo}</div>
            <div className="resumo">{d.resumo}</div>
            <div className="decisao-meta">
              <span className="etiqueta custo">◆ {d.custoCapital} de capital</span>
              <span className="etiqueta">{d.via === 'decreto' ? 'decreto' : d.via === 'pec' ? 'PEC (60%)' : 'projeto de lei (50%)'}</span>
              {d.reversibilidade === 'catraca' && <span className="etiqueta catraca">irreversível</span>}
              {prometida && <span className="etiqueta custo">promessa de campanha</span>}
              {semCapital && <span className="etiqueta">capital insuficiente</span>}
            </div>
          </button>
        );
      })}
      <button className="botao botao-perigo" onClick={() => { if (confirm('Renunciar à Presidência? A partida termina.')) aoRenunciar(); }}>
        Renunciar à Presidência
      </button>
      <div className="rodape-acoes">
        <button className="botao botao-primario" onClick={aoPassar}>
          Deixar o mês correr →
        </button>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Ficha de decisão (modal)
// ---------------------------------------------------------------------------

function FichaDecisao({
  decisao,
  partida,
  aoFechar,
  aoExecutar,
  aoVerPrecedente,
}: {
  decisao: Decisao;
  partida: Partida;
  aoFechar: () => void;
  aoExecutar: () => void;
  aoVerPrecedente: (p: Precedente) => void;
}) {
  const semCapital = partida.estado.capitalPolitico < decisao.custoCapital;
  const precedentesDaFicha = useMemo(() => {
    const ids = new Set(decisao.consequencias.flatMap((c) => c.precedentes));
    return conteudo.precedentes.filter((p) => ids.has(p.id));
  }, [decisao.id]);

  return (
    <div className="veu" onClick={aoFechar}>
      <div className="ficha" onClick={(e) => e.stopPropagation()}>
        <h3>{decisao.titulo}</h3>
        <p className="resumo">{decisao.resumo}</p>
        <div className="assessoria">
          <span className="quem">O que a assessoria projeta</span>
          {decisao.projecaoAssessoria}
        </div>
        <div className="ficha-grade">
          <div className="ficha-fato">
            <div className="k">Custo político</div>
            <div className="v">◆ {decisao.custoCapital} pontos</div>
          </div>
          <div className="ficha-fato">
            <div className="k">Via</div>
            <div className="v">{decisao.via === 'decreto' ? 'Decreto (não vota)' : decisao.via === 'pec' ? 'PEC — 60% do Congresso' : 'Projeto de lei — 50%'}</div>
          </div>
          <div className="ficha-fato">
            <div className="k">Reversibilidade</div>
            <div className="v">
              {decisao.reversibilidade === 'reversivel' ? 'Reversível' : decisao.reversibilidade === 'reversivel_com_custo' ? 'Reversível, com custo' : 'Catraca: não volta atrás'}
            </div>
          </div>
          <div className="ficha-fato">
            <div className="k">Fundamentos na história</div>
            <div className="v">{precedentesDaFicha.length} caso(s) documentado(s)</div>
          </div>
        </div>
        {precedentesDaFicha.length > 0 && (
          <div>
            <div className="secao-titulo" style={{ marginBottom: 8 }}>O que a história registra</div>
            {precedentesDaFicha.map((p) => (
              <button key={p.id} className="precedente-link" onClick={() => aoVerPrecedente(p)}>
                ⎘ {p.titulo} ({p.pais}, {p.periodo})
              </button>
            ))}
          </div>
        )}
        <div className="acoes">
          <button className="botao botao-fantasma" onClick={aoFechar}>
            Voltar
          </button>
          <button className="botao botao-primario" disabled={semCapital} onClick={aoExecutar}>
            {semCapital ? 'Capital insuficiente' : 'Executar esta decisão'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ficha de precedente (enciclopédia — RQ-P1)
// ---------------------------------------------------------------------------

function FichaPrecedente({ precedente, aoFechar }: { precedente: Precedente; aoFechar: () => void }) {
  return (
    <div className="veu" onClick={aoFechar} style={{ zIndex: 50 }}>
      <div className="ficha precedente-ficha" onClick={(e) => e.stopPropagation()}>
        <h4>{precedente.titulo}</h4>
        <div className="meta">
          {precedente.pais} · {precedente.periodo} · governo de matiz {precedente.matiz}
        </div>
        <p>
          <strong>Contexto.</strong> {precedente.contexto}
        </p>
        <p>
          <strong>A decisão.</strong> {precedente.decisao}
        </p>
        <strong style={{ fontSize: 14 }}>O que se observou:</strong>
        <ul>
          {precedente.efeitosObservados.map((e, i) => (
            <li key={i}>{e}</li>
          ))}
        </ul>
        <p>
          <strong>Prazos.</strong> {precedente.prazoEfeitos}
        </p>
        <div className="fontes">
          {precedente.fontes.map((f, i) => (
            <div key={i} className="fonte">
              {f.titulo} — {f.autoria}
              {f.ano ? ` (${f.ano})` : ''}
            </div>
          ))}
        </div>
        <div className="acoes">
          <button className="botao botao-fantasma" onClick={aoFechar}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Legado
// ---------------------------------------------------------------------------

function TelaLegado({ partida, aoReiniciar }: { partida: Partida; aoReiniciar: () => void }) {
  const legado = calcularLegado(partida.estado, conteudo);
  const titulo =
    legado.fim.tipo === 'mandato_concluido'
      ? 'Você chegou ao fim do mandato.'
      : legado.fim.tipo === 'impeachment'
        ? 'A história registra: impeachment.'
        : 'Você renunciou.';
  const veredito =
    legado.fim.tipo === 'impeachment'
      ? `Deposto em ${nomeDaData(legado.dataFim)}, com ${legado.aprovacaoFinal.toFixed(0)}% de aprovação. ${'motivo' in legado.fim ? `O relatório da comissão cita: ${legado.fim.motivo}.` : ''} O Milagre de Outubro terminou como os céticos previram — a pergunta que fica é quais decisões o levaram até aqui.`
      : legado.fim.tipo === 'renuncia'
        ? `A renúncia, em ${nomeDaData(legado.dataFim)}, poupou o desfecho mas não o julgamento: a história trata quem sai antes da hora com a mesma régua de quem é retirado.`
        : `${legado.aprovacaoFinal.toFixed(0)}% de aprovação ao final. Trinta anos depois, o verbete de enciclopédia sobre seu governo será escrito a partir do que está nesta página — compare o país que você recebeu com o que entregou.`;

  return (
    <section className="legado">
      <span className="legado-selo">O julgamento da história</span>
      <h2>{titulo}</h2>
      <p className="veredito">{veredito}</p>

      <div className="secao-titulo">O país: recebido → entregue</div>
      <div className="legado-tabela">
        {legado.indicadores.map((li) => (
          <div key={li.id} className="legado-linha">
            <span className="nome">{li.nome}</span>
            <span className="nums">
              <span className="antes">{li.recebido.toFixed(li.decimais)}</span>
              <span>→</span>
              <span className={`depois ${li.melhorou ? 'melhora' : 'piora'}`}>
                {li.entregue.toFixed(li.decimais)} {li.unidade}
              </span>
            </span>
          </div>
        ))}
      </div>

      <div className="secao-titulo">Como cada Brasil vai lembrar de você</div>
      <div className="legado-tabela">
        {legado.segmentos.map((ls) => (
          <div key={ls.id} className="legado-linha">
            <span className="nome">{ls.nome}</span>
            <span className={`memoria ${ls.memoria}`}>{ls.memoria === 'indiferenca' ? 'indiferença' : ls.memoria === 'magoa' ? 'mágoa' : ls.memoria}</span>
          </div>
        ))}
      </div>

      {legado.decisoesMaisConsequentes.length > 0 && (
        <>
          <div className="secao-titulo">Suas decisões mais consequentes</div>
          <div className="legado-tabela">
            {legado.decisoesMaisConsequentes.map((dc) => (
              <div key={dc.decisaoId} className="legado-linha">
                <span className="nome">
                  {dc.titulo}
                  {!dc.aprovada && ' (derrotada no Congresso)'}
                </span>
                <span className="nums antes">{nomeDaData(dataDoTurnoStr(dc.turno))}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <button className="botao botao-primario" onClick={aoReiniciar}>
        Tentar de novo — e diferente
      </button>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Utilitários de exibição
// ---------------------------------------------------------------------------

function nomeDoAlvo(delta: DeltaRelatado): string {
  if (delta.alvo.tipo === 'indicador') return conteudo.indicadores.find((i) => i.id === (delta.alvo as { id: string }).id)?.nome ?? '';
  if (delta.alvo.tipo === 'segmento') return conteudo.segmentos.find((s) => s.id === (delta.alvo as { id: string }).id)?.nome ?? '';
  if (delta.alvo.tipo === 'bloco') return 'Congresso';
  return 'Capital político';
}

function pioraDoDelta(delta: DeltaRelatado): boolean {
  if (delta.alvo.tipo === 'indicador') {
    const def = conteudo.indicadores.find((i) => i.id === (delta.alvo as { id: string }).id);
    if (!def) return false;
    return def.bomQuando === 'baixo' ? delta.direcao === 'alta' : delta.direcao === 'queda';
  }
  return delta.direcao === 'queda';
}

function ultimoDeltaDoIndicador(partida: Partida, id: (typeof conteudo.indicadores)[number]['id']): number {
  const ultimo = partida.historico[partida.historico.length - 1];
  if (!ultimo) return 0;
  const d = ultimo.relatorio.deltas.find((x) => x.alvo.tipo === 'indicador' && x.alvo.id === id);
  return d ? d.valorAtual - d.valorAnterior : 0;
}

function dataDoProximoTurno(turnoAtual: number): string {
  const turno = turnoAtual + 1;
  const ano = 2027 + Math.floor((turno - 1) / 12);
  const mes = ((turno - 1) % 12) + 1;
  return `${ano}-${String(mes).padStart(2, '0')}`;
}

function dataDoTurnoStr(turno: number): string {
  const ano = 2027 + Math.floor((turno - 1) / 12);
  const mes = ((turno - 1) % 12) + 1;
  return `${ano}-${String(mes).padStart(2, '0')}`;
}
