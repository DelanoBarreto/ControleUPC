# ContasGov360 — Plano de execução

Atualizado em 03/12/2026. A visão do produto está no [Documento Mestre](controle-upc-documento-mestre.md). Este plano substitui a sequência anterior centrada em importação de CSV e acesso direto por município.

## 1. Demonstrar o produto antes da integração

- Reaproveitar a base Next.js, React e Tailwind e os componentes de navegação, contexto e editor. Montar uma prévia navegável com dados fictícios, começando pela carteira do escritório e seguindo para dossiê, Modelo 01, solicitação por item, assinaturas e pasta final. Mostrar separadamente a contratação e o caminho do profissional com uma UPC.
- Registrar por tela o perfil, objetivo, referência de design, estado da revisão e próxima pendência. Conferir navegação por teclado, contraste, celular e estados vazio, carregando, erro, sem permissão e sucesso.
- Aceite: em uma demonstração, o escritório acha a próxima pendência, abre o item, vê o que o colaborador recebe e chega à pasta final. O checkout demonstra o cálculo para uma e dez UPCs. A prévia funciona sem banco remoto, assinador e cobrança real.

## 2. Estruturar conta, acesso e dossiê

- Separar catálogo oficial de município, UPC/UG, UO e exercício dos dados da conta. Modelar organização, usuários e vínculos, permissões por município/UPC/exercício e cobertura contratual. Vincular prestação, itens, pedidos, arquivos e auditoria à conta e ao contexto. A prestação guarda também o período e a versão normativa.
- Fazer as permissões valerem no servidor, no banco e no armazenamento privado. Escritório e colaborador municipal autorizado podem operar os itens atribuídos. O destinatário externo confirma o e-mail indicado e só acessa a solicitação correspondente enquanto o link estiver válido.
- Usar ambiente de teste isolado. Inventariar os dados existentes antes de migrar e vincular cada registro à conta correta. O código local de vínculo direto por município requer revisão para a fronteira por conta.
- Aceite: duas contas trabalham na mesma UPC sem compartilhar dados. O colaborador vê apenas o escopo atribuído. Outro item, um link vencido ou revogado e uma tentativa de acesso direto ao arquivo sem permissão são rejeitados.

## 3. Entregar o Modelo 01 e consultar dados oficiais

- Consultar a API do TCE no servidor, por município e exercício, com paginação e conversão do ano para o formato esperado, como 202600. Medir cobertura por entidade nas 12 prefeituras. Importar a sugestão para o rascunho somente por ação explícita e guardar origem, data e identificador disponível.
- Permitir cadastro e complementação manual, inclusive funções, períodos e atos. Revisão humana define o que vai para a peça versionada. Divergências ficam visíveis e a API indisponível tem mensagem e caminho manual. Conservar os textos oficiais do modelo.
- Aceite: montar e reabrir um Rol com dados consultados e manuais. A API vazia, indisponível ou divergente não impede a montagem e não sobrescreve dados aceitos.

## 4. Assinar, exportar e pilotar

- Localizar o código do assinador existente, avaliar como ele identifica o signatário e gera o PDF e verificar o padrão exigido para cada peça. Integrar por módulo com entrada de versão imutável e retorno de arquivo assinado e resultado da validação. Preservar assinaturas válidas em fluxos com múltiplos responsáveis.
- Criar prévia da pasta e ZIP por incisos. Versionar a matriz de itens e formatos, incluindo PDF pesquisável e os XML aplicáveis por UO. Receber as demais peças por upload enquanto a geração automática evolui. Distinguir pasta parcial de pasta pronta com base nas exigências do exercício e nas assinaturas.
- Aceite: assinar com dados fictícios, conferir a validade do PDF, editar uma peça e observar que a nova versão exige assinatura. O ZIP deve conter os arquivos esperados nos respectivos incisos. Usar a saída primeiro com uma UPC do escritório, depois ampliar para a carteira. Comparar tempo de montagem, trocas por e-mail e itens devolvidos.

## 5. Liberar contratação pública

- Simular o checkout no protótipo e habilitar o piloto por liberação interna. Na fase comercial, cotar no servidor em centavos, guardar preço, município, exercício, ciclo e cobertura e ativar o contrato após confirmação autenticada e idempotente do provedor.
- Usar o [Asaas Checkout](https://docs.asaas.com/docs/checkout-asaas) como primeira prova em sandbox para mensal recorrente e anual por Pix ou cartão parcelado. Confirmar condições, juros e possibilidade de mostrar o total antes de abrir cobrança real. Exibir lista de UPCs e opção Todas com o cálculo descrito no Documento Mestre.
- Aceite: cotar uma e dez UPCs, incluir nova UPC no escopo Todas sem adicional, tratar pagamento recusado e confirmação duplicada. Publicação, banco remoto e cobranças reais seguem a aprovação da VPS.

Registrar cada entrega e sua evidência no [checklist](checklist-execucao-controle-upc.md) e atualizar o [estado](../ESTADO_DO_PROJETO.md) ao trocar de fase.
