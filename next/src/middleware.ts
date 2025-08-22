import { NextRequest, NextResponse } from "next/server";

const publicPaths = [
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/api/auth",
  "/_error",
  "/auth/refresh",
  "/",
];

const authPaths = [
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("auth_tokens")?.value;
  const isAuthenticated = !!token;

  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }
  if (
    pathname.match(/\.(png|jpe?g|webp|gif|svg|ico|avif)$/i) ||
    pathname.startsWith("/images/")
  ) {
    return NextResponse.next();
  }

  if (isAuthenticated && authPaths.includes(pathname)) {
    return NextResponse.redirect(new URL("/projects", request.url));
  }

  if (
    !isAuthenticated &&
    !publicPaths.includes(pathname) &&
    !pathname.startsWith("/auth/")
  ) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete("auth_tokens");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
