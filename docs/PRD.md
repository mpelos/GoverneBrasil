# PRD — Governe Brasil

**Simulador de Política Brasileira — Documento de Requisitos de Produto**
**Versão:** 0.4 (0.2: questões em aberto resolvidas — seção 25; 0.3: objetivo primário e requisitos de evidência — seções 1.1, 11, 20; 0.4: premissa canônica "Milagre de Outubro" — seção 12.2 e Q7)
**Data:** Julho de 2026
**Escopo deste documento:** exclusivamente produto. Nenhuma decisão técnica (stack, arquitetura, infraestrutura) é definida aqui.

---

## 1. Visão

Um simulador de política em que o jogador governa o Brasil — como **Presidente da República**, com todas as restrições institucionais reais, ou como **Ditador**, sem elas — e toma as decisões que sempre quis tomar, inclusive (e principalmente) as polêmicas. O simulador responde não com opinião, mas com **consequências**: efeitos de curto, médio e longo prazo, sobre grupos sociais distintos, fundamentados em precedentes históricos documentados, comportamento humano observado e literatura de ciência política, economia e antropologia.

**Frase-tese do produto:**

> "Você acha que sabe o que o Brasil precisa? Governe. E veja o que a história diz que acontece."

O produto não diz ao jogador o que é certo. Ele mostra **quem ganha, quem perde, quando, e a que custo** — e cita as fontes.

### 1.1 Objetivo primário do produto

**Convencer o jogador — pela experiência, não pelo discurso — de que governar um país é muito mais difícil do que parece, e que toda decisão tem consequências que ele não imaginava.** Tudo o mais (entretenimento, viralização, receita) é meio para esse fim.

Disso decorre a estratégia central de credibilidade: **os mais fanáticos sempre dirão que o jogo é enviesado — isso é dado, não risco evitável.** A resposta do produto não é convencê-los, e sim tornar a acusação *custosa*: cada consequência relevante vem lastreada em fatos históricos documentados e estudos sobre comportamento humano, visíveis a um toque. Quem acusar viés terá que contestar a história e a literatura, não a opinião do jogo. O público-alvo real da estratégia de credibilidade não é o fanático — é a maioria persuadível que assiste à discussão e verifica quem tem fontes.

Corolários operacionais (detalhados nas seções 10, 11, 17 e 20):
1. **Densidade de referência é a feature número 1** do produto — recebe mais investimento editorial que qualquer outra;
2. Nenhuma consequência relevante sem fonte ou sem declaração explícita de incerteza;
3. A mudança de percepção do jogador sobre a dificuldade de governar é medida diretamente (seção 20.1).

---

## 2. O problema que o produto resolve

### 2.1 O problema do usuário

O debate político brasileiro é dominado por soluções simples para problemas complexos: "é só reduzir imposto", "é só tabelar preço", "é só prender todo mundo", "é só fechar o Congresso", "é só imprimir dinheiro para os pobres". Essas convicções raramente são testadas contra evidência — e não existe nenhum espaço, lúdico ou educativo, onde uma pessoa comum possa *experimentar* sua tese de governo e observar as consequências sistêmicas.

### 2.2 Por que os produtos existentes não resolvem

- **Simuladores políticos internacionais** (Democracy 4, Tropico, Suzerain): não modelam o Brasil — presidencialismo de coalizão, STF, hiperinflação como memória viva, Centrão, evangélicos como força política, dependência de commodities. São caixas-pretas matemáticas sem lastro em evidência citável, e o tom é ou tecnocrático ou caricato.
- **Conteúdo educativo sobre política**: é passivo (vídeos, textos), não experiencial, e quase sempre percebido como enviesado por metade do público.
- **Jogos de estratégia genéricos**: divertem, mas não têm compromisso com plausibilidade histórica nem pretensão de ensinar mecanismos reais.

### 2.3 A oportunidade

Existe um vácuo: **entretenimento sério sobre política brasileira, com lastro em evidência, que respeita a inteligência do jogador de qualquer espectro ideológico.** O Brasil é um país obcecado por política, com altíssima polarização e baixíssima alfabetização institucional — o pior e o melhor mercado possível para este produto, dependendo apenas da execução do princípio de neutralidade (seção 5).

---

## 3. Público-alvo

### 3.1 Personas primárias

**P1 — O Convicto (núcleo do produto)**
Homem ou mulher, 20–55 anos, politicamente engajado (de qualquer lado), consome política diariamente, tem certezas fortes ("o problema do Brasil é X"). Chega ao produto pelo desafio implícito: *prove que sua ideia funciona*. É o usuário que gera viralização — ele vai compartilhar o resultado, seja para se vangloriar, seja para contestar o simulador.

**P2 — O Curioso Institucional**
18–35 anos, interessado em entender "como o poder funciona de verdade", consome canais de análise política, podcasts, videoensaios. Menos militante, mais explorador. Joga os dois modos para comparar. É o usuário de maior retenção.

**P3 — O Educador**
Professor de história, sociologia, geografia ou atualidades (ensino médio e cursinho), buscando ferramenta de engajamento em sala. Não é foco do MVP, mas é **a persona que sustenta o modelo de negócio** (seção 21): o produto é gratuito para o público geral e monetiza por licenças institucionais educacionais. Requisitos do Educador (sessões guiadas, ferramentas de turma, relatórios de decisão, linguagem adequada) entram no roadmap a partir da Fase 2, não como "longo prazo".

### 3.2 Antipúblico (quem o produto NÃO atende)

- Quem busca confirmação ideológica: o produto vai frustrá-lo por design.
- Quem busca sátira ou humor político partidarizado: o tom do produto é sério-acessível, não panfletário.
- Crianças: o conteúdo trata de temas adultos (violência de Estado, tortura em contexto histórico, colapso econômico) — classificação indicativa mínima de 14 anos.

---

## 4. Proposta de valor e diferenciais

| Diferencial | Descrição | Por que é defensável |
|---|---|---|
| **Consequências com fonte** | Todo desdobramento relevante cita o precedente histórico ou o estudo que o fundamenta | Transforma "a IA/o jogo acha" em "a história registrou"; é a resposta a qualquer acusação de viés |
| **Brasil profundo** | Modela as especificidades brasileiras que nenhum jogo internacional modela | Exige curadoria local intensa — barreira de entrada real |
| **Dois modos, uma tese** | Presidente e Ditador sobre o mesmo país permitem ao jogador *sentir* o papel das instituições, sem sermão | Pedagogia experiencial; o contraste é o argumento |
| **Neutralidade mecânica** | O simulador modela mecanismos, não moral; toda decisão tem ganhos reais e custos reais | Único posicionamento que sobrevive à polarização brasileira |
| **Compartilhabilidade do resultado** | O "legado" de cada mandato é um artefato compartilhável e provocativo | Motor de crescimento orgânico embutido no produto |

---

## 5. Princípios editoriais (inegociáveis)

Estes princípios governam todas as decisões de conteúdo e design. Conflitos de design se resolvem por eles, nesta ordem.

### 5.1 Mecanismos, não moral

