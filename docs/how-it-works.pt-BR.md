# Como funciona

Guia de estudo: o que cada parte faz, por que foi feita assim e o que perguntariam numa entrevista sobre ela.

## De onde veio

O dashboard do Vintém (P5) e a loja do Balaio (M4) tinham cópias dos mesmos componentes: `StatusBadge`,
`Notice`, `PageHeader`, `SubmitButton`, o `tokens.css` e o CSS de formulários e tabelas. A única diferença
real era a paleta. A Trama junta esse código num pacote e transforma a diferença de paleta em temas.

## As três camadas de CSS

1. **`tokens.css`**: variáveis CSS (`--color-accent`, `--space-3`, `--control-height`...). Nenhum
   componente usa valor solto; tudo vem daqui.
2. **`base.css`**: padrões de elementos (`body`, `h1`, `a`, foco visível) e utilitários com prefixo
   `tr-` (`tr-num` para números tabulares, `tr-visually-hidden`).
3. **`components.css`**: as classes dos componentes (`tr-button--primary`, `tr-badge--success`).

O `styles.css` publicado é a concatenação das três, nessa ordem. Um tema (`themes/balaio.css`) só
sobrescreve as variáveis `--color-*` e é importado depois.

**Pergunta de entrevista:** por que não CSS Modules ou CSS-in-JS? CSS Modules exigem que o bundler de
quem consome processe `*.module.css`; CSS-in-JS adiciona runtime. Classes com prefixo dão o mesmo
isolamento prático, funcionam em qualquer bundler e até em Node puro (o teste de pacote renderiza com
`renderToString` sem bundler). Ver ADR 0001.

## Acessibilidade testada, não prometida

- `test/contrast.test.ts` lê as variáveis dos arquivos CSS e calcula o contraste WCAG de cada par
  texto/fundo usado pelos componentes, em cada tema. Isso pegou um problema real: a borda dos inputs
  tinha ~1,9:1 contra o branco; o WCAG 1.4.11 pede 3:1. A cor foi escurecida (ADR 0002).
- `Field` passa para o controle `id`, `aria-describedby` (dica e erro) e `aria-invalid`. O componente
  usa *render prop* (`children(control)`) em vez de `cloneElement`: é explícito e tipado.
- `SandboxTag` lê a descrição para leitores de tela (texto visualmente oculto), não só no `title`.
- O teste Playwright navega com Tab e confere que todo elemento focado tem contorno de 2px.

## Duplo clique e pendência

`SubmitButton` usa `useFormStatus` do React 19: enquanto a *action* do formulário roda, o botão fica
desabilitado e mostra o rótulo de pendência ("Refunding…"). O teste clica duas vezes e confere que a
action rodou uma vez. Isso complementa as chaves de idempotência do backend; não as substitui.

## Sem dependência de Next.js

`PageHeader` e `Pager` recebem `linkAs`, um componente que renderiza link a partir de `href`. Por padrão
é `"a"`; no Next.js passa-se `Link`. Assim o pacote não importa `next/link`.

## Como o pacote é verificado

- `tsc` compila cada arquivo para ESM + `.d.ts`, sem bundler; a diretiva `"use client"` sobrevive (há teste).
- `scripts/pack-smoke.sh` roda `npm pack`, instala o tarball num app descartável, roda `tsc` contra os
  tipos publicados e renderiza um componente em Node. Também confere que cada CSS exportado existe no tarball.
- O pacote fica `"private": true`: publicar é decisão do dono.

## Ícones, identidade e profundidade (U1)

O dono achou as primeiras telas pobres e pediu ícones. A Trama ganhou o que os três apps precisam para
o redesign:

- **Um único conjunto de ícones:** `lucide-react`, com versão exata em `dependencies`. O app importa o
  ícone (`import { Truck } from "lucide-react"`) e passa o componente: `<StatusBadge icon={Truck} … />`.
- **Tamanho e traço vêm do CSS:** `.tr-icon` define `width`, `height` e `stroke-width` a partir de
  tokens (`--icon-md`, `--icon-stroke`). CSS vence os atributos do próprio `<svg>`, então nenhum ícone
  foge da escala. O teste Playwright mede os quatro tamanhos (14/16/20/24 px).
- **Ícone nunca carrega significado sozinho:** sem `label` ele é `aria-hidden`; com `label` vira
  `role="img"` com nome. Badge, `StatCard`, `NavItem` e `EmptyState` sempre mostram texto.
- **`StatCard`** separa direção (`trend`: subiu/desceu) de leitura (`tone`: boa ou má notícia). Mais
  estornos é "subiu" e "negativo"; uma seta verde para cima ali enganaria.
- **`NavItem`** marca a página atual com `aria-current="page"`, peso maior e uma barra de acento, não só
  com cor.
- **`initials`** pega a primeira letra do primeiro e do último nome ("Maria da Silva" → "MS") com
  `toLocaleUpperCase("pt-BR")` e por *code point*, para acentos ("élio" → "É").
- **Tema do Prosa:** cada produto tem seu acento (`--color-accent`): verde-azulado no Vintém, ocre no
  Balaio, vinho no Prosa. O teste de contraste roda nos três.
- **`npm run vendor -- <app>`** gera o tarball e o coloca em `<app>/vendor/`, que é como os apps
  instalam o pacote (ele não é publicado).

**Pergunta de entrevista:** por que `lucide-react` é `dependency` e não `peerDependency`? Os componentes
da Trama importam ícones (o badge escolhe um por tom), então o pacote precisa dele para funcionar. Como
o app instala a Trama a partir de um tarball, `dependencies` garante que o lucide venha junto e na versão
testada. O custo é o app não escolher outra versão sem atualizar a Trama (ADR 0003).
