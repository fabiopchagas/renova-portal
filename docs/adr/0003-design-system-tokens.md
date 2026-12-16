# ADR 0003 — Tokens do Design System com componentes React próprios

- **Status:** aceita
- **Data:** 2026-12-05

## Contexto

O `renova-ui` é um Design System em Vue 3. O portal é em React, então não pode usar os componentes dele.

## Decisão

- Usar só os tokens do Design System (`@renova/ui/tokens.css`), instalado a partir do repositório vizinho (`file:../renova-ui`).
- Escrever os poucos componentes de que o portal precisa (botão, campo, alerta, badge, cartão, diálogo, paginação) em React, com CSS Modules e apenas tokens semânticos.
- Manter nos componentes React os mesmos nomes e variantes do Design System (ex.: `variant="primary" | "secondary" | "danger"`), para o vocabulário ser o mesmo entre os produtos.

## Consequências

- Painel e portal têm a mesma paleta, tipografia, espaçamento e contraste verificado, sem acoplar frameworks.
- Os componentes React são duplicação deliberada. Se mais produtos em React surgirem, eles viram um pacote próprio, alimentado pelos mesmos tokens.
