import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EditorRol } from "./Modelo01Preview";

const contexto = { municipio: "Horizonte de Teste", exercicio: "2026", upc: "0501" } as never;
const inicial = {
  revisado: false,
  responsaveis: [{ id: "r1", nome: "Pessoa Fictícia", funcao: "Dirigente máximo", inicio: "2026-01-01", fim: "2026-12-31", ato: "", origem: "manual" }]
} as never;

describe("Modelo 01 em modo consulta", () => {
  it("mostra o rascunho sem nenhuma ação de edição", () => {
    const html = renderToStaticMarkup(createElement(EditorRol, { contexto, inicial, gravar: async () => undefined, somenteLeitura: true }));
    expect(html).toContain("Pessoa Fictícia");
    expect(html).toContain("Modo consulta");
    expect(html).not.toContain("Adicionar responsável");
    expect(html).not.toContain("Editar Pessoa Fictícia");
    expect(html).not.toContain("Marcar como revisado");
  });

  it("quem edita continua vendo as ações", () => {
    const html = renderToStaticMarkup(createElement(EditorRol, { contexto, inicial, gravar: async () => undefined }));
    expect(html).toContain("Adicionar responsável");
    expect(html).toContain("Editar Pessoa Fictícia");
    expect(html).toContain("Marcar como revisado");
    expect(html).not.toContain("Modo consulta");
  });
});
