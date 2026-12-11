import { describe, expect, it } from "vitest";
import { formatarCnpj, formatarCpf, validarCnpj, validarCpf } from "@controle-upc/shared";

describe("validarCpf", () => {
  it.each(["52998224725", "529.982.247-25"])("aceita %s", (cpf) => expect(validarCpf(cpf)).toBe(true));
  it.each(["52998224726", "11111111111", "123", "529.982.247-2", "abcdefghijk", ""])("recusa %j", (cpf) =>
    expect(validarCpf(cpf)).toBe(false)
  );
});

describe("validarCnpj", () => {
  it.each(["11222333000181", "11.222.333/0001-81"])("aceita %s", (cnpj) => expect(validarCnpj(cnpj)).toBe(true));
  it.each(["11222333000182", "00000000000000", "123", ""])("recusa %j", (cnpj) => expect(validarCnpj(cnpj)).toBe(false));
});

describe("formatação", () => {
  it("aplica a máscara quando o tamanho confere", () => {
    expect(formatarCpf("52998224725")).toBe("529.982.247-25");
    expect(formatarCnpj("11222333000181")).toBe("11.222.333/0001-81");
  });
  it("devolve o texto original quando o tamanho não confere", () => {
    expect(formatarCpf("123")).toBe("123");
  });
});
