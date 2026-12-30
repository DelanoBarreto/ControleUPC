# ContasGov360 — Plano de desenvolvimento (correções e evolução)

## Execução proposta para o piloto

**Para aprovação do Delano.** Esta revisão parte de `ae7a989` na branch `correcoes/2026-12-10` e do [diagnóstico atualizado](diagnostico-e-melhorias.md#revisão-do-piloto-na-branch-de-correções). O plano anterior fica arquivado abaixo. A fila antiga de commits, redirecionamento de login, testes e limites de upload já avançou na branch. A mudança de RLS está preparada para avaliação separada.

### Etapa 1 — Orientar a navegação e recuperar falhas do piloto

**Prioridade alta, esforço médio.** Resolve A3 e A5 sem mudar o modelo de acesso. A primeira execução pode usar um ambiente local descartável com dados fictícios. Para atestar a versão publicada, fazer uma validação assistida com uma conta de teste autorizada em uma etapa própria.

1. Em [`apps/web/src/app/piloto/page.tsx`](../apps/web/src/app/piloto/page.tsx), mapear as etapas a partir da conta autorizada, município, exercício, UPC e Modelo 01. Reusar `href` e os textos e estilos da trilha da [`CarteiraPreview.tsx`](../apps/web/src/app/previa/CarteiraPreview.tsx) como referência. Renderizar trilha semântica com links apenas para etapas anteriores autorizadas e `aria-current="page"` na etapa atual. Trocar município elimina exercício, UPC e modelo selecionados. Trocar exercício elimina UPC e modelo. Manter os nomes dos parâmetros e os links salvos.
2. No componente `Problema`, mostrar uma mensagem amigável, a ação **Tentar novamente** e um caminho de retorno. Criar `apps/web/src/app/piloto/TentarNovamente.tsx` para repetir a consulta com `router.refresh()` no endereço atual, com estado pendente e proteção contra cliques repetidos. Manter `notFound()` para combinações inválidas ou fora do acesso. Criar `apps/web/src/app/piloto/loading.tsx` para o carregamento inicial. Verificar a troca de filtros com atraso simulado e, se a rota mantiver a tela anterior, indicar o estado pendente nos links de opções com o recurso do roteador disponível no projeto.
3. Reusar tokens e estilos de navegação de [`globals.css`](../apps/web/src/app/globals.css) e ajustar apenas o necessário para a trilha quebrar linha em telas estreitas. Preservar os requisitos de sessão, a separação entre contas, os perfis de editor e leitor e o salvamento por versão. A reversão é a retirada das mudanças de navegação e dos componentes novos, sem passo de banco.
4. **Aceite:** um editor passa por conta → município → exercício → UPC → Dossiê → Modelo 01, volta ao exercício e troca município com os filtros dependentes limpos. Uma consulta com falha simulada recupera o mesmo endereço quando volta a responder. Uma combinação inválida ou fora do acesso continua indisponível. A 390 e 1280 px a trilha fica legível e o usuário percorre seus links pelo teclado. O leitor continua apenas consultando e um editor consegue salvar e reabrir o rascunho de teste.
5. **Verificação prevista:** `corepack pnpm test`, `corepack pnpm check`, `corepack pnpm build` e roteiro Playwright local com contas e UPCs fictícias. Registrar os cenários aceitos e os limites do ambiente. A verificação já feita nesta revisão está no diagnóstico.

### Etapas seguintes

| Ordem | Tarefa e arquivos | Aceite e dependências |
| --- | --- | --- |
| 2 | **Editor e modo consulta** (A4 e A7, esforço pequeno). Em `components/modelo01/Modelo01Preview.tsx` e seu CSS, destacar Salvar, devolver o foco após salvar/cancelar e omitir ações de edição para leitor. Manter mensagens e bloqueio durante gravação. | Verificar teclado, 390/1280 px e os dois perfis. Manter o editor da prévia funcional. Pode seguir após a Etapa 1. |
| 3 | **Recuperação de conflito** (A6, esforço médio). Em `piloto/actions.ts`, `lib/piloto/rol.ts`, `piloto/PilotoEditor.tsx` e o editor compartilhado, devolver um resultado identificável de conflito e oferecer carregamento da versão atual com confirmação. Preservar os campos digitados até a escolha e evitar gravação automática. | Duas sessões editam o mesmo rascunho. A primeira gravação prevalece até uma ação consciente do segundo editor. Conferir rascunho já existente, leitor e falha de rede. Depende da Etapa 2. |
| 4 | **Carteira em volume** (A2, esforço pequeno para medir). Medir as buscas de `piloto/page.tsx` com 12 prefeituras fictícias. Se o custo justificar, propor consultas específicas para municípios e exercícios, mantendo a ordenação e o filtro por conta. | Registrar tempo, consultas e linhas antes de propor mudança. Validar o mesmo conjunto de opções em duas contas. A implementação de mudança em SQL ou banco passa por revisão própria. |
| 5 | **Isolamento e legado** (A1, esforço médio). Conferir `docs/verificacao-rls.md`, a migração em `supabase/preparadas/` e sua reversão. Mapear uso de rotas que dependem de `lib/auth/server.ts`. | Demonstrar em banco descartável os comportamentos previstos para editor, leitor e contas distintas. Se o legado não for necessário ao piloto, recomendar sua restrição na aplicação preservando o código. A decisão do Delano sobre o legado e qualquer aplicação da migração são aprovações próprias. |

### Andamento em 13/12/2026

- **Etapa 2 (editor e modo consulta): feita e publicada** (versão `277d73bf`). Salvar destacado, foco devolvido, ações de edição ocultas para leitor.
- **Etapa 3 (conflito): feita no código, ainda sem commit nem teste com duas sessões.** O servidor devolve `conflito` com a versão atual; o editor mostra o que mudou e oferece "Carregar a versão atual" ou "Salvar a minha por cima"; rascunhos idênticos não geram aviso. Testes: `conflito.test.ts` e `rol.test.ts`.
- **Etapa 4 (carteira em volume): não medida.** A tela lê todas as linhas de `carteira_piloto` da conta para listar municípios e exercícios. A medição com 12 prefeituras fictícias exige inserir dados no banco do piloto (em transação desfeita ao fim) e depende de aprovação. Se pesar, a saída é uma visão do banco com municípios e exercícios distintos (migração a aprovar).
- **Etapa 5 (isolamento e legado): mapeamento feito.** 10 rotas de API (`contextos`, `importacoes`, `modelos`, `anexos`) usam `lib/auth/server.ts` e o cliente administrativo (`SUPABASE_SERVICE_ROLE_KEY`/`SECRET_KEY`), que **não existe no Worker de testes**, e o desvio privado só permite as chamadas do piloto. Logo elas não funcionam no ambiente de testes. As telas `/dashboard`, `/modelos` e `/importacoes` ainda são alcançáveis pelos links da página inicial. Decisão pendente: ocultar esses links ou responder 404 nessas rotas até o modelo de contas substituí-las.

Após validar o piloto, retomar as oportunidades de produto na ordem sugerida pelo diagnóstico. Convites, assinatura, cobranças e integrações seguem sujeitos às decisões já registradas. Nesta rodada, a aprovação solicitada é para a Etapa 1.

## Plano original — base `238842e`

Origem: [diagnostico-e-melhorias.md](diagnostico-e-melhorias.md) (10/12/2026, commit `238842e`). Este plano **complementa** o [plano de execução de produto](plano-desenvolvimento-controle-upc.md) (03/12) e não muda nenhuma decisão do [ESTADO_DO_PROJETO.md](../ESTADO_DO_PROJETO.md).

Nada aqui foi executado. A execução depende da aprovação do Delano, tarefa a tarefa para as **VERMELHAS** e de uma só vez para o **Bloco Verde**.

## Como ler

- **VERDE:** o Git desfaz com um comando; não mexe em dados, acesso nem no ar.
- **VERMELHA:** para e pergunta ao Delano (banco, login, apagar, publicar, custo, dependência principal, commit/push). Na dúvida é vermelha.
- Esforço: P (até 2 h), M (meio dia), G (mais de um dia).

## Ordem das etapas

```
Etapa 0  Proteger o trabalho (T01)                 ← primeiro de tudo
Etapa 1  Decisões do Delano (D1–D4)                ← em paralelo
Etapa 2  Bloco Verde (T02–T09)                     ← depois de T01
Etapa 3  Correções com aprovação (T10–T16)         ← depois das decisões
Etapa 4  Evolução do produto (P1–P3)               ← depois do piloto validado
```

## Etapa 0 — Proteger o trabalho

### T01 · Guardar o piloto no Git — **VERMELHA** · Prioridade 1 · Esforço P
1. **Objetivo e origem:** CG3-001. Beneficia o Delano e quem continuar o trabalho; hoje o piloto só existe nesta pasta.
2. **Prioridade e esforço:** primeira de todas; P, porque é só separar e registrar.
3. **Arquivos e execução:** os 50 itens do `git status`. Proposta de commits, em uma branch (sugestão `piloto/acesso-e-carteira`), nesta ordem: (a) migrações `supabase/migrations/2026113…`, `20261205…` ×2 e `supabase/config.jsonc`, `supabase/.gitignore`; (b) `apps/web` (auth, proxy, piloto, prévia, login, `wrangler.jsonc`, `open-next.config.ts`, `package.json`, `pnpm-lock.yaml`); (c) `deploy/` e documentos. Antes: decidir o que **não** entra — `.claude/` e `.agents/` (skills de IA), `apps/web/output/`, `carteira-audit*.json`, `previa-carteira.html` (arquivos de apoio na raiz, se existirem). Conferir `git diff --cached` procurando segredos (só nomes de variável são aceitáveis).
4. **Comportamento a preservar:** nenhum arquivo é descartado; o que ficar fora do commit continua na pasta.
5. **Critérios de aceite:** `git status` limpo ou só com os itens deliberadamente excluídos; um clone novo da branch passa em `pnpm install && pnpm typecheck && pnpm build`.
6. **Verificação:** o clone novo em pasta temporária, com os comandos acima. Previsto, não executado.
7. **Dependências e aprovação:** exige o pedido explícito do Delano para commit; push também. Desfazer: `git revert` da branch ou descartar a branch (nada em `main` muda).
8. **Classe:** VERMELHA (commit/push).

## Etapa 1 — Decisões do Delano

| # | Decisão | Opções | Recomendação |
| --- | --- | --- | --- |
| D1 | **Destino do legado** (`/dashboard`, `/importacoes`, `/modelos/*`, `/api/*` antigas, worker Python, tabela `usuario_municipio`) | **A)** Desligar do deploy do piloto e levar o login a `/piloto`; manter o código só como referência. **B)** Migrar tudo para o modelo de conta já. **C)** Manter os dois modelos. | **A agora, B depois** de a importação voltar ao fluxo. C mantém o risco de CG3-005. Consequência de A: perde-se a importação do SIM no piloto (já fora do fluxo obrigatório). |
| D2 | **Preço anual** (proposta de 30/12: anual R$ 191,00 por UPC, ver `docs/PROPOSTA-PRECO-ANUAL.md`; antes R$ 118,80; mensal R$ 19,90 × 12 = R$ 238,80) | confirmar 50% de desconto, ou corrigir o valor | Confirmar antes de qualquer cobrança (CG3-021) |
| D3 | **Supabase único** (`docs/codex_supabase`) × um banco por sistema | manter como histórico ou apagar | Marcar como histórico (T08); apagar só se o Delano mandar |
| D4 | **Renomear** repositório `ControleUPC` e pacotes `@controle-upc/*` | agora / depois do piloto | Depois do piloto validado; renomear gera mudança em lockfile, CI e deploy |

