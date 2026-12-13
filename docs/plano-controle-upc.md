# Plano Mestre - Controle UPC

> **Ultrapassado (auditoria de 10/12/2026).** Documento de junho/2026, anterior à mudança para escritórios e contas. Vale o [ESTADO_DO_PROJETO.md](../ESTADO_DO_PROJETO.md) e o [plano de execução](plano-desenvolvimento-controle-upc.md). Mantido só como histórico.

## 1. Visao Geral

O Controle UPC sera um sistema web para apoiar a montagem da prestacao de contas de gestao das Unidades Prestadoras de Contas (UPC), conforme os modelos, anexos e exigencias definidos pela IN 01/2025 do TCE-CE.

O sistema deve reduzir digitacao manual, importar dados auxiliares dos arquivos CSV do SIM, validar consistencia, permitir complementacao controlada, anexar documentos e exportar os relatorios finais em PDF e Excel.

Este documento deve ser mantido como referencia permanente do projeto. Sempre que um novo modelo, modulo, regra de banco, tela, fluxo de importacao ou exportacao for definido, este arquivo deve ser atualizado.

Para a ordem de implementacao e pesquisa tecnica, use tambem:

- `docs/plano-desenvolvimento-controle-upc.md`
- `docs/guia-tecnico-execucao-controle-upc.md`

A decisao arquitetural sobre modelos versionados esta registrada em:

- `docs/adr-001-modelos-in-versionados.md`

Referencias adicionais de pesquisa, agora aceitas como apoio mas nao como fonte principal:

- `docs/handoff-2026-06-21.md`: ponto inicial para continuar em outro computador.
- `docs/controle-upc-documento-mestre.md`: consolidacao oficial de visao, estado e backlog.
- `docs/checklist-execucao-controle-upc.md`: status executavel por modulo.
- `docs/20260620000100_templates_versionados.sql`: rascunho historico de schema. Serve como referencia tecnica, mas o schema real do projeto e o das migrations aplicadas no Supabase.
- `docs/design-tokens-controle-upc.md`: tokens obrigatorios da area logada em padrao SaaS moderno operacional.
- `docs/decisao-visual-saas-moderno-operacional.md`: decisao visual vigente. Substitui a regra anterior que proibia gradientes, roxo/lilas, sombras ou visual de dashboard moderno.

Hierarquia pratica quando houver divergencia:

1. `docs/adr-001-modelos-in-versionados.md`
2. `docs/decisao-visual-saas-moderno-operacional.md` para decisoes de UI/UX
3. `docs/design-tokens-controle-upc.md` para tokens visuais
4. `docs/controle-upc-documento-mestre.md`
5. `docs/checklist-execucao-controle-upc.md`
6. `docs/plano-controle-upc.md`
7. `docs/plano-desenvolvimento-controle-upc.md`
8. `docs/prd-execucao-controle-upc.md`
9. `docs/guia-tecnico-execucao-controle-upc.md`

## 2. Regra Principal Do Projeto

A IN 01/2025 e a fonte principal do produto.

Ela define:

- quais modelos precisam existir;
- quais anexos/documentos compoem a prestacao de contas;
- qual estrutura visual deve ser apresentada ao usuario;
- quais campos, quadros, textos e documentos precisam ser gerados;
- quais regras de prestacao de contas por UPC devem ser respeitadas.

Como o Art. 31 da IN permite que o TCE-CE altere anexos, tabelas, quadros, modelos e demonstrativos por Portaria, a estrutura dos modelos da IN deve ser configuracao versionada no banco de dados. O frontend nao deve codificar cada modelo como tela fixa.

O Manual SIM 2026 e apenas uma referencia tecnica dos arquivos CSV que o municipio ja possui.

Ele serve para:

- entender os layouts dos CSVs;
- importar dados para o banco;
- validar campos, tipos e chaves;
- relacionar dados contabeis, patrimoniais, folha, gestores, ordenadores e demais bases auxiliares;
- preencher automaticamente campos dos modelos da IN quando houver informacao suficiente.