O simulador **nunca** rotula uma decisão como certa ou errada, boa ou má. Ele mostra efeitos: quem é beneficiado, quem é prejudicado, em que prazo, com que intensidade e com que grau de certeza histórica. O julgamento é sempre do jogador.

### 5.2 Simetria de rigor

Teses associadas à esquerda e à direita recebem **o mesmo rigor de modelagem**. Se "congelar preços" mostra desabastecimento (precedente: Plano Cruzado), "cortar impostos sem cortar gastos" mostra crise fiscal (precedentes documentados). O produto deve frustrar dogmas de todos os lados com a mesma consistência. Teste editorial permanente: *um militante de cada lado deve sair igualmente incomodado e igualmente incapaz de apontar favorecimento.*

### 5.3 Evidência acima de plausibilidade

Quando não houver precedente ou literatura para fundamentar uma consequência, o simulador **declara a incerteza** ("não há precedente claro; projeção de baixa confiança") em vez de inventar um resultado verossímil. Honestidade epistêmica é feature, não limitação.

### 5.4 Complexidade sem hermetismo

O jogador não precisa ter formação em economia ou ciência política. Todo conceito técnico usado (risco-país, capital político, base aliada) é explicável em linguagem simples dentro do próprio produto, no momento em que aparece.

### 5.5 O Brasil real, com nomes fictícios

O simulador modela o Brasil real — suas instituições, sua história, seus grupos de pressão — mas **não usa figuras políticas reais vivas nem partidos reais**. Personagens são arquétipos fictícios reconhecíveis por função ("o líder do bloco fisiológico", "a ministra técnica", "o pastor-deputado"), nunca caricaturas de indivíduos identificáveis. Precedentes históricos citam fatos e governos passados pelo nome (Plano Real, confisco de 1990, AI-5), pois são registro histórico — mas a simulação presente é ficcional. Isto é ao mesmo tempo princípio ético e blindagem jurídica/reputacional.

### 5.6 Temas sensíveis com gravidade, nunca com glamour

O modo Ditador inevitavelmente toca em censura, repressão, violência de Estado. O produto trata esses temas com o peso que têm: as consequências humanas são mostradas (com sobriedade, sem gore), os custos históricos são citados, e o jogo jamais recompensa esteticamente a crueldade. A repressão pode "funcionar" mecanicamente no curto prazo — porque historicamente funcionou — mas o produto mostra o que ela custou e custa, sempre.

---

## 6. Visão geral da experiência

### 6.1 O loop central

O jogo é **por turnos**, cada turno representando um período de governo (referência: 1 turno ≈ 1 mês de mandato; a granularidade exata será validada em playtest).

Cada turno segue o ciclo:

1. **Briefing** — o jogador recebe o estado do país: indicadores, humor dos grupos sociais, notícias do turno, alertas dos ministros/assessores.
2. **Decisão** — o jogador escolhe entre agir sobre a agenda que quiser (pautas disponíveis) e/ou reagir a eventos que se impõem (crises, escândalos, pressões).
3. **Reação do sistema** — os atores respondem: Congresso vota ou trava, mercado precifica, imprensa noticia, ruas se manifestam, aliados cobram.
4. **Consequências** — indicadores se movem (alguns imediatamente, outros com defasagem de vários turnos), e o jogador vê **por que**, com os precedentes que fundamentam cada efeito.
5. **Narrativa** — o turno se fecha com a crônica do período: manchetes, bastidores, um retrato vivo do país reagindo ao governo.

### 6.2 A sensação-alvo

O jogador deve sentir, nesta ordem ao longo da experiência:

1. **Poder** — "finalmente posso fazer o que sempre defendi" (primeiros turnos);
2. **Atrito** — "por que é tão difícil fazer algo simples?" (o sistema resiste — e o jogo explica por quê);
3. **Dilema** — "toda escolha tem um custo que eu não tinha considerado";
4. **Compreensão** — "agora entendo por que governos reais fazem o que fazem" (o momento de valor central do produto);
5. **Vontade de recomeçar** — "e se eu tivesse feito diferente?" (rejogabilidade).

### 6.3 Duração e estrutura de uma partida

- **Modo Presidente:** um mandato de 4 anos (48 turnos mensais), com possibilidade de reeleição — a campanha de reeleição é, em si, um sistema de jogo (seção 8.7). Partida completa alvo: 2–5 horas, jogável em sessões curtas com salvamento.
- **Modo Ditador:** sem duração fixa — o jogo continua enquanto o jogador mantiver o poder. A partida termina por deposição, morte, colapso ou abdicação. A sobrevivência é o próprio desafio.

---

## 7. O estado do país (o que é simulado)

Esta seção define **o que** o produto simula, em nível de produto — as dimensões que o jogador vê, entende e influencia. Como cada dimensão é calculada é decisão posterior (fora do escopo deste PRD).

### 7.1 Dimensões econômicas

| Dimensão | O que representa | Por que importa no jogo |
|---|---|---|
| Inflação | Variação de preços percebida pela população | A memória da hiperinflação é trauma nacional; inflação alta corrói popularidade mais rápido que qualquer outro indicador |
| Emprego e renda | Desemprego, informalidade, renda real | O indicador que a base popular sente na pele |
| Câmbio e reservas | Valor do real, reservas internacionais | Canal de transmissão de crises; sensível a sinalizações do governo |
| Contas públicas | Déficit/superávit, dívida/PIB | Restrição estrutural de tudo; ignorá-la cobra juros — literalmente |
| Risco-país e investimento | Confiança de investidores, fuga/entrada de capital | Reage a *sinais* e expectativas, não só a fatos — modela o componente psicológico do mercado |
| Desigualdade | Concentração de renda, pobreza, miséria | Move-se lentamente; eixo central de várias agendas de governo |
| Commodities (exógeno) | Preços internacionais de soja, minério, petróleo | O vento a favor ou contra que o presidente não controla — mas leva crédito ou culpa |

### 7.2 Dimensões sociais

| Dimensão | O que representa |
|---|---|
| Segurança pública | Homicídios, facções, sensação de segurança — com dinâmicas regionais distintas |
| Saúde | Capacidade do SUS, filas, indicadores sanitários; vulnerável a crises (epidemias) |
| Educação | Qualidade e acesso; a dimensão de retorno mais lento do jogo (efeitos em décadas — deliberadamente frustrante e pedagógica) |
| Coesão social | Nível de polarização, confiança interpessoal e nas instituições, clima de rua |
| Ambiente e Amazônia | Desmatamento, imagem ambiental internacional — dimensão com forte acoplamento externo (sanções, acordos, boicotes) |

### 7.3 Dimensões institucionais

| Dimensão | O que representa |
|---|---|
| Capital político | A moeda central do modo Presidente: capacidade de aprovar pautas no Congresso. Consome-se ao gastar, regenera-se com popularidade, vitórias e concessões |
| Relação com o Congresso | Composição da base, custo de coalizão (cargos, emendas), humor do bloco fisiológico |
| Relação com o Judiciário | STF como ator com agenda própria: pode derrubar atos, abrir inquéritos, reagir a ataques |
| Forças Armadas | Coesão, lealdade ao governo, apetite político — dimensão discreta no modo Presidente, central no modo Ditador |
| Imprensa | Liberdade, hostilidade/simpatia ao governo, capacidade de pautar a opinião pública |
| Integridade institucional | Medida agregada da saúde da democracia — erode com atropelos, recupera-se muito devagar |