## Etapa 2 — Bloco Verde (depois de T01)

Executar em branch nova `auditoria/2026-12-10` criada a partir da branch que contém o piloto (T01). **Não** dá para criá-la a partir de `main` hoje: os arquivos do piloto não estão no Git, então a branch não teria o código a corrigir. Antes de cada commit, usar `git add` por arquivo, nunca `git add .`.

### T02 · Lint ignora arquivos gerados — **VERDE** · P
- **Origem:** CG3-013. **Arquivos:** `apps/web/eslint.config.mjs` (linha 8): acrescentar `.open-next/**` e `.wrangler/**` à lista `globalIgnores`.
- **Preservar:** regras de lint existentes, nenhuma regra desligada.
- **Aceite:** `pnpm lint` termina com código 0. **Verificação:** `corepack pnpm lint` (hoje falha com 1.077 erros, executado).

### T03 · Primeiros testes automatizados — **VERDE** · M
- **Origem:** CG3-006. **Arquivos novos propostos:** `apps/web/vitest.config.ts`; `apps/web/src/lib/piloto/rol.test.ts`; `apps/web/src/lib/supabase/config-servidor.test.ts`; `apps/web/src/lib/api/parse-json.test.ts`; `packages/shared/src/importacao.test.ts`. Alterar `apps/web/package.json`, script `"test": "vitest run"` (hoje `vitest` sem `run` fica em modo observação).
- **Casos mínimos:** rol válido, `inicio > fim`, ids repetidos, `revisado` sem responsáveis, mais de 100 pessoas; caminhos e métodos permitidos pelo `fetchSupabaseServidor` (qualquer outro lança erro; redirecionamento lança erro); `parseJsonBody` com corpo inválido; `detectarLayout` e `detectarCompetencia` com nomes reais do SIM e inválidos. Extrair `safeRedirectPath` de `login/page.tsx:8-11` para `lib/auth/redirect.ts` (arquivo novo) e testar `//evil.com`, `/\\x`, `https://…`, vazio.
- **Preservar:** comportamento idêntico das funções extraídas.
- **Aceite:** `pnpm test` passa; falha se um teste for quebrado de propósito. **Verificação:** `corepack pnpm test`, `corepack pnpm check`.

