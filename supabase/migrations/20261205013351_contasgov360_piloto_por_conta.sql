-- Base do piloto por conta. Os vínculos são provisionados por um operador
-- autorizado. O banco não concede acesso por vínculo municipal preexistente.
begin;

create table controle_upc.conta (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (length(btrim(nome)) between 1 and 160),
  tipo text not null check (tipo in ('escritorio', 'profissional')),
  criado_em timestamptz not null default now()
);

create table controle_upc.conta_membro (
  conta_id uuid not null references controle_upc.conta(id),
  usuario_id uuid not null references auth.users(id) on delete cascade,
  perfil text not null check (perfil in ('editor', 'leitor')),
  primary key (conta_id, usuario_id)
);

create index conta_membro_usuario_idx on controle_upc.conta_membro (usuario_id, conta_id);

create table controle_upc.conta_upc (
  conta_id uuid not null references controle_upc.conta(id),
  upc_id uuid not null references controle_upc.upc(id),
  primary key (conta_id, upc_id)
);

create index conta_upc_upc_idx on controle_upc.conta_upc (upc_id);

create table controle_upc.rascunho_rol_piloto (
  conta_id uuid not null,
  upc_id uuid not null,
  responsaveis jsonb not null default '[]'::jsonb
    check (jsonb_typeof(responsaveis) = 'array' and pg_column_size(responsaveis) <= 262144),
  revisado boolean not null default false,
  atualizado_em timestamptz not null default now(),
  primary key (conta_id, upc_id),
  foreign key (conta_id, upc_id) references controle_upc.conta_upc (conta_id, upc_id),
  check (not revisado or responsaveis <> '[]'::jsonb)
);

alter table controle_upc.conta enable row level security;
alter table controle_upc.conta_membro enable row level security;
alter table controle_upc.conta_upc enable row level security;
alter table controle_upc.rascunho_rol_piloto enable row level security;

-- Elimina privilégios que possam vir de ALTER DEFAULT PRIVILEGES.
revoke all on controle_upc.conta, controle_upc.conta_membro, controle_upc.conta_upc,
  controle_upc.rascunho_rol_piloto from public, anon, authenticated;

grant select on controle_upc.conta, controle_upc.conta_membro, controle_upc.conta_upc,
  controle_upc.rascunho_rol_piloto to authenticated;
grant insert (conta_id, upc_id, responsaveis, revisado),
  update (responsaveis, revisado, atualizado_em) on controle_upc.rascunho_rol_piloto to authenticated;

create policy conta_membro_le_proprio on controle_upc.conta_membro
  for select to authenticated using (usuario_id = (select auth.uid()));

create policy conta_membro_le_conta on controle_upc.conta
  for select to authenticated using (
    exists (select 1 from controle_upc.conta_membro m where m.conta_id = conta.id)
  );

create policy conta_membro_le_upc on controle_upc.conta_upc
  for select to authenticated using (
    exists (select 1 from controle_upc.conta_membro m where m.conta_id = conta_upc.conta_id)
  );

create policy conta_membro_le_rascunho on controle_upc.rascunho_rol_piloto
  for select to authenticated using (
    exists (select 1 from controle_upc.conta_membro m where m.conta_id = rascunho_rol_piloto.conta_id)
  );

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
