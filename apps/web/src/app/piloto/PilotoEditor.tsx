"use client";

import { useRef } from "react";
import { EditorRol } from "@/app/previa/Modelo01Preview";
import type { ContextoUpc, RascunhoRol } from "@/app/previa/modelo01-rascunho";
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
    versaoEmEdicao.current = resultado.versao;
  }

  return <EditorRol contexto={contexto} inicial={inicial} gravar={gravar} somenteLeitura={somenteLeitura} />;
}