### T04 · Interface pública: contraste, celular e rótulos — **VERDE** · P
- **Origem:** CG3-017, CG3-018, CG3-019 (apenas textos visíveis). **Arquivos:** `app/login/LoginForm.tsx:48,65,91`, `app/login/page.tsx:47`, `app/page.tsx` (cabeçalho ~50-60 e etiquetas do hero), `app/layout.tsx:8`, `components/internal/InternalShell.tsx:42`.
- **Mudanças:** texto de ajuda de `#7b8493` para um tom com ≥ 4,5:1 (ex.: `#5b6575`, 5,9:1 sobre branco, a conferir); exemplo do campo (`placeholder`) para ≥ 4,5:1; cabeçalho da página inicial sem sobreposição em 360 px; remover as etiquetas "LANDING PAGE" e "INTERFACE SAAS MODERNA"; trocar "Controle UPC" por "ContasGov360" nos três textos.
- **Preservar:** `redirectTo`, rótulos e foco do formulário.
- **Aceite:** prints em 360/768/1280 px sem sobreposição nem rolagem horizontal; contraste ≥ 4,5:1 nos textos citados. **Verificação:** o mesmo roteiro do diagnóstico (build local sem banco, três larguras) e o cálculo de contraste.

### T05 · Mensagens de erro sem detalhes internos — **VERDE** · M
- **Origem:** CG3-010. **Arquivos:** as 24 ocorrências de `detail:` em `apps/web/src/app/api/**/route.ts` (lista no diagnóstico).
- **Mudanças:** substituir `detail: x.message` por registro no servidor (`console.error` com identificador da operação, sem corpo, sem CPF) e mensagem genérica em português. Antes, conferir se algum cliente lê `detail` (`grep -rn "\.detail" apps/web/src`); se ler, ajustar na mesma mudança.
- **Preservar:** códigos HTTP e o campo `message`.
- **Aceite:** nenhuma resposta traz `detail` com texto do banco; os erros aparecem no log do servidor. **Verificação:** `grep -rn "detail:" apps/web/src/app/api` retorna só o texto fixo "Use PDF, Word, Excel ou imagem."; provocar um erro com banco local de teste.

