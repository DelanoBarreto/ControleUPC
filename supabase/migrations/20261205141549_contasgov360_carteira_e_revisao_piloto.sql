begin;

-- O catálogo oficial é compartilhado. A carteira sempre começa na cobertura
-- da conta, e o rascunho pertence ao par conta/UPC.
create policy upc_select_piloto
  on controle_upc.upc for select to authenticated using (
    exists (select 1 from controle_upc.conta_upc c where c.upc_id = upc.id)
  );

create policy municipio_select_piloto
  on controle_upc.municipio for select to authenticated using (
    exists (
      select 1 from controle_upc.conta_upc c
      join controle_upc.upc u on u.id = c.upc_id
      where u.municipio_id = municipio.id
    )
  );

create policy unidade_gestora_select_piloto
  on controle_upc.unidade_gestora for select to authenticated using (
    exists (
      select 1 from controle_upc.conta_upc c
      join controle_upc.upc u on u.id = c.upc_id
      where u.unidade_gestora_id = unidade_gestora.id
    )
  );

create view controle_upc.carteira_piloto with (security_invoker = true) as
select
  c.conta_id,
  c.upc_id,
  m.id as municipio_id,
  m.nome as municipio,
  e.ano as exercicio,
  ug.codigo_ug as codigo_upc,
  u.nome as unidade
from controle_upc.conta_upc c
join controle_upc.upc u on u.id = c.upc_id
join controle_upc.municipio m on m.id = u.municipio_id
join controle_upc.exercicio e on e.id = u.exercicio_id
join controle_upc.unidade_gestora ug on ug.id = u.unidade_gestora_id
  and ug.municipio_id = u.municipio_id
  and ug.exercicio_id = u.exercicio_id;

revoke all on controle_upc.carteira_piloto from public, anon, authenticated;
grant select on controle_upc.carteira_piloto to authenticated;

alter table controle_upc.rascunho_rol_piloto add column versao uuid not null default gen_random_uuid();
revoke update (atualizado_em) on controle_upc.rascunho_rol_piloto from authenticated;

create function controle_upc.renovar_versao_rol_piloto()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.versao := gen_random_uuid();
  new.atualizado_em := clock_timestamp();
  return new;
end;
$$;
revoke all on function controle_upc.renovar_versao_rol_piloto() from public, anon, authenticated;

create trigger renovar_versao_rol_piloto
before update on controle_upc.rascunho_rol_piloto
for each row execute function controle_upc.renovar_versao_rol_piloto();

commit;
