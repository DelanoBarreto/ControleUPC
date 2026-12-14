# Retomada da auditoria de 10/12/2026 — ContasGov360

**Atualização de 12/12: o estado mais recente está em `docs/RETOMADA-2026-12-12.md`.** Leia este arquivo depois do `ESTADO_DO_PROJETO.md`. Ele diz o que a auditoria fez, onde está e o que falta decidir.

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
1. **Token do worker:** em 11/12 verificou-se que o worker do ContasGov360 não roda em lugar nenhum (nem chamador nem agendador). Só vira tarefa ao publicar o worker: definir `WORKER_TOKEN` (ver `apps/worker/README.md`).
2. ~~Aplicar a migração preparada~~ — **FEITO em 11/12/2026** no banco do piloto (VPS), com backup em `/home/delano/backups-contasgov360/` (fora do Git). Teste `supabase/tests/rls-piloto.sql`: 13 verificações ok. Desfazer: `supabase/rollbacks/`.
3. **Como levar as branches empilhadas à `main`:** PR #1 aberto em 11/12 e **juntado à `main` em 12/12/2026** (merge normal, commit `360aad6`).

## Regras
Banco, deploy, segredos e produção só com aprovação explícita do Delano. Commit e push só quando ele pedir. Nunca imprimir segredos. Não iniciar a pilha Supabase na VPS com portas em `0.0.0.0`.

## Mensagem para colar num chat novo nesta pasta
> Leia ESTADO_DO_PROJETO.md e docs/RETOMADA-AUDITORIA.md. Continue de onde a auditoria parou. Comece pelo item pendente que eu escolher; não aplique nada em banco ou produção sem eu aprovar.

## Publicação de 11/12/2026 (ambiente de testes)
- Worker `contasgov360-teste` publicado com a branch `correcoes/2026-12-10`: versão `91b68c70-0aed-4223-9cad-1b7aa7f0dc93` a 100%. Versão anterior: `0ae12d86-dfea-479c-9d0e-24450198bb00`.
- Desfazer: `npx wrangler rollback 0ae12d86-dfea-479c-9d0e-24450198bb00` (em `apps/web`).
- De fora, `/previa`, `/piloto`, `/api/health` e um arquivo estático redirecionam ao login do Cloudflare Access.
- **Ainda não validado:** login e fluxo do piloto no navegador com usuário autorizado.
- Para compilar para a Cloudflare é preciso `pnpm` no PATH (usei um atalho temporário para `corepack pnpm`).

## 12/12/2026 — login de teste e Etapa 1
- **Decisão do Delano:** ambiente de desenvolvimento sem clientes e sem dados reais não precisa de Cloudflare Access nem de login a cada teste. A senha e o login de verdade voltam quando houver usuário real testando.
- **Login de teste fixo no banco do piloto:** `delanoprog@gmail.com` , conta "Escritório de Teste" (editor, 2 UPCs fictícias de "Horizonte de Teste"). Credenciais também em `/home/delano/.contasgov360-login-teste` (permissão 600, fora do Git). Só vale enquanto o ambiente tiver dados fictícios: trocar a senha antes de qualquer dado real. Login conferido no serviço Auth do piloto. Para remover: apagar o usuário em `auth.users` e a conta "Escritório de Teste".
- **Cloudflare Access:** a credencial do wrangler não alcança o Access. Desligar pelo painel (Workers e Pages → contasgov360-teste → Configurações → Domínios e rotas → workers.dev → Cloudflare Access). Para religar: ativar de novo, só com o e-mail do Delano.
- **Etapa 1 publicada** (versão `3d12fd28-c1ce-4dec-8dcd-eb44741f8a37`; anterior `91b68c70-0aed-4223-9cad-1b7aa7f0dc93`): trilha de navegação em todas as telas do piloto e botão "Tentar novamente" nas falhas. Código local ainda **sem commit**. Telas ainda sem validação no navegador.
- **Login só com e-mail (12/12, ambiente de testes):** a tela de login aceita `delanoprog@gmail.com` com a senha em branco. O servidor usa então uma senha interna aleatória, guardada como segredo do Worker (`LOGIN_TESTE_EMAIL` e `LOGIN_TESTE_SENHA`) e em `/home/delano/.contasgov360-login-teste` (600). Código: `apps/web/src/lib/auth/login-teste.ts` (com teste). **Em produção basta não definir esses dois segredos:** o recurso fica desligado e a senha volta a ser obrigatória. Para desligar já: `npx wrangler secret delete LOGIN_TESTE_SENHA` em `apps/web`. A senha `12345678` foi substituída. Versão publicada: `c4587b44-150a-43e9-ba9c-b1aba55ced30` (anterior `3d12fd28-c1ce-4dec-8dcd-eb44741f8a37`).

## 14/12/2026 — sessão contínua (orquestrador)
- **Etapa 5 (10 rotas com chave de serviço):** resolvida no código. 5 rotas apagadas (`/api/contextos/*`, `/api/importacoes/*`); as 5 restantes (`/api/modelos/*`, `/api/anexos/*`) seguem desligadas com 404 por `src/lib/legado.ts`. Nada de segredo criado, Worker não publicado.
- **Etapa 3 (conflito):** testes automatizados (`conflito.test.ts`, `rol.test.ts`) passam; teste ao vivo com 2 sessões foi feito em 13/12. Não repetido hoje: **tela não vista** (VPS com ~1,3 GB livres).
- **Verificado em 14/12:** `tsc` ok, lint limpo, 70 testes. Build não rodado (memória).
- **Pendente do Delano:** abrir o PR da branch; Etapa 4 no banco do piloto (já medida, decidida "sem ação").