### T06 · Desacoplar o piloto da prévia — **VERDE** · M (depois de T03)
- **Origem:** CG3-014. **Arquivos:** mover `EditorRol` de `app/previa/Modelo01Preview.tsx` e os tipos de `app/previa/modelo01-rascunho.ts` para `components/modelo01/` (pasta nova); atualizar imports em `app/piloto/PilotoEditor.tsx:4-5` e em `app/previa/*`.
- **Preservar:** mesma aparência e comportamento nas duas telas.
- **Aceite:** `grep -rn "app/previa" apps/web/src/app/piloto` vazio; `typecheck`, `build` e prints idênticos. **Verificação:** `pnpm check`, `pnpm build`, comparação de prints de `/previa`.

### T07 · Cores fixas viram tokens (só login e página inicial) — **VERDE** · M
- **Origem:** CG3-020. **Arquivos:** `app/globals.css` (variáveis), `login/*`, `app/page.tsx`. O restante das 194 ocorrências entra por tela, quando cada uma for tocada.
- **Aceite:** cores citadas em variável; telas visualmente iguais. **Verificação:** prints antes e depois.

### T08 · Organizar documentos — **VERDE** · P
- **Origem:** CG3-021. **Arquivos:** novo `docs/README.md` com a tabela de triagem (vigente / ultrapassado / conflitante); aviso de uma linha no topo dos documentos ultrapassados e do SQL solto `docs/20260620000100_templates_versionados.sql` ("Ultrapassado: ver `supabase/migrations/…`"). Não renomear nem apagar nenhum arquivo (inclusive `HANDOFF-VPS-2026-11-25.md`, cujo nome engana): isso é decisão do Delano.
- **Preservar:** nenhum conteúdo apagado.
- **Aceite:** quem abre `docs/` sabe qual arquivo vale. **Verificação:** leitura. **Desfazer:** descartar a branch.

