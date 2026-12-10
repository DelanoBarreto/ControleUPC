# ContasGov360 — Ambiente de teste e integrações

Atualizado em 05/12/2026.

## Prévia online

[Ambiente privado de testes](https://contasgov360-teste.iflexus.workers.dev/previa). O Worker `contasgov360-teste` executa a aplicação Next.js empacotada com OpenNext. O Cloudflare Access tem uma regra de acesso para o usuário da conta usada na configuração. URLs de versão estão desativadas. A prévia usa dados fictícios e o Modelo 01 guarda seu rascunho no navegador.

A versão inicial foi compilada com Next.js 16.5.0, OpenNext 1.20.20 e Wrangler 4.171.0 em uma cópia local sem arquivos de ambiente. O adaptador sinalizou como experimental o suporte ao proxy Node.js do Next.js. Antes do piloto com login e banco, conferir esse proxy com uma sessão de teste e validar acesso em requisições de leitura e escrita.

O arquivo `apps/web/wrangler.jsonc` mantém `workers_dev: false` como padrão para que a primeira publicação não abra a rede sem a proteção. Para reproduzir em um ambiente autorizado:

1. Instalar as dependências do lockfile e disponibilizar o pnpm no PATH. Executar `pnpm --dir apps/web build:cloudflare`.
2. No diretório `apps/web`, executar `pnpm exec wrangler deploy --dry-run` antes do envio.
3. Publicar o Worker com a rota desativada e configurar Cloudflare Access no próprio Worker com a lista de pessoas autorizadas.
4. Habilitar apenas o endereço do ambiente de teste, mantendo as URLs de versão desativadas. Verificar de fora que a página, uma rota da API e um arquivo estático redirecionam para o login do Cloudflare Access.
5. Para retirar a prévia do ar, desativar o endereço `workers.dev` desse Worker. Para reverter uma versão, selecionar a versão anterior do mesmo Worker e verificar a proteção de novo.

Evidência da primeira publicação: o Worker local respondeu à prévia e ao Modelo 01. O pacote enviado ficou em cerca de 1,6 MiB comprimido. Na Cloudflare, as três requisições sem sessão redirecionaram ao login do Access. A entrada autenticada pela conta do Delano ainda depende de ele abrir o link.

## Divisão dos serviços

| Serviço | Responsabilidade |
| --- | --- |
| Cloudflare Workers e Access | Hospedar a aplicação web. O Access protege o endereço de testes. |
| Supabase | Banco PostgreSQL, login do aplicativo e regras de acesso por conta e UPC. Banco próprio por ambiente. |
| Cloudflare R2 | Guardar documentos quando o fluxo de anexos exigir. Arquivos privados, com permissões conferidas pelo ContasGov360 e referências no Supabase. |
| AtendeFlow | Gerenciar atendimento, dúvidas e avisos dos sistemas. O ContasGov360 continua responsável por documentos, usuários autorizados e estado da prestação. |
| n8n | Orquestrar eventos e automações. A integração deverá ter autenticação, identificação do evento e prevenção de envio duplicado. |
| WAHA e Telegram | WAHA atende ao canal WhatsApp. Telegram é um canal separado, operado pelo bot correspondente no fluxo do AtendeFlow. |

A integração futura começa com eventos do ContasGov360 com o mínimo de dados necessário e referência ao item. O AtendeFlow orquestra regras de atendimento e aviso. O n8n encaminha pelo canal definido. Nesta entrega, nenhum fluxo foi ativado, nenhum arquivo foi enviado ao R2 e nenhuma mensagem foi disparada.

## Próximo passo do banco

O projeto remoto `ControleUPC` está inativo. A migration `20261205013351_contasgov360_piloto_por_conta.sql` adiciona conta, vínculo, cobertura por UPC e rascunho do Rol de Responsáveis. O nome do arquivo foi gerado pela Supabase CLI em UTC. A migration foi conferida em PostgreSQL descartável, sem publicação de porta. Duas contas gravaram rascunhos para a mesma UPC sem acesso cruzado. A verificação também cobriu leitura sem sessão, usuário somente leitor e UPC sem cobertura. Isso valida as políticas SQL exercitadas, com um simulador local de identidade, antes do teste completo com Supabase Auth.

Em ambiente Supabase dedicado, conferir a carteira e as rotas legadas de acesso municipal antes de conectar o piloto. A próxima entrega integrada é login, escolha da UPC autorizada, edição do Modelo 01 e reabertura do rascunho em outro navegador.


## Validação integrada local em 05/12/2026

O endereço `/piloto` exige login do aplicativo. A carteira mostra os vínculos da conta autenticada. O Dossiê e o Modelo 01 usam a combinação conta/UPC e o exercício do catálogo, sem dados de exemplo embutidos. A tela de edição reaproveita o formulário da prévia. No piloto, o rascunho é salvo pelo servidor com a sessão do usuário e reaparece em outra sessão. O banco renova a versão do rascunho a cada gravação, para rejeitar uma edição que começou em uma versão antiga.

As seis migrations foram aplicadas em PostgreSQL descartável na rede Docker interna. As tabelas auxiliares de Storage foram simuladas porque o fluxo ainda não usa arquivos. O login usou Supabase Auth (GoTrue) real e as consultas e gravações passaram pelo PostgREST. Gateway e aplicação escutaram apenas em `127.0.0.1`.

Verificações realizadas:

- Login, escolha da conta, município, exercício e UPC, Dossiê e Modelo 01.
- Rascunho salvo em uma sessão e reaberto em outra, revisão refletida no Dossiê e logout.
- Duas contas com a mesma UPC, sem leitura cruzada. Uma tentativa de abrir o endereço da outra conta devolveu HTTP 404.
- A API de dados bloqueou leitura e alteração cruzadas e não permitiu que um leitor gravasse.
- Uma gravação concorrente recebeu aviso e preservou a versão mais recente.
- A compilação do pacote OpenNext para Cloudflare passou. O proxy do Next.js foi sinalizado pelo adaptador como experimental e deve ser exercitado na publicação integrada.

O Supabase gerenciado segue com dois projetos ativos no plano gratuito. A instância dedicada de teste precisa ser definida antes da publicação do piloto. Não usar as credenciais de outros sistemas. Se for possível reativar ControleUPC sem deslocar outro projeto, primeiro inventariar banco, usuários, buckets e migrations sem expor dados pessoais. Se houver registros preexistentes, guardar backup e revisar as migrations antes de aplicá-las. Para desligar o piloto integrado, voltar à versão demonstrativa do Worker e remover somente as variáveis do piloto, preservando os registros no banco. Qualquer pausa de outro projeto ou contratação de plano depende de aprovação separada.
