import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { configSessaoSupabase, fetchSupabaseServidor, urlSupabaseServidor } from "./config-servidor";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function createSupabaseAdminClient() {
  const url = urlSupabaseServidor() ?? requiredEnv("NEXT_PUBLIC_SUPABASE_URL");
  return createClient(
    url,
    process.env.SUPABASE_SECRET_KEY ?? requiredEnv("SUPABASE_SERVICE_ROLE_KEY"),
    {
      global: { fetch: fetchSupabaseServidor() },
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    }
  );
}

/**
 * Cliente por requisição: usa o usuário da sessão e a chave pública.
 * Não substitui a checagem de município/perfil nos handlers.
 */
export async function createSupabaseSessionClient() {
  const cookieStore = await cookies();
  const config = configSessaoSupabase();
  if (!config) throw new Error("Configuração do Supabase indisponível.");

  return createServerClient(
    config.url,
    config.key,
    {
      global: { fetch: config.fetch },
      cookieOptions: { httpOnly: true, secure: process.env.SUPABASE_PILOTO_VPC === "true" },
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Server Components não gravam cookies; o proxy atualiza a sessão.
          }
        }
      }
    }
  );
}

/** @deprecated Use createSupabaseAdminClient em código interno do servidor. */
export const createSupabaseServerClient = createSupabaseAdminClient;
