import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createSupabaseSessionClient } from "@/lib/supabase/server";
import "./globals.css";
import { SessionBar } from "./SessionBar";

export const metadata: Metadata = {
  title: "Controle UPC",
  description: "Sistema de prestacao de contas de UPC conforme IN 01/2025."
};

export default async function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  let email = "";

  try {
    const supabase = await createSupabaseSessionClient();
    const { data } = await supabase.auth.getClaims();
    email = typeof data?.claims?.email === "string" ? data.claims.email : "";
  } catch {
    // A página pública continua renderizável quando o Supabase não está configurado.
  }

  return (
    <html lang="pt-BR">
      <body>
        {email ? <SessionBar email={email} /> : null}
        {children}
      </body>
    </html>
  );
}
