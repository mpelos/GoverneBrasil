# Governe Brasil

> Você acha que sabe o que o Brasil precisa? Governe. E veja o que a história diz que acontece.

Simulador de política brasileira. O jogador assume a Presidência em janeiro de 2027, após vencer os dois polos da política nacional num milagre eleitoral que ninguém esperava — e descobre, decisão a decisão, que governar é muito mais difícil do que parece. Toda consequência relevante é fundamentada em precedentes históricos documentados e estudos, citados dentro do jogo.

## Documentos

- **[docs/PRD.md](docs/PRD.md)** — requisitos de produto (visão, princípios editoriais, modos de jogo, decisões registradas)
- **[docs/ARQUITETURA.md](docs/ARQUITETURA.md)** — arquitetura técnica (motor determinístico × LLM, tiers OpenRouter, estratégia de custo)

## Estrutura

```
packages/engine    Motor de simulação — funções puras TypeScript, 100% determinístico (seed).
                   Tipos de domínio, resolução de turno, Congresso, impeachment, legado,
                   gate de evidência (validarConteudo).
packages/content   Conteúdo editorial: indicadores, 9 segmentos sociais, 21 precedentes com
                   fontes, 15 decisões com cadeias de consequência, 4 arquétipos, eventos
                   exógenos, narrativa por templates (camada 1) e contrato LLM (fase 1c).
apps/web           Jogo em React + Vite, mobile-first. Save automático em localStorage.
config/            llm-tiers.json — tiers de modelos via OpenRouter (desligado por padrão).
scripts/           jogar-partida.ts — joga uma partida completa no terminal.
```

## Rodar

```bash
pnpm install
pnpm dev          # jogo em http://localhost:5173
pnpm test         # gate de evidência + invariantes + golden turns
pnpm build        # build de produção (apps/web/dist)

# partida completa no terminal:
pnpm exec tsx scripts/jogar-partida.ts [seed] [arquetipo]
```

## Princípios (resumo do PRD)

1. **Mecanismos, não moral** — o jogo nunca diz o que é certo; mostra quem ganha, quem perde, quando e a que custo.
2. **Simetria de rigor** — teses de esquerda e direita frustradas com a mesma consistência (testado em CI).
3. **Evidência acima de plausibilidade** — consequência sem precedente só entra com selo explícito de projeção (gate RQ-P5, em CI).
4. **O motor decide os números; o LLM (quando ligado) apenas narra** — e o jogo funciona 100% sem LLM.
