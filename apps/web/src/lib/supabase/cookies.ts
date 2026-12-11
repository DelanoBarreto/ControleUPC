/** Cookie de sessão: sempre `Secure`, exceto no desenvolvimento local (http). */
export function opcoesCookieSessao() {
  return { httpOnly: true, secure: process.env.NODE_ENV !== "development" };
}
