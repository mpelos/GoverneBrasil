# Arquitetura Técnica — Governe Brasil

**Documento técnico: equilíbrio entre LLM e código determinístico**
**Versão:** 0.1
**Data:** Julho de 2026
**Base:** PRD v0.4 (`docs/PRD.md`) + pesquisa de arquiteturas híbridas, ecossistema OpenRouter e otimização de custo (fontes na seção 14)
**Restrição de negócio que governa este documento:** o jogo é gratuito para o público geral — o custo por turno de jogador deve tender a zero.

---

## 1. Princípios técnicos (deriváveis do PRD, inegociáveis)

1. **O motor determinístico é a única fonte de verdade.** Todo número (indicador, popularidade, capital político) nasce, muda e morre exclusivamente no motor. A pesquisa é unânime: todos os fracassos documentados de jogos com LLM (deriva de estado estilo AI Dungeon, fatos esquecidos, números inventados) vêm de deixar o LLM *ser* o estado. LLMs são comprovadamente ruins em rastrear estado (arXiv 2505.10571, 2511.10457).
2. **O LLM narra estado já aplicado — nunca propõe estado.** O padrão da literatura é Plan→Diff→Validate→Apply (arXiv 2606.16014); no nosso caso ele colapsa para algo ainda mais simples e seguro: o motor aplica a decisão, produz o delta validado, e **só então** o LLM veste o delta de narrativa. A narração não tem como alterar o jogo.
3. **O LLM não emite números.** Textos gerados referenciam *slots* (`{{inflacao}}`, `{{nome_lider_centrao}}`) que o renderizador preenche a partir do motor. Isso elimina por construção a classe inteira de bugs "a manchete diz 12%, o painel diz 9%".
4. **Mundo fechado.** Cada chamada de LLM recebe uma *fact sheet* compacta (estado relevante do turno + IDs de entidades e precedentes permitidos) e é instruída a usar **somente** esses fatos. Proibido citar entidades, eventos ou precedentes fora da lista de IDs fornecida.
5. **Todo output de LLM passa por validação e tem fallback autoral.** Schema JSON validado → verificação de consistência contra a fact sheet → em falha, retry uma vez → em nova falha, template autoral. **O jogo funciona 100% sem LLM** (modo degradado): isso é requisito, não acidente — é o que torna o custo controlável e o produto resiliente.
6. **Projetado para modelos simples.** O sistema roda em modelos de baixo custo (classe Kimi K2 / Qwen3 / Gemini Flash). Isso impõe disciplina de design: schemas rasos e pequenos, uma tarefa por chamada, exemplos few-shot nos prompts, nada que dependa de instruções sutis que só modelos de fronteira seguem. Se uma superfície narrativa exige modelo caro para funcionar, o design dela está errado.
7. **Modelos são configuração, não código.** Toda escolha de modelo vive em config versionada (tiers com cadeias de fallback via OpenRouter). Trocar de modelo é editar config e rodar a suíte de avaliação — nunca tocar código.

---

## 2. Visão geral da arquitetura

```
┌─────────────────────────── NAVEGADOR (cliente) ───────────────────────────┐
│  UI (React)                                                               │
│  MOTOR DE SIMULAÇÃO  ← pacote TypeScript puro, roda 100% no cliente       │
│  Conteúdo autoral (catálogo de decisões, precedentes, templates,          │
│  pools de variantes pré-geradas) ← dados estáticos versionados, via CDN   │
└──────────────┬─────────────────────────────────────────────────────────---┘
               │ (apenas: pedidos de narrativa dinâmica, saves, telemetria)
┌──────────────▼──────────────── BACKEND FINO ───────────────────────────---┐
│  Proxy de narrativa: budget/rate-limit → CACHE COMPARTILHADO (assinatura  │
│  de estado → narrativa) → orquestrador de tiers → OpenRouter              │
│  Persistência de saves + telemetria de custo/qualidade                    │
└──────────────┬────────────────────────────────────────────────────────---─┘
┌──────────────▼─────────────── OPENROUTER ───────────────────────────────--┐
│  Tiers configurados: narrativa rica │ flavor curto │ validador │ embeddings│
│  (cada tier = cadeia de fallback de modelos + preferências de provider)   │
└───────────────────────────────────────────────────────────────────────---─┘
```

