import { NextResponse } from "next/server";
import { z } from "zod";

import { getAuthenticatedUser, getPrestacaoAccess, MUNICIPALITY_WRITE_PROFILES } from "@/lib/auth/server";
import { logarErro, MENSAGEM_ERRO_GENERICA } from "@/lib/api/erros";
import { parseJsonBody } from "@/lib/api/parse-json";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const valorSchema = z.object({
  prestacao_contas_id: z.uuid(),
  campo_modelo_id: z.uuid(),
  valor_texto: z.string().max(20_000).nullable().optional(),
  valor_data: z.iso.date().nullable().optional(),
  valor_numero: z.number().finite().nullable().optional(),
  valor_booleano: z.boolean().nullable().optional(),
  valor_jsonb: z.record(z.string(), z.unknown()).optional(),
  origem: z.enum(["manual", "sim_auto", "sim_parcial", "ajuste_controlado", "ocr_sugerido", "ocr_confirmado"]).optional(),
  revisado: z.boolean().optional(),
  observacao: z.string().max(4000).nullable().optional()
});

export async function GET(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ message: "Autenticação obrigatória." }, { status: 401 });
  }

  const url = new URL(request.url);
  const prestacaoContasId = url.searchParams.get("prestacao_contas_id");

  if (!prestacaoContasId || !z.uuid().safeParse(prestacaoContasId).success) {
    return NextResponse.json({ message: "prestacao_contas_id e obrigatorio." }, { status: 400 });
  }
  if (!(await getPrestacaoAccess(user.id, prestacaoContasId))) {
    return NextResponse.json({ message: "Acesso a prestacao nao autorizado." }, { status: 404 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .schema("controle_upc")
    .from("campo_modelo_valor")
    .select("*")
    .eq("prestacao_contas_id", prestacaoContasId)
    .order("created_at", { ascending: true });

  if (error) {
    logarErro("modelos/modelo-01/valores/route.ts", error);
    return NextResponse.json({ message: MENSAGEM_ERRO_GENERICA }, { status: 500 });
  }

  return NextResponse.json({ valores: data ?? [] });
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ message: "Autenticação obrigatória." }, { status: 401 });
  }

  const parsed = await parseJsonBody(request, valorSchema);
  if (parsed.response) return parsed.response;
  const payload = parsed.data;
  if (!(await getPrestacaoAccess(user.id, payload.prestacao_contas_id, MUNICIPALITY_WRITE_PROFILES))) {
    return NextResponse.json({ message: "Acesso a prestacao nao autorizado." }, { status: 404 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .schema("controle_upc")
    .from("campo_modelo_valor")
    .upsert(
      {
        prestacao_contas_id: payload.prestacao_contas_id,
        campo_modelo_id: payload.campo_modelo_id,
        valor_texto: payload.valor_texto ?? null,
        valor_data: payload.valor_data ?? null,
        valor_numero: payload.valor_numero ?? null,
        valor_booleano: payload.valor_booleano ?? null,
        valor_jsonb: payload.valor_jsonb ?? {},
        origem: payload.origem ?? "manual",
        revisado: payload.revisado ?? false,
        observacao: payload.observacao ?? null
      },
      { onConflict: "prestacao_contas_id,campo_modelo_id" }
    )
    .select("*")
    .single();

  if (error) {
    logarErro("modelos/modelo-01/valores/route.ts", error);
    return NextResponse.json({ message: MENSAGEM_ERRO_GENERICA }, { status: 500 });
  }

  return NextResponse.json({ valor: data });
}
