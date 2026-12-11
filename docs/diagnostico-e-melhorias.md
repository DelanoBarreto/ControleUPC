# ContasGov360 — Diagnóstico e melhorias

## Revisão do piloto na branch de correções

Base da revisão de 10/12/2026: `correcoes/2026-12-10`, commit `ae7a989`, sincronizado com a branch remota. A auditoria original está preservada abaixo, com seus identificadores e evidências. Use esta revisão para interpretar o estado atual e o [plano atualizado](plano-de-desenvolvimento.md#execução-proposta-para-o-piloto).

### 1. Raio-X atual

- A rota integrada `/piloto` implementa conta → município → exercício → UPC → Dossiê → Modelo 01. O Dossiê carrega o rascunho por conta e UPC e mostra o estado do Modelo 01. O salvamento usa a sessão do usuário e a versão do rascunho. [`page.tsx:29`](../apps/web/src/app/piloto/page.tsx#L29), [`page.tsx:94`](../apps/web/src/app/piloto/page.tsx#L94), [`actions.ts:15`](../apps/web/src/app/piloto/actions.ts#L15).
- A `/previa` usa carteira fictícia e armazena o rascunho no navegador. O editor é compartilhado entre as duas rotas. Solicitações de documentos, assinatura e entrega ao eContas continuam etapas de produto a validar. [`CarteiraPreview.tsx:33`](../apps/web/src/app/previa/CarteiraPreview.tsx#L33), [`modelo01-rascunho.ts:41`](../apps/web/src/components/modelo01/modelo01-rascunho.ts#L41), [estado do projeto](../ESTADO_DO_PROJETO.md).
- O arquivo de estado ainda descreve `main` e trabalho local. O Git registra o piloto em `3d6fcfe`, o redirecionamento para `/piloto` em `e77a0c7`, o limite de upload em `d1f83d9`, os testes/CI em `85505e8` e `244eb97`, e o editor compartilhado em `3356f78`. A versão efetivamente publicada requer conferência própria.

### 2. Código, dados e segurança

- **A1 · Controle de acesso.** O piloto consulta por conta, membro e UPC. As rotas legadas usam um cliente administrativo e vínculos municipais. É necessário decidir se essas rotas farão parte da oferta do piloto. A alteração de políticas e auditoria está em `supabase/preparadas/`; o histórico registra que foi preparada e movida para fora das migrações automáticas. Aplicação no banco e isolamento efetivo ficaram fora desta revisão. [`actions.ts:20`](../apps/web/src/app/piloto/actions.ts#L20), [`server.ts:19`](../apps/web/src/lib/auth/server.ts#L19), [roteiro de RLS](verificacao-rls.md).
- **A2 · Consulta da carteira.** A tela de municípios busca todas as UPCs em páginas de 200 registros e deduplica os municípios em memória. A tela de exercícios faz o mesmo para o município. Isso aumenta o trabalho a cada abertura conforme cresce a carteira. A latência com uma carteira de 12 prefeituras precisa ser medida antes de alterar a consulta. [`page.tsx:50`](../apps/web/src/app/piloto/page.tsx#L50).
- A triagem de padrões comuns no código e de nomes de arquivos sensíveis nos 15 commits recentes não apontou ocorrências. A busca foi limitada e não substitui uma varredura de segredos em todo o histórico.

### 3. Interface, tipografia e espaçamento

- **A3 · Contexto da navegação.** O piloto informa o título, parte do contexto e uma ação de retorno. No Dossiê e no Modelo 01, o subtítulo agrupa código, unidade, município e ano na mesma linha de texto. Uma trilha com a etapa atual e links para as seleções já feitas reduziria idas e voltas. A prévia já fornece uma referência de navegação. [`page.tsx:100`](../apps/web/src/app/piloto/page.tsx#L100), [`page.tsx:129`](../apps/web/src/app/piloto/page.tsx#L129), [`CarteiraPreview.tsx:96`](../apps/web/src/app/previa/CarteiraPreview.tsx#L96).
- **A4 · Hierarquia das ações.** Salvar e cancelar recebem a mesma classe no formulário do responsável. O formulário já usa duas colunas no desktop e uma no celular. A melhoria cabe no componente: destacar o botão de salvar, manter cancelar como secundário e devolver o foco ao botão de origem ao fechar o formulário. [`Modelo01Preview.tsx:164`](../apps/web/src/components/modelo01/Modelo01Preview.tsx#L164), [`Modelo01Preview.module.css:25`](../apps/web/src/components/modelo01/Modelo01Preview.module.css#L25).

### 4. Jornadas e estados de tela

| Jornada | O que o código cobre | Ponto a melhorar |
| --- | --- | --- |
| Editor entra e abre o Dossiê | Login com destino padrão `/piloto`, seleção da conta e filtros em sequência | **A5.** A tela de erro oferece apenas retorno à carteira. Em falha de consulta, testar uma opção de tentar novamente com o contexto atual. O piloto também carece de um estado de carregamento dedicado à troca de etapa. [`page.tsx:154`](../apps/web/src/app/piloto/page.tsx#L154) |
| Editor cadastra, edita e confere | Ações separadas, salvamento com confirmação, validação de datas e bloqueio de versões concorrentes | **A6.** Em conflito, o usuário recebe a instrução de reabrir o modelo. O campo digitado continua no formulário enquanto ele permanece aberto. Falta um caminho orientado para carregar a versão atual sem descartar a digitação silenciosamente. [`actions.ts:38`](../apps/web/src/app/piloto/actions.ts#L38), [`Modelo01Preview.tsx:56`](../apps/web/src/components/modelo01/Modelo01Preview.tsx#L56) |
| Leitor consulta o Modelo 01 | A página sinaliza consulta e a ação do servidor exige perfil editor | **A7.** A interface ainda exibe ações de adicionar, editar e revisar desabilitadas. Para o leitor, exibir o estado da revisão e os dados, com indicação clara do modo consulta. [`page.tsx:104`](../apps/web/src/app/piloto/page.tsx#L104), [`Modelo01Preview.tsx:137`](../apps/web/src/components/modelo01/Modelo01Preview.tsx#L137) |

### 5. Melhorias imediatas

| Ordem | Ajuste | Como conferir |
| --- | --- | --- |
| 1 | [CRUD/Fluxo] A3 e A5. Dar contexto e recuperação às etapas do piloto. | Voltar ao exercício e ao município a partir do Dossiê e repetir uma consulta simulada que falhou, preservando as seleções. |
| 2 | [UI/UX] A4 e A7. Diferenciar ações no editor e apresentar o modo consulta. | Conferir foco com teclado, CTA de salvamento visível, leiaute em 390 e 1280 px e ausência de ações de edição no perfil leitor. |
| 3 | [CRUD/Fluxo] A6. Explicar conflitos e oferecer recuperação da edição. | Uma versão antiga é recusada, a versão mais nova é preservada e a digitação fica disponível até escolha do editor. |
| 4 | [Código] A2. Medir a carteira em volume representativo. | Comparar número de consultas, linhas transferidas e tempo de resposta por etapa com uma massa fictícia de 12 prefeituras. |
| 5 | [Segurança] A1. Conferir o isolamento e decidir o acesso ao legado. | Registrar quais rotas exercem cada modelo de acesso e validar os perfis e contas usando o roteiro em banco descartável. |

### 6. Produto e próxima entrega

- **Pendências por UPC.** Mostrar estado de rascunho e revisão na lista do exercício para o contador escolher onde trabalhar primeiro. Validar com uma carteira fictícia de 12 prefeituras.
- **Solicitação de documentos.** Depois da validação do piloto, avaliar uma fila de solicitações por UPC, com situação e responsável. Validar em uma jornada assistida com um destinatário fictício antes de integrar avisos.
- **Histórico do Modelo 01.** Depois de aprovar o alcance da auditoria, mostrar quem revisou e quando, com acesso limitado à conta. Validar se o escritório consegue explicar uma alteração sem procurar em mensagens externas.
- **Primeiro passo recomendado:** confirmar a base do piloto em teste e implementar a orientação de navegação e recuperação, conforme a Etapa 1 do [plano atualizado](plano-de-desenvolvimento.md#execução-proposta-para-o-piloto).

### Evidências desta revisão

- `corepack pnpm test`: 71 testes web em 10 arquivos passaram. `corepack pnpm check`: TypeScript web e shared passaram, ESLint terminou sem erros e com dois avisos de importações sem uso nas rotas de contextos `abrir` e `recentes`.
- Playwright local, com tráfego externo bloqueado e Chromium 1255 já instalado: login e Modelo 01 da prévia sem rolagem horizontal a 390 e 1280 px. Cadastro fictício, salvamento, reabertura após recarregar e revisão passaram na prévia. O Chromium padrão esperado pelo pacote não estava instalado, por isso a execução usou o binário existente.
- O ambiente publicado, a autenticação integrada, as políticas aplicadas e a escrita no Supabase ficaram sem validação nesta revisão.

## Auditoria original — base `238842e`

Plano correspondente: [plano-de-desenvolvimento.md](plano-de-desenvolvimento.md). Estado do produto: [ESTADO_DO_PROJETO.md](../ESTADO_DO_PROJETO.md).

## Ficha resumo

| Item | Valor |
| --- | --- |
| Sistema | ContasGov360 (código ainda chamado "Controle UPC"; repositório remoto `ControleUPC`) |
| Data da auditoria | 10/12/2026 |
| Branch / commit | `main` / `238842e` (0 à frente, 0 atrás de `origin/main`; não há branch de produção) |
| Alterações locais | 50 itens sem commit (preservados, nada foi descartado ou alterado) |
| Raiz do código | `apps/web` (Next.js 16), `apps/worker` (Python/FastAPI), `packages/shared` (TypeScript), `supabase/migrations` |
| Sigla dos achados | `CG3` |
| Achados | 1 Crítico · 5 Altos · 10 Médios · 6 Baixos (22 no total) |

### Placar do sistema

| Indicador | Valor |
| --- | --- |
| Arquivos de código próprio | 64 (50 em `apps/web/src`, 2 em `packages/shared`, 6 Python, 6 migrações SQL) |
| Os 3 maiores arquivos (linhas) | `app/dashboard/PrestacaoDashboardClient.tsx` 684 · `components/modelos/TemplateEditorClient.tsx` 660 · `app/importacoes/ImportacoesClient.tsx` 523 (os três são do fluxo legado) |
| `typecheck` | passa (0 erros) |
| `lint` | `pnpm lint` **falha** (1.077 erros, 17.852 avisos), todos em pastas geradas (`.open-next`). No código próprio (`eslint src`) passa com 0 problemas |
| `build` | passa (Next 16.5.0, 16 rotas, ~28 s). `build:cloudflare` não foi rodado |
| Testes | 0 arquivos de teste. `pnpm test` termina com erro ("No test files found"). Sem cobertura em qualquer área |
| CI configurado | não (não existe `.github/`) |
| `any` e `@ts-ignore` | 0 e 0 no código próprio |
| TODO / FIXME | 0 |
| Dependências com alerta | `pnpm audit`: 43 alertas (1 crítico, 27 altos, 13 moderados, 2 baixos). `pnpm outdated` não retornou lista; quase tudo está como `latest` |
| Migrações versionadas | parcial: 6 arquivos em `supabase/migrations` (3 delas **sem commit**) e 1 SQL solto em `docs/` |

### Os três pontos mais importantes

1. **Todo o piloto existe só nesta pasta** (CG3-001): login, proteção de rotas, a tela `/piloto`, três migrações do banco e a configuração de deploy não estão no Git. Um clone novo não roda o piloto.
2. **A primeira tela depois do login está quebrada no ambiente de teste** (CG3-004): o login leva a `/dashboard`, que usa rotas antigas bloqueadas pela conexão privada do piloto. O caminho certo é `/piloto`.
3. **Há dois sistemas de acesso convivendo** (CG3-005): o novo (conta/membro/UPC, protegido pelo banco) e o antigo (município/perfil, conferido só pelo código com a chave de serviço). O antigo ainda grava dados oficiais e sobrescreve o nome dos municípios (CG3-003).

## Como a análise foi feita

Projeto pequeno (menos de 500 arquivos de código próprio): sem subagentes, leitura direta. Ordem: estado e documentos, histórico (15 commits), código de auth, rotas de API, migrações, worker, interface; depois `typecheck`, `lint`, `build`, testes e `pnpm audit`. Subi o app compilado localmente, **sem variáveis de ambiente e sem banco** (nenhum `.env` existe; nenhuma variável de Supabase estava definida), e abri `/`, `/login` e `/previa` em 360, 768 e 1280 px com o navegador de teste. O servidor foi encerrado ao final. Nenhuma chamada a Supabase, Cloudflare ou VPS foi feita.

Legenda de evidência: **[Obs]** observação direta · **[Cód]** conclusão baseada na leitura do código · **[NV]** não verificado.

## 1. Raio-X real do sistema

**O que o sistema faz hoje (3 camadas):**

| Camada | O que é | Situação |
| --- | --- | --- |
| `/previa` | Carteira → município → exercício → UPC → Dossiê → Modelo 01, com dados fictícios e rascunho no navegador | Demonstrativo. Público (sem login) por decisão em `lib/supabase/proxy.ts:5`. [Obs] abre em 360/768/1280 px sem rolagem horizontal |
| `/piloto` | Mesmo fluxo, autenticado, lendo a carteira da conta e gravando o Modelo 01 em `rascunho_rol_piloto` | **É o produto atual.** Apenas o Modelo 01 (Rol de Responsáveis). Perfis editor/leitor, controle de edição concorrente por `versao` [Cód] |
| `/dashboard`, `/importacoes`, `/modelos/*`, `/api/*` | Fluxo antigo: abrir contexto município/UPC/prestação, importar arquivos do SIM, editor de templates, anexos | **Legado.** Usa `usuario_municipio` e a chave de serviço. O ESTADO diz que importação de CSV "saiu do fluxo obrigatório" [Cód] |

**Divergências entre documentação e código:**

- O ESTADO afirma colaboradores com "escopo por prefeitura, exercício e UPC". O banco do piloto só tem conta, membros `editor`/`leitor` e a lista de UPCs da conta (`conta_upc`). Escopo por exercício ou colaborador não existe [Cód].
- O ESTADO decide "Cloudflare Workers para a aplicação web". O worker Python (`apps/worker`) precisa de outro lugar para rodar e **nenhum documento diz onde** [NV].
- Nenhum agendador chama `POST /jobs/process-pending` (único jeito de processar o lote criado por `api/importacoes/lotes`). Sem isso o lote fica "pendente" para sempre [Cód; pode existir fora do repositório, NV].
- `package.json` descreve "IN 01/2025"; nomes de pacote `controle-upc`, `@controle-upc/*`; título da página "Controle UPC" (`app/layout.tsx:8`) [Obs].
- 13 dependências instaladas nunca são importadas (ver CG3-007).

**Dúvida registrada:** o `/previa` público mostra "12 municípios" fictícios. O ESTADO diz que o Worker de teste fica atrás do Cloudflare Access; se o Access não cobrir `/previa` ela fica aberta. [NV]

## 2. O que está bom e deve ser preservado

- **Código limpo.** 0 `any`, 0 `@ts-ignore`, 0 TODO; `typecheck` e `build` passam; lint do código próprio sem nenhum aviso.
- **Camada do piloto bem desenhada.** `lib/supabase/config-servidor.ts`: lista fechada de caminhos e métodos permitidos para o banco do piloto, sem redirecionamento, sem DNS público. `app/piloto/actions.ts`: valida entrada com Zod, confere perfil e cobertura, impede datas fora do exercício, trata conflito de edição (`23505` / versão) com mensagem clara.
- **RLS do piloto correta no desenho.** `migrations/20261205013351…`: RLS ligado nas quatro tabelas novas; `revoke all` seguido de `grant` mínimo por coluna; limite de 256 KB no JSON; chave composta impede gravar rascunho de UPC fora da conta. `carteira_piloto` usa `security_invoker`. Funções com `search_path = ''`. Trigger gera a nova `versao` no servidor.
- **Segurança de sessão.** Redirecionamento pós-login só para caminhos internos (`login/page.tsx:8-11`); mensagens de login genéricas; `getClaims()` no proxy; cookies `httpOnly`; API sem sessão responde 401/503 e páginas redirecionam [Obs: `/piloto` e `/dashboard` → 307 `/login`, `/api/…` → 503 sem configuração].
- **Rotas antigas com padrão consistente.** Todas conferem sessão e vínculo antes de gravar, validam com Zod, limitam a 1.000 arquivos e bloqueiam `..` em nomes (`resolveUploadPath`).
- **Documentos de produto atuais.** `ESTADO_DO_PROJETO.md`, Documento Mestre e plano de 03/12 são claros, com decisões e motivos.
- **Interface do piloto/prévia.** Contraste forte, foco visível definido (`globals.css:254-258`), hierarquia clara no celular [Obs: print 360 px de `/previa`].

## 3. Código, dados e segurança da aplicação

### CG3-001 · Crítico · O piloto não está no Git [Cód + Obs]
`git status` mostra 50 itens sem commit. Em `apps/web/src` o Git conhece 30 arquivos; existem 50. Sem versionar: `proxy.ts`, `lib/auth/`, `lib/piloto/`, `lib/api/`, `app/login/`, `app/piloto/`, `app/previa/`, `SessionBar.tsx`, `supabase/proxy.ts`, `config-servidor.ts`, `open-next.config.ts`, `wrangler.jsonc`, `deploy/`, 3 migrações (`20261130…`, `20261205013351…`, `20261205141549…`), `pnpm-lock.yaml` (+4.713 linhas) e vários documentos.
**Consequência:** falha do disco ou da VPS apaga o produto; um clone novo não compila; a migração que protege o banco só existe aqui.
**Correção:** commit em branch (Delano precisa pedir). Ver T01 no plano.

### CG3-002 · Alto · Worker Python sem autenticação e com chave de serviço [Cód]
`apps/worker/app/main.py:23,35,46` — `/imports/analyze`, `/imports/lotes/{id}/process` e `/jobs/process-pending` não exigem nenhuma credencial. `supabase_client.py:11-14` usa `SUPABASE_SERVICE_ROLE_KEY`, que ignora RLS. Quem alcançar a porta dispara processamento e escreve em `sim_staging`. Onde e como o worker é publicado: [NV]. Passa a Crítico se estiver exposto à internet.
**Correção:** token compartilhado no cabeçalho ou isolamento por rede; manter a chave de serviço só no worker.

### CG3-003 · Alto · Importação e "abrir contexto" sobrescrevem dados oficiais [Cód]
- `app/api/importacoes/lotes/route.ts:155-167`: `upsert({codigo_municipio, nome: codigo_municipio, uf: "CE"}, {onConflict})` troca o **nome do município pelo código** a cada importação.
- `app/api/contextos/abrir/route.ts:48-60`: o mesmo `upsert` aceita `nome_municipio` digitado pelo usuário; qualquer operador pode renomear um município que é compartilhado por todos os escritórios.
**Consequência:** o município aparece na carteira com nome errado (o código, por exemplo "2304400") para todas as contas. O catálogo é compartilhado (`municipio_select_piloto`). Não conferi se o banco impede a troca por algum gatilho [NV].
**Correção:** só inserir se não existir (nunca atualizar nome); catálogo de municípios/UPC deve vir da API oficial do TCE.

### CG3-004 · Alto · Login leva a uma tela que não funciona no ambiente de teste [Cód]
`login/page.tsx:9` e `lib/supabase/proxy.ts:67-72` mandam o usuário autenticado para `/dashboard`. O dashboard chama `/api/contextos/recentes` e `/api/contextos/abrir` (`PrestacaoDashboardClient.tsx:142,174`), que usam `usuario_municipio` via cliente de serviço. Com `SUPABASE_PILOTO_VPC=true`, `config-servidor.ts:4-12` só aceita três tabelas do piloto, então qualquer consulta a `usuario_municipio`, `municipio` ou `upc` lança "Operação fora do Supabase do piloto". Resultado esperado: o primeiro contato do Delano com o piloto é um erro. Não testei com banco [NV].
**Correção:** destino padrão `/piloto` (T10).

### CG3-005 · Alto · Dois modelos de acesso e rotas legadas que ignoram o banco [Cód]
`lib/auth/server.ts` consulta `usuario_municipio` com `createSupabaseAdminClient` (chave de serviço) em todas as rotas legadas. Com a chave de serviço o RLS não vale: a única barreira é o `if` no código de cada rota. A migração `20261130195232` criou RLS por município, a `20261205…` criou RLS por conta; as duas políticas somam (permissivas). O ESTADO já registra que "a regra de vínculo por município precisa ser revista para trabalhar com contas".
**Risco:** esquecer uma checagem em uma rota nova vira vazamento entre escritórios. São 9 rotas de API que passam por 5 funções de acesso em `lib/auth/server.ts`.
**Correção:** decidir o destino do legado (D1 no plano) antes de qualquer investimento nele.

### CG3-007 · Médio · Dependências: 13 pacotes não usados, 43 alertas, tudo `latest` [Cód + Obs]
Pacotes sem nenhuma importação no código: `xlsx`, `exceljs`, `pdf-lib`, `pdfjs-dist`, `@ag-grid-community/*` (2), `recharts`, `drizzle-orm`, `drizzle-kit`, `@tanstack/react-table`, `react-hook-form`, `@hookform/resolvers`, `class-variance-authority`, `clsx`, `tailwind-merge`. Entre eles `xlsx` tem alertas sem versão corrigida (poluição de protótipo e ReDoS). Os alertas altos restantes estão em `brace-expansion`, `cross-spawn`, `js-yaml`, `vite`, `unzipper`, `browserslist` e `source-map-js`, em ferramentas de build e teste (via `wrangler`, `vitest`, `eslint`); não tracei o caminho de cada um. 28 dependências (20 de produção, 8 de desenvolvimento) usam `latest`, então dois `pnpm install` em dias diferentes podem dar versões diferentes (o `pnpm-lock.yaml` mitiga, mas está sem commit).

### CG3-008 · Médio · Upload sem limite de tamanho e validação só pelo nome [Cód]
`api/importacoes/lotes/route.ts:131-140`, `api/anexos/modelo-01/route.ts:130`, `api/anexos/templates/[codigo]/route.ts`: aceitam qualquer tamanho e conferem só o final do nome (`.pdf`, `.xlsx`…); o tipo declarado (`file.type`) é repassado ao Storage. Um arquivo `.exe` renomeado para `.pdf` passa. Limites de tamanho do Worker e do Storage: [NV].

### CG3-009 · Médio · Worker ignora subpastas e depende de `.single()` [Cód]
`importacoes/lotes/route.ts:47-55` preserva subpastas ao gravar (`original/pasta/arquivo`); `processing.py:28` lista só o primeiro nível, então arquivos em subpastas nunca são lidos e o lote termina "concluído" sem avisar. A busca do arquivo por `nome_original` com `.single()` (`processing.py:56-64`) falha se dois arquivos tiverem o mesmo nome em pastas diferentes. Cada linha vira um `insert` separado (`processing.py:80-92`), o que fica lento para arquivos grandes.

### CG3-010 · Médio · Mensagens internas do banco chegam ao navegador [Cód]
24 respostas incluem `detail: error.message` (ex.: `contextos/abrir/route.ts:64,74,84,108,131,151,175,193,215`; `importacoes/lotes/route.ts:171,190,206`; `anexos/modelo-01/route.ts:178,208`; `modelos/templates/valores/route.ts:44,84`). Revelam nomes de tabelas e restrições. Nenhum erro é registrado no servidor (0 chamadas de `console.*` no código).

### CG3-011 · Médio · Cookie de sessão sem `Secure` fora do modo VPC [Cód]
`lib/supabase/proxy.ts:43` e `server.ts:43`: `secure: process.env.SUPABASE_PILOTO_VPC === "true"`. Em qualquer outro ambiente (produção futura) o cookie de sessão trafega sem `Secure`.

### CG3-012 · Médio · Sem trilha de auditoria e sem registro de erros [Cód]
A tabela `auditoria_alteracao` existe mas está bloqueada para `authenticated` (migração `20261130195232`) e **nada grava nela**: gravar o Modelo 01 não registra quem alterou, quando e o quê. O rascunho guarda nomes de pessoas (`rascunho_rol_piloto.responsaveis`) e `gestao.cpf_gestor` guarda CPF (legado); não há política de retenção nem de exclusão. LGPD: base e finalidade ainda não documentadas [NV].

### CG3-014 · Médio · O piloto depende de código da prévia [Cód]
`app/piloto/PilotoEditor.tsx:4-5` importa `EditorRol` e tipos de `app/previa/`. Alterar a demonstração pode quebrar o produto real.

### CG3-015 · Baixo · Políticas de escrita do rascunho confiam em outra política [Cód]
`conta_editor_cria_rascunho` e `conta_editor_edita_rascunho` (migração `20261205013351`, linhas 73-100) testam `conta_membro.perfil = 'editor'` **sem** comparar `usuario_id = auth.uid()`. Funciona porque o `select` em `conta_membro` já é filtrado pela política `conta_membro_le_proprio` (linha 55). Se essa política for alterada, o isolamento quebra em silêncio. É uma fragilidade, não um buraco hoje.

### CG3-016 · Médio · CPF só validado por formato [Cód]
`contextos/abrir/route.ts:16` aceita 11 dígitos ou máscara sem conferir os dígitos verificadores. Não existe nenhuma função de validação de CPF/CNPJ no projeto (`packages/shared` tem 2 arquivos, só de importação).

### Banco: migrações × SQL solto × banco real
- Seis migrações, ordem coerente com `supabase/README.md`. A primeira não liga RLS (só `buckets` e tabelas); a `20261130195232` liga RLS em todas as tabelas listadas e revoga acesso anônimo [Cód].
- `docs/20260620000100_templates_versionados.sql` (132 linhas) é um **rascunho antigo** da migração `20260620000100_modelos_in_templates_versionados.sql` (353 linhas). O próprio cabeçalho diz "confirmar contra o schema real antes de aplicar". Não bate com a migração; está ultrapassado (CG3-021).
- **O que foi aplicado no banco do piloto não foi conferido** (sem acesso e sem credenciais nesta sessão). O ESTADO diz que as seis migrações estão aplicadas. Para confirmar, use o roteiro de verificação de RLS do plano (T18). [NV]
- Segredos: `.env` não existe na pasta; `.env.example` só tem nomes. Não procurei no histórico completo do Git por segredos [NV parcial: o histórico tem 6 commits, só de documentos e código].

## 4. Interface, tipografia e espaçamento

Verificação feita em 360, 768 e 1280 px nas três rotas públicas [Obs]. Nenhuma tem rolagem horizontal. `/piloto` e as telas legadas não puderam ser abertas sem banco [NV].

### CG3-018 · Médio · Página inicial quebra no celular e mostra rótulos internos [Obs]
Em 360 px (`app/page.tsx:50-60`) o texto "Controle UPC / Prestação de contas municipal" se espreme dentro da cápsula e fica **por baixo do botão "Ver prévia do produto"**, cortado. Acima do título aparecem etiquetas de trabalho ("LANDING PAGE", "INTERFACE SAAS MODERNA") que não devem ir para o cliente. A marca ainda diz "Controle UPC".

### CG3-017 · Baixo · Contraste abaixo do exigido (WCAG 2.2 AA) [Cód + medida]
Texto pequeno em `#7b8493`: 3,77:1 sobre branco e 3,48:1 sobre `#f3f6fb` (mínimo 4,5:1) — `login/LoginForm.tsx:91` e `login/page.tsx:47`. Texto de exemplo (`placeholder`) em `#9aa3b2`: 2,54:1 (`LoginForm.tsx:48,65`). Os demais valores medidos (botão 8,32:1; subtítulo 4,83:1; e-mail da barra 4,97:1; erro 6,57:1) passam.

### CG3-019 · Baixo · Nome antigo na interface
"Controle UPC" aparece em `app/layout.tsx:8` (título da aba), `app/page.tsx:57` e `components/internal/InternalShell.tsx:42`.

### CG3-020 · Baixo · Cores escritas à mão
194 ocorrências de cor fixa (`[#1e4e8c]`, etc.) em classes Tailwind no código, enquanto `docs/design-tokens-controle-upc.md` define tokens obrigatórios. Mudar a identidade visual exige editar dezenas de arquivos.

### CG3-022 · Baixo · Login sem "Esqueci a senha" nem "mostrar senha"
`LoginForm.tsx`: só e-mail e senha. Hoje o acesso é por convite, então o impacto é pequeno; vira problema ao abrir para escritórios.

Nota: `/previa` tem 1 elemento clicável com menos de 24 px em todas as larguras (não identifiquei qual) [Obs; NV causa].

## 5. Jornadas do usuário e operações de cadastro

### Jornada A — Escritório monta o Modelo 01 de uma UPC (central) · usuário: contador (editor)
Conta → município → exercício → UPC → Dossiê → Modelo 01 → salvar → marcar como conferido.
- [Cód] Cada passo é uma página; "Trocar conta/município/exercício" volta um nível. Estado vazio e erro de banco têm texto ("Nenhuma UPC foi liberada…", "Piloto indisponível"). Perfil leitor vê aviso e o editor é somente leitura.
- Dificuldades: (1) o Dossiê tem um único documento (Modelo 01) e nenhum indicador de pendência na carteira — o contador não vê quais das 12 prefeituras precisam de ação; (2) não há exclusão nem "desfazer" do rascunho; (3) conflito de edição obriga a reabrir o modelo, sem mostrar o que mudou. [NV no navegador com banco]
- Falta de permissão: perfil leitor tentando salvar recebe "Esta conta não tem acesso de edição à UPC." [Cód].

### Jornada B — Primeiro acesso do usuário convidado
Convite → login → primeira tela.
- [Cód] Sem tela de convite: `conta_membro` só é preenchida por um operador no banco (nenhum código nem documento descreve o procedimento) [NV]. Após login a pessoa cai em `/dashboard` (CG3-004), não em `/piloto`.
- Sem recuperação de senha (CG3-022).

### Jornada C — Importação do lote SIM (legada)
Selecionar município/exercício → enviar arquivos → analisar → criar lote.
- [Cód] Falta aviso de erro por arquivo, limite de tamanho (CG3-008), e o lote nunca é processado sem agendador (seção 1). `ImportacoesClient.tsx` tem 523 linhas. Fora do fluxo obrigatório segundo o ESTADO; não investi mais tempo.

## 6. Desempenho e operação da aplicação

- **Autenticação repetida:** em cada página do piloto o token é validado 3 vezes (proxy, `layout.tsx`, `piloto/page.tsx`). O `getClaims()` valida localmente, então o custo é baixo; Baixo [Cód].
- **Carteira:** `piloto/page.tsx:52-62` pagina em lotes de 200 e filtra por conta; com 12 prefeituras é rápido. Cada passo refaz a consulta inteira (sem cache) [Cód].
- **Índices:** migração `20260621000200_fk_indexes.sql` cobre chaves estrangeiras; `conta_membro`/`conta_upc` têm índice próprio [Cód]. Consulta lenta real: [NV].
- **Pacote do navegador:** `next build` não imprime tamanhos nesta versão; medir não foi possível [NV]. Os 13 pacotes não usados não entram no pacote porque ninguém os importa.
- **Registro de erros:** nenhum (0 `console.*`, sem Sentry ou similar). Falhas só aparecem como mensagem genérica ao usuário (CG3-010).
- **Backup:** não há rotina descrita para o banco do piloto; `docs/supabase-piloto-vps.md` manda "preservar os volumes" ao reverter, mas não fala de cópia de segurança [NV]. Fora do escopo (VPS), mas o dado do rascunho vive só lá.
- **Lint do pacote:** `pnpm lint` e `pnpm check` falham por varrer `.open-next` (CG3-013).

### CG3-006 · Alto · Nenhum teste automatizado nem CI [Obs]
`pnpm test` → "No test files found", exit 1. Não existe `.github/`. Regras que precisam de teste: esquema do rol (`lib/piloto/rol.ts`), redirecionamento seguro, lista de chamadas permitidas, isolamento entre contas (RLS), detecção de layout SIM.

### CG3-013 · Médio · `pnpm lint` e `pnpm check` falham por causa de arquivos gerados [Obs]
`apps/web/eslint.config.mjs:8` ignora `.next/**`, `out/**`, `build/**`, mas não `.open-next/**` nem `.wrangler/**`. Resultado: 1.077 erros e 17.852 avisos em código gerado, nenhum no código próprio.

## 7. Melhorias imediatas

Críticos (fora do limite de sete): **CG3-001**.

| # | ID | Gravidade | Etiqueta | Onde | Consequência | Correção | Como verificar |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | CG3-004 | Alto | [CRUD/Fluxo] | `login/page.tsx:9`, `lib/supabase/proxy.ts:67-72` | Usuário entra e vê erro | Destino `/piloto` | Login com usuário de teste cai em `/piloto`; `/dashboard` redireciona |
| 2 | CG3-003 | Alto | [Código] | `importacoes/lotes/route.ts:155-167`, `contextos/abrir/route.ts:48-76` | Nome do município sobrescrito | Não atualizar nome em conflito | Teste de integração com banco local: nome preservado após 2 chamadas |
| 3 | CG3-005 | Alto | [Segurança] | `lib/auth/server.ts`, rotas `/api/*` | Isolamento depende só do código | Decidir destino do legado; ao manter, mover para RLS por conta | Teste com 2 contas confirmando que uma não lê a outra |
| 4 | CG3-002 | Alto | [Segurança] | `apps/worker/app/main.py:23,35,46` | Worker aberto com chave de serviço | Token no cabeçalho + rede privada | Chamada sem token → 401 |
| 5 | CG3-013 | Médio | [Código] | `apps/web/eslint.config.mjs:8` | `pnpm check` sempre falha | Ignorar `.open-next/**`, `.wrangler/**` | `pnpm lint` passa com 0 erros |
| 6 | CG3-018 | Médio | [UI/UX] | `app/page.tsx:50-60` + rótulos do hero | Cabeçalho quebrado no celular; textos internos expostos | Layout do cabeçalho em 360 px; remover etiquetas | Print em 360/768/1280 px sem sobreposição |
| 7 | CG3-010 | Médio | [Segurança] | 24 usos de `detail:` em `app/api` | Vaza estrutura do banco | Mensagem genérica + log no servidor | Provocar erro: resposta sem `detail`, log no servidor |

## 8. Oportunidades de produto e próxima entrega

1. **Convite e gestão de acesso pelo próprio escritório.** Hoje `conta_membro` só é preenchida por quem tem acesso ao banco. Beneficia: escritório (onboarding sem depender do Delano) e o próprio Delano. Validar: criar a conta de um escritório piloto sem tocar no banco.
2. **Carteira com semáforo de pendências por UPC.** A carteira lista nomes; o contador com 12 prefeituras precisa ver o que falta. Beneficia o escritório (Jornada A, dificuldade 1). Validar: observar um contador abrindo a carteira e medir quantos cliques até a primeira pendência.
3. **Saída do Modelo 01 (PDF/ZIP).** Decisão já tomada: pasta web/ZIP por inciso. Beneficia quem entrega pelo eContas. Validar: gerar o arquivo do Modelo 01 de uma UPC real e conferir com o contador.

**Primeira tarefa a entrar em desenvolvimento:** T01 (proteger o trabalho no Git). Depois T10 (login → piloto), porque a validação assistida que o ESTADO marca como próximo passo não pode começar com uma tela quebrada.

## Triagem de documentos

| Documento | Situação | Observação |
| --- | --- | --- |
| `ESTADO_DO_PROJETO.md` (08/12) | **Vigente** | Fonte de verdade. Sem commit nesta versão |
| `docs/controle-upc-documento-mestre.md` (03/12) | **Vigente** | Nome de arquivo antigo, conteúdo ContasGov360 |
| `docs/plano-desenvolvimento-controle-upc.md` (03/12) | **Vigente** | Este plano o complementa, não o substitui |
| `docs/checklist-execucao-controle-upc.md` (04/12) | **Vigente** | Evidências e pendências |
| `docs/previa/ETAPA-1-HANDOFF.md` (04/12) | **Vigente** | Handoff visual |
| `docs/ambiente-teste-e-integracoes.md` (05/12), `docs/supabase-piloto-vps.md` | **Vigente** | Sem commit |
| `docs/HANDOFF-VPS-2026-11-25.md` | **Vigente com nome enganoso** | Diz "Atualizado: 30/11/2026"; o nome sugere 25/11 |
| `docs/superpowers/plans/2026-11-30-contasgov360-acesso-e-fluxos.md` | **Ultrapassado em parte** | Plano de acesso por município; o piloto adotou conta |
| `supabase/README.md` (21/06 no Git; alterado depois) | Vigente | Lista as 6 migrações |
| `docs/plano-controle-upc.md` (486 lin.), `prd-execucao-controle-upc.md` (491), `guia-tecnico-execucao-controle-upc.md` (329), `handoff-2026-06-21.md`, `2026-06-11-handoff-controle-upc.md`, `superpowers/plans/2026-06-11-modelo-01-continuidade.md` | **Ultrapassados** | Junho/2026, "Controle UPC", antes do pivô para escritórios/contas |
| `docs/direcao-visual…`, `decisao-visual-saas-moderno-operacional.md`, `design-tokens-controle-upc.md` | **A confirmar** | Linguagem visual de junho; a prévia usa `portfolio-*`. Delano decide se os tokens continuam obrigatórios |
| `docs/importacao-sim.md`, `adr-001-modelos-in-versionados.md` | **Vigentes como referência** | Importação saiu do fluxo obrigatório, mas o ADR dos templates segue válido |
| `docs/20260620000100_templates_versionados.sql` | **Ultrapassado** | Rascunho; a migração oficial está em `supabase/migrations` (CG3-021) |
| `docs/codex_supabase/*` | **Conflitante** | `ARQUITETURA-SUPABASE-UNICO.md` propõe Supabase único para vários sistemas (PortalGov e Prestação); a regra vigente é um banco por sistema. Também fala em PortalGov, que é outro sistema |
| `apps/worker/README.md` | Parcialmente ultrapassado | Descreve "Controle UPC Worker" |
| `Doc/PRD_Sistema_Prestacao_Contas_Municipal (1).md`, 2 PDFs | **Referência** | Normas (IN 01/2025, Manual SIM) |

### Divergências para o Delano decidir (CG3-021 · Baixo, mas a primeira trava qualquer cobrança)

1. **Preço anual.** ESTADO: mensal R$ 19,90 por UPC; anual R$ 118,80 por UPC. 12 × 19,90 = R$ 238,80, então o anual é **metade** do mensal. Se for desconto de 50% está certo; se foi digitação (R$ 218,80? R$ 238,80?), corrija antes de qualquer cobrança.
2. **Supabase único (docs) × banco por sistema (regra vigente).** Confirmar que a pasta `docs/codex_supabase` fica como histórico.
3. **Tokens visuais:** ainda obrigatórios ou superados pela prévia?
4. **Nome do repositório e dos pacotes** (`ControleUPC`, `@controle-upc/*`): renomear agora ou depois do piloto.

## Limites da análise

- **Banco não consultado.** Sem credenciais nesta sessão e a regra pede leitura só em ambiente de teste. Não sei se as seis migrações estão aplicadas como no arquivo, se todas as tabelas têm RLS e se há SQL aplicado à mão. O roteiro de conferência está em T18.
- **Fluxo autenticado nunca aberto no navegador.** Sem banco, `/piloto`, `/dashboard`, Modelo 01 e importações só foram lidos. Achados de interface dessas telas são do código.
- Não rodei `build:cloudflare`, não publiquei e não toquei no Worker de teste, no Cloudflare Access, no túnel nem na VPS.
- Não li linha a linha: `PrestacaoDashboardClient.tsx`, `TemplateEditorClient.tsx`, `ImportacoesClient.tsx`, `modelos/*`, `previa/*` (só estrutura e amostras), as migrações `20260611…`, `20260620…`, `20260621…`, `packages/shared/src/importacao.ts`, `apps/worker/app/services.py` (apenas o início) nem as skills em `.claude/` e `.agents/`.
- Documentos antigos: li título, data e primeiras linhas, não o conteúdo inteiro; a classificação deles pode mudar.
- Contraste medido por cálculo dos valores de cor encontrados no código, não por inspeção de cada tela. Teclado e leitor de tela: não testados.
- Tamanho do pacote entregue ao navegador, desempenho de consulta e limites de upload do Worker/Storage: não medidos.
- Histórico do Git: não procurei segredos em todo o histórico (6 commits).
- As skills `revisao`, `seguranca`, `qa-automacao`, `impeccable` não foram invocadas; segui os mesmos critérios por leitura direta.
- `pnpm audit` consulta a base pública de alertas (acesso à internet); a lista pode mudar.

## Verificações executadas

| Comando | Resultado |
| --- | --- |
| `pnpm typecheck` | passou |
| `pnpm lint` | falhou: 1.077 erros e 17.852 avisos em `.open-next` |
| `eslint src` (em `apps/web`) | passou, sem mensagens |
| `pnpm test` | falhou: nenhum arquivo de teste |
| `next build` | passou (16 rotas) |
| `pnpm audit` | 43 alertas |
| App compilado local, sem banco | `/`, `/login`, `/previa` → 200; `/piloto`, `/dashboard` → 307 `/login`; `/api/contextos/recentes` → 503 |
| Navegador de teste, 360/768/1280 px, 3 rotas públicas | sem rolagem horizontal; cabeçalho da página inicial quebra em 360 px |

## Estado final do Git

Branch `main`, commit `238842e`, sincronizada com `origin/main`. Os 50 itens sem commit existiam antes e permanecem como estavam. Escrevi apenas `docs/diagnostico-e-melhorias.md` e `docs/plano-de-desenvolvimento.md` (novos, sem commit). `next typegen`, `next build` e `next start` geraram só arquivos já ignorados pelo Git (`.next/`, `next-env.d.ts` já estava modificado). Não houve commit nem push.