Três decisões estruturais e seus porquês:

- **O motor roda no cliente.** Jogo single-player sem economia competitiva → não há incentivo relevante a trapaça → o navegador do jogador é compute gratuito e latência zero. O servidor nunca simula nada.
- **O backend existe para exatamente três coisas:** proteger a chave da API (o cliente nunca fala com OpenRouter), servir o cache compartilhado de narrativa entre jogadores, e aplicar orçamento/anti-abuso. Ele é um proxy com cache, não uma aplicação.
- **Conteúdo autoral é artefato de build, não banco de dados.** Catálogo de decisões, fichas de consequência, precedentes e pools de variantes narrativas são arquivos versionados (revisáveis em PR — casa com o processo editorial do PRD, RQ-P2) e distribuídos como estáticos via CDN.

---

## 3. Divisão de responsabilidades: o que é código, o que é LLM

Esta é a tabela central do documento. Regra de bolso: **se pode ser autoral ou calculado, não é LLM; se é LLM, é sempre revestimento de algo já calculado.**

| Responsabilidade | Dono | Justificativa |
|---|---|---|
| Estado do país, indicadores, popularidade por segmento | **Motor** | Fonte de verdade única (princípio 1) |
| Efeitos das decisões, defasagens, efeitos de 2ª/3ª ordem | **Motor + conteúdo autoral** | As cadeias de consequência são *dados editoriais* (fichas com precedentes — PRD §10–11), interpretados pelo motor. Nunca inferidos em runtime |
| Vínculo decisão→precedentes | **Conteúdo autoral (estático)** | O catálogo é fechado e curado: precedentes são linkados na autoria. **Não há RAG em runtime** — busca vetorial só como ferramenta interna de autoria |
| Reações mecânicas dos atores (votos do Congresso, precificação do mercado) | **Motor** | São funções de estado, não criatividade |
| Eventos exógenos (sorteios, crises) | **Motor (RNG com seed)** | Reprodutibilidade e justiça (PRD RQ-C5) |
| Texto fixo de fichas de decisão, mecanismos explicados, enciclopédia | **Autoral (humano)** | É o coração da credibilidade — jamais gerado sem curadoria |
| Manchetes, cartas de cidadãos, falas de personagens, crônica do turno | **Pré-geração em build + LLM runtime** (seção 5) | Único território do LLM: variação linguística sobre fatos calculados |
| Verificação de consistência narrativa×estado | **Código (validador) + LLM barato como juiz** | Camadas de guarda (seção 6) |

**Consequência importante do catálogo fechado:** não existe input de texto livre do jogador no MVP. Decisões são escolhidas de menu. Isso elimina moderação de input, injection e uma classe inteira de custo e risco. (Um "assessor conversacional" de texto livre é candidato pós-validação, com orçamento próprio.)

---

## 4. O contrato motor → LLM

Toda chamada de narrativa segue o mesmo contrato:

### 4.1 Entrada: fact sheet

Objeto compacto e canônico gerado pelo motor ao fim do turno:

```jsonc
{
  "turno": { "n": 7, "data": "2027-07" },
  "deltas": [
    { "id": "inflacao", "dir": "alta", "mag": 2 },          // magnitudes discretizadas (0-3),
    { "id": "aprov_base_popular", "dir": "queda", "mag": 1 } // nunca valores brutos
  ],
  "eventos": ["greve_caminhoneiros_inicio"],
  "atores_reagindo": [
    { "id": "lider_centrao", "humor": "cobranca", "memoria": ["acordo_traido_t3"] }
  ],
  "decisao_causa": { "id": "congelamento_precos", "turno_origem": 5 },
  "precedentes_permitidos": ["plano_cruzado_1986"],
  "tom": "tensao_crescente"
}
```

