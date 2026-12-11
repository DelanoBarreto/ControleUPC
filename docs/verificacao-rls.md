# Verificação de RLS e migrações (somente leitura)

Rode no banco de **teste ou descartável**, nunca em produção. Todas as consultas só leem.

## 1. Tabelas sem RLS nos schemas do produto
```sql
select schemaname, tablename from pg_tables
where schemaname in ('controle_upc', 'sim_staging') and not rowsecurity;
```
Esperado: nenhuma linha.

## 2. Políticas por tabela
```sql
select schemaname, tablename, policyname, cmd, roles from pg_policies
where schemaname in ('controle_upc', 'sim_staging') order by 1, 2, 3;
```

## 3. O que `anon` e `authenticated` podem fazer
```sql
select grantee, table_schema, table_name, privilege_type
from information_schema.role_table_grants
where grantee in ('anon', 'authenticated') and table_schema in ('controle_upc', 'sim_staging')
order by 2, 3, 1, 4;
```
Esperado: `anon` sem nenhuma linha; `authenticated` só com `SELECT`, mais `INSERT`/`UPDATE` em `rascunho_rol_piloto`.

## 4. Migrações aplicadas × arquivos da pasta
```sql
select version from supabase_migrations.schema_migrations order by 1;
```
Comparar com `ls supabase/migrations`. Qualquer diferença deve ser explicada antes de aplicar algo novo.

## 5. Isolamento entre contas (teste automatizado)
Em banco descartável com todas as migrações aplicadas:
```sh
psql -v ON_ERROR_STOP=1 -f supabase/tests/rls-piloto.sql
```
O script cria dados fictícios dentro de uma transação e a desfaz no fim. Cada linha `ok:` é uma verificação; qualquer `FALHOU` indica quebra de isolamento.
