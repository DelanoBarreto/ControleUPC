-- PREPARADA, NÃO APLICADA. Fica fora de supabase/migrations/ de propósito, para nenhum `supabase db push`
-- aplicar por engano. Só aplicar com aprovação do Delano, primeiro em banco descartável. Depois de
-- aprovada e aplicada, mover para supabase/migrations/.
-- Endurece as políticas do piloto e registra quem alterou cada rascunho.
-- Desfazer: supabase/rollbacks/20261210150000_contasgov360_endurece_rascunho_e_auditoria_piloto_down.sql
-- Verificar: supabase/tests/rls-piloto.sql (em banco descartável).
begin;

-- 1. Cada política passa a comparar o usuário da sessão de forma explícita.
--    Antes elas dependiam do filtro de conta_membro_le_proprio.
drop policy conta_membro_le_conta on controle_upc.conta;
create policy conta_membro_le_conta on controle_upc.conta
  for select to authenticated using (
    exists (
      select 1 from controle_upc.conta_membro m
      where m.conta_id = conta.id and m.usuario_id = (select auth.uid())
    )
  );

drop policy conta_membro_le_upc on controle_upc.conta_upc;
create policy conta_membro_le_upc on controle_upc.conta_upc
  for select to authenticated using (
    exists (
      select 1 from controle_upc.conta_membro m
      where m.conta_id = conta_upc.conta_id and m.usuario_id = (select auth.uid())
    )
  );

drop policy conta_membro_le_rascunho on controle_upc.rascunho_rol_piloto;
create policy conta_membro_le_rascunho on controle_upc.rascunho_rol_piloto
  for select to authenticated using (
    exists (
      select 1 from controle_upc.conta_membro m
      where m.conta_id = rascunho_rol_piloto.conta_id and m.usuario_id = (select auth.uid())
    )
  );

drop policy conta_editor_cria_rascunho on controle_upc.rascunho_rol_piloto;
create policy conta_editor_cria_rascunho on controle_upc.rascunho_rol_piloto
  for insert to authenticated with check (
    exists (
      select 1 from controle_upc.conta_membro m
      where m.conta_id = rascunho_rol_piloto.conta_id
        and m.usuario_id = (select auth.uid())
        and m.perfil = 'editor'
    )
    and exists (
      select 1 from controle_upc.conta_upc alcance
      where alcance.conta_id = rascunho_rol_piloto.conta_id and alcance.upc_id = rascunho_rol_piloto.upc_id
    )
  );

drop policy conta_editor_edita_rascunho on controle_upc.rascunho_rol_piloto;
create policy conta_editor_edita_rascunho on controle_upc.rascunho_rol_piloto
  for update to authenticated
  using (
    exists (
      select 1 from controle_upc.conta_membro m
      where m.conta_id = rascunho_rol_piloto.conta_id
        and m.usuario_id = (select auth.uid())
        and m.perfil = 'editor'
    )
  )
  with check (
    exists (
      select 1 from controle_upc.conta_membro m
      where m.conta_id = rascunho_rol_piloto.conta_id
        and m.usuario_id = (select auth.uid())
        and m.perfil = 'editor'
    )
  );

-- 2. Trilha de auditoria. Guarda quem, quando e o resumo; não copia nomes das pessoas do rol.
create table controle_upc.auditoria_piloto (
  id bigint generated always as identity primary key,
  conta_id uuid not null references controle_upc.conta(id),
  upc_id uuid not null,
  usuario_id uuid,
  operacao text not null check (operacao in ('insert', 'update')),
  versao_anterior uuid,
  versao_nova uuid not null,
  revisado boolean not null,
  total_responsaveis integer not null,
  ocorrido_em timestamptz not null default clock_timestamp()
);

create index auditoria_piloto_conta_upc_idx
  on controle_upc.auditoria_piloto (conta_id, upc_id, ocorrido_em desc);

alter table controle_upc.auditoria_piloto enable row level security;
revoke all on controle_upc.auditoria_piloto from public, anon, authenticated;
grant select on controle_upc.auditoria_piloto to authenticated;

create policy auditoria_piloto_le_membro on controle_upc.auditoria_piloto
  for select to authenticated using (
    exists (
      select 1 from controle_upc.conta_membro m
      where m.conta_id = auditoria_piloto.conta_id and m.usuario_id = (select auth.uid())
    )
  );

-- Só o gatilho grava: o usuário autenticado não tem insert na tabela.
create function controle_upc.registrar_auditoria_rol_piloto()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into controle_upc.auditoria_piloto
    (conta_id, upc_id, usuario_id, operacao, versao_anterior, versao_nova, revisado, total_responsaveis)
  values (
    new.conta_id,
    new.upc_id,
    (select auth.uid()),
    lower(tg_op),
    case when tg_op = 'UPDATE' then old.versao end,
    new.versao,
    new.revisado,
    jsonb_array_length(new.responsaveis)
  );
  return null;
end;
$$;
revoke all on function controle_upc.registrar_auditoria_rol_piloto() from public, anon, authenticated;

create trigger registrar_auditoria_rol_piloto
after insert or update on controle_upc.rascunho_rol_piloto
for each row execute function controle_upc.registrar_auditoria_rol_piloto();

commit;