Detalhes deliberados: magnitudes **discretizadas** em vez de números brutos (o LLM raciocina sobre "alta forte", não sobre "2,37%" — números brutos nem entram no prompt); memória dos personagens como IDs de fatos (RQ-N3 do PRD); precedentes como lista fechada de IDs citáveis.

### 4.2 Saída: slots estruturados com prosa livre dentro

```jsonc
{
  "manchete": "Prateleiras vazias no {{regiao_mais_afetada}} expõem o preço do congelamento",
  "cronica": "...",           // prosa livre DENTRO do slot
  "fala_ator": { "id": "lider_centrao", "texto": "..." },
  "carta_cidadao": { "segmento": "base_popular", "texto": "..." }
}
```

A pesquisa mostra que gramáticas muito restritivas degradam a qualidade do texto ("Let Me Speak Freely?", arXiv 2408.02442) — por isso o schema restringe o **envelope** (quais slots, tamanhos máximos), e a prosa é livre dentro de cada slot. `json_schema` com `strict:true` + `provider.require_parameters:true` no OpenRouter (garante roteamento só para providers que realmente aplicam o schema).

### 4.3 Pipeline de validação (em código, barato, nesta ordem)

1. **Parse + schema** — falhou → 1 retry → falhou → fallback de template.
2. **Regras determinísticas** — regex/checagens: nenhum dígito fora de slots, nenhum ID fora das listas permitidas, nenhum nome próprio fora do elenco, tamanhos respeitados. Custa zero token.
3. **Juiz LLM barato** (amostral, não em todo turno) — modelo do tier validador confere: "esta narrativa contradiz esta fact sheet?" Rodado em 100% das superfícies de alto impacto (manchete de crise) e por amostragem (~5–10%) no resto, como sinal de QA, não como gate de latência.
4. **Divergência logada = bug de conteúdo.** Toda inconsistência narrativa×estado vira telemetria e alimenta ajuste de prompt/template.

---

## 5. Pipeline de conteúdo: pré-geração em build vs. runtime

A decisão de custo mais importante do sistema. O catálogo fechado de decisões torna o espaço de estados narrativos **enumerável na cabeça da distribuição** — e narrativa pré-gerada custa **zero por jogador para sempre**.

### 5.1 Três camadas de narrativa (da mais barata para a mais cara)

| Camada | O que é | Quando usar | Custo marginal |
|---|---|---|---|
| **1. Templates autorais + slots** | Textos escritos por humanos com slots preenchidos pelo motor; múltiplas variações por template (pools de frases) | Superfícies de alta frequência e baixa variação (resumos de indicador, avisos de assessor) e **fallback universal de tudo** | Zero |
| **2. Pool pré-gerado e curado** | Variantes geradas em **build time** com modelo forte via **Batch API (−50%)**, revisadas por humano (processo editorial RQ-P2), versionadas no repositório | Narrativa das combinações comuns: cada decisão do catálogo × faixas de contexto discretizadas (a "cabeça" da distribuição) | Zero em runtime; custo único de build |
| **3. LLM em runtime** | Geração ao vivo com modelo barato, atrás do contrato da seção 4 | Só a cauda combinatória: estados que cruzam múltiplas decisões + memória de personagens + eventos de forma não pré-enumerável | O único custo recorrente do sistema |

Meta de engenharia: **maximizar a fração dos turnos servida pelas camadas 1–2.** No MVP (~15 decisões, 12–18 turnos, contexto discretizado), a expectativa realista é a grande maioria dos turnos nas camadas 1–2, com a camada 3 reservada à crônica composta de fim de turno.

### 5.2 Cache compartilhado de narrativa (a alavanca estrutural)

Para a camada 3: o motor é determinístico, então **a mesma assinatura de estado gera a mesma narrativa**. O backend mantém um cache endereçado por conteúdo:

```
chave = hash(fact_sheet_canonicalizada + versão_do_prompt + tier)
```

