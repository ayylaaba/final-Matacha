import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // Change from "token" to "access_token" to match your API
  const token = request.cookies.get("access_token");
  const { pathname } = request.nextUrl;

  console.log("Middleware - Token exists:", !!token);
  console.log("Middleware - Pathname:", pathname);

  // If user has token and tries to access login/register, redirect to home
  if (token && (pathname === "/login" || pathname === "/register" || pathname === "/")) {
    console.log("Middleware - Redirecting authenticated user from", pathname, "to /home");
    return NextResponse.redirect(new URL("/home", request.url));
  }

  // If user has no token and tries to access protected routes, redirect to login
  if (!token && (pathname === "/home" || pathname.startsWith("/home/"))) {
    console.log("Middleware - Redirecting unauthenticated user to /login");
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/register", "/home", "/home/:path*"],
};