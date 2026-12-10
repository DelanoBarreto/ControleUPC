import type { ArquivoDetectadoImportacao, LoteImportacaoSaida } from "@controle-upc/shared";
import { ARQUIVOS_SIM_ESPERADOS, detectarCompetencia, detectarLayout } from "@controle-upc/shared";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser, getMunicipalityAccessByCode } from "@/lib/auth/server";
import { parseJsonBody } from "@/lib/api/parse-json";

const analyzeSchema = z.object({
  codigo_municipio: z.string().trim().min(1).max(20),
  exercicio: z.number().int().min(2000).max(2100),
  arquivos: z.array(z.object({
    nome_arquivo: z.string().trim().min(1).max(255),
    tamanho_bytes: z.number().int().nonnegative().optional()
  })).min(1).max(1000)
});

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ message: "Autenticação obrigatória." }, { status: 401 });
  }

  const parsed = await parseJsonBody(request, analyzeSchema);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  if (!(await getMunicipalityAccessByCode(user.id, body.codigo_municipio))) {
    return NextResponse.json({ message: "Acesso ao municipio nao autorizado." }, { status: 404 });
  }

  const arquivos_detectados: ArquivoDetectadoImportacao[] = body.arquivos.map((arquivo) => ({
    nome_arquivo: arquivo.nome_arquivo,
    layout_codigo: detectarLayout(arquivo.nome_arquivo),
    competencia: detectarCompetencia(arquivo.nome_arquivo)
  }));

  const response: LoteImportacaoSaida = {
    codigo_municipio: body.codigo_municipio,
    exercicio: body.exercicio,
    total_arquivos: body.arquivos.length,
    arquivos_detectados
  };

  return NextResponse.json(response);
}

export async function GET() {
  if (!(await getAuthenticatedUser())) {
    return NextResponse.json({ message: "Autenticação obrigatória." }, { status: 401 });
  }

  return NextResponse.json({ arquivos_esperados: ARQUIVOS_SIM_ESPERADOS });
}
