"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";

export type ContextoUpc = { municipio: string; exercicio: number; codigoUpc: string; unidade: string };

const responsavelSchema = z.object({
  id: z.string(),
  nome: z.string(),
  funcao: z.string(),
  inicio: z.string(),
  fim: z.string(),
  ato: z.string(),
  origem: z.enum(["manual", "sugestao"])
});

const rascunhoSchema = z.object({
  responsaveis: z.array(responsavelSchema),
  revisado: z.boolean()
});

export type Responsavel = z.infer<typeof responsavelSchema>;
export type RascunhoRol = z.infer<typeof rascunhoSchema>;

const eventoRascunho = "contasgov:previa-rascunho";

function chave(contexto: ContextoUpc) {
  return `contasgov:previa:modelo-01:${contexto.municipio}:${contexto.exercicio}:${contexto.codigoUpc}`;
}

function assinar(ouvinte: () => void) {
  window.addEventListener(eventoRascunho, ouvinte);
  window.addEventListener("storage", ouvinte);
  return () => {
    window.removeEventListener(eventoRascunho, ouvinte);
    window.removeEventListener("storage", ouvinte);
  };
}

export function useRascunhoRol(contexto: ContextoUpc) {
  const conteudo = useSyncExternalStore(assinar, () => {
    try {
      return window.localStorage.getItem(chave(contexto)) ?? "";
    } catch {
      return "";
    }
  }, () => null);

  if (conteudo === null) return { carregando: true, rascunho: null };
  try {
    const resultado = rascunhoSchema.safeParse(conteudo ? JSON.parse(conteudo) : null);
    return { carregando: false, rascunho: resultado.success ? resultado.data : null };
  } catch {
    return { carregando: false, rascunho: null };
  }
}

export function salvarRascunhoRol(contexto: ContextoUpc, rascunho: RascunhoRol) {
  window.localStorage.setItem(chave(contexto), JSON.stringify(rascunho));
  window.dispatchEvent(new Event(eventoRascunho));
}