- Milhares de jogadores atravessam estados iguais ou próximos (início de partida, decisões populares do catálogo) → **uma geração serve a base inteira de jogadores**. Relatos de produção de cache semântico: 73–86% de redução de custo; nosso caso é *melhor* que o típico, porque a assinatura é exata por construção (determinismo), sem limiar de similaridade frouxo.
- A fact sheet inclui só variáveis que **devem** mudar a narrativa (magnitudes discretizadas, não valores brutos) — isso maximiza a taxa de acerto por design.
- Contra repetição percebida: cada chave guarda um **pool de 2–3 variantes** (geradas na primeira demanda), sorteadas por jogador.
- Cache é permanente (não TTL): narrativa validada é um ativo, e as melhores entradas são periodicamente **promovidas à camada 2** (curadas e versionadas) — o sistema fica mais barato com o tempo.

### 5.3 Mascaramento de latência

Turno é o cenário ideal: gerar **enquanto o jogador lê e decide**. Ao abrir o menu de decisões, o cliente informa as 2–3 candidatas mais prováveis; o backend pré-gera especulativamente (respeitando orçamento; ramos não usados entram no cache compartilhado — desperdício vira ativo). Com camadas 1–2 + cache, a maioria dos turnos resolve instantânea; streaming cobre o resto.

---

## 6. Sistema de tiers de modelos (OpenRouter)

### 6.1 Estrutura

Config versionada, um tier por tipo de tarefa, cada tier com cadeia de fallback (`models` array — OpenRouter tenta o próximo em erro/indisponibilidade) e preferências de provider:

```jsonc
// config/llm-tiers.json — trocar modelo = editar aqui + rodar suíte de avaliação
{
  "defaults": { "max_tokens_por_slot": true, "session_id": "por_partida" }, // sticky p/ cache
  "tiers": {
    "narrativa_rica": {          // crônica do turno, cartas, falas com memória
      "models": [
        "qwen/qwen3-235b-a22b-2507:floor",
        "google/gemini-2.5-flash",
        "deepseek/deepseek-v3.2-exp"
      ],
      "provider": { "require_parameters": true, "sort": "price" },
      "response_format": { "type": "json_schema", "strict": true },
      "temperature": 0.8
    },
    "flavor_curto": {            // manchetes, notas, reações de uma linha
      "models": [
        "google/gemini-2.5-flash-lite:floor",
        "qwen/qwen3-30b-a3b-instruct-2507",
        "mistralai/mistral-small-3.2-24b-instruct"
      ],
      "response_format": { "type": "json_schema", "strict": true },
      "temperature": 0.9
    },
    "juiz_validador": {          // consistência narrativa×fact-sheet; saída = veredito curto
      "models": [
        "mistralai/mistral-small-3.2-24b-instruct",
        "openai/gpt-oss-120b",
        "google/gemini-2.5-flash-lite"
      ],
      "provider": { "require_parameters": true },
      "temperature": 0
    },
    "build_pregen": {            // só em build time, via Batch API (−50%); qualidade > preço
      "models": ["moonshotai/kimi-k2.6", "qwen/qwen3-235b-a22b-2507"]
    },
    "embeddings_autoria": {      // ferramenta interna de autoria/dedup — não é runtime
      "models": ["qwen/qwen3-embedding-8b"]
    }
  }
}
```

### 6.2 Preços de referência e a questão Kimi K2

Preços verificados em 02/07/2026 (USD por 1M tokens; **revalidar via `/api/v1/models` na integração** — há promoções que revertem):

