import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const respostaDoBanco = vi.fn();

vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env: { SUPABASE_PILOTO: { fetch: respostaDoBanco } } })
}));

import { fetchSupabaseServidor } from "./config-servidor";

const origem = "http://supabase-piloto.internal";

describe("fetchSupabaseServidor", () => {
  beforeEach(() => {
    vi.stubEnv("SUPABASE_PILOTO_VPC", "true");
    respostaDoBanco.mockReset();
    respostaDoBanco.mockResolvedValue(new Response("{}", { status: 200 }));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("não interfere fora do modo piloto", () => {
    vi.stubEnv("SUPABASE_PILOTO_VPC", "false");
    expect(fetchSupabaseServidor()).toBeUndefined();
  });

  it("encaminha chamadas permitidas", async () => {
    const buscar = fetchSupabaseServidor()!;
    const resposta = await buscar(`${origem}/rest/v1/carteira_piloto`, { method: "GET" });
    expect(resposta.status).toBe(200);
    expect(respostaDoBanco).toHaveBeenCalledOnce();
  });

  it.each([
    [`${origem}/rest/v1/usuario_municipio`, "GET"],
    [`${origem}/rest/v1/carteira_piloto`, "DELETE"],
    [`${origem}/rest/v1/rascunho_rol_piloto`, "PUT"],
    [`${origem}/auth/v1/admin/users`, "GET"],
    ["http://outro-host.example/rest/v1/carteira_piloto", "GET"]
  ])("recusa %s com %s", async (url, metodo) => {
    const buscar = fetchSupabaseServidor()!;
    await expect(buscar(url, { method: metodo })).rejects.toThrow("Operação fora do Supabase do piloto.");
    expect(respostaDoBanco).not.toHaveBeenCalled();
  });

  it("recusa redirecionamento vindo do banco", async () => {
    respostaDoBanco.mockResolvedValue(new Response(null, { status: 302, headers: { location: "http://x" } }));
    const buscar = fetchSupabaseServidor()!;
    await expect(buscar(`${origem}/auth/v1/user`, { method: "GET" })).rejects.toThrow("Redirecionamento inesperado");
  });
});
