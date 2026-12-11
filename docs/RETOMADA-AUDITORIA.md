# Retomada da auditoria de 10/12/2026 — ContasGov360

Leia este arquivo depois do `ESTADO_DO_PROJETO.md`. Ele diz o que a auditoria fez, onde está e o que falta decidir.

## Onde estão os documentos
- Diagnóstico: `docs/diagnostico-e-melhorias.md`
- Plano de desenvolvimento: `docs/plano-de-desenvolvimento.md`
- Índice dos documentos: criado na tarefa CG3-021 (ver o plano)

## Branches no GitHub (o repositório remoto ainda se chama `ControleUPC`; a `main` não foi alterada: `238842e`)
As branches estão **empilhadas**: `main` → `backup/trabalho-pendente-2026-12-10` → `auditoria/2026-12-10` → `correcoes/2026-12-10`.
- `backup/...` — 62 arquivos do piloto (login, piloto, prévia, rotas, migrações) que **só existiam na VPS**.
- `auditoria/...` — Bloco Verde (título, login, página inicial, lint, testes novos).
- `correcoes/...` — correções de segurança e qualidade. **A pasta está nesta branch.**
Para levar à `main` é preciso levar o backup junto. É decisão do Delano.

## O que foi feito nas correções
- **CG3-002:** as rotas do worker passam a **exigir token**. Antes eram 3 endereços sem credencial que usam a chave de serviço do Supabase.
- CG3-003 (nome do município não é sobrescrito), CG3-004 (login leva ao piloto), CG3-008 (limite e conferência nos uploads), CG3-010 (erros sem mensagem do banco), CG3-011 (cookie `Secure`), CG3-016 (CPF/CNPJ), CG3-006/007 (12 pacotes sem uso removidos, versões fixas, CI).
- **CG3-012/015:** migração **preparada e NÃO aplicada** em `supabase/preparadas/20261210150000_...sql`, com desfazer em `supabase/rollbacks/` e teste em `supabase/tests/rls-piloto.sql`.

## Verificado
`typecheck`, `lint` (0 erros), 71 testes web, build e 21 testes do worker (`apps/worker/.venv`, pytest) passam. **Não verificado:** telas no navegador.

## Pendente — decisões do Delano (nada disso foi feito)
1. **Configurar o token do worker onde ele roda.** Sem isso, o que depende do worker para de funcionar. Ver `apps/worker/README.md`. Não sei onde o worker roda hoje.
2. **Aplicar a migração preparada:** primeiro em banco descartável, depois no banco do piloto, com backup.
3. **Como levar as branches empilhadas à `main`.**

## Regras
Banco, deploy, segredos e produção só com aprovação explícita do Delano. Commit e push só quando ele pedir. Nunca imprimir segredos. Não iniciar a pilha Supabase na VPS com portas em `0.0.0.0`.

## Mensagem para colar num chat novo nesta pasta
> Leia ESTADO_DO_PROJETO.md e docs/RETOMADA-AUDITORIA.md. Continue de onde a auditoria parou. Comece pelo item pendente que eu escolher; não aplique nada em banco ou produção sem eu aprovar.
