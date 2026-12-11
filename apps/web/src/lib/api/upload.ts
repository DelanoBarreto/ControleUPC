export const LIMITE_ANEXO_BYTES = 20 * 1024 * 1024;
export const LIMITE_ARQUIVO_IMPORTACAO_BYTES = 20 * 1024 * 1024;
export const LIMITE_LOTE_IMPORTACAO_BYTES = 100 * 1024 * 1024;

const ASSINATURAS: Record<string, number[][]> = {
  ".pdf": [[0x25, 0x50, 0x44, 0x46]],
  ".png": [[0x89, 0x50, 0x4e, 0x47]],
  ".jpg": [[0xff, 0xd8, 0xff]],
  ".jpeg": [[0xff, 0xd8, 0xff]],
  ".zip": [[0x50, 0x4b, 0x03, 0x04], [0x50, 0x4b, 0x05, 0x06]],
  ".docx": [[0x50, 0x4b, 0x03, 0x04]],
  ".xlsx": [[0x50, 0x4b, 0x03, 0x04]],
  ".doc": [[0xd0, 0xcf, 0x11, 0xe0]],
  ".xls": [[0xd0, 0xcf, 0x11, 0xe0]]
};

function extensaoDe(nome: string) {
  const posicao = nome.lastIndexOf(".");
  return posicao < 0 ? "" : nome.slice(posicao).toLowerCase();
}

function comeca(bytes: Uint8Array, assinatura: number[]) {
  return assinatura.every((valor, indice) => bytes[indice] === valor);
}

/** Confere o conteúdo real do arquivo contra a extensão (WebP exige RIFF....WEBP). */
export async function conteudoCombinaComExtensao(arquivo: File) {
  const extensao = extensaoDe(arquivo.name);
  const bytes = new Uint8Array(await arquivo.slice(0, 12).arrayBuffer());
  if (extensao === ".webp") {
    const texto = (inicio: number, fim: number) => String.fromCharCode(...bytes.slice(inicio, fim));
    return texto(0, 4) === "RIFF" && texto(8, 12) === "WEBP";
  }
  const assinaturas = ASSINATURAS[extensao];
  if (!assinaturas) return true;
  return assinaturas.some((assinatura) => comeca(bytes, assinatura));
}

export type ProblemaUpload = { status: 400 | 413; message: string };

export async function validarArquivo(arquivo: File, limiteBytes: number): Promise<ProblemaUpload | null> {
  if (arquivo.size === 0) return { status: 400, message: "O arquivo enviado está vazio." };
  if (arquivo.size > limiteBytes) {
    return { status: 413, message: `O arquivo excede o limite de ${Math.round(limiteBytes / 1024 / 1024)} MB.` };
  }
  if (!(await conteudoCombinaComExtensao(arquivo))) {
    return { status: 400, message: "O conteúdo do arquivo não corresponde ao formato informado." };
  }
  return null;
}