O sistema nao deve tratar o Manual SIM como tela final do usuario e nao deve implementar envio mensal do SIM ao TCE.

## 3. Stack Definida

### Aplicacao Web

- Next.js 16
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- lucide-react

### Banco, Auth E Arquivos

- Supabase Database (PostgreSQL)
- Supabase Storage
- Supabase Auth em fase futura
- Supabase Policies para controle de acesso
- Drizzle ORM
- SQL migrations

### Tabelas, Formularios E Dashboard

- AG Grid Community para experiencia parecida com Excel
- TanStack Table para tabelas administrativas menores
- Recharts ou componentes de graficos do shadcn/ui

### PDF, Excel, Word E Anexos

- PDF.js para visualizar PDFs no navegador
- pdf-lib para juntar, reorganizar e manipular PDFs
- Playwright para gerar PDF a partir de HTML/CSS fiel ao layout da IN
- ExcelJS para criar arquivos Excel formatados
- SheetJS para leitura e importacao de planilhas variadas
- LibreOffice headless para conversao de Word/Excel para PDF quando necessario

### Processamento Pesado, OCR E LLM

- Python FastAPI como worker separado
- PyMuPDF para leitura e extracao de PDF
- Tesseract OCR para PDFs/imagens digitalizadas
- Pydantic para validar dados extraidos antes de gravar no banco
- Adaptador para LLM local compativel com Codex/Ollama/LM Studio/OpenAI API

### Testes

- Playwright para testes de interface, PDF e fluxo do usuario
- Vitest para testes unitarios do frontend e regras TypeScript
- Testes de importacao para CSV, Excel, PDF e OCR

## 4. Arquitetura

O projeto deve ser organizado como monorepo:

- `apps/web`: aplicacao Next.js.
- `apps/worker`: servico Python FastAPI para tarefas pesadas.
- `packages/shared`: tipos, schemas, validacoes e contratos reutilizaveis.
- `supabase`: migrations, policies, seeds e configuracoes de banco/storage.
- `docs`: documentacao tecnica e funcional do projeto.

O fluxo de importacao dos arquivos SIM esta detalhado em:

- `docs/importacao-sim.md`

Analise inicial de lote:

- `POST /api/importacoes/analyze`

Registro inicial do lote:

- `POST /api/importacoes/lotes`

Contexto real da prestacao:

- `POST /api/contextos/abrir`: cria ou resolve municipio, exercicio, unidade gestora, UPC, gestao e prestacao de contas.
- `GET /api/contextos/recentes`: lista prestacoes reais recentes para o dashboard.

### Responsabilidade Do Web

O app web deve cuidar de:

- pagina inicial moderna;
- login futuro;
- dashboard operacional moderno com pendencias, importacoes recentes, metricas, cards premium e leitura executiva;
- tela simples de importacao SIM por municipio e exercicio, sem selecao manual de mes, com deteccao automatica da competencia;
- analise do lote antes do registro definitivo;
- selecao de municipio, exercicio, UPC, periodo e modelo;
- telas dos modelos da IN;
- edicao controlada;
- revisao de dados sugeridos por OCR/LLM;
- anexos;
- solicitacao de exportacao PDF/Excel;
- acompanhamento de jobs.

### Responsabilidade Do Worker

O worker deve cuidar de:

- processamento de CSVs grandes;
- validacao de layouts SIM;
- leitura de PDFs;
- OCR;
- conversao de Word/Excel/PDF;
- chamadas ao LLM local;
- geracao de sugestoes estruturadas;
- tarefas demoradas de exportacao.

### Responsabilidade Do Supabase

O Supabase deve guardar:

- dados relacionais do sistema;
- tabelas staging dos CSVs SIM;
- tabelas proprias da prestacao de contas;
- anexos no Storage;
- arquivos originais dos lotes SIM no Storage;
- fila de jobs;
- status de processamento;
- auditoria de alteracoes.

## 5. Regras De Dados

Migration inicial:

- `supabase/migrations/20260611000100_initial_controle_upc.sql`

### Camada SIM