### T09 · Roteiro de verificação de RLS (só o texto e o SQL de leitura) — **VERDE** · P
- **Origem:** CG3 seção "Banco" e limites. **Arquivo novo:** `docs/verificacao-rls.md` com consultas **somente leitura** para rodar no banco de teste: tabelas do schema `controle_upc`/`sim_staging` sem RLS (`pg_tables.rowsecurity`), políticas por tabela (`pg_policies`), permissões de `anon`/`authenticated` (`information_schema.role_table_grants`), migrações aplicadas (`supabase_migrations.schema_migrations`) comparadas com a pasta, e um roteiro de dois usuários de teste de contas diferentes.
- **Aceite:** o Delano (ou outro agente) consegue rodar e comparar. **Execução real:** VERMELHA se exigir credenciais do banco; só com autorização.

**Bloco Verde: T02, T03, T04, T05, T06, T07, T08, T09, nessa ordem** (T06 depois de T03; T09 e T08 por último).
Tempo estimado: 1 a 1,5 dia de trabalho. Para desfazer tudo: descartar a branch `auditoria/2026-12-10` (`git switch` de volta e `git branch -D auditoria/2026-12-10` só com sua autorização); nada toca `main` nem o ar. Ao terminar, entrego um resumo único do que mudou e aguardo a revisão.

## Etapa 3 — Correções que dependem de aprovação (todas VERMELHAS)

### T10 · Login leva a `/piloto` — **VERMELHA** · Prioridade 2 · P (depende de D1 = A)
- **Origem:** CG3-004. **Arquivos:** `app/login/page.tsx:9` (destino padrão), `lib/supabase/proxy.ts:67-72` (redirecionamento de quem já está logado).
- **Preservar:** `safeRedirectPath` (só caminhos internos), `?next=`.
- **Aceite:** usuário de teste entra e vê "Escolha uma conta" ou a carteira; quem acessa `/dashboard` após D1 = A é redirecionado a `/piloto`; `/login` logado vai a `/piloto`.
- **Verificação:** previsto: roteiro manual com 2 usuários de teste (editor e leitor) no ambiente de teste, depois T03 com teste do redirecionamento.
- **Aprovação:** mexe em login; desfazer com `git revert`.

