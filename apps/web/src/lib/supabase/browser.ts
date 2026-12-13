import { createBrowserClient } from "@supabase/ssr";

export function createSupabaseBrowserClient() {
  // Next.js só incorpora ao código do navegador referências estáticas.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) throw new Error("Configuração pública do Supabase indisponível.");
  return createBrowserClient(url, chave);
}
