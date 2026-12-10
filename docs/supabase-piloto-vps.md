# Supabase isolado do piloto na VPS

O piloto usa o pacote Docker oficial do Supabase no commit `8f9d2b1252d12719d1d556dfd5069489441c638a` e [a configuração do ContasGov360](../deploy/supabase-piloto/compose.override.yml). A instalação fica em `~/.local/state/contasgov360-supabase-piloto`, fora do repositório. O projeto Docker tem rede e volumes próprios. As credenciais ficam em arquivos com permissão 600.

## Conexão

- O gateway escuta em `127.0.0.1:55491`. PostgreSQL, Auth, REST e Storage ficam na rede do projeto. Cadastro público e sessões anônimas estão desativados.
- No primeiro início, o usuário do PostgreSQL precisa conseguir ler os arquivos SQL oficiais montados em `volumes/db`. Use permissão 644 nesses scripts e 600 nos arquivos de credenciais. No piloto, os scripts de configuração que ficaram pendentes foram aplicados na instância já criada antes das seis migrações do produto.
- O Worker usa um [serviço privado do Workers VPC](https://developers.cloudflare.com/workers-vpc/configuration/vpc-services/) sobre um túnel exclusivo. A conta Cloudflare disponível não tem zona DNS. A ligação privada usa o endereço local do gateway e dispensa publicação de domínio para o Supabase. O Workers VPC estava disponível sem tarifa adicional na fase beta na data desta implantação.
- A configuração de implantação fica na pasta da VPS como `wrangler-piloto.json`. Ela vincula `SUPABASE_PILOTO` e habilita `SUPABASE_PILOTO_VPC`. O Worker usa o segredo `SUPABASE_PILOTO_ANON_KEY` e o token do usuário autenticado. A credencial administrativa permanece na VPS.
- O navegador chama o endereço do ContasGov360, protegido pelo Cloudflare Access. No Worker, o encaminhamento aceita os caminhos e métodos de Auth e da API de dados usados no piloto. Os registros de teste são fictícios.

## Reversão

1. Reverter o Worker `contasgov360-teste` à versão demonstrativa `8f75d514-c062-43fa-8d60-b4540c3e4cad` e conferir o redirecionamento do Cloudflare Access em `/previa`.
2. Parar o conector dedicado com `docker stop contasgov360-piloto-tunnel`. O serviço privado fica sem conexão e pode ser reativado iniciando o contêiner.
3. A partir da raiz do repositório, parar os serviços com o mesmo Compose usado na implantação. Preservar os volumes do banco.

```sh
stage="$HOME/.local/state/contasgov360-supabase-piloto"
docker compose --project-directory "$stage" \
  -f "$stage/docker-compose.yml" \
  -f deploy/supabase-piloto/compose.override.yml stop
```

Referências externas. [Supabase com Docker](https://supabase.com/docs/guides/self-hosting/docker) · [Cloudflare Workers VPC](https://developers.cloudflare.com/workers-vpc/examples/private-api/).
