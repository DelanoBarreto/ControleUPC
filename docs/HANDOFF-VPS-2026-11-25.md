# Handoff VPS — ContasGov360

**Atualizado:** 30/11/2026
**Objetivo:** abrir o projeto correto na VPS e continuar o trabalho sem confundir o nome atual com os nomes antigos.

## Pasta correta na VPS

```bash
ssh vps-dev
cd /srv/projetos/ContasGov360
```

Confirme que entrou no projeto certo:

```bash
pwd
git branch --show-current
git status -sb
```

O caminho deve ser `/srv/projetos/ContasGov360` e a branch atual é `main`.

## Nome e repositório

- **Nome atual do sistema:** ContasGov360.
- **Nome antigo:** ControleUPC. Evite chamar o produto pelo nome antigo.
- **Repositório GitHub conectado nesta cópia:** `https://github.com/DelanoBarreto/ControleUPC.git`.
- O nome do projeto já foi atualizado para ContasGov360 na pasta local, mas o repositório GitHub e documentos existentes ainda usam ControleUPC. Trate isso como uma diferença de nomenclatura a resolver; não renomeie o repositório remoto sem decisão explícita.

## Estado confirmado em 30/11/2026

- Cópia local na branch `main`, sincronizada com `origin/main` em 30/11 (`git pull --ff-only`: Already up to date). Último commit local: `17ec6c4`.
- As pastas locais `.agents/` e `.claude/` foram preservadas ao clonar o repositório. Elas contêm cópias da skill `continuar-sistemas` e aparecem como não rastreadas no Git.
- Não foram encontrados `AGENTS.md` ou `CLAUDE.md` na raiz do projeto.
- `README.md`, plano e checklist ainda usam o nome antigo Controle UPC. O objetivo confirmado nos documentos é montar prestações de contas de UPC conforme a IN 01/2025; o MVP é o Modelo 01 — Rol de Responsáveis.
- Código existente confirmado: rotas para abrir/listar contextos e prestações; editor de templates e rota dinâmica; Modelo 01; análise e registro de lotes de importação; upload inicial de anexos; worker FastAPI; três migrations SQL. Isto comprova presença no checkout, não funcionamento integrado nem aplicação remota.
- O checklist de 21/06 está defasado: marca como pendente o editor genérico e a rota dinâmica, que já existem. Ainda permanecem incompletos ou sem comprovação no checkout: parser real dos CSVs e processamento pelo worker, dados reais no Modelo 01, exportação, dashboard baseado em dados e controles de acesso. A página do Modelo 01 passa `valores={[]}` embora haja API de leitura/gravação, então a carga dos valores persistidos não está ligada nessa página. A tela inicial também contém números demonstrativos explícitos (“Demo mode”, 128/07/94), não métricas do banco.
- As rotas atuais do Modelo 01 e importação usam cliente Supabase server-side; não foi encontrada autenticação Supabase implementada nos arquivos de página/API examinados. O checklist já registra Auth e RLS como pendentes. Rever autorização, isolamento e validação das rotas antes de expor dados reais; esta leitura não incluiu auditoria completa de segurança nem consulta ao banco remoto.
- Não foram executados testes, typecheck, lint ou build nesta retomada. Nenhuma migration remota ou deploy foi feito.
- Não há credenciais ou segredos neste handoff.

## Como usar skills e retomar

- Na VPS, o Codex tem skills globais em `~/.codex/skills/`; o Claude Code tem skills globais em `~/.claude/skills/`.
- A skill `continuar-sistemas` também está no projeto em `.agents/skills/continuar-sistemas/` e `.claude/skills/continuar-sistemas/`.
- No Codex, pode pedir `$continuar-sistemas`; no Claude Code, `/continuar-sistemas`.
- As skills são instruções para a sessão atual. Elas não deixam um agente trabalhando depois que a sessão termina. Para continuidade após desconectar, a sessão do agente precisa continuar ativa na VPS, por exemplo em `tmux` ou Remote Control.
- Antes de alterar código, confira o estado do Git, leia as instruções do projeto quando existirem e rode `git pull --ff-only`. Não faça commit ou push sem pedido.

## Documentos existentes para entender o sistema

Comece por estes documentos do repositório:

1. `README.md` — visão geral; ainda usa o nome antigo.
2. `docs/handoff-2026-06-21.md` — decisões e estado registrados em junho.
3. `docs/controle-upc-documento-mestre.md` — regras e objetivo de produto.
4. `docs/checklist-execucao-controle-upc.md` — checklist de execução, atualizado em junho.
5. `docs/plano-desenvolvimento-controle-upc.md` e `docs/plano-controle-upc.md` — planos existentes.

Esses registros são referências históricas, não confirmação do estado atual do código.

## Próxima tarefa recomendada

1. Implementar Supabase Auth e autorização usando o escopo municipal aprovado: cada vínculo ativo libera as UPCs daquele município; uma pessoa pode ter vínculo com mais de um município.
2. Aplicar RLS, proteger todas as rotas e validar os dados recebidos, incluindo limites e vínculos dos arquivos enviados.
3. Ligar a leitura dos valores persistidos na página do Modelo 01 (ela atualmente fornece `valores={[]}`), depois entregar a planilha controlada e seguir o fluxo de importação, anexos e exportação conforme o checklist.
4. Alinhar a nomenclatura ContasGov360 no README e nos documentos ativos, preservando referências históricas.
5. Decidir separadamente se o repositório GitHub também deve ser renomeado; não alterar o remoto sem decisão explícita.

## Revisão de segurança das APIs em 30/11/2026

