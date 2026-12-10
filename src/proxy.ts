import { NextResponse, type NextRequest } from "next/server";

// The server's http → https redirect (CloudPanel nginx, `rewrite … $request_uri`) appends the query
// string twice: http://www…/?gclid=X arrives here as /?gclid=X?gclid=X. Google Ads reads gclid from
// the landing URL, so a garbled one breaks click tracking. Send such URLs once more to the clean
// address, each parameter kept once (its first value). Everything else passes straight through.
export function proxy(request: NextRequest) {
  const at = request.url.indexOf("?");
  if (at < 0) return NextResponse.next();
  // Next re-encodes the query: the second "?" arrives as %3F, and the "=" and "&" after it as %3D/%26
  const parts = request.url
    .slice(at + 1)
    .split(/\?|%3F/i)
    .map((p, i) => (i === 0 ? p : p.replace(/%3D/gi, "=").replace(/%26/gi, "&")));
  if (parts.length < 2) return NextResponse.next();
  // only a repeated query (same keys on both sides) is the nginx duplicate; a %3F inside a value is not
  const keys = (s: string) => [...new URLSearchParams(s).keys()];
  const first = new Set(keys(parts[0]));
  if (!parts.slice(1).some((p) => keys(p).some((k) => first.has(k)))) return NextResponse.next();

  const clean = new URLSearchParams();
  for (const part of parts) for (const [k, v] of new URLSearchParams(part)) if (!clean.has(k)) clean.set(k, v);

  // public address from nginx's headers (the app itself listens on an internal host)
  const proto = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
  const query = clean.toString();
  return NextResponse.redirect(`${proto}://${host}${request.nextUrl.pathname}${query ? `?${query}` : ""}`, 301);
}

// Pages only: never static files, images, 3D models, the API or metadata files.
export const config = {
  matcher: ["/((?!_next/|api/|models/|images/|videos/|decoders/|media/|favicon\\.ico|icon|apple-icon|opengraph-image|robots\\.txt|sitemap\\.xml|llms\\.txt).*)"],
};
