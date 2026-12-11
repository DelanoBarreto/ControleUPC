-- Desfaz 20261210150000_contasgov360_endurece_rascunho_e_auditoria_piloto.sql.
-- ATENÇÃO: apagar auditoria_piloto elimina o histórico de alterações já gravado. Faça cópia antes se precisar dele.
begin;

drop trigger registrar_auditoria_rol_piloto on controle_upc.rascunho_rol_piloto;
drop function controle_upc.registrar_auditoria_rol_piloto();
drop table controle_upc.auditoria_piloto;

drop policy conta_membro_le_conta on controle_upc.conta;
create policy conta_membro_le_conta on controle_upc.conta
  for select to authenticated using (
    exists (select 1 from controle_upc.conta_membro m where m.conta_id = conta.id)
  );

drop policy conta_membro_le_upc on controle_upc.conta_upc;
create policy conta_membro_le_upc on controle_upc.conta_upc
  for select to authenticated using (
    exists (select 1 from controle_upc.conta_membro m where m.conta_id = conta_upc.conta_id)
  );

drop policy conta_membro_le_rascunho on controle_upc.rascunho_rol_piloto;
create policy conta_membro_le_rascunho on controle_upc.rascunho_rol_piloto
  for select to authenticated using (
    exists (select 1 from controle_upc.conta_membro m where m.conta_id = rascunho_rol_piloto.conta_id)
  );

drop policy conta_editor_cria_rascunho on controle_upc.rascunho_rol_piloto;
create policy conta_editor_cria_rascunho on controle_upc.rascunho_rol_piloto
  for insert to authenticated with check (
    exists (
      select 1 from controle_upc.conta_membro m
      where m.conta_id = rascunho_rol_piloto.conta_id and m.perfil = 'editor'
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
      where m.conta_id = rascunho_rol_piloto.conta_id and m.perfil = 'editor'
    )
  )
  with check (
    exists (
      select 1 from controle_upc.conta_membro m
      where m.conta_id = rascunho_rol_piloto.conta_id and m.perfil = 'editor'
    )
  );

commit;
