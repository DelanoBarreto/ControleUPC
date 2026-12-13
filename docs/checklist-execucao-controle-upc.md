# Checklist de execução — ContasGov360

**Atualizado em:** 04/12/2026. A ordem vigente está no [plano de execução](plano-desenvolvimento-controle-upc.md).

## Evidências disponíveis

- [x] Visão do SaaS aprovada e registrada no [Documento Mestre](controle-upc-documento-mestre.md).
- [x] Base no Git com navegação, contexto, editor inicial do Modelo 01, worker e migrations iniciais.
- [x] Consulta pública ao TCE retornou órgãos, unidades, gestores e ordenadores em amostras de Fortaleza e Sobral.
- [ ] Trabalho local de autenticação e vínculo municipal ainda requer revisão para o modelo por conta. Esse código não acompanha os commits de documentação.

## Sequência atual

- [-] Prévia navegável com dados fictícios: Carteira e consulta por município implementadas e conferidas no navegador. O fluxo de escolher um município por vez foi aprovado. Dossiê demonstrativo com checklist por inciso e próxima pendência implementado. Prévia do Modelo 01 com edição, rascunho local e revisão implementada. Solicitação por item, assinaturas, pasta final e contratação demonstrativa ainda pendentes. Ver [handoff da carteira](previa/ETAPA-1-HANDOFF.md).
- [ ] Acesso por conta, município, exercício e UPC com testes de isolamento.
- [ ] Dossiê, checklist por inciso, anexos e solicitações restritas a um item.
- [ ] Cobertura da API nas 12 prefeituras, cadastro manual e Modelo 01.
- [ ] Avaliação e integração do assinador, fila individual e validação dos PDFs.
- [ ] Pasta web e ZIP por inciso, matriz de formatos por exercício e piloto do escritório.
- [ ] Cobrança em sandbox, renovação mensal, parcelamento anual e inclusão de UPC em Todas.

## Registro histórico anterior a 03/12/2026

O registro abaixo preserva o que foi anotado na fase anterior. Os itens sobre importação de CSV, vínculo direto por município e ordem das telas descrevem aquele plano. Use a sequência atual acima para retomar. As validações históricas não equivalem a um piloto do fluxo novo.

**Atualizado em:** 01/12/2026
**Legenda:** `[x]` concluído, `[-]` parcial, `[ ]` pendente.

**Regra de acesso adotada para o plano:** usuário autenticado pode ter vínculo ativo com um ou mais municípios; esse vínculo dá acesso às UPCs do município. Isso segue os documentos de arquitetura existentes e o modelo de dados atual, que relaciona a prestação à UPC e a UPC ao município. Os perfis iniciais serão `admin`, `operador`, `analista`, `visualizador` e `suporte`. O papel de suporte não terá acesso global automático. As permissões de cada perfil serão aplicadas na fase de segurança abaixo.

## 1. Regras E Documentação

- [x] IN 01/2025 definida como fonte principal do produto.
- [x] Manual SIM definido como referência técnica dos CSVs.
- [x] ADR de templates versionados aceito.
- [x] Direção visual oficial registrada.
- [x] Documento mestre atualizado.
- [x] Checklist de execução criado.
- [ ] Revisar documentação após cada aprovação de tela.

## 2. Fundação Técnica

- [x] Monorepo com `apps/web`, `apps/worker`, `supabase` e `docs`.
- [x] Next.js, React, TypeScript e Tailwind configurados.
- [x] Worker FastAPI estruturado.
- [x] Supabase remoto vinculado.
- [x] Migrations iniciais aplicadas.
- [x] Storage previsto para SIM e anexos.
- [-] Fila de jobs estruturada; execução robusta ainda precisa de fechamento.
- [ ] Supabase Auth com sessão em cookies, login e logout.
- [ ] Vínculo usuário/município e autorização por prestação/UPC.
- [ ] Definir convite e criação do primeiro administrador sem cadastro público aberto.
- [ ] RLS multi-tenant nas tabelas e Storage.
- [ ] Matriz de permissões por perfil aplicada no servidor e no banco.

## 3. Banco E Domínio

- [x] Município e exercício.
- [x] Unidade gestora e unidade orçamentária.
- [x] UPC, gestão e prestação de contas.
- [x] Importação, arquivos, erros e jobs.
- [x] Staging bruta do SIM.
- [x] Anexos e auditoria.
- [x] Templates versionados da IN.
- [x] Seed inicial do Modelo 01.
- [-] Regras completas de preenchimento automático por campo.
- [ ] Validações finais e policies para produção.

