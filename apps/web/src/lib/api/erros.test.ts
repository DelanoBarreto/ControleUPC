import { afterEach, describe, expect, it, vi } from "vitest";
import { logarErro } from "./erros";

describe("logarErro", () => {
  afterEach(() => vi.restoreAllMocks());

  it("registra a mensagem de um erro", () => {
    const espiao = vi.spyOn(console, "error").mockImplementation(() => {});
    logarErro("teste", { message: "falha no banco" });
    expect(espiao).toHaveBeenCalledWith("[api] teste:", "falha no banco");
  });

  it("não quebra com valores sem mensagem", () => {
    const espiao = vi.spyOn(console, "error").mockImplementation(() => {});
    logarErro("teste", undefined);
    expect(espiao).toHaveBeenCalledWith("[api] teste:", "erro sem mensagem");
  });
});
