import { validarCpf } from "@controle-upc/shared";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getAuthenticatedUser, getMunicipalityAccessByCode, MUNICIPALITY_WRITE_PROFILES } from "@/lib/auth/server";
import { logarErro, MENSAGEM_ERRO_GENERICA } from "@/lib/api/erros";
import { parseJsonBody } from "@/lib/api/parse-json";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const dataSchema = z.iso.date();
const abrirContextoSchema = z.object({
  codigo_municipio: z.string().trim().min(1).max(20),
  nome_municipio: z.string().trim().min(1).max(160),
  exercicio: z.number().int().min(2000).max(2100),
  codigo_ug: z.string().trim().min(1).max(40),
  nome_ug: z.string().trim().min(1).max(200),
  nome_upc: z.string().trim().min(1).max(200),
  cpf_gestor: z.string().trim().refine(validarCpf, "CPF inválido."),
  nome_gestor: z.string().trim().min(1).max(200),
  periodo_inicio: dataSchema,
  periodo_fim: dataSchema.nullable().optional(),
  tipo_prestacao: z.string().trim().min(1).max(40).optional()
}).superRefine((payload, context) => {
  if (payload.periodo_fim && payload.periodo_fim < payload.periodo_inicio) {
    context.addIssue({ code: "custom", path: ["periodo_fim"], message: "Data final anterior à inicial." });
  }
});

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ message: "Autenticação obrigatória." }, { status: 401 });
  }

  const parsed = await parseJsonBody(request, abrirContextoSchema);
  if (parsed.response) return parsed.response;
  const payload = parsed.data;

  const membership = await getMunicipalityAccessByCode(
    user.id,
    payload.codigo_municipio,
    MUNICIPALITY_WRITE_PROFILES
  );
  if (!membership) {
    return NextResponse.json({ message: "Acesso ao municipio nao autorizado." }, { status: 403 });
  }

  const supabase = createSupabaseAdminClient();

  const municipioResult = await supabase
    .schema("controle_upc")
    .from("municipio")
    .select("id, codigo_municipio, nome")
    .eq("id", membership.municipioId)
    .maybeSingle();

  if (municipioResult.error || !municipioResult.data) {
    logarErro("Falha ao registrar municipio.", municipioResult.error?.message);
    return NextResponse.json(
      { message: "Falha ao registrar municipio." },
      { status: 500 }
    );
  }

  const exercicioResult = await supabase
    .schema("controle_upc")
    .from("exercicio")
    .upsert(
      {
        ano: payload.exercicio
      },
      { onConflict: "ano" }
    )
    .select("id, ano")
    .single();

  if (exercicioResult.error || !exercicioResult.data) {
    logarErro("Falha ao registrar exercicio.", exercicioResult.error?.message);
    return NextResponse.json(
      { message: "Falha ao registrar exercicio." },
      { status: 500 }
    );
  }

  const unidadeGestoraResult = await supabase
    .schema("controle_upc")
    .from("unidade_gestora")
    .upsert(
      {
        municipio_id: municipioResult.data.id,
        exercicio_id: exercicioResult.data.id,
        codigo_ug: payload.codigo_ug,
        nome_ug: payload.nome_ug,
        origem: "manual"
      },
      { onConflict: "municipio_id,exercicio_id,codigo_ug" }
    )
    .select("id, codigo_ug, nome_ug")
    .single();

  if (unidadeGestoraResult.error || !unidadeGestoraResult.data) {
    logarErro("Falha ao registrar unidade gestora.", unidadeGestoraResult.error?.message);
    return NextResponse.json(
      { message: "Falha ao registrar unidade gestora." },
      { status: 500 }
    );
  }

  const upcResult = await supabase
    .schema("controle_upc")
    .from("upc")
    .upsert(
      {
        municipio_id: municipioResult.data.id,
        exercicio_id: exercicioResult.data.id,
        unidade_gestora_id: unidadeGestoraResult.data.id,
        nome: payload.nome_upc,
        situacao: "ativa",
        origem: "manual"
      },
      { onConflict: "municipio_id,exercicio_id,unidade_gestora_id" }
    )
    .select("id, nome")
    .single();

  if (upcResult.error || !upcResult.data) {
    logarErro("Falha ao registrar UPC.", upcResult.error?.message);
    return NextResponse.json(
      { message: "Falha ao registrar UPC." },
      { status: 500 }
    );
  }

  const periodoInicio = payload.periodo_inicio;
  const periodoFim = payload.periodo_fim || null;
  const tipoPrestacao = payload.tipo_prestacao || "anual";

  const gestaoExistente = await supabase
    .schema("controle_upc")
    .from("gestao")
    .select("id, cpf_gestor, nome_gestor, periodo_inicio, periodo_fim")
    .eq("upc_id", upcResult.data.id)
    .eq("cpf_gestor", payload.cpf_gestor)
    .eq("periodo_inicio", periodoInicio)
    .maybeSingle();

  if (gestaoExistente.error) {
    logarErro("Falha ao consultar gestao existente.", gestaoExistente.error.message);
    return NextResponse.json(
      { message: "Falha ao consultar gestao existente." },
      { status: 500 }
    );
  }

  const gestaoResult = gestaoExistente.data
    ? { data: gestaoExistente.data, error: null }
    : await supabase
        .schema("controle_upc")
        .from("gestao")
        .insert({
          upc_id: upcResult.data.id,
          cpf_gestor: payload.cpf_gestor,
          nome_gestor: payload.nome_gestor,
          periodo_inicio: periodoInicio,
          periodo_fim: periodoFim,
          tipo_prestacao: tipoPrestacao,
          origem: "manual"
        })
        .select("id, cpf_gestor, nome_gestor, periodo_inicio, periodo_fim")
        .single();

  if (gestaoResult.error || !gestaoResult.data) {
    logarErro("Falha ao registrar gestao.", gestaoResult.error?.message);
    return NextResponse.json(
      { message: "Falha ao registrar gestao." },
      { status: 500 }
    );
  }

  const prestacaoExistente = await supabase
    .schema("controle_upc")
    .from("prestacao_contas")
    .select("id, upc_id, gestao_id, tipo, periodo_inicio, periodo_fim, status")
    .eq("upc_id", upcResult.data.id)
    .eq("gestao_id", gestaoResult.data.id)
    .eq("periodo_inicio", periodoInicio)
    .eq("periodo_fim", periodoFim ?? periodoInicio)
    .eq("tipo", tipoPrestacao)
    .maybeSingle();

  if (prestacaoExistente.error) {
    logarErro("Falha ao consultar prestacao existente.", prestacaoExistente.error.message);
    return NextResponse.json(
      { message: "Falha ao consultar prestacao existente." },
      { status: 500 }
    );
  }

  const prestacaoResult = prestacaoExistente.data
    ? { data: prestacaoExistente.data, error: null }
    : await supabase
        .schema("controle_upc")
        .from("prestacao_contas")
        .insert({
          upc_id: upcResult.data.id,
          gestao_id: gestaoResult.data.id,
          tipo: tipoPrestacao,
          periodo_inicio: periodoInicio,
          periodo_fim: periodoFim ?? periodoInicio
        })
        .select("id, upc_id, gestao_id, tipo, periodo_inicio, periodo_fim, status")
        .single();

  if (prestacaoResult.error || !prestacaoResult.data) {
    logarErro("Falha ao criar prestacao.", prestacaoResult.error?.message);
    return NextResponse.json(
      { message: "Falha ao criar prestacao." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    municipio: municipioResult.data,
    exercicio: exercicioResult.data,
    unidade_gestora: unidadeGestoraResult.data,
    upc: upcResult.data,
    gestao: gestaoResult.data,
    prestacao_contas: prestacaoResult.data
  });
}
