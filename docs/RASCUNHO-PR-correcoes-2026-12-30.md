# Rascunho de PR — `correcoes/2026-12-30` (para revisão; PR NÃO aberta)

**Título:** Login: mensagens de campo vazio, mostrar senha e tela "esqueci a senha" (envio desligado)

## O que muda
- Login mostra "Informe o e-mail." / "Informe a senha." / e-mail inválido, em vez do balão do navegador.
- Botão "Mostrar/Ocultar senha" no campo de senha.
- Nova tela `/login/esqueci-senha`. O envio de e-mail fica desligado: sem `RECUPERACAO_SENHA=ligada` a tela avisa que a recuperação ainda não está ativa, e o link no login não aparece.
- Docs: `ESTADO_DO_PROJETO.md` (Etapa 5 já feita), `docs/DIARIO.md`, rascunho desta PR e `docs/PROPOSTA-PRECO-ANUAL.md`.
- Preço anual R$ 191,00 por UPC aplicado só nos textos (ESTADO, documento mestre, plano D2), marcado "a confirmar pelo Delano". Para voltar ao R$ 118,80, reverter o commit `95e8007`.

## Como testar
- `corepack pnpm check` e `corepack pnpm test` (76 testes).
- `/login` em 390 px: clicar em Entrar vazio e conferir a mensagem; alternar a senha.
- `/login/esqueci-senha`: informar um e-mail e ver o aviso de recuperação inativa.

## Não muda
Banco, migrations, Cloudflare Access, segredos, dependências. Nenhuma publicação do Worker.

## Riscos e como desfazer
Baixo: só telas de login. Desfazer: reverter os commits da branch.

## Antes de integrar (só o Delano)
"Pode" para abrir a PR e integrar; publicar o Worker é decisão separada.