### 7.4 Dimensões externas

| Dimensão | O que representa |
|---|---|
| Relações com potências | EUA, China, Europa — com interesses conflitantes entre si (alinhar-se a um cobra preço com o outro) |
| Vizinhança e Mercosul | Integração regional, crises migratórias, relações bilaterais |
| Organismos e mercados globais | FMI, ONU, OMC, agências de rating, acordos climáticos |
| Reputação internacional | Imagem do país e do governante — no modo Ditador, degrada estruturalmente e habilita sanções |

### 7.5 Requisitos transversais do estado

- **RQ-E1 — Visibilidade imperfeita:** o jogador não vê "o estado real" — vê relatórios, que têm atraso e imprecisão realistas. No modo Ditador, essa distorção **aumenta com o medo**: subordinados de ditadores mentem (fenômeno historicamente documentado), e o jogo modela isso — os relatórios ficam progressivamente mais otimistas que a realidade.
- **RQ-E2 — Interdependência:** nenhuma dimensão é isolada; toda intervenção relevante em uma dimensão produz efeitos em pelo menos outra (e o jogo torna esses acoplamentos descobríveis).
- **RQ-E3 — Inércia diferenciada:** cada dimensão tem sua velocidade histórica realista — câmbio reage em horas, educação em décadas. A frustração com prazos longos é intencional e deve ser comunicada, não escondida.
- **RQ-E4 — Ponto de partida configurável:** partidas começam em cenários distintos (seção 12), com estados iniciais diferentes.

---

## 8. Atores e grupos sociais

O coração comportamental do produto. O Brasil do jogo não é uma massa homogênea com um "índice de aprovação" — é um conjunto de grupos com interesses, memórias e comportamentos próprios, baseados em pesquisa de opinião histórica e literatura antropológica/sociológica sobre o país.

### 8.1 Segmentos da população

Cada segmento tem: peso eleitoral, distribuição regional, pautas prioritárias, sensibilidades específicas e **memória** (reage ao histórico do governo, não só ao último ato).

Segmentos mínimos do lançamento:

1. **Base popular urbana** — sensível a emprego, custo de vida, transferências de renda e segurança.
2. **Trabalhadores informais** — quase metade da força de trabalho real; reagem de forma distinta do trabalhador formal a regulações trabalhistas.
3. **Classe média urbana** — sensível a impostos, serviços públicos, corrupção; historicamente volátil e formadora de onda de opinião.
4. **Evangélicos** — pauta de costumes, forte coesão de voto, liderancas com poder de mobilização própria; crescimento demográfico contínuo.
5. **Católicos e outros** — pauta social difusa, menor coesão política.
6. **Agronegócio** — pauta econômica e fundiária clara, forte bancada, peso exportador.
7. **Empresariado industrial e serviços** — crédito, impostos, previsibilidade regulatória.
8. **Mercado financeiro** — o segmento mais rápido e mais volátil; reage a *sinalizações* antes de fatos.
9. **Funcionalismo público** — reage a reformas administrativas e reajustes; capacidade de paralisação.
10. **Movimentos sociais organizados** — terra, moradia, sindicatos; capacidade de mobilização de rua.
11. **Juventude urbana conectada** — pauta comportamental e ambiental, alta atividade em redes, baixa fidelidade.
12. **Populações do Norte/Nordeste vs. Sul/Sudeste** — o eixo regional cruza todos os anteriores e modula reações (requisito: o jogo deve representar a clivagem regional, não tratar o país como um bloco).

**RQ-A1:** cada segmento reage à mesma decisão de forma potencialmente oposta, e o jogador vê essa divergência explicitamente (ex.: painel de reação por segmento após cada decisão relevante).

**RQ-A2:** segmentos têm **limiar de ruptura**: acumulação de insatisfação gera eventos qualitativos (greves, panelaços, manifestações massivas, debandada de apoio), não apenas queda numérica.

### 8.2 Atores institucionais (personagens)

O jogo tem elenco: personagens fictícios arquetípicos que dão rosto às instituições. Requisitos:

- **RQ-A3:** o **Congresso** é representado por líderes de blocos (base ideológica, oposição ideológica, bloco fisiológico/"Centrão") com os quais o jogador negocia diretamente. O bloco fisiológico não tem ideologia: tem preço (cargos, emendas, pautas de interesse) — e cumprir ou trair acordos com ele tem memória.
- **RQ-A4:** o **STF** age por iniciativa própria em resposta a atos do governo — não é apenas obstáculo passivo, mas ator com agenda e reputação institucional a defender.
- **RQ-A5:** os **ministros/assessores** do jogador têm competência e lealdade variáveis; escolher a equipe (técnicos vs. aliados políticos) é decisão de jogo com trade-offs reais (gabinete técnico governa melhor e negocia pior; gabinete político aprova pautas e produz escândalos).
- **RQ-A6:** a **imprensa** amplifica, enquadra e pauta — o mesmo fato pode virar escândalo ou nota de rodapé dependendo da relação do governo com ela e do contexto. Ataques à imprensa têm efeitos duplos documentados: energizam a base e deterioram o ambiente institucional.
- **RQ-A7:** a **oposição** existe e joga: explora erros, obstrui pautas, apresenta narrativas alternativas, cresce quando o governo encolhe.

---

## 9. O sistema de decisões

### 9.1 Tipos de decisão

| Tipo | Descrição | Exemplo |
|---|---|---|
| **Agenda (proativa)** | Pautas que o jogador escolhe perseguir | Reforma tributária, programa de transferência, privatização, tabelamento de preços |
| **Reativa (eventos)** | Crises e fatos que exigem resposta | Greve dos caminhoneiros, epidemia, escândalo no governo, desastre ambiental |
| **Negociação** | Interações diretas com atores | Fechar acordo com o Centrão, nomear ministro, ceder pauta em troca de votos |
| **Comunicação** | Como o governo fala | Pronunciamento, enfrentamento público de um ator, silêncio estratégico |
| **Extraordinárias (modo Ditador)** | Ações fora do arcabouço legal | Censura, fechamento do Congresso, perseguição a opositores |

### 9.2 Requisitos do sistema de decisões

