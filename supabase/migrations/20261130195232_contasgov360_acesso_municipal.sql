create table controle_upc.usuario_municipio (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  municipio_id uuid not null references controle_upc.municipio(id) on delete cascade,
  perfil text not null check (perfil in ('admin', 'operador', 'analista', 'visualizador', 'suporte')),
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, municipio_id)
);

create index idx_usuario_municipio_usuario_ativo
  on controle_upc.usuario_municipio (user_id, ativo, municipio_id);

alter table controle_upc.usuario_municipio enable row level security;

create policy usuario_municipio_select_proprio
  on controle_upc.usuario_municipio
  for select
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on all tables in schema controle_upc from anon, authenticated;
revoke all on all tables in schema sim_staging from anon, authenticated;
revoke usage on schema controle_upc, sim_staging from anon;
grant usage on schema controle_upc to authenticated;

create or replace function controle_upc.tem_acesso_municipio(
  p_municipio_id uuid,
  p_perfis text[] default null
)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from controle_upc.usuario_municipio as vinculo
    where vinculo.user_id = (select auth.uid())
      and vinculo.municipio_id = p_municipio_id
      and vinculo.ativo
      and (p_perfis is null or vinculo.perfil = any (p_perfis))
  );
$$;

create or replace function controle_upc.tem_acesso_prestacao(
  p_prestacao_contas_id uuid,
  p_perfis text[] default null
)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from controle_upc.prestacao_contas as prestacao
    join controle_upc.upc on upc.id = prestacao.upc_id
    where prestacao.id = p_prestacao_contas_id
      and controle_upc.tem_acesso_municipio(upc.municipio_id, p_perfis)
  );
$$;

revoke all on function controle_upc.tem_acesso_municipio(uuid, text[]) from public, anon;
revoke all on function controle_upc.tem_acesso_prestacao(uuid, text[]) from public, anon;
grant execute on function controle_upc.tem_acesso_municipio(uuid, text[]) to authenticated;
grant execute on function controle_upc.tem_acesso_prestacao(uuid, text[]) to authenticated;

alter table controle_upc.municipio enable row level security;
alter table controle_upc.exercicio enable row level security;
alter table controle_upc.unidade_gestora enable row level security;
alter table controle_upc.unidade_orcamentaria enable row level security;
alter table controle_upc.upc enable row level security;
alter table controle_upc.upc_unidade_orcamentaria enable row level security;
alter table controle_upc.gestao enable row level security;
alter table controle_upc.prestacao_contas enable row level security;
alter table controle_upc.modelo_in enable row level security;
alter table controle_upc.campo_modelo enable row level security;
alter table controle_upc.campo_modelo_valor enable row level security;
alter table controle_upc.status_modelo_upc enable row level security;
alter table controle_upc.importacao_lote enable row level security;
alter table controle_upc.importacao_arquivo enable row level security;
alter table controle_upc.importacao_erro enable row level security;
alter table controle_upc.job_processamento enable row level security;
alter table controle_upc.anexo_arquivo enable row level security;
alter table controle_upc.funcao_rol enable row level security;
alter table controle_upc.rol_responsavel enable row level security;
alter table controle_upc.auditoria_alteracao enable row level security;
alter table controle_upc.versao_normativa enable row level security;
alter table controle_upc.modelo_template enable row level security;
alter table controle_upc.modelo_template_secao enable row level security;
alter table controle_upc.modelo_template_quadro enable row level security;
alter table controle_upc.modelo_template_campo enable row level security;
alter table controle_upc.modelo_template_valor enable row level security;
alter table controle_upc.modelo_template_campo_origem_sim enable row level security;

create policy municipio_select_membro
  on controle_upc.municipio for select to authenticated
  using (controle_upc.tem_acesso_municipio(id));

create policy exercicio_select_autenticado
  on controle_upc.exercicio for select to authenticated
  using (true);

create policy unidade_gestora_select_membro
  on controle_upc.unidade_gestora for select to authenticated
  using (controle_upc.tem_acesso_municipio(municipio_id));

create policy unidade_orcamentaria_select_membro
  on controle_upc.unidade_orcamentaria for select to authenticated
  using (controle_upc.tem_acesso_municipio(municipio_id));

create policy upc_select_membro
  on controle_upc.upc for select to authenticated
  using (controle_upc.tem_acesso_municipio(municipio_id));

create policy upc_unidade_orcamentaria_select_membro
  on controle_upc.upc_unidade_orcamentaria for select to authenticated
  using (
    exists (
      select 1 from controle_upc.upc
      where upc.id = upc_unidade_orcamentaria.upc_id
        and controle_upc.tem_acesso_municipio(upc.municipio_id)
    )
  );

create policy gestao_select_membro
  on controle_upc.gestao for select to authenticated
  using (
    exists (
      select 1 from controle_upc.upc
      where upc.id = gestao.upc_id
        and controle_upc.tem_acesso_municipio(upc.municipio_id)
    )
  );

create policy prestacao_contas_select_membro
  on controle_upc.prestacao_contas for select to authenticated
  using (
    exists (
      select 1 from controle_upc.upc
      where upc.id = prestacao_contas.upc_id
        and controle_upc.tem_acesso_municipio(upc.municipio_id)
    )
  );

create policy campo_modelo_valor_select_membro
  on controle_upc.campo_modelo_valor for select to authenticated
  using (controle_upc.tem_acesso_prestacao(prestacao_contas_id));

create policy status_modelo_upc_select_membro
  on controle_upc.status_modelo_upc for select to authenticated
  using (controle_upc.tem_acesso_prestacao(prestacao_contas_id));

create policy importacao_lote_select_membro
  on controle_upc.importacao_lote for select to authenticated
  using (controle_upc.tem_acesso_municipio(municipio_id));

