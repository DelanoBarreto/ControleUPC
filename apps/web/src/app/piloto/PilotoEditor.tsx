"use client";

import { useRef } from "react";
import { EditorRol } from "@/components/modelo01/Modelo01Preview";
import type { ContextoUpc, RascunhoRol } from "@/components/modelo01/modelo01-rascunho";
import { ehConflito } from "@/lib/piloto/rol";
import { guardarModelo01 } from "./actions";

export function PilotoEditor({ contexto, conta, upc, inicial, versao, somenteLeitura }: {
  contexto: ContextoUpc;
  conta: string;
  upc: string;
  inicial: RascunhoRol | null;
  versao: string | null;
  somenteLeitura: boolean;
}) {
  const versaoEmEdicao = useRef(versao);

  async function gravar(rascunho: RascunhoRol) {
    const resultado = await guardarModelo01({ conta, upc, versao: versaoEmEdicao.current, rascunho });
    if ("erro" in resultado) return resultado.erro;
    if (ehConflito(resultado)) {
      const { rascunho: atual, versao: versaoAtual } = resultado.conflito;
      return { conflito: { atual, adotar: () => { versaoEmEdicao.current = versaoAtual; } } };
    }
    versaoEmEdicao.current = resultado.versao;
  }

  return <EditorRol contexto={contexto} inicial={inicial} gravar={gravar} somenteLeitura={somenteLeitura} />;
}
