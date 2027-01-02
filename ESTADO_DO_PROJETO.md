# Estado do Projeto — ContasGov360

> **Retomada de 30/12/2026 (leia primeiro):** branch de trabalho `correcoes/2026-12-30` (criada da `main` em `a167f53`; push já feito, sem PR). Feito: login com mensagens de campo vazio, botão mostrar senha, tela `/login/esqueci-senha` (envio DESLIGADO; só liga com `RECUPERACAO_SENHA=ligada` no Worker e e-mail configurado no Supabase), rascunho da PR em [docs/RASCUNHO-PR-correcoes-2026-12-30.md](docs/RASCUNHO-PR-correcoes-2026-12-30.md), preço anual proposto R$ 191,00 em [docs/PROPOSTA-PRECO-ANUAL.md](docs/PROPOSTA-PRECO-ANUAL.md) (a confirmar). Testes: 76/76, typecheck, lint e build OK. Próximo passo exato: ver `/piloto` em 390 px (exige login com o banco do piloto) e polir; depois, tela "nova senha" só se o e-mail do Supabase estiver configurado. Só o Delano: confirmar preço (D2), "pode" para abrir a PR, Cloudflare Access, senha de teste, e-mail do Supabase. Paradas obrigatórias: banco, deploy, Coolify, segredos, custo, `main`.
>
> **Retomada de 13/12/2026 (leia primeiro):** estado, autorizações do Delano, próximos passos em ordem e texto para abrir um chat novo em [docs/RETOMADA-2026-12-13.md](docs/RETOMADA-2026-12-13.md). A retomada de 12/12 ([RETOMADA-2026-12-12.md](docs/RETOMADA-2026-12-12.md)) fica como histórico.
>
> **Auditoria de 10/12/2026:** o que foi feito, onde estão o diagnóstico e o plano e o que falta decidir estão em [docs/RETOMADA-AUDITORIA.md](docs/RETOMADA-AUDITORIA.md). Leia antes de continuar.

