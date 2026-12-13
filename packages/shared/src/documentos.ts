function soDigitos(valor: string) {
  return valor.replace(/\D/g, "");
}

function digito(base: number[], pesos: number[]) {
  const soma = base.reduce((total, numero, indice) => total + numero * pesos[indice]!, 0);
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function validarCpf(valor: string): boolean {
  if (!/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(valor.trim())) return false;
  const numeros = soDigitos(valor).split("").map(Number);
  if (new Set(numeros).size === 1) return false;
  const d1 = digito(numeros.slice(0, 9), [10, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = digito(numeros.slice(0, 10), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  return numeros[9] === d1 && numeros[10] === d2;
}

export function validarCnpj(valor: string): boolean {
  if (!/^(?:\d{14}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})$/.test(valor.trim())) return false;
  const numeros = soDigitos(valor).split("").map(Number);
  if (new Set(numeros).size === 1) return false;
  const d1 = digito(numeros.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = digito(numeros.slice(0, 13), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return numeros[12] === d1 && numeros[13] === d2;
}

export function formatarCpf(valor: string): string {
  const d = soDigitos(valor);
  return d.length === 11 ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}` : valor;
}

export function formatarCnpj(valor: string): string {
  const d = soDigitos(valor);
  return d.length === 14 ? `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}` : valor;
}
