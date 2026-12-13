import { getCloudflareContext } from "@opennextjs/cloudflare";

const origemPiloto = "http://supabase-piloto.internal";
const chamadasPiloto: Record<string, readonly string[]> = {
  "/auth/v1/token": ["POST"],
  "/auth/v1/user": ["GET"],
  "/auth/v1/logout": ["POST"],
  "/auth/v1/.well-known/jwks.json": ["GET"],
  "/rest/v1/conta_membro": ["GET"],
  "/rest/v1/carteira_piloto": ["GET"],
  "/rest/v1/rascunho_rol_piloto": ["GET", "POST", "PATCH"]
};

type BindingsPiloto = {
  SUPABASE_PILOTO?: { fetch(request: Request): Promise<Response> };
};

export function urlSupabaseServidor() {
  return process.env.SUPABASE_PILOTO_VPC === "true" ? origemPiloto : process.env.NEXT_PUBLIC_SUPABASE_URL;
}

export function configSessaoSupabase() {
  const url = urlSupabaseServidor();
  const key = process.env.SUPABASE_PILOTO_VPC === "true"
    ? process.env.SUPABASE_PILOTO_ANON_KEY
    : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? { url, key, fetch: fetchSupabaseServidor() } : null;
}

export function fetchSupabaseServidor(): typeof fetch | undefined {
  if (process.env.SUPABASE_PILOTO_VPC !== "true") return undefined;

  return async (input, init) => {
    const request = new Request(input, { ...init, redirect: "manual", cache: "no-store" });
    const destino = new URL(request.url);
    if (destino.origin !== origemPiloto || !chamadasPiloto[destino.pathname]?.includes(request.method)) {
      throw new Error("Operação fora do Supabase do piloto.");
    }
    const { env } = await getCloudflareContext({ async: true });
    const supabase = (env as BindingsPiloto).SUPABASE_PILOTO;
    if (!supabase) throw new Error("Conexão privada do piloto indisponível.");
    const response = await supabase.fetch(request);
    if (response.status >= 300 && response.status < 400) {
      throw new Error("Redirecionamento inesperado do Supabase do piloto.");
    }
    return response;
  };
}
