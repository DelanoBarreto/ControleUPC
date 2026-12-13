"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sessaoPiloto } from "@/lib/piloto/server";
import { rascunhoPilotoSchema, versaoRascunho, type ResultadoGravacao } from "@/lib/piloto/rol";

const entradaSchema = z.object({
  conta: z.uuid(),
  upc: z.uuid(),
  versao: versaoRascunho,
  rascunho: rascunhoPilotoSchema
});

export async function guardarModelo01(entrada: unknown): Promise<ResultadoGravacao> {
  const parse = entradaSchema.safeParse(entrada);
  if (!parse.success) return { erro: "Confira os dados dos responsáveis antes de salvar." };
  const sessao = await sessaoPiloto();
  if (!sessao) return { erro: "Sua sessão terminou. Entre novamente para salvar." };
  const { conta, upc, versao, rascunho } = parse.data;
  const { db, usuario } = sessao;
  const [membro, cobertura] = await Promise.all([
    db.from("conta_membro").select("perfil").eq("usuario_id", usuario).eq("conta_id", conta).maybeSingle(),
    db.from("carteira_piloto").select("exercicio").eq("conta_id", conta).eq("upc_id", upc).maybeSingle()
  ]);
  if (membro.error || cobertura.error) return { erro: "Não foi possível conferir o acesso. Tente novamente." };
  if (membro.data?.perfil !== "editor" || !cobertura.data) return { erro: "Esta conta não tem acesso de edição à UPC." };

  const exercicio = String(cobertura.data.exercicio);
  if (rascunho.responsaveis.some(({ inicio, fim }) =>
    inicio.slice(0, 4) !== exercicio || fim.slice(0, 4) !== exercicio
  )) {
    return { erro: "As datas devem pertencer ao exercício da UPC." };
  }

  const rascunhos = db.from("rascunho_rol_piloto");
  const valores = { responsaveis: rascunho.responsaveis, revisado: rascunho.revisado };
  const resultado = versao
    ? await rascunhos.update(valores).eq("conta_id", conta).eq("upc_id", upc).eq("versao", versao).select("versao").maybeSingle()
    : await rascunhos.insert({ conta_id: conta, upc_id: upc, ...valores }).select("versao").single();

  if (resultado.error?.code === "23505" || (!resultado.error && !resultado.data)) {
    // Outra sessão gravou primeiro: devolve a versão atual para o editor escolher o que fazer.
    const atual = await rascunhos.select("responsaveis, revisado, versao").eq("conta_id", conta).eq("upc_id", upc).maybeSingle();
    const lido = atual.data ? rascunhoPilotoSchema.safeParse(atual.data) : null;
    if (!atual.error && lido?.success && atual.data) return { conflito: { rascunho: lido.data, versao: atual.data.versao as string } };
    return { erro: "O rascunho mudou em outra sessão. Reabra o Modelo 01 antes de editar novamente." };
  }
  if (resultado.error || !resultado.data) return { erro: "Não foi possível salvar o rascunho. Tente novamente." };

  revalidatePath("/piloto");
  return { versao: resultado.data.versao as string };
}
