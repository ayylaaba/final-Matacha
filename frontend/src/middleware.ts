// // import { NextResponse } from "next/server";
// // import type { NextRequest } from "next/server";

// // export function middleware(request: NextRequest) {
// //   // Change from "token" to "access_token" to match your API
// //   const token = request.cookies.get("access_token");
// //   const { pathname } = request.nextUrl;

// //   console.log("Middleware - Token exists:", !!token);
// //   console.log("Middleware - Pathname:", pathname);

// //   // If user has token and tries to access login/register, redirect to home
// //   if (token && (pathname === "/login" || pathname === "/register" || pathname === "/")) {
// //     console.log("Middleware - Redirecting authenticated user from", pathname, "to /home");
// //     return NextResponse.redirect(new URL("/home", request.url));
// //   }

// //   // If user has no token and tries to access protected routes, redirect to login
// //   if (!token && (pathname === "/home" || pathname.startsWith("/home/"))) {
// //     console.log("Middleware - Redirecting unauthenticated user to /login");
// //     return NextResponse.redirect(new URL("/login", request.url));
// //   }

// //   return NextResponse.next();
// // }

// // export const config = {
// //   matcher: ["/login", "/register", "/home", "/home/:path*"],
// // };


import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("access_token")?.value;
  const { pathname } = request.nextUrl;

  console.log("Middleware - Token exists:", !!token);
  console.log("Middleware - Pathname:", pathname);

  // ✅ Public routes (NO AUTH REQUIRED)
  const publicRoutes = [
    "/login",
    "/register",
    "/oauth-success",
    "/edit", // IMPORTANT for onboarding flow
  ];

  // 🚫 If NOT logged in → block protected routes only
  const isProtectedRoute =
    pathname.startsWith("/home") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/settings");

  if (!token && isProtectedRoute) {
    console.log("Middleware - No token → redirect to /login");
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 🔁 If logged in → prevent going back to login/register
  if (token && (pathname === "/login" || pathname === "/register")) {
    console.log("Middleware - Auth user → redirect to /home");
    return NextResponse.redirect(new URL("/home", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/home/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/edit",
  ],
};