| Modelo | $/1M in | $/1M out | JSON schema | PT-BR / notas |
|---|---|---|---|---|
| Qwen3-235B-A22B-2507 | 0,09 | 0,10 | ✅ | Melhor custo×escrita: topo aberto em WritingBench/EQ-Bench rubric; multilíngue amplo incl. PT |
| Gemini 2.5 Flash-Lite | 0,10 | 0,40 | ✅ | PT-BR mais seguro da faixa barata; baixa latência |
| Gemini 2.5 Flash | 0,30 | 2,50 | ✅ | Multilíngue mais documentado (fallback de qualidade) |
| Mistral Small 3.2 24B | 0,075 | 0,20 | ✅ | Barato e obediente a schema → tier validador |
| DeepSeek V3.2-Exp | 0,27 | 0,41 | verificar | Ótimo raciocínio/preço; cache read a 0,1× |
| gpt-oss-120b | 0,03 | 0,15 | ✅ | Ultrabarato p/ vereditos; fraco em prosa rica |
| **Kimi K2.5 / K2.6** | 0,375 / 0,66 | **2,03 / 3,41** | ✅ | Melhor prosa aberta em inglês (Elo criativo ~1691 na linhagem K2), **mas** saída 20–34× mais cara que Qwen3-235B e PT-BR idiomático mais arriscado (nativo em zh/en) |

**Sobre o Kimi K2** (citado como referência de modelo-alvo): a pesquisa confirma que ele é excelente — mas para *prosa em inglês*, e com preço de saída alto para um jogo gratuito. Como narrativa é ~só saída, o custo por turno no Kimi seria ~20–30× o do Qwen3-235B. Recomendação: **Kimi entra no tier `build_pregen`** (onde qualidade importa e o custo é único, com desconto de batch) **e fica a um toque de config nos tiers de runtime** — se a avaliação cega de PT-BR (seção 8.2) o colocar no topo com folga, a decisão se reavalia com dados.

Alerta da pesquisa que vira tarefa nossa: **não existe benchmark público de qualidade criativa em PT-BR** — a escolha final de modelo do tier `narrativa_rica` sai da nossa própria avaliação cega (seção 8.2), não de leaderboard.

### 6.3 Práticas OpenRouter

- **`:floor`** (provider mais barato) como padrão; pinar provider/quantização (`quantizations`) apenas no tier de narrativa se um endpoint fp8 lossy degradar qualidade.
- **Prompt caching:** prefixo estável (persona do narrador + guia de estilo + regras do mundo fechado + exemplos few-shot) no início; fact sheet dinâmica **sempre no fim**. Preferir modelos com cache automático e escrita gratuita (Gemini, Moonshot, DeepSeek); `session_id` por partida para sticky routing (acerto de cache entre turnos). Prefixo ≥1.024 tokens para ser cacheável — nosso guia de estilo já passa disso naturalmente.
- **Chave de API com teto de gasto mensal por ambiente** (recurso nativo do OpenRouter) — o teto de produção é o disjuntor financeiro do produto.
- **Canário de modelos:** trocar modelo de um tier = rodar a suíte de avaliação + desviar 5–10% do tráfego para o candidato, comparando custo real e taxa de aprovação do validador antes de promover.

---

## 7. Orçamento, anti-abuso e degradação (jogo gratuito)

### 7.1 Escada de degradação (nunca "erro", sempre conteúdo)

```
1. Cache compartilhado (custo 0)  →  2. Pool pré-gerado (custo 0)
→  3. LLM runtime (se orçamento ok)  →  4. Templates autorais (custo 0, sempre funciona)
```

O jogador em degradação máxima joga o jogo **inteiro** — perde variação literária, não conteúdo. Isso converte "estouro de orçamento" de incidente em degradação invisível.

### 7.2 Controles

- **Orçamento por jogador/dia** (tokens de camada 3), gerido pelo proxy. Anônimo: orçamento pequeno, servido majoritariamente por camadas 1–2 e cache. Logado: orçamento maior. Turmas educacionais (modelo de negócio): orçamento da licença.
- **Anti-abuso além de IP** (IP puro é trivialmente contornável): rate limit por credencial anônima + desafio leve para criação de sessão em massa. O incentivo de abuso aqui é baixo (não é chat aberto — só narrativa de jogo sobre fact sheet do motor), mas o proxy nunca aceita prompt vindo do cliente: **o cliente envia estado, o prompt é montado no servidor**.
- **Teto global mensal** na chave OpenRouter: atingido → produto inteiro degrada para camadas 1–2 + cache, sem downtime.

### 7.3 Metas de custo

