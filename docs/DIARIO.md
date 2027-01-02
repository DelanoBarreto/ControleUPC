# Diário do ContasGov360

## 01/01/2027 (fechamento da sessão de 30/12)
- Feito (30/12): build e 76 testes OK; login com mensagem de campo vazio, mostrar senha e tela "esqueci a senha" (envio desligado); rascunho da PR; preço anual R$ 191,00 proposto (texto, a confirmar).
- Em andamento: nada. Nada rodando em segundo plano.
- Próximo: ver `/piloto` em 390 px (login do piloto); depois tela "nova senha" se houver e-mail no Supabase.
- Delano: confirmar preço, "pode" da PR, Cloudflare Access, senha de teste, e-mail do Supabase.
- Git: `correcoes/2026-12-30`, com retomada em `ESTADO_DO_PROJETO.md`; `RETOMADA-PARA-IA.md` é local (fora do Git).

## 30/12/2026 (noite, 7)
- Feito: rascunho da PR atualizado com o preço anual. Sem itens livres; resta o que depende do Delano (ver bloco anterior).

## 30/12/2026 (noite, 6) — PARA REVISÃO
- Feito: preço anual recomendado (R$ 191,00 por UPC) aplicado só nos textos: `ESTADO_DO_PROJETO.md`, documento mestre e plano (D2). Marcado "a confirmar". Nenhuma tela, banco ou cobrança envolvidos. Para voltar ao valor antigo, reverter o commit.
- Pendente: Delano confirmar o valor (D2).

## 30/12/2026 (noite, 5) — PARA REVISÃO
- Feito: rascunho do texto da PR (`docs/RASCUNHO-PR-correcoes-2026-12-30.md`, PR não aberta) e proposta de preço anual (`docs/PROPOSTA-PRECO-ANUAL.md`, recomenda R$ 191,00; nada alterado em tela ou documento mestre).

## 30/12/2026 (noite, 4) — PARA REVISÃO
- Feito: tela "Esqueci a senha" em `/login/esqueci-senha` (texto e fluxo prontos; resposta igual para e-mail existente ou não). O envio fica DESLIGADO: a tela avisa "ainda não está ativa" e o link no login só aparece com `RECUPERACAO_SENHA=ligada`. Para ligar: Delano configura o e-mail (SMTP) no Supabase e define essa variável no Worker. Captura 390 px: `apps/web/output/playwright/390-esqueci-senha.png`. Testes 76 OK.
- Falta: página para escolher a nova senha após clicar no link do e-mail (só faz sentido com o e-mail configurado).

## 30/12/2026 (noite, 3)
- Conferido em 390 px: `/login` e `/previa` sem rolagem lateral e legíveis (`apps/web/output/playwright/390-previa.png`). `/piloto` exige login com o banco do piloto, então não foi capturado (depende do Delano/ambiente).
- Sem itens livres: restam só os do Delano (Cloudflare Access, senha de teste, preço anual, PR, "esqueci a senha" via e-mail do Supabase).

## 30/12/2026 (noite, 2)
- Feito: botão "Mostrar/Ocultar senha" no login (CG3-022, decisão pequena adotada por ordem do orquestrador; Delano ajusta depois). Captura 390 px: `apps/web/output/playwright/login-mostrar-senha-390.png`, sem rolagem lateral. Typecheck, lint e testes OK.
- Pulado: "esqueci a senha" (precisa de envio de e-mail do Supabase = configuração do Delano, ver CG3-022).
- Git: branch `correcoes/2026-12-30`.

## 30/12/2026 (noite)
- Feito: login com mensagem própria para campo vazio ("Informe o e-mail." / "Informe a senha." / e-mail inválido), sem balão do navegador. 74/74 testes, typecheck e lint OK. Captura 390 px: `apps/web/output/playwright/login-campo-vazio-390.png` (sem rolagem lateral).
- Próximo sem dependência: "mostrar senha" no login (CG3-022, o Delano deixou para a produção; decidir se antecipa).
- Git: branch `correcoes/2026-12-30`.

## 30/12/2026 (tarde)
- Feito: `build` passou (rotas /, /login, /piloto, /previa, modelos e APIs); typecheck, lint e 70/70 testes passaram. Corrigida a linha da Etapa 5 em `ESTADO_DO_PROJETO.md`.
- Não feito: telas no navegador (precisa de login de teste e ambiente; fica para o Delano ou nova sessão).
- Em andamento: nada. Próximo: melhorias baixas (mensagem de campo obrigatório vazio) ou ver telas no navegador.
- Git: branch nova `correcoes/2026-12-30` a partir da `main` (`a167f53`, já integrada).

## 30/12/2026
- Feito: nenhum código novo; corrigida a linha 13 de `ESTADO_DO_PROJETO.md` (Etapa 5 já feita). Sessão encerrada a pedido da sessão administracao-vps.
- Estado herdado: Etapas 1 a 5 do piloto prontas (Etapa 5 removeu telas e rotas antigas de dashboard e importação, commit `a167f53`); Etapa 4 decidida sem ação.
- Em andamento: nada.
- Próximo passo: abrir o PR da branch `etapa-2-editor-consulta` (precisa do "pode" do Delano) e conferir o ambiente de testes.
- Git: branch `etapa-2-editor-consulta`, último commit `a167f53`, igual à origem. Sem commit; pendentes no disco: `ESTADO_DO_PROJETO.md` (alterado) e `docs/DIARIO.md` (novo).