- **RQ-D1 — As polêmicas são o cardápio.** O catálogo de decisões deve incluir, desde o lançamento, as teses mais populares do debate público brasileiro de todos os espectros. Lista mínima de lançamento (a expandir): tabelamento/congelamento de preços; controle de aluguéis; redução drástica de impostos; imprensa estatal vs. privatização de estatais; armamento da população vs. desarmamento; descriminalização de drogas vs. endurecimento penal; renda básica universal; fim do teto de gastos vs. austeridade radical; intervenção militar na segurança; reforma agrária acelerada; fechamento vs. abertura comercial radical; impressão de dinheiro para programas sociais; pena de morte; redução da maioridade penal; estatização de setores; fim de concessões de mídia. *O produto existe para que essas teses sejam testáveis.*
- **RQ-D2 — Toda decisão tem ficha completa:** o que é, o que promete, o que a assessoria projeta (com viés realista do assessor), custo político estimado, e — após executada — a cadeia de consequências com fontes.
- **RQ-D3 — Implementação não é automática:** decidir não é fazer. Entre a canetada e a realidade existem Congresso, Judiciário, burocracia, estados e municípios, e capacidade estatal. Uma lei aprovada pode ser mal implementada; um decreto pode ser ignorado na ponta. O jogo modela a distância entre intenção e execução — uma das lições centrais do produto.
- **RQ-D4 — Decisões compostas:** o jogador pode calibrar decisões relevantes (ex.: reforma tributária ampla vs. fatiada; congelamento total vs. de itens essenciais), com consequências distintas — evita o falso binário.
- **RQ-D5 — Reversibilidade assimétrica:** algumas decisões são reversíveis com custo; outras são catracas (uma vez feitas, mudam o jogo permanentemente — ex.: quebra de confiança institucional, confisco de poupança). O jogo sinaliza o grau de reversibilidade *antes* da decisão.

---

## 10. O sistema de consequências

O núcleo do produto. Se esta seção falhar, o produto não existe.

### 10.1 Anatomia de uma consequência

Toda consequência relevante apresentada ao jogador tem:

1. **Efeito** — o que mudou (indicador, humor de segmento, evento disparado);
2. **Prazo** — imediato, curto (meses), médio (1–2 anos), longo (além do mandato);
3. **Mecanismo** — a explicação causal em linguagem acessível ("congelar preços abaixo do custo faz produtores deixarem de ofertar; a escassez aparece nas prateleiras antes de aparecer nos índices");
4. **Precedente/fonte** — o caso histórico ou a literatura que fundamenta o efeito (seção 11);
5. **Grau de confiança** — consenso histórico forte / evidência mista / sem precedente claro (projeção).

### 10.2 Requisitos

- **RQ-C1 — Efeitos de segunda e terceira ordem:** as consequências não param no efeito direto. Congelamento de preços → desabastecimento → mercado paralelo → corrosão da confiança no plano → remarcação preventiva ao fim do congelamento. Cadeias assim são o conteúdo pedagógico central.
- **RQ-C2 — Defasagem como mecânica:** boa parte das consequências chega turnos depois da decisão, quando o jogador já está ocupado com outra coisa. O produto deve ajudar o jogador a *rastrear* a origem ("isto é consequência daquilo que você fez em março") — a atribuição causal explícita é o que transforma frustração em aprendizado.
- **RQ-C3 — Consequências distributivas sempre:** toda consequência macro mostra seu recorte micro: quem exatamente ganhou e perdeu (por segmento, por região). "O PIB cresceu" nunca aparece sozinho.
- **RQ-C4 — Incerteza honesta:** decisões sem precedente claro produzem resultados dentro de uma faixa declarada de incerteza, e o jogo diz isso ("nenhum país fez exatamente isto nestas condições; projeção de baixa confiança baseada em casos parcialmente análogos: X, Y").
- **RQ-C5 — O acaso existe, mas não domina:** eventos exógenos (choque de commodities, crise global, desastre natural, pandemia) acontecem e são claramente sinalizados como exógenos — o jogo nunca deixa o jogador confundir azar com consequência, nem consequência com azar.
- **RQ-C6 — Consequências sobre o próprio jogador:** decisões afetam a figura do governante — desgaste, escândalos que respingam, processos (no modo Presidente: risco real de impeachment; no modo Ditador: risco real de deposição e de julgamento posterior).

### 10.3 O que o sistema de consequências NUNCA faz

- Nunca pune ideologia; pune apenas mecanismos que historicamente falharam, de qualquer ideologia.
- Nunca produz resultado sem explicação acessível.
- Nunca esconde o custo de uma decisão "boa" nem o benefício de uma decisão "má" — se historicamente houve benefício de curto prazo, ele aparece (com seu custo posterior).

---

## 11. A Biblioteca de Precedentes

A fundação de credibilidade do produto e seu principal ativo de conteúdo.

### 11.1 O que é

Um acervo curado com **dois tipos de fundamento**, que juntos lastreiam as consequências simuladas:

1. **Casos históricos estruturados** — brasileiros e internacionais. Cada caso contém: contexto, decisão tomada, efeitos observados (com prazos), fontes acadêmicas/documentais, e grau de analogia aplicável. O caso histórico é o fundamento mais persuasivo para o público leigo ("aconteceu, está registrado").
2. **Estudos e consensos da literatura** — achados estruturados de economia, ciência política, antropologia e psicologia social que fundamentam *mecanismos* (não só episódios): efeitos documentados de controles de preços, evidência experimental de transferências de renda (RCTs), literatura sobre comportamento de coalizões, dinâmica de multidões e protestos, efeitos da censura sobre a qualidade da informação em regimes fechados, ciclos populistas, psicologia da inflação. Cada achado contém: o mecanismo, o grau de consenso na literatura (consenso forte / evidência mista / disputa aberta), e as referências-chave.

A combinação é a força retórica do produto: o caso histórico dá o exemplo concreto, o estudo mostra que não foi acaso — é padrão de comportamento humano.

### 11.2 Acervo mínimo de lançamento (núcleo brasileiro)

- **Economia:** Plano Cruzado e congelamento de preços (1986); confisco da poupança (Collor, 1990); hiperinflação 1980–94 e Plano Real (1994); crise cambial de 1999; apagão de 2001; boom de commodities (2004–2011); nova matriz econômica e recessão (2014–2016); teto de gastos (2016); greve dos caminhoneiros (2018).
- **Instituições:** AI-5 e ditadura militar (1964–85) — economia, repressão, censura, "milagre" e dívida; impeachments de 1992 e 2016; mensalão e presidencialismo de coalizão; Lava Jato — efeitos econômicos e institucionais.
- **Social:** Bolsa Família e transferência condicionada (evidência de impacto); UPPs no Rio — ascensão e colapso; estatuto do desarmamento e políticas de segurança comparadas entre estados.

### 11.3 Acervo internacional mínimo (analogias)

- Controle de preços e desabastecimento: Venezuela (2003–), Argentina (recorrente), EUA (Nixon, 1971).
- Hiperinflações e estabilizações: Alemanha (1923), Argentina (1989, 2023–), Zimbábue, Israel (1985).
- Autocratização e suas fases: Venezuela (Chávez/Maduro), Hungria (Orbán), Turquia (Erdoğan), Peru (Fujimori), Chile (Pinochet — incluindo os resultados econômicos e o custo humano, ambos documentados).
- Renda básica e transferências: experimentos documentados (Finlândia, Kenya/GiveDirectly, Maricá).
- Drogas: Portugal (descriminalização), Filipinas (guerra às drogas de Duterte), Uruguai (regulação da cannabis).

