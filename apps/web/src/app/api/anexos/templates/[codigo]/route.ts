import { NextResponse } from "next/server";
import { z } from "zod";
import { logarErro, MENSAGEM_ERRO_GENERICA } from "@/lib/api/erros";
import { LIMITE_ANEXO_BYTES, validarArquivo } from "@/lib/api/upload";

import { getAuthenticatedUser, getPrestacaoAccess, MUNICIPALITY_WRITE_PROFILES } from "@/lib/auth/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const ATTACHMENTS_BUCKET = "anexos-upc";
const attachmentFormSchema = z.object({
  prestacao_contas_id: z.uuid(),
  template_campo_id: z.union([z.literal(""), z.uuid()]),
  escopo: z.enum(["modelo", "campo"])
}).superRefine((payload, context) => {
  if (payload.escopo === "campo" && !payload.template_campo_id) {
    context.addIssue({ code: "custom", path: ["template_campo_id"], message: "Campo obrigatório." });
  }
  if (payload.escopo === "modelo" && payload.template_campo_id) {
    context.addIssue({ code: "custom", path: ["template_campo_id"], message: "Campo não permitido neste escopo." });
  }
});
const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp"
]);

type RouteContext = {
  params: Promise<{
    codigo: string;
  }>;
};

function sanitizeFileName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function isAllowedAttachment(filename: string) {
  const lower = filename.toLowerCase();
  return Array.from(ALLOWED_EXTENSIONS).some((extension) => lower.endsWith(extension));
}

export async function GET(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ message: "Autenticação obrigatória." }, { status: 401 });
  }

  const { codigo } = await context.params;
  if (!/^[a-z0-9_]{1,64}$/.test(codigo)) {
    return NextResponse.json({ message: "Código de template inválido." }, { status: 400 });
  }
  const url = new URL(request.url);
  const prestacaoContasId = url.searchParams.get("prestacao_contas_id");

  if (!prestacaoContasId || !z.uuid().safeParse(prestacaoContasId).success) {
    return NextResponse.json({ message: "prestacao_contas_id inválido." }, { status: 400 });
  }
  if (!(await getPrestacaoAccess(user.id, prestacaoContasId))) {
    return NextResponse.json({ message: "Acesso a prestacao nao autorizado." }, { status: 404 });
  }

  const supabase = createSupabaseAdminClient();
  const templateResult = await supabase
    .schema("controle_upc")
    .from("modelo_template")
    .select("id")
    .eq("codigo", codigo)
    .eq("ativo", true)
    .order("schema_version", { ascending: false })
    .limit(1)
    .single();

  if (templateResult.error || !templateResult.data) {
    return NextResponse.json({ message: "Template nao encontrado." }, { status: 404 });
  }

  const { data, error } = await supabase
    .schema("controle_upc")
    .from("anexo_arquivo")
    .select(
      "id, prestacao_contas_id, modelo_id, campo_modelo_id, template_id, template_campo_id, escopo, nome_original, mime_type, storage_path_original, storage_path_pdf, status, created_at"
    )
    .eq("prestacao_contas_id", prestacaoContasId)
    .eq("template_id", templateResult.data.id)
    .order("created_at", { ascending: false });

  if (error) {
    logarErro("anexos/templates/[codigo]/route.ts", error);
    return NextResponse.json({ message: MENSAGEM_ERRO_GENERICA }, { status: 500 });
  }

  const anexos = await Promise.all(
    (data ?? []).map(async (anexo) => {
      const [originalResult, pdfResult] = await Promise.all([
        supabase.storage.from(ATTACHMENTS_BUCKET).createSignedUrl(anexo.storage_path_original, 3600),
        anexo.storage_path_pdf
          ? supabase.storage.from(ATTACHMENTS_BUCKET).createSignedUrl(anexo.storage_path_pdf, 3600)
          : Promise.resolve({ data: null, error: null })
      ]);

      return {
        ...anexo,
        signed_url_original: originalResult.data?.signedUrl ?? null,
        signed_url_pdf: pdfResult.data?.signedUrl ?? null
      };
    })
  );

  return NextResponse.json({ anexos });
}

