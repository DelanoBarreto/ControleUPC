# ContasGov360

Sistema para escritórios de contabilidade e profissionais individuais organizarem a Prestação de Contas de Gestão das UPCs municipais. A proposta reúne recebimento de documentos, checklist por inciso, montagem das peças, assinatura digital e exportação da pasta para entrega pelo responsável no eContas.

## Comece por aqui

- [Estado do projeto](ESTADO_DO_PROJETO.md) — ponto de partida para `$onde-paramos` e para trocar de computador.
- [Documento Mestre](docs/controle-upc-documento-mestre.md) — público, problema, fluxo, regras de acesso e contratação.
- [Plano de execução](docs/plano-desenvolvimento-controle-upc.md) — etapas, dependências e critérios de aceite.
- [Checklist de execução](docs/checklist-execucao-controle-upc.md) — evidências e pendências por etapa.

- [Ambiente de teste e integrações](docs/ambiente-teste-e-integracoes.md) — endereço privado, publicação e divisão dos serviços.

## Base existente

- `apps/web` — aplicação Next.js com tela de contexto, editor de modelos e estruturas da importação anterior.
- `apps/worker` — serviço Python para processamento de arquivos.
- `packages/shared` — tipos compartilhados.
- `supabase` — migrations e estrutura de dados.

A primeira peça gerada no plano atual é o Modelo 01 — Rol de Responsáveis. A consulta à API do TCE-CE e o cadastro manual compõem o novo fluxo. Documentos anteriores podem usar o nome Controle UPC e descrever o upload de CSV. Consulte o Documento Mestre para a direção vigente e a [decisão sobre modelos versionados](docs/adr-001-modelos-in-versionados.md) para o desenho do editor.
