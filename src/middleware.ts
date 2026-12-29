import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE_NAME = "fitqora_access_token";

function resolveBackendBaseUrl(): string | null {
  const candidate = (
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");

  if (candidate.startsWith("http://") || candidate.startsWith("https://")) {
    return candidate;
  }

  if (process.env.NODE_ENV !== "production") {
    return "http://localhost:3001";
  }

  return null;
}

function redirectToAdminLogin(request: NextRequest): NextResponse {
  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return redirectToAdminLogin(request);
  }

  const backendBase = resolveBackendBaseUrl();
  if (!backendBase) {
    return redirectToAdminLogin(request);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${backendBase}/api/v1/auth/session`, {
      method: "GET",
      headers: {
        cookie: `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}`,
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return redirectToAdminLogin(request);
    }

    const data = (await response.json()) as {
      authenticated?: boolean;
      user?: { role?: string | null } | null;
    };

    if (!data?.authenticated || data?.user?.role !== "ADMIN") {
      return redirectToAdminLogin(request);
    }

    if (pathname === "/admin") {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }

    return NextResponse.next();
  } catch {
    return redirectToAdminLogin(request);
  } finally {
    clearTimeout(timeoutId);
  }
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
