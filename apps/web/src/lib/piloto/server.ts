import { redirect } from "next/navigation";
import { createSupabaseSessionClient } from "@/lib/supabase/server";

export async function sessaoPiloto() {
  const supabase = await createSupabaseSessionClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || typeof data?.claims?.sub !== "string") return null;
  return { db: supabase.schema("controle_upc"), usuario: data.claims.sub };
}

export async function exigirSessaoPiloto() {
  const sessao = await sessaoPiloto();
  if (!sessao) redirect("/login?next=/piloto");
  return sessao;
}
