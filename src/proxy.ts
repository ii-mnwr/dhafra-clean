import { NextResponse, type NextRequest } from "next/server";

// A torn QR scan can produce a broken %-escape; send it to the friendly "plot not recognised" page.
export function proxy(req: NextRequest) {
  try {
    decodeURIComponent(req.nextUrl.pathname);
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/p/unknown-plot-code", req.url));
  }
}

export const config = { matcher: "/p/:path*" };
