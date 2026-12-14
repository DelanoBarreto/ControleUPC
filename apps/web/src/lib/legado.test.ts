import { describe, expect, it } from "vitest";
import { rotaLegadaDesligada } from "./legado";

describe("rotas do modelo antigo", () => {
  it("ficam desligadas por padrão", () => {
    for (const rota of ["/modelos", "/modelos/modelo-01", "/api/modelos/templates", "/api/anexos/modelo-01"]) {
      expect(rotaLegadaDesligada(rota, false)).toBe(true);
    }
  });
  it("não atingem o piloto, o login nem rotas parecidas", () => {
    for (const rota of ["/", "/login", "/piloto", "/previa", "/api/health", "/modelos-novos", "/dashboard"]) {
      expect(rotaLegadaDesligada(rota, false)).toBe(false);
    }
  });
  it("religam com LEGADO_ATIVO", () => {
    expect(rotaLegadaDesligada("/modelos", true)).toBe(false);
  });
});