| Métrica | Meta |
|---|---|
| Custo LLM por turno (média, com cache) | **< US$ 0,001** (maioria dos turnos = US$ 0) |
| Custo LLM por turno não-cacheado (camada 3) | < US$ 0,005 |
| Custo LLM por partida completa de MVP | **< US$ 0,02** |
| Taxa de acerto (camadas 1–2 + cache) | > 80% dos turnos no lançamento, crescendo com a promoção de cache→pool |
| Pré-geração de build (custo único por release de conteúdo) | Orçado por release; via Batch API (−50%) |

Sanidade da meta: turno de camada 3 ≈ 1,5k tokens de entrada não-cacheada + ~600 de saída no Qwen3-235B ≈ US$ 0,0002 — as metas acima têm folga de ~10× para retries, juiz e desperdício especulativo. PT-BR tokeniza ~15–20% mais que inglês; já considerado.

---

## 8. Qualidade, avaliação e observabilidade

### 8.1 Testes do motor (só código, sem LLM)

- Motor = **funções puras TypeScript** num pacote isolado: 100% testável sem UI e sem rede. Property tests para invariantes (limites de faixa, conservação de capital político), **golden turns** (partidas-fixture com seed fixa → snapshot do estado a cada turno; qualquer mudança de balanceamento aparece em diff de PR).
- Fichas de decisão (conteúdo editorial) têm testes de dados: toda consequência referencia precedente existente ou marca `projecao_baixa_confianca` (aplica o gate RQ-P5 do PRD em CI).

### 8.2 Avaliação de LLM (a suíte que destrava troca de modelo)

- **Avaliação cega de PT-BR** (pré-lançamento e a cada candidato a tier): 15–20 fact sheets reais → geração pelos modelos candidatos → avaliadores nativos ranqueiam sem saber o modelo. Decide o tier `narrativa_rica` — supre a lacuna de benchmark público.
- **Suíte de contrato** (CI, barata): para cada superfície, N fact sheets → valida schema, regras determinísticas, tamanho, ausência de números/IDs proibidos. Roda a cada mudança de prompt ou de modelo.
- **Juiz amostral em produção** (seção 4.3) alimenta a taxa de aprovação por modelo/superfície.

### 8.3 Telemetria mínima de produção

Por chamada: tier, modelo efetivo, provider, tokens (in/out/cached), custo, acerto de cache compartilhado, resultado da validação, latência. Painéis: **custo por turno / por partida** (guarda das metas 7.3), **taxa de acerto por camada**, **taxa de fallback para template** (qualidade do tier barato), **taxa de escalonamento** (se cascata for ativada — deriva silenciosa mata a economia), divergências narrativa×estado.

---

## 9. Stack (proposta mínima)

Suficiente para começar; detalhes de infraestrutura ficam para um doc de operações quando houver o que operar.

- **Monorepo TypeScript**: `packages/engine` (motor puro, zero dependências), `packages/content` (catálogo/fichas/templates/pools + schemas de validação), `apps/web` (React + Vite, PWA mobile-first — PRD §21.2), `apps/api` (proxy fino: Hono/Fastify em Node).
- **Persistência:** saves locais no navegador + sync opcional para logados; backend com SQLite (+ backup contínuo) até que escala exija mais; cache compartilhado em SQLite/Redis conforme volume.
- **LLM:** exclusivamente via OpenRouter (uma integração, todos os modelos); nada de SDK por provider.
- **Hospedagem:** estáticos em CDN; API em um único serviço pequeno. O desenho inteiro (motor no cliente, conteúdo estático, proxy com cache) existe para que a conta de servidor acompanhe a de LLM: perto de zero.

---

## 10. O que fica explicitamente fora do runtime

