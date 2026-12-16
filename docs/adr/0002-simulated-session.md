# ADR 0002 — Sessão simulada com cookie assinado

- **Status:** aceita
- **Data:** 2026-12-05
- **Nota (2026-12-15):** a API passou a autenticar o portal como serviço ([ADR 0005](0005-service-authentication.md)). A sessão do cliente final continua simulada.

## Contexto

A `renova-api` não tem autenticação (ADR 0003 dela), e o portal precisa de uma área do cliente. Construir senha, verificação de e-mail e recuperação de acesso desviaria o foco do portfólio, que é o front-end.

## Decisão

- O cliente entra informando o e-mail cadastrado, sem senha. O portal busca o cliente na API e guarda o id numa sessão.
- A sessão é um cookie `httpOnly`, `SameSite=Lax`, `Secure` em produção, com validade de 7 dias. O valor é `id.expiração.assinatura`, assinado com HMAC-SHA256 e a chave `SESSION_SECRET`, usando Web Crypto.
- O proxy (`src/proxy.ts`) faz só a checagem otimista: sem cookie válido em `/account`, redireciona para `/sign-in?next=…`.
- A checagem de verdade fica na camada de acesso a dados (`verifySession()`), chamada por toda página e Server Action que lê ou altera dados do cliente.

## Consequências

- Quem conhece um e-mail cadastrado entra na conta dele. Isso é aceitável só porque os dados são fictícios; está registrado na spec e no README.
- A estrutura (cookie assinado, proxy otimista, verificação perto dos dados) é a mesma de uma autenticação real. Trocar a simulação por um provedor de identidade muda o `signIn` e o conteúdo do cookie, não as páginas.
