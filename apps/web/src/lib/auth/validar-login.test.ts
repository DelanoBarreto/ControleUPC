import { describe, expect, it } from "vitest";
import { validarLogin } from "./validar-login";

describe("validação do login", () => {
  it("pede o e-mail quando está vazio ou só com espaços", () => {
    expect(validarLogin("", "x", false)).toBe("Informe o e-mail.");
    expect(validarLogin("   ", "x", false)).toBe("Informe o e-mail.");
  });

  it("pede e-mail válido quando o formato está errado", () => {
    expect(validarLogin("nome", "x", false)).toMatch(/e-mail válido/);
  });

  it("pede a senha quando vazia, exceto no ambiente de teste", () => {
    expect(validarLogin("a@b.co", "", false)).toBe("Informe a senha.");
    expect(validarLogin("a@b.co", "", true)).toBe("");
  });

  it("aceita e-mail e senha preenchidos", () => {
    expect(validarLogin(" a@b.co ", "x", false)).toBe("");
  });
});