## 4. Prestação / Contexto

- [x] API para abrir ou resolver contexto.
- [x] API para listar prestações recentes.
- [x] Remoção de UUIDs exemplificativos.
- [x] Sidebar clara e topbar compacta.
- [x] Barra horizontal com município, exercício, UPC/UG e gestor.
- [x] Checklist da IN.
- [x] Cards de progresso, recentes e acessos rápidos.
- [x] Painel expansível para editar contexto.
- [x] Shell máximo de `1440px`, centralizado em monitores grandes.
- [x] Layout validado em navegador.
- [ ] Aprovação final do usuário para encerrar esta tela.

## 5. Modelo 01

- [x] Template versionado inicial.
- [x] Carregador reutilizável.
- [x] Editor genérico inicial.
- [x] API de leitura e gravação de valores.
- [x] Uso de `prestacao_contas_id`.
- [-] Anexos iniciais por template/campo.
- [ ] Refazer visual como planilha controlada moderna.
- [ ] Exibir item, campo, origem, valor, status, anexo e observação.
- [-] Bloquear textos oficiais: a API de valores de template já recusa campos não editáveis e oficiais; revisar todas as rotas e cobrir os caminhos legados.
- [ ] Alimentar gestor prioritariamente pela tabela 101.
- [ ] Usar tabela 109 apenas para ordenadores de despesa.
- [ ] Integrar 503, 504, 951, 952 e 953.
- [ ] Auditoria completa de alterações.
- [ ] Validação visual e aprovação do usuário.

## 6. Importação SIM

- [x] Regra município + exercício sem seleção de mês.
- [x] Upload previsto para pasta ou `.zip`.
- [x] Análise inicial de arquivos.
- [x] Registro de lote e job.
- [x] Preservação do original.
- [-] Worker e staging bruta.
- [ ] Parser completo dos CSVs reais.
- [ ] Inferência robusta de layout e competência.
- [ ] Idempotência e reprocessamento.
- [ ] Relatório de erros por arquivo, linha e campo.
- [ ] Tabelas estruturadas e relacionamentos.
- [ ] Tela final seguindo o design aprovado.

## 7. Anexos

- [x] Upload inicial.
- [x] Bucket e registro de metadados.
- [x] Vínculo por template e campo.
- [ ] Vínculo por seção e responsável.
- [ ] Preview de PDF.
- [ ] Conversão Word/Excel/imagem para PDF.
- [ ] Preservar original e convertido.
- [ ] Definir entrada ou não no pacote final.
- [ ] Ordenação dos anexos no dossiê.
- [ ] Alertas de tamanho e legibilidade.
- [ ] Tela GED moderna seguindo o design aprovado.

## 8. Exportação

- [ ] PDF fiel ao padrão da IN.
- [ ] Excel formatado.
- [ ] Índice de documentos.
- [ ] Mesclagem do relatório com anexos.
- [ ] Pacote final por prestação.
- [ ] Validação de tamanho.
- [ ] Histórico de exportações.

## 9. Dashboard E Pendências

- [-] Checklist inicial exibido na tela de contexto.
- [-] Progresso inicial exibido.
- [ ] Métricas reais por UPC.
- [ ] Pendências por modelo e campo.
- [ ] Anexos ausentes.
- [ ] Importações com erro.
- [ ] Prazos e alertas.
- [ ] Visão consolidada por município e exercício.

## 10. OCR E LLM

- [ ] Upload para extração assistida.
- [ ] Extração de texto com PyMuPDF.
- [ ] OCR com Tesseract.
- [ ] Mapeamento de campos por LLM.
- [ ] Tela de revisão.
- [ ] Gravação somente após confirmação humana.
- [ ] Auditoria da sugestão e confirmação.

## 11. Sequência de Entrega

### Etapa 1 — Segurança e acesso (bloqueia dados reais)

