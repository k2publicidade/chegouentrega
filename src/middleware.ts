import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";

// Initialize Prisma Client for middleware
const prisma = new PrismaClient();

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  // 1. Redirect unauthenticated users
  if (
    !user &&
    (path.startsWith("/admin") || path.startsWith("/resident")) &&
    !path.includes("/login") &&
    !path.includes("/register") &&
    !path.includes("/forgot-password") &&
    !path.includes("/reset-password")
  ) {
    const loginPath = path.startsWith("/admin")
      ? "/admin/login"
      : "/resident/login";
    return NextResponse.redirect(new URL(loginPath, request.url));
  }

  // 2. If authenticated, determine role and tenant from DB using Prisma
  if (user) {
    // Check if accessing protected routes
    const isAdminRoute = path.startsWith("/admin");
    const isResidentRoute = path.startsWith("/resident");

    if (isAdminRoute || isResidentRoute) {
      try {
        // Try to find admin using Prisma
        const admin = await prisma.administrator.findUnique({
          where: { authUserId: user.id },
          select: {
            id: true,
            condominiumId: true,
            active: true,
          },
        });

        if (admin) {
          if (!admin.active) {
            // Inactive admin
            return NextResponse.redirect(new URL("/admin/login?error=inactive", request.url));
          }

          // REDIRECTION LOGIC: If admin is logged in and visits home or any login page, send to /admin
          const isAtWrongEntry = path === "/" || path === "/admin/login" || path === "/resident/login";
          if (isAtWrongEntry) {
            return NextResponse.redirect(new URL("/admin", request.url));
          }

          // It is an admin
          if (isResidentRoute && !path.startsWith("/resident/login")) {
            // Admin trying to access resident route?
            // Redirects to admin dashboard
            return NextResponse.redirect(new URL("/admin", request.url));
          }

          // Pass headers
          response.headers.set("x-condominium-id", admin.condominiumId);
          response.headers.set("x-user-id", admin.id);
          response.headers.set("x-user-role", "ADMIN");
          return response;
        }

        // Try to find resident using Prisma
        const resident = await prisma.resident.findUnique({
          where: { authUserId: user.id },
          select: {
            id: true,
            apartmentId: true,
            active: true,
            apartment: {
              select: {
                condominiumId: true,
              },
            },
          },
        });

        if (resident) {
          if (!resident.active) {
            return NextResponse.redirect(new URL("/resident/login?error=inactive", request.url));
          }

          // REDIRECTION LOGIC: If resident is logged in and visits home or any login page, send to /resident
          const isAtWrongEntry = path === "/" || path === "/admin/login" || path === "/resident/login";
          if (isAtWrongEntry) {
            return NextResponse.redirect(new URL("/resident", request.url));
          }

          // It is a resident
          if (isAdminRoute && !path.startsWith("/admin/login")) {
            return NextResponse.redirect(new URL("/resident", request.url));
          }

          // Pass headers
          response.headers.set("x-condominium-id", resident.apartment.condominiumId);
          response.headers.set("x-apartment-id", resident.apartmentId);
          response.headers.set("x-user-id", resident.id);
          response.headers.set("x-user-role", "RESIDENT");
          return response;
        }

        // User exists in Auth but not in our tables
        if (!path.includes("/login") && !path.includes("/register") && path !== "/" && !path.startsWith("/admin") && !path.startsWith("/resident")) {
          return NextResponse.redirect(new URL("/admin/login?error=no_profile", request.url));
        }
      } catch (error) {
        console.error("Middleware database error:", error);
        // On database error, allow the request to proceed but log the error
        // This prevents the entire app from breaking if DB is temporarily unavailable
      }
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