export async function POST(request: Request, context: RouteContext) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ message: "Autenticação obrigatória." }, { status: 401 });
  }

  const { codigo } = await context.params;
  if (!/^[a-z0-9_]{1,64}$/.test(codigo)) {
    return NextResponse.json({ message: "Código de template inválido." }, { status: 400 });
  }
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ message: "Formulário de anexo inválido." }, { status: 400 });
  }
  const fields = attachmentFormSchema.safeParse({
    prestacao_contas_id: String(formData.get("prestacao_contas_id") ?? ""),
    template_campo_id: String(formData.get("template_campo_id") ?? ""),
    escopo: String(formData.get("escopo") ?? "modelo")
  });
  if (!fields.success) {
    return NextResponse.json({ message: "Dados do anexo inválidos." }, { status: 400 });
  }
  const { prestacao_contas_id: prestacaoContasId, template_campo_id: templateCampoId, escopo } = fields.data;
  const uploadedFiles = formData.getAll("file");
  if (uploadedFiles.length !== 1) {
    return NextResponse.json({ message: "Envie exatamente um arquivo por solicitação." }, { status: 400 });
  }
  const arquivo = uploadedFiles[0];

  if (!(await getPrestacaoAccess(user.id, prestacaoContasId, MUNICIPALITY_WRITE_PROFILES))) {
    return NextResponse.json({ message: "Acesso a prestacao nao autorizado." }, { status: 404 });
  }

  if (!(arquivo instanceof File)) {
    return NextResponse.json({ message: "Arquivo e obrigatorio." }, { status: 400 });
  }

  if (!isAllowedAttachment(arquivo.name)) {
    return NextResponse.json(
      {
        message: "Formato de arquivo nao permitido.",
        detail: "Use PDF, Word, Excel ou imagem."
      },
      { status: 400 }
    );
  }

  const problemaArquivo = await validarArquivo(arquivo, LIMITE_ANEXO_BYTES);
  if (problemaArquivo) {
    return NextResponse.json({ message: problemaArquivo.message }, { status: problemaArquivo.status });
  }

  const supabase = createSupabaseAdminClient();
  const templateResult = await supabase
    .schema("controle_upc")
    .from("modelo_template")
    .select("id")
    .eq("codigo", codigo)
    .eq("ativo", true)
    .order("schema_version", { ascending: false })
    .limit(1)
    .single();

  if (templateResult.error || !templateResult.data) {
    return NextResponse.json({ message: "Template nao encontrado." }, { status: 404 });
  }

  if (templateCampoId) {
    const fieldResult = await supabase
      .schema("controle_upc")
      .from("modelo_template_campo")
      .select("id, permite_anexo")
      .eq("id", templateCampoId)
      .eq("template_id", templateResult.data.id)
      .maybeSingle();
    if (fieldResult.error || !fieldResult.data || !fieldResult.data.permite_anexo) {
      return NextResponse.json({ message: "Campo não aceita anexos neste modelo." }, { status: 400 });
    }
  }

  const attachmentId = crypto.randomUUID();
  const safeName = sanitizeFileName(arquivo.name);
  const storagePath = `anexos-upc/${prestacaoContasId}/${codigo}/${attachmentId}/${safeName}`;
  const uploadResult = await supabase.storage.from(ATTACHMENTS_BUCKET).upload(storagePath, arquivo, {
    contentType: arquivo.type || "application/octet-stream",
    upsert: true
  });

  if (uploadResult.error) {
    logarErro("Falha ao enviar anexo para o Storage.", uploadResult.error.message);
    return NextResponse.json(
      { message: "Falha ao enviar anexo para o Storage." },
      { status: 500 }
    );
  }

  const { data, error } = await supabase
    .schema("controle_upc")
    .from("anexo_arquivo")
    .insert({
      id: attachmentId,
      prestacao_contas_id: prestacaoContasId,
      modelo_id: null,
      campo_modelo_id: null,
      template_id: templateResult.data.id,
      template_campo_id: templateCampoId || null,
      escopo,
      nome_original: arquivo.name,
      mime_type: arquivo.type || null,
      storage_path_original: uploadResult.data.path,
      storage_path_pdf: null,
      status: "enviado"
    })
    .select(
      "id, prestacao_contas_id, modelo_id, campo_modelo_id, template_id, template_campo_id, escopo, nome_original, mime_type, storage_path_original, storage_path_pdf, status, created_at"
    )
    .single();

  if (error || !data) {
    await supabase.storage.from(ATTACHMENTS_BUCKET).remove([uploadResult.data.path]);
    logarErro("Falha ao registrar anexo.", error?.message ?? "Anexo nao localizado.");
    return NextResponse.json(
      { message: "Falha ao registrar anexo." },
      { status: 500 }
    );
  }

  return NextResponse.json({ anexo: data });
}