### 11.4 Requisitos

- **RQ-P1:** todo precedente citado ao jogador é consultável dentro do produto — uma "enciclopédia" navegável com o resumo do caso e as fontes. O jogador curioso pode se aprofundar sem sair do jogo.
- **RQ-P2:** a curadoria tem **processo editorial documentado**: critérios de inclusão, revisão por mais de uma pessoa, política de fontes (prioridade a literatura acadêmica revisada e dados oficiais; jornalismo apenas como fonte complementar de fatos).
- **RQ-P3:** o acervo é vivo: cresce continuamente, e casos são revisados quando a literatura evolui.
- **RQ-P4:** quando um caso é contestado na literatura (ex.: efeitos de política de segurança são notoriamente disputados), o produto apresenta a disputa em vez de escolher um lado.
- **RQ-P5 — Cobertura de evidência como gate de conteúdo:** nenhuma decisão entra no catálogo sem que suas consequências principais estejam fundamentadas. Padrão-alvo por consequência relevante: **pelo menos 1 caso histórico E, quando a literatura existir, pelo menos 1 estudo/consenso acadêmico**. Consequências sem fundamento disponível só entram com o selo explícito de projeção de baixa confiança (RQ-C4) — e a proporção dessas deve ser minoria monitorada (métrica na seção 20.3).
- **RQ-P6 — Dupla fundamentação preferencial:** para as decisões-tese mais polêmicas (RQ-D1), buscar fundamentação em **múltiplos casos de contextos ideológicos distintos** (ex.: controle de preços falhou sob Sarney, sob Maduro e sob Nixon — três matizes políticos). Isso desarma a leitura partidária do resultado melhor do que qualquer argumento: o mecanismo não tem ideologia.
- **RQ-P7 — Bibliografia pública:** a lista completa de casos, estudos e fontes do produto é publicada abertamente (junto à metodologia — RQ-CR3), consultável fora do jogo, citável por professores e verificável por críticos.

---

## 12. Modo Presidente

### 12.1 Fantasia central

"Governar o Brasil real": todo o poder formal do cargo, e todas as suas amarras. O jogo é sobre **negociar, priorizar e pagar custos** — a arte do possível.

### 12.2 A premissa canônica: o Milagre de Outubro

Toda partida do Modo Presidente começa no mesmo ponto: **1º de janeiro de 2027**. Na eleição de outubro de 2026, o jogador — um azarão que nenhuma pesquisa levava a sério — derrotou, num resultado que ninguém esperava, os dois polos que dominavam a política nacional: **o ex-presidente histórico da esquerda, que buscava mais um mandato**, e **o herdeiro político do clã conservador**. A imprensa chamou de "Milagre de Outubro". (Os derrotados são arquétipos inconfundíveis, mas fictícios e sem nome real — princípio 5.5, reafirmado na decisão Q7 da seção 25.)

A premissa não é só narrativa — é a primeira lição do jogo, embutida no estado inicial:

- **Vitória sem estrutura:** o jogador ganhou a eleição, não o poder. Não tem partido grande, não tem bancada própria, não fez alianças — o Congresso eleito pertence aos outros. Capital político inicial baixíssimo apesar da popularidade alta.
- **Expectativa impossível:** metade do país projetou nele a esperança de "acabar com a velha política"; a outra metade espera vê-lo falhar em seis meses. A lua de mel é intensa e curtíssima.
- **Os polos não morreram:** as duas forças derrotadas seguem vivas, feridas e dominantes no Congresso, nos estados e nas ruas — e têm todos os incentivos para provar que o milagre foi um acidente.
- **O país real de 2027:** o estado inicial (economia, contas públicas, segurança) parte de uma extrapolação plausível e documentada do Brasil real de 2026 — coerente com o compromisso de evidência (seção 1.1).

### 12.3 Estrutura

- Início: posse em janeiro de 2027 sob a premissa acima. O jogador escolhe entre **3–4 arquétipos do candidato-milagre** — qual plataforma improvável venceu: ex.: o liberal reformista, o conservador moderado de fora do clã, a dissidência trabalhista, o tecnocrata apolítico. Cada arquétipo define quem votou nele, o que prometeu e qual base o cobra — promessas de campanha viram expectativas cobradas em jogo, e governar contra a própria base tem custo (a mecânica da traição de expectativas é historicamente central). Customização completa de perfil é candidata a fase posterior, nunca ao MVP.
- Mandato de 48 turnos com marcos fixos: montagem do governo, primeiros 100 dias (lua de mel decrescente), eleições municipais do meio (termômetro), último ano (tudo fica mais caro politicamente), reeleição.
- **Sistemas exclusivos do modo:** capital político como recurso central; coalizão como construção contínua (não estado); calendário eleitoral como relógio de pressão; impeachment como espada permanente (condições: popularidade baixa + escândalo + maioria hostil — o jogo torna as condições legíveis).

### 12.4 Condições de fim

- **Fim natural:** término do mandato → tela de legado (seção 15).
- **Reeleição:** um segundo mandato com capital renovado porém expectativas maiores.
- **Impeachment:** derrota política — o jogo mostra a cadeia de erros que levou até ele.
- **Renúncia:** sempre disponível; o legado registra.

### 12.5 A tentação autoritária (ponte entre modos)

O modo Presidente inclui decisões que *flertam* com o atropelo institucional (decretos no limite, confronto com o STF, uso da máquina). O jogo as permite — e modela a reação institucional realista. Em condições extremas, o jogador pode tentar a ruptura completa: se bem-sucedida (as condições são difíceis e historicamente calibradas — apoio militar, apoio popular, paralisia institucional), **a partida converte-se em modo Ditador**. Esta transição é uma das experiências mais importantes do produto: autocratização não é um botão, é um processo — e o jogo o modela como tal.

## 13. Modo Ditador

### 13.1 Fantasia central

"E se ninguém pudesse me parar?" — o jogador testa a hipótese do déspota esclarecido, uma das mais populares e menos examinadas do debate público. O jogo responde com o que a história documenta sobre poder sem freios.

### 13.2 O que muda em relação ao modo Presidente

| Aspecto | Presidente | Ditador |
|---|---|---|
| Congresso/STF | Restrições centrais | Fechados, tutelados ou decorativos — deixam de restringir |
| Recurso central | Capital político | **Lealdade** (militar, do círculo íntimo) e **medo/legitimidade** |
| Informação | Relatórios imperfeitos | Relatórios progressivamente **mentirosos** (RQ-E1) — o preço epistêmico da tirania |
| Ameaça principal | Impeachment, eleição | Golpe interno, insurreição, colapso, isolamento internacional |
| Velocidade de decisão | Lenta (negociação) | Imediata — a sedução do modo |
| Reversibilidade | Muitas portas de saída | Catraca: cada escalada repressiva fecha portas de saída (anistia fica mais improvável, exílio mais provável) |
| Mundo externo | Parceiro negocial | Sanções progressivas, pária ou cliente de potência protetora |

### 13.3 Sistemas exclusivos do modo

