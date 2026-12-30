# ContasGov360 — Documento Mestre

Atualizado em 03/12/2026. Este documento registra a visão aprovada do produto. A sequência de desenvolvimento está no [plano de execução](plano-desenvolvimento-controle-upc.md).

## Público e problema

O ContasGov360 ajuda escritórios de contabilidade e profissionais individuais a montar a Prestação de Contas de Gestão das UPCs municipais. O primeiro caso é um escritório que atende 12 prefeituras e hoje recebe documentos por e-mail. O segundo é o profissional que cuida de uma unidade, como Saúde ou Educação.

O trabalho começa com uma lista de documentos e peças e termina com uma pasta organizada para entrega. A equipe precisa saber o que falta, quem deve enviar, qual versão foi revisada e quem ainda precisa assinar. Contadores locais, equipes municipais e controladorias colaboram nos itens que lhes forem atribuídos.

## Fluxo de trabalho

1. O escritório abre a carteira, escolhe prefeitura, exercício, UPC e período e acessa o dossiê. O profissional com uma única UPC pode entrar direto nela.
2. O dossiê organiza itens por inciso. Escritório e colaborador municipal autorizado podem preencher dados, anexar documentos e criar solicitações. Um destinatário externo recebe acesso limitado ao item solicitado, com confirmação pelo e-mail indicado, validade e possibilidade de revogação.
3. A equipe revisa os documentos e monta as peças. O Modelo 01, Rol de Responsáveis, é a primeira peça gerada pelo produto. Outras peças podem ser recebidas por upload conforme a matriz de entrega do exercício.
4. Cada signatário acessa a fila de documentos e assina digitalmente a versão final dentro do sistema. Se uma peça mudar, a nova versão exige novas assinaturas.
5. A equipe confere a pasta por incisos na web e baixa um ZIP com a mesma estrutura e os arquivos assinados preservados. O responsável faz o envio oficial pelo eContas.

## Onde entra o SIM

O sistema consulta a [API de Dados Abertos do TCE-CE](https://api-dados-abertos.tce.ce.gov.br/sim/) para sugerir órgãos, unidades, gestores e ordenadores. Isso retira o upload de CSV do caminho do usuário. O cadastro manual faz parte do fluxo e cobre lacunas como substituições e dados ausentes.

Os dados sugeridos têm origem e data de consulta registradas. A equipe escolhe e revisa os dados usados na peça. Quando o período ou o gestor divergem dos documentos da contabilidade, a equipe continua trabalhando e trata a situação cadastral com o Tribunal. Uma atualização da consulta não sobrescreve uma peça já emitida.

Os requisitos e formatos de entrega são versionados por exercício. Para 2026, a matriz distingue PDFs pesquisáveis para documentos gerais e informações individualizadas por UO em XML, conforme os anexos aplicáveis. Para identificar as unidades que podem ser contratadas, usar a UPC oficial, vinculada à Unidade Gestora no manual de 2026. Uma Unidade Orçamentária pode integrar uma UPC. [Manual SIM 2026, item 4.9.1](https://www.tce.ce.gov.br/downloads/municipios/sim-documentacao-e-programas/Manual_SIM_2026_-_Municpios_vMAR-1.pdf#page=34) · [Portaria 615/2026](https://www.tce.ce.gov.br/comunicacao/noticias/7158-tce-ceara-regulamenta-envio-de-dados-para-prestacao-de-contas-de-gestao-municipais-exercicio-2026)

## Conta, permissão e compra

A conta pode ser um escritório ou um profissional individual. Cada conta tem uma carteira de prefeituras e unidades. Dois clientes podem trabalhar na mesma UPC e exercício com dossiês privados. A cobertura comprada e o acesso concedido a cada pessoa são separados.

O cliente escolhe prefeitura, exercício, UPCs específicas ou **Todas**, e o ciclo:

| Ciclo | Preço por UPC | Exemplo com 10 UPCs |
| --- | --- | --- |
| Mensal | R$ 19,90 por mês | R$ 199,00 por mês |
| Anual | R$ 191,00 por 12 meses, equivalente a R$ 15,92 por mês (proposta, a confirmar) | R$ 1.910,00 no Pix. No cartão parcelado, mostrar juros aplicáveis, parcelas e total. |

A opção **Todas** usa a quantidade da contratação para calcular o preço e inclui novas UPCs oficiais da mesma prefeitura e exercício durante a vigência, sem adicional. Os termos do parcelamento dependem da confirmação com o provedor.

## Direção visual

O esqueleto existente de navegação, contexto e editor serve de ponto de partida. A prévia mostrará carteira, dossiê, solicitação de documentos, Modelo 01, assinaturas, pasta final, contratação e apresentação pública. A prioridade visual é deixar claros o município, o exercício, a UPC, a pendência e a próxima ação.

Usar [ReUI](https://reui.io/components) e [Watermelon](https://ui.watermelon.sh/dashboards) como referências para a operação, [Holmes](https://holmes.app/) para a página pública e [21st.dev](https://21st.dev/community/components) para componentes pontuais. Haze, AdminLTE, Flowbite Svelte e Minible são referências de composição. React Bits, Transitions e Taste Skill podem orientar interações e revisão. Conferir a licença de cada componente incorporado.

O [estado do projeto](../ESTADO_DO_PROJETO.md), o plano de execução e este documento prevalecem sobre os registros anteriores à decisão de 03/12/2026 quanto a importação, acesso, ordem de entrega e estágio das telas. Para acompanhar o progresso, abra o [checklist](checklist-execucao-controle-upc.md).
