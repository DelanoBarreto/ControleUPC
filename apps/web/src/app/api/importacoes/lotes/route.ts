import { NextResponse } from "next/server";
import { z } from "zod";
import { detectarCompetencia, detectarLayout } from "@controle-upc/shared";

import {
  getAuthenticatedUser,
  getMunicipalityAccessByCode,
  getPrestacaoAccess,
  MUNICIPALITY_WRITE_PROFILES
} from "@/lib/auth/server";
import { logarErro } from "@/lib/api/erros";
import { LIMITE_ARQUIVO_IMPORTACAO_BYTES, LIMITE_LOTE_IMPORTACAO_BYTES, validarArquivo } from "@/lib/api/upload";
import { parseJsonBody, parseJsonValue } from "@/lib/api/parse-json";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const IMPORTS_BUCKET = "sim-imports";
const ALLOWED_IMPORT_EXTENSIONS = new Set([
  ".zip",
  ".csv",
  ".bas",
  ".lco",
  ".cpf",
  ".txt",
  ".xls",
  ".xlsx",
  ".doc",
  ".docx"
]);
const arquivoDetectadoSchema = z.object({
  nome_arquivo: z.string().trim().min(1).max(255),
  layout_codigo: z.string().trim().max(80).nullable(),
  competencia: z.string().trim().max(40).nullable()
});
const loteSchema = z.object({
  codigo_municipio: z.string().trim().min(1).max(20),
  exercicio: z.number().int().min(2000).max(2100),
  prestacao_contas_id: z.uuid().optional(),
  arquivos_detectados: z.array(arquivoDetectadoSchema).min(1).max(1000)
});

function sanitizeFileName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function resolveUploadPath(file: File) {
  const relativePath = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
  const segments = relativePath
    .split("/")
    .filter(Boolean)
    .map((segment) => sanitizeFileName(segment))
    .filter((segment) => segment !== "." && segment !== "..");
  return segments.join("/") || sanitizeFileName(file.name);
}