Escopo: rotas em `apps/web/src/app/api`, cliente Supabase de servidor e migrations versionadas. Revisão estática; não foi feita chamada a um ambiente publicado nem teste dinâmico. O impacto público depende de as rotas estarem acessíveis na implantação.

### Achados

- **API-01 — Alto: rotas usam credencial privilegiada sem autenticação visível.** `apps/web/src/lib/supabase/server.ts` cria o cliente com `SUPABASE_SECRET_KEY` ou `SUPABASE_SERVICE_ROLE_KEY`. As rotas revisadas chamam esse cliente sem validar usuário/sessão; não há middleware/proxy de autenticação no app e a busca nas migrations não encontrou `ENABLE ROW LEVEL SECURITY`, policies nem checagens `auth.uid()`. Se acessíveis publicamente, os handlers podem ler e alterar dados usando a permissão privilegiada do servidor, que não é contida por RLS.
- **API-02 — Alto: falta autorização por prestação/UPC.** IDs como `prestacao_contas_id` vêm da requisição e não são associados a um usuário autenticado nem verificados contra uma UPC permitida. Isso aparece, por exemplo, em `apps/web/src/app/api/modelos/templates/valores/route.ts` e nas rotas de anexos/templates. `apps/web/src/app/api/contextos/recentes/route.ts` lista globalmente as oito prestações recentes e inclui CPF e nome do gestor na resposta.
- **API-03 — Médio/Alto: validação de entrada e limites de upload incompletos.** `apps/web/src/app/api/importacoes/analyze/route.ts` presume que o JSON contém `arquivos` no formato esperado. `apps/web/src/app/api/importacoes/lotes/route.ts` faz `JSON.parse` direto dos metadados e não impõe limite de quantidade/tamanho dos arquivos nem confirma tipo/conteúdo. `contextos/abrir` verifica campos presentes, mas não valida integralmente tipos, formato de CPF e datas. Há tipos TypeScript, mas eles não validam dados recebidos em runtime.
- **API-04 — Médio: respostas devolvem mensagens internas do Supabase.** Algumas rotas incluem `error.message` em `detail` ou `message`; devolver erros genéricos ao cliente e manter detalhes apenas em log protegido reduz exposição da estrutura interna.

### Evidências de código

- Cliente privilegiado: `apps/web/src/lib/supabase/server.ts`.
- Ausência de guarda em consulta de dados pessoais: `apps/web/src/app/api/contextos/recentes/route.ts:56-70,157-170`.
- Escrita de valor por IDs fornecidos pelo cliente: `apps/web/src/app/api/modelos/templates/valores/route.ts:18-64`.
- Metadados JSON e upload sem limites explícitos: `apps/web/src/app/api/importacoes/lotes/route.ts:25-60,144-150`.
- Análise presume formato do corpo: `apps/web/src/app/api/importacoes/analyze/route.ts:9-22`.

### Ordem recomendada para corrigir

1. Escopo aprovado por Delano em 30/11/2026: vínculo ativo por município dá acesso às UPCs do município, e uma pessoa pode ter vários vínculos municipais. Os documentos `docs/codex_supabase/PRD-PRESTACAO-CONTAS.md` e `docs/codex_supabase/ARQUITETURA-SUPABASE-UNICO.md` já propõem Auth central (`auth.users`) e os perfis `admin`, `operador`, `analista`, `visualizador` e `suporte`. O schema atual usa `controle_upc.municipio`, e `prestacao_contas` chega ao município por `upc`; não criar uma segunda tabela de municípios. O plano local com a matriz conservadora de permissões está em `docs/superpowers/plans/2026-11-30-contasgov360-acesso-e-fluxos.md`.
2. Criar guard reutilizável de usuário autenticado e uma checagem de acesso à prestação, aplicada em toda rota que consulta ou altera dados.
3. Criar migrations com RLS e policies por usuário/UPC; usar cliente de sessão nas requisições do usuário. Reservar a chave de serviço para funções internas específicas, nunca como substituto da autorização.
4. Validar payloads em runtime e aplicar limites de upload, associação entre campo/anexo/prestação e proteção contra abuso.
5. Padronizar erros públicos e validar com testes de integração de usuário sem sessão, autorizado e de outra UPC.

**Não foi feita correção de código nesta revisão.** O escopo por município foi aprovado; ainda falta implementar Auth, RLS e proteção das rotas. Nenhum teste foi executado.

## Plano de execução registrado em 30/11/2026

- Delano autorizou continuar o desenvolvimento e adotar o acesso por município para todas as UPCs vinculadas.
- O checklist operacional atualizado é `docs/checklist-execucao-controle-upc.md`.
- O plano de implementação em etapas é `docs/superpowers/plans/2026-11-30-contasgov360-acesso-e-fluxos.md`.
- O trabalho começa pela sessão e autorização antes de expor fluxos com dados reais; aplicações remotas de migrations e publicação continuam exigindo aprovação separada.
- `corepack pnpm install --frozen-lockfile` concluiu sem alterar o lockfile. O ambiente ainda não tem Supabase CLI local; a CLI 3.4.0 foi usada via `pnpm dlx` apenas para consultar versão/ajuda, sem conectar ao banco.
- Nenhum teste, lint, typecheck, build, migration remota ou deploy foi executado.

## Registro Git na criação deste handoff

O handoff foi criado localmente após confirmar `git pull --ff-only` sem avanços pendentes. Não foi feito commit nem push. As pastas `.agents/` e `.claude/` já eram arquivos locais não rastreados e foram mantidas.
