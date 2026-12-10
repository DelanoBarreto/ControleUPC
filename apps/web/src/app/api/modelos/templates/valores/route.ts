import { NextResponse } from "next/server";
import { z } from "zod";

import { getAuthenticatedUser, getPrestacaoAccess, MUNICIPALITY_WRITE_PROFILES } from "@/lib/auth/server";
import { parseJsonBody } from "@/lib/api/parse-json";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const valorSchema = z.object({
  prestacao_contas_id: z.uuid(),
  template_campo_id: z.uuid(),
  valor_texto: z.string().max(20_000).nullable().optional(),
  valor_data: z.iso.date().nullable().optional(),
  valor_numero: z.number().finite().nullable().optional(),
  valor_booleano: z.boolean().nullable().optional(),
  valor_jsonb: z.record(z.string(), z.unknown()).optional(),
  origem: z.enum(["manual", "sim_auto", "sim_parcial", "ajuste_controlado", "ocr_sugerido", "ocr_confirmado"]).optional(),
  revisado: z.boolean().optional(),
  observacao: z.string().max(4000).nullable().optional()
});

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

  const campoResult = await supabase
    .schema("controle_upc")
    .from("modelo_template_campo")
    .select("id, editavel, texto_oficial")
    .eq("id", payload.template_campo_id)
    .single();

  if (campoResult.error) {
    return NextResponse.json({ message: campoResult.error.message }, { status: 404 });
  }

  if (!campoResult.data.editavel || campoResult.data.texto_oficial) {
    return NextResponse.json(
      { message: "Campo oficial bloqueado para edicao direta." },
      { status: 403 }
    );
  }

  const { data, error } = await supabase
    .schema("controle_upc")
    .from("modelo_template_valor")
    .upsert(
      {
        prestacao_contas_id: payload.prestacao_contas_id,
        template_campo_id: payload.template_campo_id,
        valor_texto: payload.valor_texto ?? null,
        valor_data: payload.valor_data ?? null,
        valor_numero: payload.valor_numero ?? null,
        valor_booleano: payload.valor_booleano ?? null,
        valor_jsonb: payload.valor_jsonb ?? {},
        origem: payload.origem ?? "manual",
        revisado: payload.revisado ?? false,
        observacao: payload.observacao ?? null
      },
      { onConflict: "prestacao_contas_id,template_campo_id" }
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json({ valor: data });
}