- **RQ-DIT1 — Lealdade e paranoia:** o círculo de poder (generais, cúpula de segurança, oligarcas aliados) tem lealdade individual dinâmica. Purgas aumentam obediência de curto prazo e incompetência/ressentimento de longo prazo (precedentes documentados). O dilema do ditador — não saber quem é leal — é mecânica central.
- **RQ-DIT2 — Repressão com curva realista:** repressão reduz oposição visível e aumenta oposição latente; censura melhora a narrativa e piora a informação disponível ao próprio regime; cada nível de escalada tem precedentes citados e custos humanos mostrados com sobriedade (princípio 5.6).
- **RQ-DIT3 — Economia da autocracia:** corrupção estrutural cresce (sem imprensa e oposição, o custo de desviar cai — mecanismo explicado), investimento estrangeiro foge ou vira dependência de potência protetora, fuga de cérebros drena capacidade.
- **RQ-DIT4 — O déspota eficiente é possível, mas raro e instável:** o jogo não força o fracasso — permite os raros êxitos autoritários documentados (crescimento sob repressão) mostrando seus custos e sua fragilidade sucessória. A lição emerge da mecânica, não de roteiro.
- **RQ-DIT5 — Fins de jogo próprios:** golpe palaciano, insurreição popular, intervenção externa, colapso do regime, morte natural no poder (com a sucessão caótica que a história registra), abdicação, julgamento. Cada fim mostra os precedentes que o inspiram. *Decisão registrada:* o arco de transição negociada/redemocratização jogável foi **cortado de escopo** (seção 25, Q6) — se dados de jogadores mostrarem demanda, reavaliar como expansão pós-Fase 4.

---

## 14. Camada narrativa

### 14.1 Papel

Os números informam; a narrativa faz sentir. Cada turno é vestido de vida: manchetes, bastidores, diálogos com ministros, reações de rua, memes, cartas de cidadãos fictícios afetados pelas decisões (a consequência distributiva com rosto humano — RQ-C3 em forma narrativa).

### 14.2 Requisitos

- **RQ-N1:** a narrativa é **derivada** do estado simulado, nunca o contradiz e nunca o substitui — é lente, não fonte.
- **RQ-N2:** tom editorial: crônica política brasileira — séria, viva, com a ironia inerente ao tema, jamais partidária ou caricata (princípios 5.2 e 5.5).
- **RQ-N3:** personagens recorrentes com memória: o líder do Centrão que o jogador traiu no ano 1 cobra no ano 3.
- **RQ-N4:** cartas/histórias de cidadãos fictícios mostram o efeito das decisões em vidas concretas — de todos os lados da decisão (a família que o congelamento aliviou no mês 1 e a que a escassez atingiu no mês 6).

---

## 15. Legado, fim de jogo e compartilhamento

### 15.1 A tela de legado

Ao fim de toda partida, o produto gera o **Legado**: o julgamento da história sobre o governo. Contém:

- Retrato do país entregue vs. recebido (todas as dimensões, com recorte distributivo);
- As 5–8 decisões mais consequentes, com suas cadeias de efeito;
- Como cada segmento lembra do governo;
- O "verbete de enciclopédia" do governante escrito 30 anos depois (narrativo, memorável, compartilhável);
- Comparação com precedentes: "seu governo lembra: [caso histórico análogo]".

### 15.2 Requisitos

- **RQ-L1:** o legado é **compartilhável** como artefato visual autocontido (imagem/card) — o motor de crescimento orgânico do produto. Deve provocar a reação "quero tentar fazer melhor" em quem vê.
- **RQ-L2:** o legado nunca dá nota única ("você tirou 7,2") — dá retratos multidimensionais que resistem a leitura simplista, coerente com o princípio 5.1.
- **RQ-L3:** partidas ficam registradas no perfil do jogador; a evolução entre partidas ("na primeira fui deposto em 8 meses; na quinta terminei o mandato") é visível e é a métrica emocional de progresso.

---

## 16. Cenários e rejogabilidade

- **RQ-S1 — Cenários de partida:** a premissa canônica é uma só — o Milagre de Outubro (12.2) — e os cenários são **variações do país que o jogador herda em janeiro de 2027**, cada uma um "problema" diferente: *Herança dura* (deterioração fiscal e inflação em alta no fim de 2026), *Vento a favor* (boom de commodities — o desafio é não desperdiçar a bonança), *País rachado* (a eleição-milagre radicalizou os dois polos derrotados; polarização máxima, governabilidade mínima), *Tempestade externa* (choque global no primeiro ano de mandato). Cenários históricos estilizados fora da premissa canônica (assumir "um país como o de 1985" ou "como o de 1994") são candidatos pós-lançamento.
- **RQ-S2 — Variação entre partidas:** eventos exógenos, composição do Congresso e timing de crises variam; duas partidas com as mesmas decisões não são idênticas — mas os *mecanismos* respondem sempre igual (o acaso varia; a física do sistema, não).
- **RQ-S3 — Modo desafio (pós-MVP):** partidas curtas temáticas ("atravesse a hiperinflação", "sobreviva ao escândalo") de 30–60 minutos, para aquisição e viralização.

---

## 17. Credibilidade, neutralidade e defesa pública

O maior risco do produto é reputacional: ser rotulado como "de esquerda" ou "de direita" mata o produto para metade do mercado. Este risco é tratado como requisito de produto, não como esperança.

- **RQ-CR1 — Auditoria de simetria:** antes do lançamento e a cada atualização de conteúdo, revisão editorial verifica que decisões-tese de ambos os espectros têm rigor equivalente de modelagem e tom equivalente de apresentação (teste da seção 5.2).
- **RQ-CR2 — Painel de revisores plural:** o conteúdo (precedentes, mecanismos, textos) é revisado por consultores de orientações políticas distintas e formações distintas (economia, ciência política, história, antropologia). Discordâncias entre revisores viram apresentação de disputa (RQ-P4), não escolha silenciosa.
- **RQ-CR3 — Transparência metodológica pública:** o produto publica sua metodologia — como consequências são fundamentadas, como precedentes são escolhidos, o que é projeção — em linguagem acessível. A resposta padrão a "isso é enviesado" é um link, não um argumento.
- **RQ-CR4 — Canal de contestação:** jogadores podem contestar uma consequência específica apontando evidência; contestações alimentam o processo editorial (RQ-P3). Transformar críticos em curadores é estratégia de comunidade.
- **RQ-CR5 — Isenção eleitoral:** o produto não usa figuras reais vivas (5.5), não faz alusão a eleições reais em curso e adota postura pública de neutralidade absoluta. Avaliar calendário de lançamentos frente a anos eleitorais brasileiros (2026, 2028...) — lançar um simulador de política brasileira a semanas de uma eleição real é decisão de altíssimo risco a tomar conscientemente, nunca por acidente.

---

## 18. Ética e conteúdo sensível

