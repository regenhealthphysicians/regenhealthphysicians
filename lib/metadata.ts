import type { Metadata } from "next";
import { ROUTE_BY_PATH } from "./routes";
import {
  OG_IMAGE_PATH,
  SITE_NAME,
  absoluteAsset,
  absoluteUrl,
  isNoindexPath,
} from "./site";

export function robotsMeta(path?: string): Metadata["robots"] {
  // Path-only. Host-level noindex for preview domains is set via X-Robots-Tag
  // and robots.txt, so a preview build aliased to the live host can still index.
  const block = path ? isNoindexPath(path) : false;
  if (block) {
    return {
      index: false,
      follow: false,
      nocache: true,
      googleBot: { index: false, follow: false, noimageindex: true, noarchive: true },
    };
  }
  // Large image previews and full snippets let Google (incl. AI Overviews) and Bing show and quote the page.
  return {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  };
}

export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}): Metadata {
  const url = absoluteUrl(opts.path);
  const image = absoluteAsset(opts.image || OG_IMAGE_PATH);
  const imageAlt = "Regen Health Physicians, a physician-led clinic at 575 Madison Avenue in New York City";
  return {
    title: { absolute: opts.title },
    description: opts.description,
    alternates: { canonical: url },
    robots: robotsMeta(opts.path),
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      siteName: SITE_NAME,
      locale: "en_US",
      type: opts.type || "website",
      images: [
        opts.image && opts.image.includes("/images/journal/")
          ? { url: image, width: 1280, height: 720, alt: imageAlt }
          : { url: image, width: 1200, height: 630, alt: imageAlt },
      ],
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
      ...(opts.modifiedTime ? { modifiedTime: opts.modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
      images: [image],
    },
  };
}

export function routeMetadata(path: string): Metadata {
  const route = ROUTE_BY_PATH[path];
  if (!route) return { robots: robotsMeta(path) };
  return pageMetadata({
    title: route.title,
    description: route.description,
    path,
  });
}
