import { describe, expect, it } from "vitest";
import { z } from "zod";
import { parseJsonBody } from "./parse-json";

const schema = z.object({ nome: z.string() });
const pedido = (corpo: string) => new Request("http://teste.local", { method: "POST", body: corpo });

describe("parseJsonBody", () => {
  it("devolve os dados quando o corpo é válido", async () => {
    const resultado = await parseJsonBody(pedido('{"nome":"Ana"}'), schema);
    expect(resultado.data).toEqual({ nome: "Ana" });
    expect(resultado.response).toBeNull();
  });

  it("responde 400 quando o JSON é inválido", async () => {
    const resultado = await parseJsonBody(pedido("{"), schema);
    expect(resultado.response?.status).toBe(400);
  });

  it("responde 400 quando os dados não batem com o formato", async () => {
    const resultado = await parseJsonBody(pedido('{"nome":1}'), schema);
    expect(resultado.response?.status).toBe(400);
  });
});