- **RAG/busca vetorial em runtime** — precedentes são linkados na autoria (catálogo fechado); embeddings só como ferramenta interna de autoria e dedup de cache.
- **LLM decidindo efeitos de jogo, balanceamento ou números** — jamais, por princípio.
- **Texto livre do jogador** — fora do MVP; se entrar um dia (assessor conversacional), entra com orçamento, moderação e doc próprios.
- **Fine-tuning / modelos self-hosted** — só se um dia o volume tornar isso mais barato que a camada 3 (improvável com cache compartilhado + pré-geração).
- **Cascata de modelos com escalonamento automático** — adiada: nossa arquitetura já resolve custo por *camadas de conteúdo*; cascata entre modelos adiciona complexidade de monitoramento (deriva de escalonamento) sem necessidade enquanto a taxa de fallback do tier barato for baixa. Reavaliar com telemetria.

---

## 11. Riscos técnicos

| # | Risco | Mitigação |
|---|---|---|
| T1 | Modelo barato produz PT-BR ruim/artificial na narrativa | Avaliação cega 8.2 antes de fixar tier; fallback Gemini Flash; pré-geração com modelo forte cobre as superfícies mais visíveis |
| T2 | Narrativa contradiz estado (quebra a credibilidade, que é o produto) | Contrato da seção 4 inteiro: slots sem números, mundo fechado, validador determinístico, juiz amostral, divergência = bug |
| T3 | Preços/promoções de modelos mudam (mercado volátil) | Tiers em config + suíte de avaliação = troca em horas; multi-provider por design; repuxar preços via API a cada release |
| T4 | Custo foge do controle com escala | Escada de degradação + teto por jogador + teto global na chave = custo máximo *estruturalmente* limitado |
| T5 | Cache compartilhado servir narrativa sutilmente errada para estado vizinho | Chave exata (não semântica) por padrão; fact sheet só com variáveis narrativamente relevantes; qualquer flexibilização de chave passa por avaliação |
| T6 | Mesma narrativa percebida por jogadores que comparam (streamer effect) | Pools de variantes por chave de cache + variação de templates; aceitável no MVP, monitorar percepção |
| T7 | Provider silenciosamente ignora `json_schema` | `require_parameters:true` + validação local sempre (nunca confiar no transporte) |

---

## 12. Fases de implementação (alinhadas ao PRD §23)

- **Fase 1a — Motor primeiro, sem nenhum LLM:** engine + conteúdo autoral + UI com narrativa 100% de templates (camada 1). O jogo precisa ser jogável e *interessante* assim — se não for, nenhuma narrativa salva (e este é o teste de que a degradação máxima é digna).
- **Fase 1b — Pré-geração:** pipeline de build (batch, modelo forte, curadoria) para as superfícies do MVP; pools versionados.
- **Fase 1c — Runtime mínimo:** proxy + cache compartilhado + tier `flavor_curto` e `narrativa_rica` na crônica do turno; telemetria de custo desde o primeiro dia.
- **Fase 2+ —** juiz amostral, pré-geração especulativa, promoção automática cache→pool, avaliação contínua de modelos candidatos.

---

## 13. Decisões registradas deste documento

| # | Decisão | Alternativa rejeitada e porquê |
|---|---|---|
| A1 | Motor determinístico no cliente; servidor não simula | Simulação no servidor: custo e latência sem benefício em single-player |
| A2 | LLM só narra estado aplicado, via fact sheet + slots sem números | LLM propondo efeitos: toda a literatura aponta deriva de estado e números inventados |
| A3 | Precedentes linkados na autoria; zero RAG em runtime | RAG runtime: custo e não-determinismo para resolver um problema que o catálogo fechado não tem |
| A4 | Três camadas de conteúdo (template → pré-gerado → runtime) com cache compartilhado por assinatura de estado | Geração runtime para tudo: 10–100× mais caro, mais lento e mais arriscado |
| A5 | Tiers de modelo em config com fallback via OpenRouter; padrão inicial Qwen3-235B (narrativa) / Gemini Flash-Lite (flavor) / Mistral Small (juiz), **sujeito à avaliação cega PT-BR** | Kimi K2 como default de runtime: saída 20–30× mais cara e PT-BR mais arriscado; fica no tier de build e como candidato configurável |
| A6 | Jogo 100% funcional sem LLM (degradação a templates) | LLM como dependência dura: indisponibilidade viraria downtime e custo viraria refém |
| A7 | Prompt montado no servidor; cliente envia apenas estado | Prompt no cliente: injection e abuso da chave |