function isAllowedImportFile(filename: string) {
  const normalized = filename.toLowerCase();
  return Array.from(ALLOWED_IMPORT_EXTENSIONS).some((extension) => normalized.endsWith(extension));
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ message: "Autenticação obrigatória." }, { status: 401 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  const supabase = createSupabaseAdminClient();

  let payload: z.infer<typeof loteSchema>;
  let files: File[] = [];
  let jobId: string | null = null;
  let isMultipart = false;

  if (contentType.includes("multipart/form-data")) {
    isMultipart = true;
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json({ message: "Formulário de importação inválido." }, { status: 400 });
    }

    let detectedRaw: unknown;
    try {
      detectedRaw = JSON.parse(String(formData.get("arquivos_detectados") ?? "[]"));
    } catch {
      return NextResponse.json({ message: "Lista de arquivos da importação inválida." }, { status: 400 });
    }
    const parsed = parseJsonValue(detectedRaw, z.array(arquivoDetectadoSchema).max(1000));
    if (parsed.response) {
      return NextResponse.json({ message: "Lista de arquivos da importação inválida." }, { status: 400 });
    }
    files = formData.getAll("files").filter((item): item is File => item instanceof File);

    const formPayload = {
      codigo_municipio: String(formData.get("codigo_municipio") ?? ""),
      exercicio: Number(formData.get("exercicio") ?? ""),
      prestacao_contas_id: String(formData.get("prestacao_contas_id") ?? "").trim() || undefined,
      arquivos_detectados: parsed.data
    };

    const validated = loteSchema.safeParse(formPayload);
    if (!validated.success) {
      return NextResponse.json({ message: "Dados recebidos inválidos." }, { status: 400 });
    }
    payload = validated.data;
  } else {
    const parsed = await parseJsonBody(request, loteSchema);
    if (parsed.response) return parsed.response;
    payload = parsed.data;
  }

  const membership = await getMunicipalityAccessByCode(
    user.id,
    payload.codigo_municipio,
    MUNICIPALITY_WRITE_PROFILES
  );
  if (!membership) {
    return NextResponse.json({ message: "Acesso ao municipio nao autorizado." }, { status: 404 });
  }

  if (isMultipart && files.length !== payload.arquivos_detectados.length) {
    return NextResponse.json({ message: "A lista de arquivos não corresponde aos arquivos enviados." }, { status: 400 });
  }
  if (files.length === 0) {
    return NextResponse.json({ message: "Envie ao menos um arquivo para criar o lote." }, { status: 400 });
  }

  if (files.length > 0) {
    if (files.some((file) => !isAllowedImportFile(file.name))) {
      return NextResponse.json({ message: "Formato de arquivo não permitido para importação SIM." }, { status: 400 });
    }

    if (files.reduce((total, file) => total + file.size, 0) > LIMITE_LOTE_IMPORTACAO_BYTES) {
      return NextResponse.json({ message: "O lote excede o limite de 100 MB." }, { status: 413 });
    }
    for (const file of files) {
      const problema = await validarArquivo(file, LIMITE_ARQUIVO_IMPORTACAO_BYTES);
      if (problema) {
        return NextResponse.json({ message: `${file.name}: ${problema.message}` }, { status: problema.status });
      }
    }

    const detectedNames = new Set(payload.arquivos_detectados.map((file) => file.nome_arquivo));
    if (files.some((file) => !detectedNames.has(file.name))) {
      return NextResponse.json({ message: "A lista de arquivos não corresponde aos arquivos enviados." }, { status: 400 });
    }
  }

  if (payload.prestacao_contas_id) {
    const access = await getPrestacaoAccess(
      user.id,
      payload.prestacao_contas_id,
      MUNICIPALITY_WRITE_PROFILES
    );
    if (!access || access.municipioId !== membership.municipioId) {
      return NextResponse.json({ message: "A prestação não pertence ao município autorizado." }, { status: 403 });
    }
  }

  const loteId = crypto.randomUUID();
  const storageBasePath = `sim-imports/${payload.codigo_municipio}/${payload.exercicio}/${loteId}`;
  const { data: municipio, error: municipioError } = await supabase
    .schema("controle_upc")
    .from("municipio")
    .select("id")
    .eq("id", membership.municipioId)
    .maybeSingle();

  if (municipioError || !municipio) {
    logarErro("Falha ao resolver municipio.", municipioError?.message ?? "Municipio nao localizado.");
    return NextResponse.json(
      { message: "Falha ao resolver municipio." },
      { status: 500 }
    );
  }

  const { data: exercicio, error: exercicioError } = await supabase
    .schema("controle_upc")
    .from("exercicio")
    .upsert(
      {
        ano: payload.exercicio
      },
      { onConflict: "ano" }
    )
    .select("id")
    .single();

  if (exercicioError || !exercicio) {
    logarErro("Falha ao resolver exercicio.", exercicioError?.message ?? "Exercicio nao localizado.");
    return NextResponse.json(
      { message: "Falha ao resolver exercicio." },
      { status: 500 }
    );
  }

  const { error: loteError } = await supabase.schema("controle_upc").from("importacao_lote").insert({
    id: loteId,
    municipio_id: municipio.id,
    exercicio_id: exercicio.id,
    status: "pendente",
    storage_base_path: storageBasePath,
    total_arquivos: payload.arquivos_detectados.length
  });

  if (loteError) {
    logarErro("Falha ao registrar lote de importacao.", loteError.message);
    return NextResponse.json(
      { message: "Falha ao registrar lote de importacao." },
      { status: 500 }
    );
  }

  const { data: job, error: jobError } = await supabase
    .schema("controle_upc")
    .from("job_processamento")
    .insert({
      tipo: "processar_lote_sim",
      status: "pending",
      payload: {
        lote_id: loteId,
        storage_base_path: storageBasePath,
        total_arquivos: payload.arquivos_detectados.length
      }
    })
    .select("id")
    .single();

  if (jobError || !job) {
    await supabase.schema("controle_upc").from("importacao_lote").update({
      status: "erro",
      total_erros: 1
    }).eq("id", loteId);
    logarErro("Falha ao registrar job de processamento.", jobError?.message ?? "Job nao localizado.");
    return NextResponse.json(
      { message: "Falha ao registrar job de processamento." },
      { status: 500 }
    );
  }
  jobId = job.id;

  if (files.length > 0) {
    for (const file of files) {
      const storagePath = `${storageBasePath}/original/${resolveUploadPath(file)}`;
      const uploadResult = await supabase.storage.from(IMPORTS_BUCKET).upload(storagePath, file, {
        contentType: file.type || "application/octet-stream",
        upsert: true
      });

      if (uploadResult.error) {
        await supabase.schema("controle_upc").from("importacao_lote").update({
          status: "erro",
          total_erros: 1
        }).eq("id", loteId);
        await supabase.schema("controle_upc").from("job_processamento").update({
          status: "failed",
          erro: uploadResult.error.message
        }).eq("id", jobId);
        logarErro("Falha ao enviar arquivo para o Storage.", uploadResult.error);
        return NextResponse.json(
          {
            message: "Falha ao enviar arquivo para o Storage.",
            arquivo: file.name
          },
          { status: 500 }
        );
      }

      const detected = {
        layout_codigo: detectarLayout(file.name),
        competencia: detectarCompetencia(file.name)
      };
      const { error: arquivoError } = await supabase.schema("controle_upc").from("importacao_arquivo").insert({
        lote_id: loteId,
        nome_original: file.name,
        storage_path: uploadResult.data.path,
        layout_codigo: detected?.layout_codigo ?? null,
        competencia: detected?.competencia ?? null,
        status: "pendente"
      });

      if (arquivoError) {
        await supabase.schema("controle_upc").from("importacao_lote").update({
          status: "erro",
          total_erros: 1
        }).eq("id", loteId);
        await supabase.schema("controle_upc").from("job_processamento").update({
          status: "failed",
          erro: arquivoError.message
        }).eq("id", jobId);
        logarErro("Falha ao registrar arquivo do lote.", arquivoError);
        return NextResponse.json(
          {
            message: "Falha ao registrar arquivo do lote.",
            arquivo: file.name
          },
          { status: 500 }
        );
      }
    }
  }

  return NextResponse.json({
    lote_id: loteId,
    job_id: jobId,
    municipio_id: municipio.id,
    exercicio_id: exercicio.id,
    prestacao_contas_id: payload.prestacao_contas_id ?? null,
    storage_base_path: storageBasePath
  });
}