- **RQ-ET1 — Classificação e enquadramento:** classificação indicativa 14+; o produto se apresenta como simulação histórica-comportamental, e o modo Ditador é enquadrado explicitamente como exploração de um fenômeno histórico, não como fantasia de poder endossada.
- **RQ-ET2 — Violência de Estado sem estética:** tortura, execuções e repressão nunca são mostradas graficamente nem mecanicamente "divertidas"; aparecem por seus efeitos (relatórios, custos, memória das vítimas na narrativa) com o peso documental que têm.
- **RQ-ET3 — Grupos reais com dignidade:** segmentos sociais (evangélicos, movimentos sociais, militares, etc.) são modelados por seus interesses e comportamentos documentados, nunca por estereótipos depreciativos. Revisão específica para isso no processo editorial.
- **RQ-ET4 — Temas fora de escopo:** o produto não simula genocídio étnico dirigido, violência sexual, ou crueldade contra indivíduos identificáveis. Limites documentados no guia editorial. (Repressão política histórica está em escopo com o tratamento de RQ-ET2; atrocidades como *objetivo de jogo* não estão.)
- **RQ-ET5 — O jogo não é oráculo:** disclaimers integrados com naturalidade lembram que projeções não são profecias: o simulador mostra o que *tende* a acontecer segundo a evidência disponível, não o que *vai* acontecer.

---

## 19. Onboarding e acessibilidade cognitiva

- **RQ-O1 — Primeiro turno em 3 minutos:** do primeiro acesso à primeira decisão tomada em menos de 3 minutos, sem tutorial obrigatório longo. A complexidade se revela em camadas (o primeiro turno expõe 3 conceitos, não 30).
- **RQ-O2 — Glossário vivo:** todo termo técnico é explicável no ponto de uso (toque/hover), em linguagem de cidadão, não de economista.
- **RQ-O3 — Assessoria como tutorial diegético:** os ministros e assessores ensinam o jogo por dentro da ficção ("Presidente, se gastarmos capital político nisto agora, não teremos para a reforma") — incluindo seus vieses, que o jogador aprende a descontar.
- **RQ-O4 — Idioma:** português brasileiro nativo (não traduzido). Outros idiomas fora de escopo até validação do produto.
- **RQ-O5 — Sessões curtas:** salvamento automático contínuo; uma sessão útil cabe em 15 minutos (1–3 turnos).

---

## 20. Métricas de sucesso

### 20.1 Métricas-norte

1. **Mudança de percepção sobre a dificuldade de governar** — a métrica da missão (seção 1.1). Medida por pesquisa curta opcional pós-partida (1–2 perguntas, ex.: "depois de jogar, governar o Brasil parece mais fácil, igual ou mais difícil do que você imaginava?" + "essa partida mostrou alguma consequência que você não esperava?"). Alvo: maioria clara respondendo "mais difícil" e "sim", **estável entre espectros ideológicos** — se só um lado relata aprendizado, o produto está pregando para convertidos.
2. **Partidas concluídas até a tela de legado** — a métrica do produto: o valor só se realiza inteiro no arco completo decisão→consequência→legado (a mudança de percepção acontece dentro desse arco).

### 20.2 Métricas de produto

| Métrica | O que indica | Alvo inicial (hipótese a calibrar) |
|---|---|---|
| Conclusão de partida | O loop sustenta o arco | ≥ 25% das partidas iniciadas |
| Segunda partida iniciada | Rejogabilidade real | ≥ 40% de quem concluiu |
| Compartilhamento de legado | Motor viral funciona | ≥ 10% das conclusões |
| Consulta a precedentes | A credibilidade é usada, não só alegada | ≥ 30% dos jogadores consultam ≥ 1 caso |
| Tempo até primeira decisão | Onboarding cumpre RQ-O1 | ≤ 3 min |
| Retenção D7 / D30 | Hábito | referências de jogos de estratégia casuais |

### 20.3 Métricas de credibilidade (específicas deste produto)

- **Cobertura de evidência (métrica editorial interna):** % de consequências relevantes no jogo com fundamento completo (caso histórico + estudo, conforme RQ-P5). Alvo: ≥ 90%; a fração restante deve estar explicitamente selada como projeção. Medida a cada release de conteúdo — é o indicador de saúde da feature número 1 (seção 1.1).
- **Equilíbrio de percepção de viés:** em pesquisas com jogadores, a distribuição de "o jogo me pareceu enviesado contra o meu lado" deve ser aproximadamente simétrica entre espectros — e minoritária *entre o público não militante* (a acusação vinda de fanáticos é esperada e não é sinal de falha; a assimetria e a adesão da maioria persuadível é que são — seção 1.1). Assimetria forte = falha editorial, tratada como bug de severidade máxima.
- **Taxa de contestação procedente:** % de contestações (RQ-CR4) que resultam em correção — mede a saúde do processo editorial.
- **Menções públicas por educadores/analistas:** adoção por formadores de opinião plurais como validação externa.

---

## 21. Modelo de negócio e distribuição

*Decisões registradas na revisão 0.2 (seção 25, Q3 e Q5).*

### 21.1 Modelo: grátis para o cidadão, pago para a instituição

- **Público geral:** o produto é **integralmente gratuito** — todos os modos, cenários e a biblioteca de precedentes. Alcance máximo é condição para a missão (alfabetização institucional) e para o motor viral (compartilhamento de legado). A credibilidade nunca fica atrás de paywall.
- **Receita:** **licenças institucionais educacionais** — escolas, redes de ensino, cursinhos, universidades e ONGs de educação cívica pagam por ferramentas de turma: sessões guiadas pelo professor, turmas com partidas comparáveis, relatórios de decisão dos alunos (que decisões tomaram, que precedentes consultaram, como justificaram), material didático de apoio conectado aos precedentes, e gestão de contas de alunos.
- **Implicações de roadmap:** a persona Educador (P3) deixa de ser "longo prazo" — as primeiras ferramentas institucionais entram na Fase 2, e a validação com educadores começa junto com o MVP (pilotos informais em sala).
- **Restrição permanente (reafirmada):** nenhum modelo comercial — atual ou futuro — pode vender vantagem de jogo ou consequências favoráveis (seção 24 do escopo negativo). A fronteira grátis/pago passa entre *cidadão* e *instituição*, nunca dentro da simulação.

### 21.2 Distribuição: web aberta

- O produto lança como **aplicação web aberta**: joga-se no navegador, sem instalação, com link direto — o card de legado compartilhado leva ao jogo em um clique, e o uso escolar (Chromebooks, laboratórios, celular do aluno) funciona sem fricção de lojas de aplicativos.
- Desenho **mobile-first no navegador** (a maioria do público brasileiro joga no celular).
- Apps nativos (lojas) são candidatos pós-validação, como embrulho da mesma experiência — nunca como plataforma primária do MVP. Nota de risco: lojas têm políticas próprias sobre conteúdo político; a web aberta também blinda o produto dessa dependência.

---

## 22. Riscos de produto

