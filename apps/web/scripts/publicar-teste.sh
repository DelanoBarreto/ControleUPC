#!/bin/sh
# Publica o Worker do ambiente de testes (contasgov360-teste) COM a ligação privada ao banco do piloto.
# Não use "wrangler versions upload" direto: o wrangler.jsonc do repositório não tem a ligação e o login quebra.
# Uso (em apps/web, com pnpm no PATH): sh scripts/publicar-teste.sh "mensagem da versão"
set -eu
CFG="${PILOTO_WRANGLER_CONFIG:-$HOME/.local/state/contasgov360-supabase-piloto/wrangler-piloto.json}"
[ -f "$CFG" ] || { echo "Falta $CFG (config do piloto, fora do Git)."; exit 1; }
grep -q SUPABASE_PILOTO "$CFG" || { echo "$CFG não tem a ligação SUPABASE_PILOTO."; exit 1; }
npm run build:cloudflare
SAIDA=$(npx wrangler versions upload -c "$CFG" --message "${1:-publicacao do ambiente de testes}")
echo "$SAIDA" | tail -4
ID=$(echo "$SAIDA" | sed -n 's/.*Worker Version ID: *//p' | tail -1)
[ -n "$ID" ] || { echo "Não achei o ID da versão."; exit 1; }
npx wrangler versions deploy "$ID@100%" -y -c "$CFG"
echo "Publicado: $ID"