### T11 · Fechar o worker Python — **VERMELHA** · Prioridade 3 · M (depende de D1)
- **Origem:** CG3-002, CG3-009. **Arquivos:** `apps/worker/app/main.py` (dependência FastAPI que exige `Authorization: Bearer <WORKER_TOKEN>` em todas as rotas, menos `/health`), `apps/worker/app/supabase_client.py`; ajustar `processing.py:28` para listar subpastas e `:56-64` para não usar `.single()` por nome. Teste novo `apps/worker/tests/test_auth.py`.
- **Preservar:** formato de resposta e `LoteImportacaoSaida`.
- **Aceite:** chamada sem token → 401; com token → igual ao atual; lote com subpastas processa todos os arquivos. **Verificação:** `pytest` (hoje não há testes), banco de teste, dados fictícios.
- **Aprovação:** mudança de contrato com outro componente; o token novo é segredo (não vai ao Git). Se D1 = A, pode ser adiada.

### T12 · Parar de sobrescrever o nome do município — **VERMELHA** · Prioridade 2 · P
- **Origem:** CG3-003. **Arquivos:** `api/importacoes/lotes/route.ts:155-167`, `api/contextos/abrir/route.ts:48-60`: consultar o município; se não existir inserir; se existir, **não atualizar** `nome`.
- **Preservar:** corpo da resposta (`municipio.id`).
- **Aceite:** duas chamadas seguidas com nomes diferentes mantêm o nome original. **Verificação:** teste de integração em banco local isolado (nunca o banco do piloto). Antes: conferir no banco do piloto se algum município já foi sobrescrito (consulta de leitura).
- **Aprovação:** escreve no banco; só faz sentido se D1 mantiver essas rotas.

### T13 · Endurecer policies e criar auditoria do piloto — **VERMELHA** · Prioridade 3 · M
- **Origem:** CG3-015, CG3-012. **Arquivo novo:** `supabase/migrations/<data>_contasgov360_auditoria_piloto.sql`: (a) recriar `conta_editor_cria_rascunho` e `conta_editor_edita_rascunho` com `m.usuario_id = (select auth.uid())`; (b) tabela `auditoria_piloto` (conta, UPC, usuário, quando, versão antes/depois), gravada por trigger; só `select` para membros da conta.
- **Preservar:** os rascunhos existentes; concorrência por `versao`; grants por coluna.
- **Aceite:** usuário de outra conta não lê nem grava; cada gravação gera uma linha de auditoria; rascunhos antigos intactos.
- **Verificação:** previsto: banco local isolado com dois usuários; depois T09.
- **Aprovação:** migração + RLS. **Desfazer:** migração inversa escrita junto (`drop trigger`, `drop table`, políticas anteriores) e testada antes de aplicar; backup do banco do piloto antes.

### T14 · Limites de upload — **VERMELHA** · P
- **Origem:** CG3-008. **Arquivos:** `api/importacoes/lotes/route.ts:131-140`, `api/anexos/modelo-01/route.ts:130`, `api/anexos/templates/[codigo]/route.ts` (~160): limite por arquivo e por lote (valor a decidir com o Delano; sugestão 20 MB por anexo, 100 MB por lote) e conferência do tipo real (`file.type` coerente com a extensão).
- **Aceite:** arquivo acima do limite → 413 com mensagem em português; `.exe` renomeado → recusado. **Aprovação:** muda regra de negócio.

### T15 · Cookie `Secure` em produção — **VERMELHA** · P
- **Origem:** CG3-011. **Arquivos:** `lib/supabase/proxy.ts:43`, `lib/supabase/server.ts:43`: `secure` verdadeiro sempre que não for `NODE_ENV=development`.
- **Aceite:** em build de produção o cookie sai com `Secure`; em desenvolvimento local continua funcionando em http. **Aprovação:** mexe em sessão.

