import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** The bare address always opens the default language (Spanish).
 *  English lives at /en, so links shared per job post carry their own language. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/es"; // keep in sync with DEFAULT_LOCALE in content/site.ts
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