create policy importacao_arquivo_select_membro
  on controle_upc.importacao_arquivo for select to authenticated
  using (
    exists (
      select 1
      from controle_upc.importacao_lote as lote
      where lote.id = importacao_arquivo.lote_id
        and controle_upc.tem_acesso_municipio(lote.municipio_id)
    )
  );

create policy importacao_erro_select_membro
  on controle_upc.importacao_erro for select to authenticated
  using (
    exists (
      select 1
      from controle_upc.importacao_arquivo as arquivo
      join controle_upc.importacao_lote as lote on lote.id = arquivo.lote_id
      where arquivo.id = importacao_erro.arquivo_id
        and controle_upc.tem_acesso_municipio(lote.municipio_id)
    )
  );

create policy anexo_arquivo_select_membro
  on controle_upc.anexo_arquivo for select to authenticated
  using (controle_upc.tem_acesso_prestacao(prestacao_contas_id));

create policy rol_responsavel_select_membro
  on controle_upc.rol_responsavel for select to authenticated
  using (controle_upc.tem_acesso_prestacao(prestacao_contas_id));

create policy modelo_in_select_autenticado
  on controle_upc.modelo_in for select to authenticated using (true);

create policy campo_modelo_select_autenticado
  on controle_upc.campo_modelo for select to authenticated using (true);

create policy funcao_rol_select_autenticado
  on controle_upc.funcao_rol for select to authenticated using (true);

create policy versao_normativa_select_autenticado
  on controle_upc.versao_normativa for select to authenticated using (true);

create policy modelo_template_select_autenticado
  on controle_upc.modelo_template for select to authenticated using (true);

create policy modelo_template_secao_select_autenticado
  on controle_upc.modelo_template_secao for select to authenticated using (true);

create policy modelo_template_quadro_select_autenticado
  on controle_upc.modelo_template_quadro for select to authenticated using (true);

create policy modelo_template_campo_select_autenticado
  on controle_upc.modelo_template_campo for select to authenticated using (true);

create policy modelo_template_valor_select_membro
  on controle_upc.modelo_template_valor for select to authenticated
  using (controle_upc.tem_acesso_prestacao(prestacao_contas_id));

create policy modelo_template_origem_select_autenticado
  on controle_upc.modelo_template_campo_origem_sim for select to authenticated using (true);

grant select on
  controle_upc.usuario_municipio,
  controle_upc.municipio,
  controle_upc.exercicio,
  controle_upc.unidade_gestora,
  controle_upc.unidade_orcamentaria,
  controle_upc.upc,
  controle_upc.upc_unidade_orcamentaria,
  controle_upc.gestao,
  controle_upc.prestacao_contas,
  controle_upc.modelo_in,
  controle_upc.campo_modelo,
  controle_upc.campo_modelo_valor,
  controle_upc.status_modelo_upc,
  controle_upc.importacao_lote,
  controle_upc.importacao_arquivo,
  controle_upc.importacao_erro,
  controle_upc.anexo_arquivo,
  controle_upc.funcao_rol,
  controle_upc.rol_responsavel,
  controle_upc.versao_normativa,
  controle_upc.modelo_template,
  controle_upc.modelo_template_secao,
  controle_upc.modelo_template_quadro,
  controle_upc.modelo_template_campo,
  controle_upc.modelo_template_valor,
  controle_upc.modelo_template_campo_origem_sim
to authenticated;

revoke all on controle_upc.job_processamento, controle_upc.auditoria_alteracao
from anon, authenticated;

grant usage on schema sim_staging to authenticated;
grant select on all tables in schema sim_staging to authenticated;

do $$
declare
  tabela text;
  tabelas_sim text[] := array[
    'sim_101_gestores',
    'sim_103_orgaos',
    'sim_104_unidades_orcamentarias',
    'sim_108_unidades_gestoras',
    'sim_109_ordenadores_despesa',
    'sim_503_tipos_responsaveis_contratacao',
    'sim_504_responsaveis_contratacao',
    'sim_951_agentes_publicos',
    'sim_952_desligamentos',
    'sim_953_reingressos'
  ];
begin
  foreach tabela in array tabelas_sim loop
    execute format('alter table sim_staging.%I enable row level security', tabela);
    execute format(
      'create policy %I on sim_staging.%I for select to authenticated using (exists (select 1 from controle_upc.importacao_arquivo as arquivo join controle_upc.importacao_lote as lote on lote.id = arquivo.lote_id where arquivo.id = importacao_arquivo_id and controle_upc.tem_acesso_municipio(lote.municipio_id)))',
      tabela || '_select_membro',
      tabela
    );
  end loop;
end;
$$;

alter table sim_staging.sim_raw_registros enable row level security;

create policy sim_raw_registros_select_membro
  on sim_staging.sim_raw_registros for select to authenticated
  using (
    exists (
      select 1
      from controle_upc.importacao_arquivo as arquivo
      join controle_upc.importacao_lote as lote on lote.id = arquivo.lote_id
      where arquivo.id = sim_raw_registros.importacao_arquivo_id
        and controle_upc.tem_acesso_municipio(lote.municipio_id)
    )
  );

create policy anexos_upc_select_membro
  on storage.objects for select to authenticated
  using (
    bucket_id = 'anexos-upc'
    and controle_upc.tem_acesso_prestacao((storage.foldername(name))[2]::uuid)
  );

create policy sim_imports_select_membro
  on storage.objects for select to authenticated
  using (
    bucket_id = 'sim-imports'
    and exists (
      select 1 from controle_upc.municipio
      where municipio.codigo_municipio = (storage.foldername(name))[2]
        and controle_upc.tem_acesso_municipio(municipio.id)
    )
  );
