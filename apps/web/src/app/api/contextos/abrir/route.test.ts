import { beforeEach, describe, expect, it, vi } from "vitest";

const chamadas: { tabela: string; operacao: string }[] = [];

function tabelaFalsa(tabela: string) {
  const resposta = { data: { id: `${tabela}-1`, codigo_municipio: "2304400", nome: "Fortaleza" }, error: null };
  const cadeia: Record<string, unknown> = {};
  for (const operacao of ["select", "eq", "order", "limit"]) cadeia[operacao] = () => cadeia;
  for (const operacao of ["upsert", "insert", "update"]) {
    cadeia[operacao] = () => {
      chamadas.push({ tabela, operacao });
      return cadeia;
    };
  }
  cadeia.single = async () => resposta;
  cadeia.maybeSingle = async () => ({ data: tabela === "gestao" || tabela === "prestacao_contas" ? null : resposta.data, error: null });
  return cadeia;
}

vi.mock("@/lib/auth/server", () => ({
  MUNICIPALITY_WRITE_PROFILES: ["admin", "operador"],
  getAuthenticatedUser: async () => ({ id: "u1", email: null }),
  getMunicipalityAccessByCode: async () => ({ municipioId: "municipio-1", perfil: "admin" })
}));
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseAdminClient: () => ({ schema: () => ({ from: tabelaFalsa }) })
}));

import { POST } from "./route";

describe("POST /api/contextos/abrir", () => {
  beforeEach(() => {
    chamadas.length = 0;
  });

  it("não altera o município nem o nome dele", async () => {
    const corpo = {
      codigo_municipio: "2304400",
      nome_municipio: "Nome digitado por engano",
      exercicio: 2026,
      codigo_ug: "01",
      nome_ug: "Secretaria",
      nome_upc: "UPC Teste",
      cpf_gestor: "52998224725",
      nome_gestor: "Gestor Fictício",
      periodo_inicio: "2026-01-01"
    };
    const resposta = await POST(new Request("http://teste.local", { method: "POST", body: JSON.stringify(corpo) }));
    expect(resposta.status).toBe(200);
    expect(chamadas.filter((c) => c.tabela === "municipio")).toEqual([]);
    expect((await resposta.json()).municipio.nome).toBe("Fortaleza");
  });
});
