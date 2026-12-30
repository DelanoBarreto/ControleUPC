import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { opcoesCookieSessao } from "./cookies";
import { configSessaoSupabase } from "./config-servidor";

const PUBLIC_PATHS = new Set(["/", "/login", "/login/esqueci-senha", "/previa"]);
const AUTH_CACHE_HEADERS = ["cache-control", "expires", "pragma"] as const;

function responseWithSessionCookies(source: NextResponse, target: NextResponse) {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie);
  }

  for (const header of AUTH_CACHE_HEADERS) {
    const value = source.headers.get(header);
    if (value) target.headers.set(header, value);
  }

  return target;
}

export async function updateSupabaseSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isApiRoute = pathname === "/api" || pathname.startsWith("/api/");
  const isPublicPath = PUBLIC_PATHS.has(pathname);
  const config = configSessaoSupabase();

  if (!config) {
    if (isApiRoute) {
      return NextResponse.json({ message: "Autenticação indisponível." }, { status: 503 });
    }

    if (isPublicPath) return NextResponse.next({ request });

    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  let supabaseResponse = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.key, {
    global: { fetch: config.fetch },
    cookieOptions: opcoesCookieSessao(),
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => supabaseResponse.headers.set(name, value));
      }
    }
  });

  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims);

  if (isApiRoute && !isAuthenticated) {
    return responseWithSessionCookies(
      supabaseResponse,
      NextResponse.json({ message: "Autenticação obrigatória." }, { status: 401 })
    );
  }

  if (pathname === "/login" && isAuthenticated) {
    const pilotoUrl = request.nextUrl.clone();
    pilotoUrl.pathname = "/piloto";
    pilotoUrl.search = "";
    return responseWithSessionCookies(supabaseResponse, NextResponse.redirect(pilotoUrl));
  }

  if (!isAuthenticated && !isPublicPath) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return responseWithSessionCookies(supabaseResponse, NextResponse.redirect(loginUrl));
  }

  return supabaseResponse;
}
