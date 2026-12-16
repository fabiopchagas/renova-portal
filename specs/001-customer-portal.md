# Spec 001 — Portal do cliente

## Contexto

O Renova é um SaaS fictício de gestão de assinaturas. O `renova-portal` é o site do cliente final: mostra os planos, permite assinar e, depois de entrar, acompanhar e gerenciar a própria assinatura e as faturas.

Ele consome a `renova-api` (NestJS) e segue a linguagem visual do `renova-ui` (Design System em Vue 3) por meio dos tokens de design.

## Requisitos

### Arquitetura

- R1. Next.js com App Router e Cache Components. Server Components por padrão; Client Components só onde há interação.
- R2. A API só é chamada no servidor (Server Components e Server Actions). O endereço da API não chega ao navegador.
- R3. Tipos da API gerados a partir do OpenAPI da `renova-api`, consumidos por um cliente HTTP tipado. Nenhum tipo de resposta é escrito à mão.
- R4. Erros da API normalizados em um único tipo (`ApiError`) com `code`, `message`, `status` e erros por campo.
- R5. Visual construído sobre os tokens do `renova-ui` (`@renova/ui/tokens.css`), com componentes React próprios do portal.

### Planos (público)

- R6. A página inicial lista os planos ativos com preço, intervalo e recursos, separados entre cobrança mensal e anual.
- R7. Os planos fazem parte do HTML pré-renderizado e são revalidados de hora em hora, sem chamar a API a cada visita.
- R8. Plano anual mostra também o valor equivalente por mês.

### Sessão (simulada)

- R9. A API autentica o portal, não o cliente final ([spec 002](002-authenticated-api-access.md)). O portal simula uma sessão: o cliente entra informando o e-mail cadastrado, sem senha.
- R10. A sessão fica em um cookie `httpOnly`, assinado com HMAC, válido por 7 dias. Um cookie alterado é tratado como ausente.
- R11. Rotas de `/account` exigem sessão: o proxy redireciona para `/sign-in?next=…` e as páginas verificam a sessão de novo antes de buscar dados.
- R12. A página de entrar mostra um e-mail de demonstração, para quem avalia o portal conseguir entrar sem conhecer os dados.

### Assinatura

- R13. Assinar um plano sem estar logado cria a conta (nome, e-mail, empresa opcional) e a assinatura com 14 dias de teste, e já inicia a sessão.
- R14. E-mail já cadastrado mostra o erro no campo, com link para entrar.
- R15. Quem está logado e não tem assinatura em aberto assina com um clique de confirmação. Quem já tem assinatura é levado a trocar de plano.
- R16. A área da conta mostra plano, status, valor e as datas relevantes (fim do teste, próxima renovação ou data de cancelamento).
- R17. Assinatura com pagamento pendente (`past_due`) mostra um alerta com link para as faturas.
- R18. O cliente troca de plano entre os planos ativos e cancela a assinatura com confirmação e motivo opcional.

### Faturas

- R19. Lista paginada das faturas do cliente, com a página na URL (`?page=`).
- R20. Faturas em aberto ou vencidas podem ser pagas (pagamento simulado). Pagar a fatura vencida de uma assinatura em atraso a reativa, e a tela reflete isso.

### Experiência

- R21. Formulários validados no servidor (Zod), com erros por campo anunciados a leitores de tela. A validação no navegador está na [spec 003](003-forms.md).
- R22. Formulários funcionam sem JavaScript (Server Actions com aprimoramento progressivo) e mostram carregamento no botão quando há JavaScript.
- R23. Estados de carregamento, erro e página não encontrada em todas as rotas.
- R24. Acessibilidade: HTML semântico, navegação por teclado, foco visível, link para pular para o conteúdo e contraste WCAG AA.
- R25. Layout responsivo, usável a partir de 360 px.
- R26. Metadados por página. Páginas da conta e de entrar não são indexadas.

### Telas

| Rota                  | Conteúdo                                                           |
| --------------------- | ------------------------------------------------------------------ |
| `/`                   | Apresentação do produto e planos com alternância mensal/anual      |
| `/subscribe/[planId]` | Resumo do plano e cadastro (ou confirmação, para quem está logado) |
| `/sign-in`            | Entrar com o e-mail cadastrado                                     |
| `/account`            | Assinatura atual (trocar de plano, cancelar) e últimas faturas     |
| `/account/invoices`   | Todas as faturas, paginadas, com pagamento                         |

## Critérios de aceite

- [x] `npm run api:types` regenera os tipos a partir da API e o projeto compila sem ajustes manuais.
- [x] O HTML de `/` já traz os planos, sem requisição do navegador à API.
- [x] Assinar sem conta cria cliente e assinatura em teste e leva à área da conta já logado.
- [x] Cadastro com e-mail existente mostra o erro no campo de e-mail.
- [x] Acessar `/account` sem sessão leva a `/sign-in` e, depois de entrar, de volta a `/account`.
- [x] Pagar a fatura vencida de uma assinatura em atraso a reativa.
- [x] Os formulários de entrar e de cadastro funcionam com JavaScript desligado.
- [x] Testes cobrem sessão, validação, camada de API, Server Actions e os componentes interativos.

## Fora de escopo

- Autenticação real (senha, verificação de e-mail, recuperação de acesso).
- Pagamento real: pagar uma fatura só chama a API, que marca a fatura como paga.
- Tema escuro e internacionalização: o portal é só em português, no tema claro.
