import { describe, expect, it } from "vitest";
import { recuperacaoSenhaAtiva } from "./recuperacao-senha";

describe("recuperação de senha", () => {
  it("fica desligada por padrão", () => {
    expect(recuperacaoSenhaAtiva({})).toBe(false);
    expect(recuperacaoSenhaAtiva({ RECUPERACAO_SENHA: "" })).toBe(false);
    expect(recuperacaoSenhaAtiva({ RECUPERACAO_SENHA: "sim" })).toBe(false);
  });

  it("liga só com o valor combinado", () => {
    expect(recuperacaoSenhaAtiva({ RECUPERACAO_SENHA: " Ligada " })).toBe(true);
  });
});
