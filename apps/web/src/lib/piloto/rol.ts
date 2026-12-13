import { z } from "zod";

export const funcoesPiloto = ["Dirigente máximo", "Ordenador de despesas", "Contador responsável"] as const;

const responsavel = z.object({
  id: z.string().min(1).max(60),
  nome: z.string().trim().min(1).max(120),
  funcao: z.enum(funcoesPiloto),
  inicio: z.iso.date(),
  fim: z.iso.date(),
  ato: z.string().trim().max(100),
  origem: z.literal("manual")
}).refine((item) => item.inicio <= item.fim);

export const rascunhoPilotoSchema = z.object({
  responsaveis: z.array(responsavel).max(100),
  revisado: z.boolean()
}).refine((dados) =>
  (!dados.revisado || dados.responsaveis.length > 0) &&
  new Set(dados.responsaveis.map((pessoa) => pessoa.id)).size === dados.responsaveis.length
);

export const versaoRascunho = z.uuid().nullable();

export type RascunhoPiloto = z.infer<typeof rascunhoPilotoSchema>;
export type ConflitoRascunho = { rascunho: RascunhoPiloto; versao: string };
export type ResultadoGravacao = { versao: string } | { erro: string } | { conflito: ConflitoRascunho };

export function ehConflito(resultado: ResultadoGravacao): resultado is { conflito: ConflitoRascunho } {
  return "conflito" in resultado;
}
