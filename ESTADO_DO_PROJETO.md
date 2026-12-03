# Estado do Projeto — ContasGov360

**Última atualização:** 03/12/2026. **Branch:** `main`. O repositório remoto ainda usa o nome [ControleUPC](https://github.com/DelanoBarreto/ControleUPC).

## Onde paramos

**Fase atual:** visão do SaaS e plano de execução aprovados. A base disponível no Git tem navegação, contexto da prestação, editor inicial do Modelo 01, worker, migrations iniciais e o fluxo anterior de importação. São pontos de partida para a prévia. O sistema ainda não tem piloto integrado.

**Próximo passo concreto:** criar a prévia navegável da Etapa 1, começando pela carteira do escritório com dados fictícios. A partir dela, demonstrar dossiê, solicitação por item, Modelo 01, assinaturas e pasta por incisos. Incluir a simulação de contratação em seguida. Sua execução está detalhada no [plano](docs/plano-desenvolvimento-controle-upc.md).

## Decisões vigentes

| Decisão | Escolha e motivo |
| --- | --- |
| Público e dor | Escritórios e profissionais individuais. O cenário inicial é um escritório com 12 prefeituras que recebe documentos por e-mail. O dossiê centraliza arquivos, responsáveis, revisão e pendências. |
| Dados do TCE | Consultar a API oficial e oferecer cadastro manual. O upload de CSV saiu do fluxo obrigatório. Divergências com o Tribunal são tratadas pela equipe e não bloqueiam a montagem. |
| Acesso | A conta do escritório ou do profissional separa os dados. Colaboradores têm escopo por prefeitura, exercício e UPC. O destinatário de uma solicitação acessa somente o item atribuído. |
| Saída | Assinatura digital interna e pasta web/ZIP por inciso. O usuário envia pelo eContas. |
| Contratação | Mensal de R$ 19,90 por UPC ou anual de R$ 118,80 por UPC, com Pix à vista ou cartão parcelado conforme as condições a confirmar. Todas cobre unidades novas do mesmo município e exercício durante a vigência, sem adicional. |
| Modelos | Manter textos oficiais e formatos versionados por exercício. O Modelo 01 é a primeira peça gerada. |

## Evidências e limites

- A pesquisa confirmou respostas da API oficial para órgãos, UGs, UOs, gestores e ordenadores em amostras de Fortaleza e Sobral, em 2025 e 2026. O parâmetro de exercício usa formato como `202600`. Cobertura nas 12 prefeituras ainda pendente.
- As alterações de login e logout, proteção inicial de rotas, vínculo municipal, migration e ajustes de validação/anexos do checkout de origem ficaram locais. Um clone novo não as recebe. O registro anterior aponta checagem TypeScript em 01/12/2026, com ambiente integrado, permissões de escrita e isolamento ainda por validar. A regra de vínculo por município precisa ser revista para trabalhar com contas.
- O banco remoto foi registrado como inativo na última investigação, com inventário pendente. A pilha local foi parada após expor portas em todas as interfaces. Se precisar de ambiente integrado mais adiante, resolver o isolamento local ou obter aprovação para o ambiente remoto. A prévia com dados fictícios pode começar antes disso.
- O repositório do assinador ainda precisa ser localizado. O responsável pela implementação deve verificar o formato PDF e a validação antes de integrar. Pagamento real depende da prova em sandbox e das condições de parcelamento.

## Retomada em outro computador

1. Abra o repositório ContasGov360 e atualize a branch `main` com `git pull --ff-only`.
2. Abra um novo chat e diga: “Use `$onde-paramos` e comece pela Etapa 1 do plano do ContasGov360, a prévia navegável com dados fictícios.”
3. Consulte o [Documento Mestre](docs/controle-upc-documento-mestre.md) para a lógica do produto e o [checklist](docs/checklist-execucao-controle-upc.md) para evidências e pendências.
4. Registre a próxima entrega neste arquivo. Banco remoto, produção e cobranças reais exigem aprovação específica. Commit e push só com pedido explícito.
