-- Teste do isolamento por conta e da auditoria do piloto.
-- Rodar SOMENTE em banco descartável, depois de aplicar todas as migrações:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/rls-piloto.sql
-- Tudo roda dentro de uma transação que é desfeita no fim.
begin;

insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000a1'), -- editor da conta A
  ('00000000-0000-0000-0000-0000000000a2'), -- leitor da conta A
  ('00000000-0000-0000-0000-0000000000b1'); -- editor da conta B

insert into controle_upc.municipio (id, codigo_municipio, nome)
  values ('10000000-0000-0000-0000-000000000001', 'T001', 'Município Fictício');
insert into controle_upc.exercicio (id, ano) values ('20000000-0000-0000-0000-000000000001', 2099);
insert into controle_upc.unidade_gestora (id, municipio_id, exercicio_id, codigo_ug, nome_ug) values
  ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'UG1', 'UG 1'),
  ('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'UG2', 'UG 2');
insert into controle_upc.upc (id, municipio_id, exercicio_id, unidade_gestora_id, nome) values
  ('40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'UPC A'),
  ('40000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000002', 'UPC B');

insert into controle_upc.conta (id, nome, tipo) values
  ('50000000-0000-0000-0000-00000000000a', 'Conta A', 'escritorio'),
  ('50000000-0000-0000-0000-00000000000b', 'Conta B', 'profissional');
insert into controle_upc.conta_membro (conta_id, usuario_id, perfil) values
  ('50000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000a1', 'editor'),
  ('50000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000a2', 'leitor'),
  ('50000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-0000000000b1', 'editor');
insert into controle_upc.conta_upc (conta_id, upc_id) values
  ('50000000-0000-0000-0000-00000000000a', '40000000-0000-0000-0000-000000000001'),
  ('50000000-0000-0000-0000-00000000000b', '40000000-0000-0000-0000-000000000002');

create schema teste_rls;
grant usage on schema teste_rls to authenticated;

create function teste_rls.como(usuario text) returns setof text language sql as $$
  select set_config('request.jwt.claim.sub', usuario, true) union all
  select set_config('request.jwt.claims', json_build_object('sub', usuario, 'role', 'authenticated')::text, true);
$$;

create function teste_rls.espera(descricao text, atual bigint, esperado bigint) returns void language plpgsql as $$
begin
  if atual is distinct from esperado then
    raise exception 'FALHOU: % (obtido %, esperado %)', descricao, atual, esperado;
  end if;
  raise notice 'ok: %', descricao;
end;
$$;

set local role authenticated;

-- Editor da conta A grava no rascunho da UPC A.
select teste_rls.como('00000000-0000-0000-0000-0000000000a1');
insert into controle_upc.rascunho_rol_piloto (conta_id, upc_id, responsaveis, revisado)
  values ('50000000-0000-0000-0000-00000000000a', '40000000-0000-0000-0000-000000000001', '[{"id":"1"}]', false);
update controle_upc.rascunho_rol_piloto set revisado = true
  where conta_id = '50000000-0000-0000-0000-00000000000a';
select teste_rls.espera('editor A enxerga 1 conta', (select count(*) from controle_upc.conta), 1);
select teste_rls.espera('editor A enxerga a UPC dele', (select count(*) from controle_upc.carteira_piloto), 1);

-- Editor da conta B não vê nem altera nada da conta A.
select teste_rls.como('00000000-0000-0000-0000-0000000000b1');
select teste_rls.espera('editor B não lê rascunho de A', (select count(*) from controle_upc.rascunho_rol_piloto), 0);
select teste_rls.espera('editor B não lê auditoria de A', (select count(*) from controle_upc.auditoria_piloto), 0);
with alterados as (
  update controle_upc.rascunho_rol_piloto set revisado = false returning 1
) select teste_rls.espera('editor B não altera rascunho de A', (select count(*) from alterados), 0);
do $$ begin
  insert into controle_upc.rascunho_rol_piloto (conta_id, upc_id, responsaveis)
    values ('50000000-0000-0000-0000-00000000000a', '40000000-0000-0000-0000-000000000001', '[]');
  raise exception 'FALHOU: editor B inseriu na conta A';
exception when insufficient_privilege or check_violation or unique_violation then
  raise notice 'ok: editor B não insere na conta A';
end $$;

-- Leitor da conta A lê, mas não grava.
select teste_rls.como('00000000-0000-0000-0000-0000000000a2');
select teste_rls.espera('leitor A lê o rascunho', (select count(*) from controle_upc.rascunho_rol_piloto), 1);
select teste_rls.espera('leitor A lê a auditoria', (select count(*) from controle_upc.auditoria_piloto), 2);
with alterados as (
  update controle_upc.rascunho_rol_piloto set revisado = false returning 1
) select teste_rls.espera('leitor A não altera', (select count(*) from alterados), 0);
do $$ begin
  insert into controle_upc.auditoria_piloto (conta_id, upc_id, operacao, versao_nova, revisado, total_responsaveis)
    values ('50000000-0000-0000-0000-00000000000a', '40000000-0000-0000-0000-000000000001', 'insert', gen_random_uuid(), false, 0);
  raise exception 'FALHOU: usuário gravou direto na auditoria';
exception when insufficient_privilege then
  raise notice 'ok: ninguém grava direto na auditoria';
end $$;

reset role;
select teste_rls.espera('auditoria registrou insert e update', (select count(*) from controle_upc.auditoria_piloto where conta_id = '50000000-0000-0000-0000-00000000000a'), 2);
select teste_rls.espera('auditoria guardou o autor',
  (select count(*) from controle_upc.auditoria_piloto where usuario_id = '00000000-0000-0000-0000-0000000000a1'), 2);

rollback;
