import { NextResponse, type NextRequest } from "next/server";
export function proxy(request: NextRequest) {
  if (/^\/(marketplace|sell(?:-|\/|$)|chats|pickup)(?:.*)$/.test(request.nextUrl.pathname))
    return new NextResponse("This service has been retired.", {
      status: 410,
      headers: { "X-Robots-Tag": "noindex" },
    });
  return NextResponse.next();
}
export const config = { matcher: ["/:path*"] };