**Questões em aberto (para quando houver protótipo):** granularidade exata da discretização das magnitudes na fact sheet (afeta acerto de cache × expressividade); tamanho do pool de variantes por chave; se a crônica do turno é uma chamada única seccionada ou 2 chamadas por tier (medir custo real × qualidade); política de retenção/promoção do cache compartilhado.

---

## 14. Fontes da pesquisa (acessadas em 02/07/2026)

**Arquitetura híbrida (motor autoritativo + LLM narrador)**
- Orchestrated Reality: LLM-Driven World Simulation as a Parameterized-Action POMDP (padrão Plan→Diff→Validate→Apply) — arxiv.org/pdf/2606.16014
- On the Failure of Latent State Persistence in LLMs — arxiv.org/pdf/2505.10571 · Exploring State Tracking Capabilities of LLMs — arxiv.org/pdf/2511.10457
- Generative Agents (Stanford; estado JSON do servidor como autoridade) — dl.acm.org/doi/fullHtml/10.1145/3586183.3606763
- WarAgent (abstração de drivers p/ evitar regurgitação histórica) — arxiv.org/abs/2311.17227
- PANGeA: Procedural Artificial Narrative for Turn-Based RPGs (split build/runtime) — arxiv.org/pdf/2404.19721
- Let Me Speak Freely? (formato estrito degrada qualidade — restringir envelope, não prosa) — arxiv.org/pdf/2408.02442
- JSONSchemaBench — arxiv.org/pdf/2501.10868 · Survey de alucinação/faithfulness — arxiv.org/pdf/2311.05232 · getzep.com/ai-agents/reducing-llm-hallucinations
- LLMs and Games: Survey and Roadmap — arxiv.org/pdf/2402.18659 · Generative AI in Game Development — arxiv.org/pdf/2509.11898

**OpenRouter e modelos**
- Docs OpenRouter: structured-outputs, prompt-caching, provider-selection, model-fallbacks, auto-router, embeddings — openrouter.ai/docs
- Páginas de modelo/preço verificadas em openrouter.ai/{slug} (Qwen3-235B-2507, Gemini 2.5 Flash/Flash-Lite, Mistral Small 3.2, DeepSeek V3.2, Kimi K2.5/K2.6, gpt-oss-120b, GLM-4.7, Llama 4)
- EQ-Bench Creative Writing v3 — eqbench.com/creative_writing.html · Artificial Analysis (multilíngue) — artificialanalysis.ai/models/multilingual · Qwen3 tech report — arxiv.org/pdf/2505.09388

**Otimização de custo**
- Cache semântico em produção (−73% VentureBeat; −86% AWS/estudo; 40–80% Percona) — venturebeat.com, percona.com, truefoundry.com/blog/semantic-caching, arxiv.org/html/2411.05276v3
- Prompt caching (economics, breakeven, prefixo estável) — openrouter.ai/docs/guides/best-practices/prompt-caching, digitalapplied.com, introl.com, tianpan.co (2025-10-13)
- Cascatas/roteamento (45–85% de economia; deriva de escalonamento) — tianpan.co (2025-11-03), truefoundry.com, arxiv.org/html/2603.04445v2 · LLM-as-Judge — eugeneyan.com/writing/llm-evaluators
- Batch APIs (−50%) — finout.io, neuralmindmastery.com · Pré-geração especulativa em idle — arxiv.org/html/2605.22154v1
- Proteção de free tier (budgets por usuário, degradação, rate limit privado) — truefoundry.com/blog/rate-limiting-in-llm-gateway, flowhunt.io, blog.cloudflare.com/private-rate-limiting, docs.litellm.ai/docs/proxy/users
- Saída estruturada econômica (TOON −40%; deltas; −63% empilhado) — dev.to/pockit_tools, sitepoint.com/prompt-compression-cache-tuning-llm-api-costs
