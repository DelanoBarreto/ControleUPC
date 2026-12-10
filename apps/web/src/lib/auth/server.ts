import { createSupabaseSessionClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export const MUNICIPALITY_WRITE_PROFILES = ["admin", "operador"] as const;

export async function getAuthenticatedUser() {
  const supabase = await createSupabaseSessionClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (error || typeof userId !== "string" || userId.length === 0) return null;

  return {
    id: userId,
    email: typeof data?.claims?.email === "string" ? data.claims.email : null
  };
}

export async function getMunicipalityAccess(
  userId: string,
  municipioId: string,
  allowedProfiles?: readonly string[]
) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .schema("controle_upc")
    .from("usuario_municipio")
    .select("perfil")
    .eq("user_id", userId)
    .eq("municipio_id", municipioId)
    .eq("ativo", true)
    .maybeSingle();

  if (error || !data || (allowedProfiles && !allowedProfiles.includes(data.perfil))) return null;
  return { municipioId, perfil: data.perfil };
}

export async function getMunicipalityAccessByCode(
  userId: string,
  codigoMunicipio: string,
  allowedProfiles?: readonly string[]
) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .schema("controle_upc")
    .from("municipio")
    .select("id")
    .eq("codigo_municipio", codigoMunicipio.trim())
    .maybeSingle();

  if (error || !data) return null;
  return getMunicipalityAccess(userId, data.id, allowedProfiles);
}

export async function getPrestacaoAccess(
  userId: string,
  prestacaoContasId: string,
  allowedProfiles?: readonly string[]
) {
  const supabase = createSupabaseAdminClient();
  const { data: prestacao, error: prestacaoError } = await supabase
    .schema("controle_upc")
    .from("prestacao_contas")
    .select("upc_id")
    .eq("id", prestacaoContasId)
    .maybeSingle();

  if (prestacaoError || !prestacao) return null;

  const { data: upc, error: upcError } = await supabase
    .schema("controle_upc")
    .from("upc")
    .select("municipio_id")
    .eq("id", prestacao.upc_id)
    .maybeSingle();

  if (upcError || !upc) return null;
  return getMunicipalityAccess(userId, upc.municipio_id, allowedProfiles);
}

export async function getAccessibleMunicipalityIds(userId: string) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .schema("controle_upc")
    .from("usuario_municipio")
    .select("municipio_id")
    .eq("user_id", userId)
    .eq("ativo", true);

  if (error) return [];
  return [...new Set((data ?? []).map((membership) => membership.municipio_id))];
}
