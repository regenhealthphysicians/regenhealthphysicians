import { NextRequest, NextResponse } from "next/server";
import { FUNNEL_ORIGIN, shouldProxyImageOptimizer } from "@/lib/funnel-proxy";
import { INDEXABLE_HOSTS, isNoindexPath } from "@/lib/site";
import {
  ATTRIBUTION_COOKIE,
  ATTRIBUTION_TTL_DAYS,
  cleanLandingPath,
  cleanLandingUrl,
  cleanReferrer,
  hasCampaignParams,
  paramsFromSearch,
  sanitizeAttribution,
} from "@/lib/lp/attribution";

/**
 * Funnel pages keep unprefixed /_next URLs. Main-site assets are prefixed with /_site
 * and are rewritten in next.config to this deployment, so they never hit this middleware.
 *
 * Also enforces host-based robots tags and the rhpny.com homepage 301 so indexing
 * and backlink equity do not depend on a production-only build env flag.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/_next/image") {
    const url = request.nextUrl.searchParams.get("url") || "";
    if (!shouldProxyImageOptimizer(url)) return NextResponse.next();
    return NextResponse.rewrite(new URL(pathname + search, FUNNEL_ORIGIN));
  }

  if (pathname.startsWith("/_next/")) {
    return NextResponse.rewrite(new URL(pathname + search, FUNNEL_ORIGIN));
  }

  const hostname = (request.headers.get("host") || "").split(":")[0].toLowerCase();

  if ((hostname === "rhpny.com" || hostname === "www.rhpny.com") && (pathname === "/" || pathname === "")) {
    return NextResponse.redirect("https://regenhealthny.com/", 301);
  }

  const response = NextResponse.next();
  if (isNoindexPath(pathname) || !INDEXABLE_HOSTS.has(hostname)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  } else {
    response.headers.set("X-Robots-Tag", "index, follow");
  }
  // /joint now renders here instead of on the funnel, so set the same first-party rh_attr cookie the funnel's proxy.ts
  // sets when a request arrives with campaign parameters (only campaign params, landing path/URL, referrer origin).
  if (pathname === "/joint" || pathname === "/private-consult") {
    const fresh = paramsFromSearch(request.nextUrl.searchParams);
    if (hasCampaignParams(fresh)) {
      const proto = request.headers.get("x-forwarded-proto") || "https";
      const attribution = sanitizeAttribution({
        ...fresh,
        landing_page: cleanLandingPath(pathname),
        landing_url: cleanLandingUrl(proto + "://" + hostname + pathname + search),
        referrer: cleanReferrer(request.headers.get("referer")),
      });
      response.cookies.set({
        name: ATTRIBUTION_COOKIE,
        value: JSON.stringify(attribution),
        maxAge: ATTRIBUTION_TTL_DAYS * 86400,
        path: "/",
        sameSite: "lax",
        secure: proto === "https",
        httpOnly: true,
      });
    }
  }
  return response;
}

export const config = {
  matcher: [
    "/_next/static/:path*",
    "/_next/image",
    "/_next/data/:path*",
    "/((?!_site/|_next/static|_next/image|favicon.ico|icons/|images/|blog-images/).*)",
  ],
};
