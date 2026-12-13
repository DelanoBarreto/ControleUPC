# Handoff visual — Carteira do escritório

**Atualizado em:** 04/12/2026  
**Etapa:** 1 — prévia navegável com dados fictícios  
**Telas:** Carteira de municípios, exercícios, prestações, Dossiê da UPC e Modelo 01  
**Rota:** `/previa`  
**Perfil:** escritório de contabilidade com uma equipe e carteira demonstrativa de 12 prefeituras.

## Objetivo

Permitir que o escritório escolha primeiro um município e depois o exercício. A composição das UPCs depende desse par. O dossiê permite identificar e abrir a próxima pendência. A carteira representa a área interna do escritório ou do profissional após login e liberação do acesso contratado.

## Referência visual e estado

- Referência enviada pelo usuário: página Governo Transparente para consultar receitas, com cabeçalho azul, filtros em painel, resumo da consulta e tabela de resultados. O endereço não pôde ser aberto pela ferramenta web; a implementação considerou as imagens anexadas nesta conversa.
- A tela usa os dados da carteira fictícia do produto e a direção visual operacional já registrada em `docs/direcao-visual-controle-upc.md`.
- **Mockup gerado:** não; implementado diretamente na aplicação.
- **Mockup revisado:** não se aplica.
- **Fluxo aprovado:** município → exercício → UPC. A consulta oferece Trocar município e Trocar exercício.
- **Implementado:** sim.
- **Validado no navegador:** sim, desktop de 1120 px e consulta municipal em largura de 320 px.
- **Publicado:** não.

## Escopo entregue

- Carteira demonstrativa com 12 municípios e busca por nome, inclusive sem acento.
- Município e exercício selecionados no endereço da página. Sem exercício válido, a página apresenta os anos disponíveis.
- UPC com código e nome, mantendo zeros à esquerda, como `0501 - Secretaria de Saúde`. Busca por código, nome ou responsável e filtro por situação.
- Exportação em CSV restrita aos resultados da consulta atual e mensagem quando não há resultados.
- O dossiê abre pelo contexto de município, exercício e código da UPC. Mostra responsável, situação, andamento, próxima ação e um checklist fictício por inciso.
- O Dossiê mantém o nome aprovado pelo Delano. O item Modelo 01 abre um editor demonstrativo com sugestão fictícia, cadastro e edição manuais, validação de período e revisão. O rascunho fica no navegador, separado por município, exercício e UPC. A revisão atualiza a pendência do Modelo 01 no Dossiê.
- A rota `/previa` é pública e usa dados fictícios.

## Pendências e próxima ação

- Implementar a solicitação de documentos por item, assinaturas e pasta final. A matriz oficial por exercício e as permissões reais ficam para a integração.

## Evidências

- A carteira abriu com 12 municípios e nenhuma linha de prestação antes da seleção.
- A busca por Crateús funcionou sem acento. Em Horizonte, a prévia demonstra composições diferentes em 2024, 2025 e 2026.
- O filtro pelo código 0501 limitou o CSV de Horizonte em 2026 à UPC selecionada. A consulta coube em 320 px.
- Conferido o dossiê da Saúde de Horizonte em 2026: duas pendências, abertura do detalhe, teclado, retorno às prestações, largura de 320 px e recuperação de UPC indisponível. O Gabinete de 2025 mostrou o estado sem pendências.
- O navegador confirmou sugestão, cadastro manual, rejeição de período invertido, edição, reabertura do rascunho, revisão refletida no Dossiê, separação entre UPCs e largura de 320 px. A checagem de tipos passou.
- Capturas locais ignoradas pelo Git em `apps/web/output/playwright/exercicios-horizonte.png` `apps/web/output/playwright/upcs-horizonte.png` `apps/web/output/playwright/dossie-upc.png` e `apps/web/output/playwright/modelo-01-previa.png`.

## Dados e limitações

Municípios, responsáveis, situações, percentuais e datas da tela são conteúdo inventado para a demonstração. Não representam clientes ou prestações reais. A referência serve apenas como inspiração de organização da consulta; a tela não consulta dados do Governo Transparente.
