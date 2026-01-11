import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  // Skip middleware during build time
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return NextResponse.next();
  }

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
          cookiesToSet.forEach(({ name, value }) =>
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

  // Public paths that don't require authentication
  const isLoginPage = path === "/admin/login" || path === "/resident/login";
  const isRegisterPage = path.includes("/register");
  const isPasswordRecoveryPage =
    path === "/admin/forgot-password" ||
    path === "/admin/reset-password" ||
    path === "/admin/complete-registration" ||
    path === "/resident/forgot-code";
  const isPublicPage = path === "/" || isLoginPage || isRegisterPage || isPasswordRecoveryPage;

  // Protected admin routes (excluding login/register/password recovery)
  const isProtectedAdminRoute =
    path.startsWith("/admin") &&
    !path.includes("/login") &&
    !path.includes("/register") &&
    !path.includes("/checkout/success") &&
    !isPasswordRecoveryPage;

  // Protected resident routes (excluding login, register, and forgot-code)
  const isProtectedResidentRoute =
    path.startsWith("/resident") &&
    !path.includes("/login") &&
    !path.includes("/register") &&
    !path.includes("/forgot-code");

  // Protected master routes (excluding login)
  const isProtectedMasterRoute =
    path.startsWith("/master") &&
    !path.includes("/login");

  // 1. Redirect unauthenticated users trying to access protected routes
  if (isProtectedAdminRoute && !user) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  if (isProtectedMasterRoute && !user) {
    return NextResponse.redirect(new URL("/master/login", request.url));
  }

  // Residents use a custom cookie session properly, verify it exists
  const hasResidentSession = request.cookies.has('resident_session');
  if (isProtectedResidentRoute && !hasResidentSession) { // Residents don't use Supabase Auth for this flow currently
    return NextResponse.redirect(new URL("/resident/login", request.url));
  }

  // 2. If user is authenticated, pass the auth user ID in headers
  // The actual role verification and redirection will happen in the layout/page
  if (user) {
    response.headers.set("x-auth-user-id", user.id);

    // NOTE: We do NOT redirect from login pages here anymore.
    // The login page component itself should handle redirection after successful login.
    // This prevents redirect loops when a user is authenticated but not registered as admin/resident.
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
