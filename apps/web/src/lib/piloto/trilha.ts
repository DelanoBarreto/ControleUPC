export type Passo = { rotulo: string; query?: Record<string, string> };

type Contexto = {
  conta?: string; contaNome?: string;
  municipio?: string; municipioNome?: string;
  exercicio?: string;
  upc?: string; upcRotulo?: string;
  modelo?: "01";
};

/** Caminho da página: do início até o passo atual (o último, sem link). */
export function montarTrilha(c: Contexto): Passo[] {
  const passos: Passo[] = [{ rotulo: "Contas", query: {} }];
  if (!c.conta || !c.contaNome) return [{ rotulo: "Contas" }];
  const query: Record<string, string> = { conta: c.conta };
  passos.push({ rotulo: c.contaNome, query: { ...query } });
  if (c.municipio && c.municipioNome) {
    query.municipio = c.municipio;
    passos.push({ rotulo: c.municipioNome, query: { ...query } });
  }
  if (c.exercicio) {
    query.exercicio = c.exercicio;
    passos.push({ rotulo: c.exercicio, query: { ...query } });
  }
  if (c.upc && c.upcRotulo) {
    query.upc = c.upc;
    passos.push({ rotulo: c.upcRotulo, query: { ...query } });
  }
  if (c.modelo) {
    query.modelo = c.modelo;
    passos.push({ rotulo: "Modelo 01", query: { ...query } });
  }
  const ultimo = passos[passos.length - 1];
  delete ultimo.query;
  return passos;
}