As tabelas do SIM devem existir apenas no banco de dados, em camada staging ou equivalente.

O usuario nao deve ver telas chamadas "Tabela 101", "Tabela 109" ou "Tabela 951". O usuario deve ver os modelos da IN, com dados ja traduzidos para a linguagem da prestacao de contas.

As tabelas SIM servem para consulta, relacionamento e preenchimento automatico.

No MVP, as tabelas staging devem ter colunas principais nomeadas para os campos usados pelo Modelo 01 e tambem `raw_record` em `jsonb`, preservando o registro original completo importado do CSV. Alem disso, existe uma camada bruta `sim_staging.sim_raw_registros` para preservar cada linha importada enquanto o mapeamento fino evolui. Conforme cada novo modelo for implementado, novas colunas nomeadas podem ser adicionadas sem perder o historico original.

Os arquivos originais do SIM devem ser enviados pela aplicacao web e armazenados no Supabase Storage no padrao:

```txt
sim-imports/{codigo_municipio}/{exercicio}/{lote_id}/original/{nome_arquivo}
```

O bucket privado esperado para esse fluxo e `sim-imports`.

Depois do upload, o worker processa o lote, detecta a competencia de cada arquivo e grava os dados primeiro em staging bruta, com evolucao posterior para as tabelas estruturadas.

### Camada Da IN

As tabelas proprias do sistema devem representar:

- UPC;
- prestacao de contas;
- versoes normativas da IN e Portarias;
- modelos da IN;
- secoes, quadros, linhas, colunas e campos dos modelos;
- classificacao dos campos como automatico, hibrido, manual, narrativo, anexo ou declaracao de inexistencia;
- status de preenchimento;
- anexos;
- revisoes;
- auditoria;
- exportacoes.

### Origem Dos Dados

Cada informacao relevante deve guardar sua origem:

- `sim_auto`: veio automaticamente do CSV SIM;
- `sim_parcial`: veio parcialmente do SIM e precisa revisao;
- `manual`: digitado pelo usuario;
- `ajuste_controlado`: ajuste permitido sobre informacao importada;
- `ocr_sugerido`: sugerido por OCR/LLM e ainda pendente de confirmacao;
- `ocr_confirmado`: sugerido por OCR/LLM e confirmado pelo usuario.

Na importacao SIM, o usuario nao escolhe mes. Ele escolhe apenas municipio e exercicio. Os meses/competencias sao inferidos pelos arquivos enviados em pasta ou `.zip`.

Para o Modelo 01, os valores editaveis ficam em `controle_upc.campo_modelo_valor`, e os textos oficiais permanecem bloqueados em `controle_upc.campo_modelo` com `texto_oficial = true`. Essa estrutura e apenas a base inicial; ela deve evoluir para templates versionados conforme a ADR-001.

No app web, o carregamento de templates versionados fica centralizado em:

- `apps/web/src/lib/modelos/templates.ts`

Esse modulo deve ser usado pelos proximos modelos da IN para evitar consulta hardcoded por pagina.

O editor visual generico fica em:

- `apps/web/src/components/modelos/TemplateEditorClient.tsx`

As paginas especificas, como o Modelo 01, devem preferir wrappers pequenos que informam `templateCodigo` e titulo do modelo.

Tambem existe rota dinamica para modelos:

- `apps/web/src/app/modelos/[codigo]/page.tsx`

Exemplo: `/modelos/modelo-02` carrega o template `modelo_02`.

## 6. MVP - Modelo 01

O primeiro modulo completo sera o Modelo 01 - Rol de Responsaveis.

O Modelo 01 nao deve ser tratado como tela fixa definitiva. Ele deve ser o primeiro caso real do renderizador generico de modelos da IN, baseado em template versionado no banco.

O objetivo do MVP e validar o fluxo principal:

- importar CSVs auxiliares;
- montar dados da UPC;
- abrir Modelo 01;
- preencher automaticamente o que for possivel;
- permitir complementacao manual;
- anexar documentos;
- mostrar pendencias;
- exportar PDF;
- exportar Excel.

### Fontes SIM Para O Modelo 01

