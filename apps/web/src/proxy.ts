import { NextResponse, type NextRequest } from "next/server";
import { rotaLegadaDesligada } from "@/lib/legado";
import { updateSupabaseSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  if (rotaLegadaDesligada(request.nextUrl.pathname)) return new NextResponse("Não encontrado", { status: 404 });
  return updateSupabaseSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]
};
