import { afterEach, describe, expect, it, vi } from "vitest";
import { opcoesCookieSessao } from "./cookies";

describe("opcoesCookieSessao", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each(["production", "test"])("usa Secure em %s", (ambiente) => {
    vi.stubEnv("NODE_ENV", ambiente);
    expect(opcoesCookieSessao()).toEqual({ httpOnly: true, secure: true });
  });

  it("libera Secure só no desenvolvimento local", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(opcoesCookieSessao()).toEqual({ httpOnly: true, secure: false });
  });
});
