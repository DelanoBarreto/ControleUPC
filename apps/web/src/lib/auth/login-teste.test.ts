import { describe, expect, it } from "vitest";
import { loginTesteAtivo, resolverSenha } from "./login-teste";

const teste = { LOGIN_TESTE_EMAIL: "dev@exemplo.test", LOGIN_TESTE_SENHA: "interna" };

describe("login de teste", () => {
  it("fica desligado sem os dois segredos (produção)", () => {
    expect(loginTesteAtivo({})).toBe(false);
    expect(loginTesteAtivo({ LOGIN_TESTE_EMAIL: "dev@exemplo.test" })).toBe(false);
    expect(loginTesteAtivo({ LOGIN_TESTE_SENHA: "interna" })).toBe(false);
  });

  it("senha digitada é sempre respeitada", () => {
    expect(resolverSenha("qualquer@x.com", "digitada", teste)).toBe("digitada");
    expect(resolverSenha("qualquer@x.com", "digitada", {})).toBe("digitada");
  });

  it("senha em branco usa a interna só para o e-mail de teste", () => {
    expect(resolverSenha("dev@exemplo.test", "", teste)).toBe("interna");
    expect(resolverSenha(" DEV@exemplo.test ", "", teste)).toBe("interna");
  });

  it("senha em branco continua recusada para outro e-mail ou sem segredos", () => {
    expect(resolverSenha("outro@exemplo.test", "", teste)).toBeNull();
    expect(resolverSenha("dev@exemplo.test", "", {})).toBeNull();
  });
});