- `101`: fonte principal para gestor/dirigente maximo da UPC.
- `103`: orgaos.
- `104`: unidades orcamentarias.
- `108`: unidades gestoras e composicao da UPC.
- `109`: ordenadores de despesa por UO, incluindo gestor ordinario ou delegados.
- `503`: tipos de responsaveis pela contratacao.
- `504`: identificacao dos responsaveis pela contratacao.
- `951`: cadastro de agentes publicos.
- `952`: desligamentos de agentes publicos.
- `953`: reingressos de agentes publicos.

### Regras Do Modelo 01

- O dirigente maximo/prestador de contas deve vir prioritariamente da tabela `101`.
- A tabela `109` deve ser usada para identificar ordenadores de despesa, nao para substituir a tabela `101`.
- As tabelas `503` e `504` podem preencher parcialmente os responsaveis por licitacoes/contratacoes.
- A tabela `951` deve alimentar a busca de pessoas para selecao manual.
- O usuario deve completar as funcoes que nao existirem no SIM.
- Cada linha deve indicar se esta automatica, parcial, manual, pendente ou revisada.
- A tela do Modelo 01 deve carregar valores a partir de `prestacao_contas_id` e salvar por campo em `campo_modelo_valor`.

## 7. Regras De Interface

O frontend deve mostrar os modelos da IN, nao as tabelas do SIM.

Direcao visual oficial da area logada:

- seguir o layout Lumina Dashboard / Clean UI Interface Refinement;
- sidebar clara, topbar branca e barra horizontal de contexto;
- shell completo limitado a `1440px` e centralizado em monitores maiores;
- cards com borda fina e sombras discretas;
- permitir gradientes e acentos quando tiverem funcao, sem dominar a tela operacional;
- manter a produtividade de ferramenta GED/Excel: tabelas densas, filtros, checklist da IN, anexos e acoes diretas;
- nao copiar o GED antigo literalmente;
- nao transformar a area logada em landing page decorativa;
- cada tela principal deve passar por aprovacao visual do usuario antes de avancar para a proxima.

Textos oficiais da IN nao devem ser editaveis.

Devem ser bloqueados por padrao:

- nome do municipio vindo do SIM;
- codigo do municipio;
- codigo da unidade gestora;
- nome da unidade gestora;
- codigo da unidade orcamentaria;
- nome da unidade orcamentaria;
- textos oficiais dos modelos;
- titulos, legendas e quadros fixos da IN.

Podem ser editados com controle:

- valores;
- datas;
- justificativas;
- observacoes;
- campos manuais;
- responsaveis nao encontrados automaticamente;
- dados sugeridos por OCR/LLM apos revisao humana.

Toda edicao relevante deve gerar auditoria com usuario, data, campo, valor anterior, valor novo e origem.

## 8. Regras De Anexos

Todo modelo deve aceitar um ou varios anexos.

Os anexos devem poder ser vinculados a:

- municipio;
- exercicio;
- UPC;
- periodo;
- modelo;
- secao do modelo;
- campo especifico;
- responsavel especifico, quando aplicavel.

Exemplos:

- Modelo 01: portarias, atos de nomeacao, exoneracao, certidao do contador.
- Modelo 08: notas explicativas, guias, comprovantes, demonstrativos complementares.
- Modelos com extratos: relacao digitada no modelo e PDFs anexados ao pacote final.

Arquivos Word, Excel e imagens devem poder ser convertidos para PDF quando forem anexados ao pacote final.

## 9. OCR E LLM

O OCR/LLM deve ser assistente de preenchimento, nao gravacao automatica final.

Fluxo esperado:

1. Usuario envia PDF, imagem, Word ou Excel.
2. Worker extrai texto ou executa OCR.
3. LLM local interpreta o conteudo.
4. Sistema gera sugestoes de campos para o modelo da IN.
5. Usuario revisa e confirma.
6. Dados confirmados sao gravados com origem `ocr_confirmado`.

Nenhum dado sugerido por IA deve substituir texto oficial da IN.

## 10. Proximas Fases

