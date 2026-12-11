# Banco de dados do ContasGov360

## Decisões de nomenclatura e organização

- O nome atual do produto é **ContasGov360**.
- `controle_upc` é um nome interno já usado por tabelas, funções, policies, migrations e código. Ele permanece como schema principal para evitar renomeação ampla sem benefício funcional.
- `sim_staging` permanece como schema interno para dados de importação do SIM.
- O banco Supabase é separado por ambiente. Não compartilhar o banco de produção com desenvolvimento ou teste.
- `public` não é o schema de negócio deste produto. Só criar objetos nele quando houver uma necessidade concreta e permissões revisadas.

## Fonte da verdade

As migrations versionadas em `supabase/migrations/` descrevem o schema esperado. Toda alteração futura deve entrar em uma nova migration; não editar migrations já aplicadas em ambientes compartilhados.

Ordem atual:

1. `20260611000100_initial_controle_upc.sql` — schemas e estrutura inicial.
2. `20260620000100_modelos_in_templates_versionados.sql` — templates regulatórios versionados.
3. `20260621000200_fk_indexes.sql` — índices de chaves estrangeiras.
4. `20261130195232_contasgov360_acesso_municipal.sql` — vínculo de usuário/município e policies iniciais.
5. `20261205013351_contasgov360_piloto_por_conta.sql` — conta, membros, escopo por UPC e rascunho do Modelo 01. Verificada em PostgreSQL local isolado. Aplicada no ambiente local isolado; aplicação remota pendente.
6. `20261205141549_contasgov360_carteira_e_revisao_piloto.sql` — carteira autorizada com segurança por linha e controle de edição concorrente. Verificada junto ao fluxo web em ambiente local isolado.
7. `supabase/preparadas/20261210150000_contasgov360_endurece_rascunho_e_auditoria_piloto.sql` (fora de `migrations/` de propósito) — políticas do piloto comparam o usuário explicitamente e cada gravação do Modelo 01 gera uma linha em `auditoria_piloto`. **Pronta, aguardando aplicar** no banco do piloto (ver aprovação do Delano). Testada em banco descartável com `tests/rls-piloto.sql`; reversão em `rollbacks/`.

O projeto Supabase remoto que aparece com nome antigo `ControleUPC` está inativo. As migrations e os dados remotos não puderam ser conferidos nesta sessão: a consulta de migrations falhou enquanto o projeto está pausado. Há documentação histórica que relata aplicações anteriores; ela não confirma o estado remoto atual.

## Separação entre ambientes

- **Desenvolvimento local:** somente em máquina com acesso restrito a localhost. Não iniciar a pilha Supabase nesta VPS enquanto suas portas Docker forem publicadas em `0.0.0.0`/`::` sem bloqueio de rede confirmado.
- **Teste integrado:** usar um projeto/banco separado, com dados fictícios e credenciais próprias. Não restaurar dados reais para teste.
- **Produção:** projeto dedicado, credenciais próprias e migrations somente após revisão, backup e autorização específica.

O projeto `ControleUPC` pode ser reutilizado como teste apenas depois de reativado por um operador autorizado e inspecionado em modo de leitura. Antes de qualquer migration, registrar inventário de schemas/tabelas, migrations aplicadas, contagens de dados sem expor dados pessoais, buckets e políticas; comparar com as migrations locais; definir backup e reversão. Não pausar outros projetos para liberar vaga.

## Fluxo de mudanças

1. Alterar schema primeiro em desenvolvimento local seguro ou ambiente de teste isolado.
2. Criar uma migration nova com a Supabase CLI e revisar o SQL gerado.
3. Revisar permissões, grants, RLS, policies, funções, views e Storage, incluindo os caminhos de leitura e escrita.
4. Validar com dados fictícios: usuário sem sessão, usuário do município autorizado e usuário de outro município.
5. Aplicar em ambiente remoto apenas depois de apresentar impacto, backup e plano de reversão e receber autorização específica.

Não usar a chave `service_role`/secret como substituta de autorização. Operações feitas com essa chave podem ignorar RLS; cada rota privilegiada deve validar usuário e escopo antes de consultar ou gravar.

## Schemas de negócio

- `controle_upc`: municípios, UPCs, prestações, vínculos de usuários, modelos normativos, templates, valores, anexos, auditoria e processamento.
- `sim_staging`: arquivos e registros auxiliares importados do SIM, relacionados ao lote e município de origem.
- `auth` e `storage`: componentes gerenciados pelo Supabase; não são schemas de negócio do ContasGov360.

O arquivo `config.jsonc` expõe `controle_upc` e `sim_staging` à API local porque a aplicação os consulta. Essa exposição não concede acesso por si só: grants e RLS precisam restringir cada tabela, função e linha. No momento, a migration de acesso municipal contém policies iniciais de leitura; políticas de escrita e a revisão do uso do cliente privilegiado ainda são pendências antes de um teste multiusuário confiável.

## Estado do ambiente de teste

- As quatro migrations foram aplicadas anteriormente ao banco local Supabase.
- A pilha local foi parada sem remover os volumes porque as portas 54321–54323 ficaram publicadas em todas as interfaces.
- O piloto integrado foi conferido localmente em 05/12/2026, com Supabase Auth, PostgREST e PostgreSQL em rede Docker interna e interfaces web apenas em localhost. O teste integrado remoto depende de uma instância dedicada.
- O remoto `ControleUPC` está inativo e o conteúdo atual não foi confirmado.