- [x] Revisar as rotas, cliente Supabase do servidor e migrations existentes.
- [x] Adotar acesso por vínculo ativo de município, cobrindo suas UPCs.
- [ ] Definir permissões de `admin`, `operador`, `analista`, `visualizador` e `suporte`.
- [-] Criar login/logout Supabase Auth com sessão em cookies; código local implementado, falta configurar e validar com Supabase.
- [-] Criar vínculo usuário/município no schema `controle_upc`; migration local criada, ainda não aplicada e sem bootstrap do primeiro administrador.
- [-] Ativar RLS e policies em dados de negócio e Storage; policies locais de leitura criadas, regras de escrita independentes ainda faltam.
- [-] Proteger rotas de API por sessão, município e perfil; guards locais adicionados, validação integrada ainda pendente.
- [-] Validar payloads em runtime, limitar uploads e uniformizar mensagens de erro; validação inicial em contexto, importação, valores, IDs e associação de anexos ao template/campo. Extensões SIM são conferidas no servidor e layout/competência são recalculados pelo nome real do arquivo. Limites de tamanho e validação das demais entradas ainda pendentes.
- [ ] Validar acesso sem sessão, no município permitido e em outro município.

### Etapa 2 — Prestação / Contexto

- [ ] Selecionar município, exercício, UPC e prestação a partir de dados autorizados.
- [ ] Remover números e estados demonstrativos da tela inicial.
- [ ] Calcular progresso a partir dos modelos, campos, anexos e importações reais.
- [ ] Apresentar a tela no navegador e registrar aprovação antes de avançar para a próxima tela.

### Etapa 3 — Modelo 01 (MVP)

- [ ] Carregar valores existentes pela `prestacao_contas_id` na página do modelo.
- [ ] Refazer o editor como planilha controlada derivada do template versionado.
- [ ] Exibir item/campo, origem, valor, status, anexo e observação.
- [ ] Manter texto oficial bloqueado também no servidor.
- [ ] Salvar valores e observações com trilha de auditoria.
- [ ] Exibir anexos por modelo/campo/responsável sem misturar prestações.
- [ ] Apresentar a tela no navegador e registrar aprovação antes de avançar.

### Etapa 4 — Importação SIM e preenchimento

- [ ] Validar layout e competência com arquivos reais de referência.
- [ ] Processar CSV no worker, gravar staging bruta e relacionar os dados estruturados.
- [ ] Implementar limites, relatório de erros por arquivo/linha/campo, idempotência e reprocessamento.
- [ ] Alimentar o gestor prioritariamente pela tabela 101 e ordenadores pela 109.
- [ ] Integrar 503, 504, 951, 952 e 953 ao Modelo 01, com origem e revisão humana.

### Etapa 5 — Anexos e exportação

- [ ] Validar anexos por modelo, seção, campo e responsável.
- [ ] Visualizar PDF e converter Word/Excel/imagem mantendo o original.
- [ ] Gerar PDF e Excel no padrão oficial da IN.
- [ ] Montar pacote final com índice e anexos ordenados.

### Etapa 6 — Dashboard e automação assistida

- [ ] Exibir pendências reais por UPC, prestação, modelo e campo.
- [ ] Exibir anexos ausentes, importações com erro e prazos.
- [ ] Criar extração OCR/LLM com revisão humana antes de gravar.

## 12. Regras de acompanhamento

- Uma etapa por vez; atualizar este checklist com evidências ao fechar cada entrega.
- Não publicar nem alterar banco remoto sem plano de impacto, reversão e aprovação do Delano.
- Não commitar nem fazer push sem pedido explícito.
- Para cada tela: implementar, abrir no navegador, registrar estados e pendências, aguardar aprovação antes de seguir para a próxima tela.
- O trabalho local atual está na branch `main`; preservar os itens locais não rastreados ao atualizar o Git.

**Evidência em 01/12/2026:** `git pull --ff-only` confirmou `Already up to date`; o typecheck do app web passou (`corepack pnpm --filter @controle-upc/web typecheck`). As quatro migrations foram aplicadas somente ao Supabase local. A pilha foi parada sem apagar volumes depois que as portas 54321–54323 apareceram publicadas em `0.0.0.0`. Nenhum teste automatizado foi executado e `.env.local` não foi criado. O projeto remoto `ControleUPC` permanece inativo; listagem de migrations tentou ser consultada novamente, mas falhou enquanto o projeto estava inativo. A criação de novo projeto foi recusada pelo limite de dois projetos ativos. Nenhum banco remoto nem serviço de produção foi alterado. Padrão de banco, ambientes e nomenclatura interna estão registrados em `supabase/README.md`; manter `controle_upc` e `sim_staging` é a decisão atual do ContasGov360.
