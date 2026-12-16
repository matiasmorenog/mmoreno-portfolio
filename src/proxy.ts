import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** The bare address opens the Spanish site for visitors whose browser prefers Spanish,
 *  and the English one for everyone else. */
function preferredLocale(request: NextRequest): "en" | "es" {
  const header = request.headers.get("accept-language") ?? "";
  const first = header.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("en") ? "en" : "es";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = `/${preferredLocale(request)}`;
    const response = NextResponse.rewrite(url);
    response.headers.set("Vary", "Accept-Language");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
