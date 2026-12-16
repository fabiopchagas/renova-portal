# renova-portal

Portal do cliente do **Renova**, um SaaS fictício de gestão de assinaturas. O visitante vê os planos e assina com 14 dias de teste. Depois de entrar, o cliente acompanha a assinatura, troca de plano, cancela e paga faturas.

Faz parte de um conjunto de projetos de portfólio:

| Projeto                                                  | Papel                        |
| -------------------------------------------------------- | ---------------------------- |
| [renova-api](https://github.com/fabiopchagas/renova-api) | API REST em NestJS           |
| [renova-ui](https://github.com/fabiopchagas/renova-ui)   | Design System em Vue 3       |
| [renova-app](https://github.com/fabiopchagas/renova-app) | Painel interno em Nuxt       |
| **renova-portal** (este)                                 | Portal do cliente em Next.js |

![Página inicial do portal](docs/images/plans.png)

![Conta do cliente com assinatura e faturas](docs/images/account.png)

## Stack

- **Next.js 16** com App Router, Cache Components e Server Actions, React 19 e TypeScript em modo estrito
- **openapi-fetch** com tipos gerados do OpenAPI da API (`openapi-typescript`)
- **React Hook Form** e **Zod** nos formulários, com o mesmo schema no navegador e no servidor
- **CSS Modules** sobre os tokens do Design System (`@renova/ui/tokens.css`)
- **Vitest** + Testing Library e **Playwright** + axe-core
- ESLint (`eslint-config-next`) e Prettier

## Como rodar

O jeito mais rápido é com Docker. O [`compose.yaml`](https://github.com/fabiopchagas/renova-api/blob/main/compose.yaml) da `renova-api` sobe os quatro projetos, com os repositórios lado a lado na mesma pasta:

```bash
cd renova-api && docker compose up --build
```

Sem Docker, rode cada projeto em um terminal. Requer Node 22 (`.nvmrc`). Os repositórios ficam lado a lado na mesma pasta, porque o Design System é uma dependência local (`file:../renova-ui`).

```bash
cd renova-ui && npm ci && npm run build
```

```bash
cd renova-api && npm ci && npm run start:dev
```

```bash
cd renova-portal && npm ci && npm run dev
```

O portal abre em `http://localhost:3001` (a 3000 fica com o painel `renova-app`) e fala com a API em `http://localhost:3333`. Variáveis em `.env.example`:

- `API_URL`: endereço da API.
- `SESSION_SECRET`: assina o cookie de sessão. Obrigatória em produção.
- `OAUTH_CLIENT_SECRET`: identifica o portal na API, com o mesmo valor de `OAUTH_PORTAL_CLIENT_SECRET` dela. Obrigatória em produção, inclusive no `npm start` local; em desenvolvimento há um valor padrão.

Para entrar, a página `/sign-in` sugere o e-mail de um cliente da base de demonstração. Não há senha (veja [Sessão simulada](#sessão-simulada)).

## Scripts

| Script                  | O que faz                                                        |
| ----------------------- | ---------------------------------------------------------------- |
| `npm run dev`           | Servidor de desenvolvimento                                      |
| `npm run build`         | Build de produção; pré-renderiza os planos, então precisa da API |
| `npm start`             | Servidor de produção                                             |
| `npm run lint`          | ESLint                                                           |
| `npm run typecheck`     | Gera os tipos das rotas e roda o `tsc`                           |
| `npm test`              | Testes unitários e de componentes (Vitest)                       |
| `npm run test:watch`    | Testes, refazendo a cada alteração                               |
| `npm run test:coverage` | Testes com cobertura mínima de 80%                               |
| `npm run test:e2e`      | Testes ponta a ponta (Playwright) contra o build e a API no ar   |
| `npm run api:types`     | Regenera `src/lib/api/schema.ts` a partir da API                 |

## Arquitetura

```
src/
  app/               rotas; páginas finas que compõem componentes
  features/          auth, subscriptions, invoices e plans: Server Actions, componentes e schemas
  components/ui/     componentes genéricos sobre os tokens (Button, Field, Dialog...)
  components/form/   useActionForm
  components/layout/ header, footer e navegação
  lib/api/           cliente tipado, ApiError e funções por recurso (server-only)
  lib/auth/          sessão assinada e verifySession()
  lib/               formatação, status e campos de validação
  proxy.ts           redirecionamento otimista de /account
tests/               apoio aos testes: setup, factories, mocks e helpers
e2e/                 testes Playwright
```

Decisões principais:

- **A API só é chamada no servidor** ([ADR 0001](docs/adr/0001-server-only-api.md)). Leituras em Server Components, escritas em Server Actions. O endereço da API não chega ao navegador, e o módulo da API importa `server-only`.
- **Cache Components.**
  - Os planos são buscados com `'use cache'` e `cacheLife('hours')` e vão no HTML pré-renderizado da home.
  - Os dados do cliente não são cacheados: chegam por streaming dentro de `<Suspense>`.
  - Depois de uma Server Action, `refresh()` atualiza a rota.
- **Uma pasta por feature** ([ADR 0006](docs/adr/0006-feature-structure.md)). Uma feature não importa outra; `app/` compõe, e o ESLint verifica.
- **Validação no navegador e no servidor** ([ADR 0007](docs/adr/0007-forms-with-react-hook-form-and-zod.md)). O `useActionForm` une React Hook Form, Zod e Server Actions. Exemplos no [guia de formulários](docs/forms.md).
- **Formulários sem JavaScript.** Entrar e assinar funcionam sem JavaScript.
  - As duas páginas renderizam por requisição (`instant = false`), sem `<Suspense>` em volta do formulário, porque conteúdo em streaming só aparece com JavaScript.
  - O plano vai num campo oculto em vez de `action.bind(...)`: uma action vinculada é uma função nova a cada render, e o React entrava em laço ao renderizar de novo o formulário depois de um envio sem JavaScript. O laço travava o servidor de produção.
- **Tipos gerados e cliente tipado** ([ADR 0004](docs/adr/0004-typed-http-client.md)). Caminho, parâmetros, corpo e resposta de cada chamada são checados pelo TypeScript.
- **O portal se identifica na API como serviço** ([ADR 0005](docs/adr/0005-service-authentication.md)). O token fica só na memória do servidor, é reutilizado até perto de expirar e trocado se a API o recusar. Só a leitura dos planos dispensa token.
- **Tokens do Design System, componentes React próprios** ([ADR 0003](docs/adr/0003-design-system-tokens.md)). O `renova-ui` é Vue, então o portal usa só os tokens e mantém os mesmos nomes de variantes.

### Sessão simulada

A API autentica o portal, não cada cliente. A sessão do cliente é simulada ([ADR 0002](docs/adr/0002-simulated-session.md)):

- O cliente entra com o e-mail cadastrado, sem senha. A sessão é um cookie `httpOnly` assinado com HMAC-SHA256 (Web Crypto), válido por 7 dias.
- O proxy só faz o redirecionamento otimista. A checagem de verdade é o `verifySession()`, chamado por toda página e Server Action com dados do cliente.
- Cada Server Action confere se a assinatura ou fatura pertence ao cliente da sessão antes de alterá-la.
- O redirecionamento pós-login aceita só caminhos do próprio site, para evitar open redirect.

Quem conhece um e-mail cadastrado entra na conta dele. Isso só é aceitável porque os dados são fictícios. Com um provedor de identidade real, muda o `signIn` e o conteúdo do cookie, não as páginas.

## Spec-Driven Development

Cada fluxo começa pela spec em [`specs/`](specs/001-customer-portal.md), com requisitos numerados (R1, R2…). Os testes citam o requisito que cobrem, e as decisões de arquitetura ficam em [`docs/adr/`](docs/adr). O [`AGENTS.md`](AGENTS.md) resume as convenções para pessoas e agentes de IA.

## Qualidade

Os testes ficam ao lado do código, com cobertura mínima de 80% ([guia de testes](docs/testing.md)).

- **Testes unitários (Vitest):**
  - sessão assinada (cookie alterado, expirado ou assinado com outra chave);
  - redirecionamento seguro, normalização de erros da API e validação;
  - token de serviço: reuso, renovação única e repetição depois de um 401;
  - Server Actions, incluindo a checagem de dono do recurso;
  - proxy.
- **Testes de componentes (Testing Library):** tabela de preços, campos, paginação, faturas, formulários, diálogos e páginas.
- **Testes ponta a ponta (Playwright, contra o build de produção):**
  - planos no HTML pré-renderizado, sem chamada do navegador à API;
  - cadastro, troca de plano, cancelamento e pagamento que reativa a assinatura;
  - sessão forjada rejeitada;
  - formulários sem JavaScript;
  - axe-core sem violações WCAG 2.1 AA;
  - layout sem rolagem lateral em 360 px.
- **CI no GitHub Actions:** sobe a API e o Design System, depois roda lint, typecheck, testes com cobertura, build e e2e.

## Licença

MIT
