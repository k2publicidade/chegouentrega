import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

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

  // 2. If authenticated, determine role and tenant from DB
  if (user) {
    // Check if accessing protected routes
    const isAdminRoute = path.startsWith("/admin");
    const isResidentRoute = path.startsWith("/resident");

    if (isAdminRoute || isResidentRoute) {
      // Try to find admin
      const { data: admin } = await supabase
        .from("administrators")
        .select("id, condominiumId, active")
        .eq("authUserId", user.id)
        .single();

      if (admin) {
        if (!admin.active) {
          // Inactive admin
          return NextResponse.redirect(new URL("/admin/login?error=inactive", request.url));
        }

        // It is an admin
        if (isResidentRoute && !path.startsWith("/resident/login")) {
          // Admin trying to access resident route? 
          // Ideally redirects to admin dashboard
          return NextResponse.redirect(new URL("/admin", request.url));
        }

        // Pass headers
        response.headers.set("x-condominium-id", admin.condominiumId);
        response.headers.set("x-user-id", admin.id); // The Administrator ID, not Auth ID
        response.headers.set("x-user-role", "ADMIN");
        return response;
      }

      // Try to find resident
      const { data: resident } = await supabase
        .from("residents")
        .select("id, apartmentId, apartment(condominiumId), active")
        .eq("authUserId", user.id)
        .single();

      if (resident) {
        if (!resident.active) {
          return NextResponse.redirect(new URL("/resident/login?error=inactive", request.url));
        }

        // It is a resident
        if (isAdminRoute && !path.startsWith("/admin/login")) {
          return NextResponse.redirect(new URL("/resident", request.url));
        }

        // Pass headers
        // Access nested condominiumId from apartment relation
        // Supabase returns nested data as: apartment: { condominiumId: ... }
        // Type assertion needed or safe access
        const apartment = resident.apartment as any;
        const condoId = apartment?.condominiumId;

        if (condoId) {
          response.headers.set("x-condominium-id", condoId);
        }
        response.headers.set("x-apartment-id", resident.apartmentId);
        response.headers.set("x-user-id", resident.id);
        response.headers.set("x-user-role", "RESIDENT");
        return response;
      }

      // User exists in Auth but not in our tables (or lookup failed)
      // Redirect to login or specialized error page
      // But avoid redirect loops if they are already ON login page
      if (!path.includes("/login")) {
        return NextResponse.redirect(new URL("/admin/login?error=no_profile", request.url));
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