### Fase 1 - Fundacao

- Criar monorepo.
- Criar app Next.js.
- Criar worker FastAPI.
- Configurar Supabase.
- Criar design system inicial.
- Criar layout base com pagina inicial moderna e workspace do sistema.
- Criar dashboard operacional inicial.

### Fase 2 - Banco

- Criar migrations iniciais.
- Criar tabelas de dominio da UPC.
- Criar staging dos CSVs necessarios ao Modelo 01.
- Criar tabela de jobs.
- Criar estrutura de anexos e auditoria.

### Fase 3 - Importacao SIM

- Tela simples de importacao por municipio e exercicio.
- Upload de pasta do exercicio ou arquivo `.zip`.
- Deteccao automatica das competencias existentes nos arquivos.
- Upload de CSV.
- Identificacao do layout.
- Validacao basica.
- Gravacao em staging.
- Relatorio de erros.

### Fase 4 - Templates Versionados E Modelo 01

- Evoluir `modelo_in` e `campo_modelo` para template versionado.
- Criar versao normativa da IN 01/2025 atualizada pela Portaria 51/2026.
- Migrar o Modelo 01 para a estrutura de template.
- Criar renderizador generico de modelo.
- Preenchimento automatico com `101`, `109`, `503`, `504`, `951`, `952` e `953`.
- Edicao controlada.
- Pendencias.
- Anexos.

### Fase 5 - Exportacao

- PDF fiel ao modelo.
- Excel formatado.
- Pacote final com anexos.

### Fase 6 - Dashboard

- Pendencias por UPC.
- Pendencias por modelo.
- Anexos ausentes.
- Dados parciais.
- Importacoes com erro.
  - resumir lotes recebidos;
  - mostrar importacoes recentes;
  - exibir metricas simples de status.

### Fase 7 - OCR/LLM

- Upload de PDF para leitura.
- OCR.
- Extracao estruturada.
- Revisao humana.
- Gravacao confirmada.

### Fase 8 - Proximos Modelos

- Repetir o padrao para os demais modelos da IN.
- Mapear cada modelo individualmente.
- Classificar campos como automaticos, parciais, manuais ou anexos.

## 11. Checklist De Aceite

- [x] O sistema usa a IN 01/2025 como fonte principal do produto.
- [x] O Manual SIM 2026 e usado apenas como referencia dos CSVs.
- [x] O frontend mostra modelos da IN, nao tabelas SIM.
- [x] A stack definida esta documentada.
- [x] A arquitetura `apps/web`, `apps/worker`, Supabase e jobs esta definida.
- [ ] O MVP e o Modelo 01 completo.
- [x] A tabela `101` esta definida como fonte principal do gestor/dirigente maximo.
- [x] A tabela `109` esta definida como fonte de ordenador de despesa.
- [x] A importacao SIM usa apenas municipio e exercicio, inferindo as competencias pelos arquivos enviados.
- [x] O Modelo 01 possui estrutura de valores por template e prestacao.
- [x] Os modelos da IN sao templates versionados no banco, conforme ADR-001.
- [x] A tela do Modelo 01 possui base de renderizador generico.
- [-] O lote gera job de processamento e preserva a camada bruta da importacao.
- [-] Os textos oficiais da IN possuem regra de bloqueio; falta fechar a UX do Modelo 01.
- [ ] Dados importados possuem origem rastreavel.
- [-] Anexos podem ser vinculados a modelos e campos; responsável ainda precisa ser concluído.
- [ ] Exportacao PDF e Excel fazem parte do MVP.
- [ ] OCR/LLM exige revisao humana antes de gravar.

Checklist detalhado:

- `docs/checklist-execucao-controle-upc.md`

## 12. Decisoes Em Aberto

- Definir nome final do produto.
- Obter aprovação final da tela Prestação/Contexto.
- Definir se o login entra no MVP ou na fase seguinte.
- Definir primeiro municipio de teste.
- Definir amostras reais de CSV para validar a importacao.
- Definir padrao visual exato do PDF/Excel do Modelo 01.