| # | Risco | Severidade | Mitigação |
|---|---|---|---|
| R1 | **Rotulação ideológica** ("o jogo é petista/bolsonarista") destrói metade do mercado | Crítica | Seção 17 inteira; auditoria de simetria como gate de lançamento; metodologia pública |
| R2 | **Complexidade afugenta** o público casual antes de entregar valor | Alta | RQ-O1–O5; revelação em camadas; playtests com não-gamers desde cedo |
| R3 | **Consequências percebidas como arbitrárias** ("de onde saiu isso?") | Alta | Anatomia da consequência (10.1) com mecanismo + fonte sempre visíveis; RQ-C2 (atribuição causal) |
| R4 | **Precedentes contestados publicamente** por acadêmicos ou militantes | Média | RQ-P2 (processo editorial), RQ-P4 (apresentar disputas), RQ-CR4 (canal de contestação) |
| R5 | **Modo Ditador lido como apologia** (por qualquer lado: "romantiza ditadura" / "demoniza mão firme") | Alta | Princípio 5.6; RQ-DIT4 (nem roteiro de fracasso, nem glamour); enquadramento RQ-ET1 |
| R6 | **Uso político do produto** (recortes de tela como "prova" de que uma tese funciona/falha) | Média | Legado multidimensional (RQ-L2) resistente a recorte; disclaimers integrados (RQ-ET5) |
| R7 | **Escopo de conteúdo subestimado** — a biblioteca de precedentes e o catálogo de decisões são trabalho editorial grande e contínuo | Alta | Fases (seção 23) com acervo mínimo viável; processo editorial dimensionado desde o início |
| R8 | **Calendário eleitoral real** amplifica todos os riscos acima | Média | RQ-CR5: decisão consciente de janela de lançamento |

---

## 23. Escopo por fases

### Fase 0 — Fundação editorial (pré-produto)

Guia editorial completo (princípios da seção 5 operacionalizados); 10–15 precedentes estruturados; catálogo inicial de 15–20 decisões com fichas completas; definição dos segmentos e atores do lançamento. **Critério de saída:** 3 decisões polêmicas de espectros opostos com cadeias completas de consequência fundamentada, aprovadas em revisão plural (RQ-CR2).

### Fase 1 — MVP jogável (validação do loop)

- **Modo Presidente apenas**, na premissa canônica do Milagre de Outubro (12.2) com o cenário *Herança dura*, mandato encurtado (12–18 turnos), ~15 decisões, segmentos e atores essenciais (Congresso em 3 blocos, STF, imprensa, mercado, 6–8 segmentos sociais), consequências com precedentes, tela de legado compartilhável.
- **Pergunta que o MVP responde:** *ver as consequências fundamentadas das próprias convicções é uma experiência pela qual as pessoas voltam?*
- **Fora do MVP:** modo Ditador, reeleição, múltiplos cenários, modo desafio, perfis/histórico, contestação de conteúdo.

### Fase 2 — Profundidade presidencial + primeiras ferramentas educacionais

Mandato completo (número de turnos conforme decisão do playtest da Fase 0); reeleição; catálogo de decisões ampliado (30+); mais cenários; enciclopédia de precedentes navegável (RQ-P1); canal de contestação (RQ-CR4); a "tentação autoritária" (12.5) sem a conversão de modo. **Início da oferta institucional** (seção 21.1): sessão guiada pelo professor e relatório de turma em versão piloto, validados com os educadores que testaram o MVP.

### Fase 3 — Modo Ditador

Todos os sistemas da seção 13; a conversão Presidente→Ditador (12.5); os fins de jogo autoritários; auditoria ética específica (RQ-ET1–ET4) como gate.

### Fase 4 — Comunidade e expansão

Modo desafio; perfis e evolução entre partidas; cenários históricos estilizados; maturação da oferta educacional (P3) em produto institucional completo; expansão contínua do acervo.

---

## 24. Fora de escopo (deliberado)

- **Multiplayer** em qualquer forma (a fantasia é solitária por natureza; complexidade não justificada).
- **Outros países jogáveis** (o valor está na profundidade Brasil; largura dilui).
- **Figuras políticas reais vivas** (princípio 5.5 — permanente, não fase).
- **Posicionamento como ferramenta de previsão** (o produto simula tendências fundamentadas, não profetiza — RQ-ET5).
- **Monetização por vantagem de jogo** (nenhum modelo comercial pode vender "consequências mais favoráveis" — corromperia a tese do produto na raiz; ver seção 21.1).
- **Customização completa do perfil presidencial** no lançamento (o jogador escolhe arquétipos prontos — seção 25, Q2; customização é candidata pós-validação).
- **Arco jogável de redemocratização** no modo Ditador (transição negociada como regime jogável foi cortada — seção 25, Q6; reavaliável como expansão se houver demanda).

---

## 25. Decisões registradas (ex-questões em aberto)

Questões da versão 0.1 resolvidas com o fundador em julho/2026. Reabri-las exige justificativa registrada neste documento.

| # | Questão | Decisão | Efeito no documento |
|---|---|---|---|
| Q1 | Granularidade do turno | **Decidir em playtest** de papel na Fase 0 — manter hipóteses mensal (48) e trimestral (16) | Seções 6.1, 6.3 e Fase 0 mantêm as duas hipóteses; Fase 2 referencia a decisão do playtest |
| Q2 | Persona do jogador-presidente | **Arquétipos prontos**: 3–4 presidentes pré-construídos com coalizão, promessas e base definidas; sem customização no lançamento | Seção 12.3 atualizada (arquétipos são variantes do candidato-milagre — ver Q7); customização listada em fora de escopo (seção 24) |
| Q3 | Modelo de monetização | **Grátis + educacional**: produto gratuito para o público geral; receita por licenças institucionais educacionais | Nova seção 21.1; P3 (Educador) elevada de prioridade; Fase 2 ganha oferta institucional piloto |
| Q4 | Nome do produto | **Governe Brasil** | Título do documento; validar disponibilidade de marca/domínio antes do lançamento público |
| Q5 | Plataforma de lançamento | **Web aberta**, mobile-first no navegador; apps nativos só pós-validação | Nova seção 21.2 |
| Q6 | Redemocratização jogável | **Cortada**: modo Ditador termina por deposição, morte, colapso ou abdicação; transição negociada não é regime jogável | Seções 6.3 e RQ-DIT5 atualizadas; registrada em fora de escopo com condição de reavaliação |
| Q7 | Premissa inicial da partida | **Milagre de Outubro**: toda partida começa em 1º/janeiro/2027, após vitória-surpresa na eleição de 2026 contra os dois polos — representados por **arquétipos inconfundíveis sem nome real** ("o ex-presidente histórico da esquerda" e "o herdeiro do clã conservador"). Nomes reais foram avaliados e rejeitados: violariam o princípio 5.5, criariam risco jurídico (imagem de pessoa viva) e apostariam o produto no resultado da eleição real de 2026 | Nova seção 12.2 (premissa canônica); 12.3 reescrita (arquétipos = variantes do candidato-milagre); RQ-S1 reescrito (cenários = variações da herança de jan/2027); Fase 1 atualizada (cenário *Herança dura*) |

---

*Este PRD é um documento vivo. Alterações aos princípios da seção 5 exigem revisão explícita e justificada — eles são a constituição do produto.*