**Última atualização:** 30/12/2026 (ver retomada acima; antes, 13/12/2026 (Etapas 1 a 3 publicadas no ambiente de testes, versão `52cf2493`; migração de RLS aplicada no piloto). **Branch de trabalho:** `correcoes/2026-12-30` (antes `etapa-2-editor-consulta` (commit `2963025`, sem PR ainda; PR #1 já juntado à `main` em `360aad6`). O repositório remoto ainda usa o nome [ControleUPC](https://github.com/DelanoBarreto/ControleUPC).

## Onde paramos

**Fase atual:** piloto integrado publicado no ambiente de testes, sem Cloudflare Access (desligado em 12/12) e com dados fictícios. A carteira abre após login e segue conta, município, exercício, UPC e Dossiê. O Modelo 01 grava rascunhos no Supabase isolado da VPS. A prévia em `/previa` segue demonstrativa e o fluxo integrado fica em `/piloto`.

**Próximo passo concreto:** Etapas 1 a 3 feitas e publicadas (versão `52cf2493`); Cloudflare Access desligado; telas do modelo antigo desligadas (404). Banco do piloto feito em 13/12 (leitor fictício, rascunho limpo, carteira medida), modo consulta testado ao vivo e Etapa 4 decidida: sem ação. Etapa 5 feita (commit `a167f53`, removeu telas e rotas antigas de dashboard e importação). Falta abrir o PR da branch. Detalhes em [RETOMADA-2026-12-13.md](docs/RETOMADA-2026-12-13.md).

## Decisões vigentes

| Decisão | Escolha e motivo |
| --- | --- |
| Público e dor | Escritórios e profissionais individuais. O cenário inicial é um escritório com 12 prefeituras que recebe documentos por e-mail. O dossiê centraliza arquivos, responsáveis, revisão e pendências. |
| Navegação da carteira | Selecionar município, depois exercício, antes de listar as UPCs. A composição depende do município e do ano. Mostrar cada UPC com código e nome e oferecer Trocar exercício e Trocar município. A carteira é a área do escritório ou do profissional após login e liberação do acesso contratado. |
| Nome da tela | Manter Dossiê, conforme escolha do Delano. |
| Infraestrutura | Cloudflare Workers para a aplicação web, R2 para arquivos quando necessário, Supabase para banco e login, n8n para automações e AtendeFlow para atendimento e avisos. WAHA no WhatsApp e bot de Telegram no canal correspondente. |
| Dados do TCE | Consultar a API oficial e oferecer cadastro manual. O upload de CSV saiu do fluxo obrigatório. Divergências com o Tribunal são tratadas pela equipe e não bloqueiam a montagem. |
| Acesso | A conta do escritório ou do profissional separa os dados. Colaboradores têm escopo por prefeitura, exercício e UPC. O destinatário de uma solicitação acessa somente o item atribuído. |
| Saída | Assinatura digital interna e pasta web/ZIP por inciso. O usuário envia pelo eContas. |
| Contratação | Mensal de R$ 19,90 por UPC ou anual de R$ 191,00 por UPC (proposta de 30/12, ≈20% de desconto; aguardando confirmação do Delano), com Pix à vista ou cartão parcelado conforme as condições a confirmar. Todas cobre unidades novas do mesmo município e exercício durante a vigência, sem adicional. |
| Modelos | Manter textos oficiais e formatos versionados por exercício. O Modelo 01 é a primeira peça gerada. |

## Evidências e limites

- Supabase dedicado ativo na VPS com as seis migrações aplicadas. O gateway escuta somente em localhost e o Worker de testes chega a ele pelo túnel privado, sem DNS público para o Supabase. Instalação e reversão em [Supabase isolado para o piloto na VPS](docs/supabase-piloto-vps.md).

- [Prévia privada em Cloudflare](https://contasgov360-teste.iflexus.workers.dev/previa). Página, API e arquivo estático redirecionaram ao login do Access sem sessão. Configuração, reversão e evidências do banco local em [Ambiente de teste e integrações](docs/ambiente-teste-e-integracoes.md).
- A versão de teste `0ae12d86-dfea-479c-9d0e-24450198bb00` foi publicada. Em execução de validação do mesmo pacote do Worker, com túnel e banco reais, o navegador aprovou login, filtragem por exercício, duas contas na mesma UPC, reabertura do rascunho, revisão, perfil leitor, concorrência e saída. No endereço publicado, o teste externo confirmou o redirecionamento ao Cloudflare Access sem sessão. A entrada pelo Access e pelo login do aplicativo no endereço publicado precisa de validação com usuário autorizado.

- A pesquisa confirmou respostas da API oficial para órgãos, UGs, UOs, gestores e ordenadores em amostras de Fortaleza e Sobral, em 2025 e 2026. O parâmetro de exercício usa formato como `202600`. Cobertura nas 12 prefeituras ainda pendente.
- As alterações de login e logout, proteção inicial de rotas, vínculo municipal, migration e ajustes de validação/anexos do checkout de origem ficaram locais. Um clone novo não as recebe. O registro anterior aponta checagem TypeScript em 01/12/2026, com ambiente integrado, permissões de escrita e isolamento ainda por validar. A regra de vínculo por município precisa ser revista para trabalhar com contas.
- O projeto ControleUPC no Supabase gerenciado permanece inativo, com inventário pendente. O piloto usa a instância isolada na VPS.
- O repositório do assinador ainda precisa ser localizado. O responsável pela implementação deve verificar o formato PDF e a validação antes de integrar. Pagamento real depende da prova em sandbox e das condições de parcelamento.
- O dossiê abre pelo município, exercício e código da UPC. O checklist por inciso é ilustrativo, com detalhes de cada pendência. O Modelo 01 permite sugestão fictícia, cadastro manual, edição e revisão, com rascunho local separado por município, exercício e UPC. A integração oficial, as solicitações, as assinaturas e a pasta final ainda estão pendentes.

## Retomada em outro computador

1. Abra o repositório ContasGov360 e atualize a branch `main` com `git pull --ff-only`.
2. Abra um novo chat e diga: “Use `$onde-paramos` e comece pela Etapa 1 do plano do ContasGov360, a prévia navegável com dados fictícios.”
3. Consulte o [Documento Mestre](docs/controle-upc-documento-mestre.md) para a lógica do produto e o [checklist](docs/checklist-execucao-controle-upc.md) para evidências e pendências.
4. Registre a próxima entrega neste arquivo. Banco remoto, produção e cobranças reais exigem aprovação específica. Commit e push só com pedido explícito.
