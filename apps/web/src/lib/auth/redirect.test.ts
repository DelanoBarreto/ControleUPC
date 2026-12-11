import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./redirect";

describe("safeRedirectPath", () => {
  it("aceita caminhos internos", () => {
    expect(safeRedirectPath("/piloto")).toBe("/piloto");
    expect(safeRedirectPath("/piloto?conta=1")).toBe("/piloto?conta=1");
  });

  it.each([undefined, "", "piloto", "//evil.com", "/\\evil.com", "https://evil.com", "/a b", "/a\nb"])(
    "recusa %j e volta ao painel",
    (valor) => {
      expect(safeRedirectPath(valor)).toBe("/dashboard");
    }
  );
});
