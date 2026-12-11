import { describe, expect, it } from "vitest";
import { conteudoCombinaComExtensao, validarArquivo } from "./upload";

const arquivo = (nome: string, bytes: number[] | string, tamanho?: number) => {
  const conteudo = typeof bytes === "string" ? new TextEncoder().encode(bytes) : new Uint8Array(bytes);
  const f = new File([conteudo], nome);
  return tamanho === undefined ? f : Object.defineProperty(f, "size", { value: tamanho });
};

describe("conteudoCombinaComExtensao", () => {
  it("aceita PDF, PNG e Office com a assinatura correta", async () => {
    expect(await conteudoCombinaComExtensao(arquivo("a.pdf", "%PDF-1.7"))).toBe(true);
    expect(await conteudoCombinaComExtensao(arquivo("a.png", [0x89, 0x50, 0x4e, 0x47, 0x0d]))).toBe(true);
    expect(await conteudoCombinaComExtensao(arquivo("a.xlsx", [0x50, 0x4b, 0x03, 0x04, 0]))).toBe(true);
    expect(await conteudoCombinaComExtensao(arquivo("a.webp", "RIFF1234WEBPVP8 "))).toBe(true);
  });

  it("recusa executável renomeado", async () => {
    expect(await conteudoCombinaComExtensao(arquivo("a.pdf", "MZ\x90\x00"))).toBe(false);
    expect(await conteudoCombinaComExtensao(arquivo("a.jpg", "MZ\x90\x00"))).toBe(false);
    expect(await conteudoCombinaComExtensao(arquivo("a.webp", "RIFF1234WAVE"))).toBe(false);
  });

  it("não exige assinatura de formatos de texto", async () => {
    expect(await conteudoCombinaComExtensao(arquivo("UG202601.BAS", "linha;linha"))).toBe(true);
  });
});

describe("validarArquivo", () => {
  it("recusa arquivo vazio e acima do limite", async () => {
    expect((await validarArquivo(arquivo("a.pdf", ""), 100))?.status).toBe(400);
    expect((await validarArquivo(arquivo("a.pdf", "%PDF", 101), 100))?.status).toBe(413);
  });

  it("aceita arquivo válido dentro do limite", async () => {
    expect(await validarArquivo(arquivo("a.pdf", "%PDF-1.7"), 100)).toBeNull();
  });
});