### T16 · Dependências e CI — **VERMELHA** · Prioridade 3 · M
- **Origem:** CG3-007, CG3-006. **Mudanças:** (a) remover as 13 dependências não usadas (`xlsx`, `exceljs`, `pdf-lib`, `pdfjs-dist`, `@ag-grid-community/*`, `recharts`, `drizzle-orm`, `drizzle-kit`, `@tanstack/react-table`, `react-hook-form`, `@hookform/resolvers`, `class-variance-authority`, `clsx`, `tailwind-merge`) se D1/produto não as reservarem para o futuro (Excel/PDF aparecem nos planos de saída); (b) trocar `latest` por faixas fixas (`^x.y.z`) na versão hoje instalada; (c) novo `.github/workflows/ci.yml` com `install --frozen-lockfile`, `typecheck`, `lint`, `test`, `build`.
- **Aceite:** `pnpm audit` sem alerta de pacote que nós usamos diretamente; CI verde em um PR de teste. **Aprovação:** altera dependências e gera custo de CI (minutos do GitHub); depende de T01 e T02/T03. Desfazer: `git revert` e restaurar o `pnpm-lock.yaml`.
- Subir versão de framework (Next, React) **não** faz parte deste plano.

## Etapa 4 — Evolução do produto (depois do piloto validado)

Sugerida a partir do diagnóstico (seção 8); cada item é VERMELHO por mexer em banco e acesso.

- **P1 · Convite e gestão de membros pelo escritório.** Tela de membros da conta; convite por e-mail pelo Supabase Auth; perfis editor/leitor. Depende de D1 e T13. Aceite: criar um escritório novo sem acesso ao banco.
- **P2 · Semáforo de pendências por UPC na carteira.** Resumo por UPC (modelos pendentes, rascunho, conferido) vindo de uma view `security_invoker`. Aceite: contador com 12 prefeituras vê o que falta numa tela.
- **P3 · Saída do Modelo 01 em PDF/ZIP.** Segue a decisão "pasta web/ZIP por inciso". Depende da assinatura (repositório do assinador ainda não localizado, ver ESTADO).

## Primeira etapa, detalhada para outro agente

Se o Delano aprovar **T01** e o **Bloco Verde**, a sequência é:

1. Delano pede o commit; o agente executa T01 numa branch e confirma com um clone limpo.
2. `git switch -c auditoria/2026-12-10` a partir dessa branch.
3. T02: editar `apps/web/eslint.config.mjs:8`; rodar `corepack pnpm lint` (deve passar); commit.
4. T03: criar `vitest.config.ts` (`environment: "node"`, alias `@` → `src`); escrever os testes na ordem: `rol.test.ts` → `redirect.test.ts` (após extrair `safeRedirectPath`) → `config-servidor.test.ts` → `parse-json.test.ts` → `importacao.test.ts`; `corepack pnpm test` deve passar; commit.
5. T04 → T05 → T06 → T07 → T08 → T09, cada um com `corepack pnpm check` e `corepack pnpm build` ao final; um commit por tarefa.
6. Resumo único: arquivos alterados, comandos e resultados, prints antes/depois. Aguardar revisão; **não** fazer merge nem push sem o pedido do Delano.

## O que pode avançar já e o que espera decisão

| Pode avançar após "aprovo o Bloco Verde" | Espera decisão do Delano |
| --- | --- |
| T02, T03, T04, T05, T06, T07, T08, T09 (depois de T01) | T01 (pedido de commit), D1 (T10, T11, T12), D2, D3, D4, T13 a T16 |

## Registro de divergências com decisões vigentes

- **Plano de produto (03/12) × este plano:** nenhuma tarefa muda uma decisão. A recomendação D1-A (desligar o legado do deploy do piloto) é compatível com "importação saiu do fluxo obrigatório" e com o piloto ser a entrega atual; mesmo assim, é decisão do Delano.
- **ESTADO:** "Colaboradores têm escopo por prefeitura, exercício e UPC." O banco só tem escopo por conta e UPC; P1 e T13 não alteram isso. Delano decide se o escopo por exercício/colaborador entra no piloto.
