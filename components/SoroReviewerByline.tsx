"use client";

import { useEffect } from "react";
import { reviewerForPublished, type Reviewer } from "@/lib/soroReviewer";
import { soroArticleGraph } from "@/lib/soroSchema";

// Soro renders each article client-side into #soro-blog (no per-article HTML on our server).
// This adds, under the article title, the daily-rotating "Medically reviewed by ..." byline and
// swaps Soro's own BlogPosting JSON-LD for a MedicalWebPage (reviewedBy) + BlogPosting graph.
// The server also emits the same graph for /articles?post=<slug> (see app/articles/page.tsx).

const BYLINE_CLASS = "rh-reviewer";

function initials(name: string) {
  return name
    .replace(/^Dr\.\s+/, "")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function buildByline(r: Reviewer): HTMLElement {
  const wrap = document.createElement("aside");
  wrap.className = BYLINE_CLASS;
  wrap.setAttribute("data-reviewer", r.id);
  wrap.setAttribute("aria-label", "Medical review");

  const avatar = document.createElement("span");
  avatar.className = "rh-reviewer-avatar";
  const img = document.createElement("img");
  img.src = r.photo;
  img.alt = "";
  img.width = 48;
  img.height = 48;
  img.loading = "lazy";
  img.decoding = "async";
  img.addEventListener("error", () => {
    avatar.textContent = initials(r.name);
    avatar.classList.add("is-initials");
  });
  avatar.appendChild(img);

  const text = document.createElement("span");
  text.className = "rh-reviewer-text";

  const line = document.createElement("span");
  line.className = "rh-reviewer-line";
  line.appendChild(document.createTextNode("Medically reviewed by "));
  const link = document.createElement("a");
  link.href = r.bioHref;
  link.className = "rh-reviewer-name";
  link.textContent = r.name + ", " + r.credentials;
  line.appendChild(link);

  const role = document.createElement("span");
  role.className = "rh-reviewer-role";
  role.textContent = r.role;

  text.appendChild(line);
  text.appendChild(role);
  wrap.appendChild(avatar);
  wrap.appendChild(text);
  return wrap;
}

function ensureByline(root: HTMLElement) {
  const title = root.querySelector(".soro-blog-article-title");
  const time = root.querySelector<HTMLTimeElement>("time.soro-blog-article-date");
  const article = root.querySelector(".soro-blog-article");
  if (!title || !time || !article) return;
  const iso = time.getAttribute("datetime") || "";
  const reviewer = reviewerForPublished(iso);
  if (!reviewer) return;
  const existing = article.querySelector("." + BYLINE_CLASS);
  if (existing && existing.getAttribute("data-reviewer") === reviewer.id) return;
  existing?.remove();
  const header = title.closest("header") || title;
  header.insertAdjacentElement("afterend", buildByline(reviewer));
  // The server-rendered screen-reader copy is now redundant.
  document.querySelectorAll(".rh-reviewer-ssr").forEach((el) => el.setAttribute("aria-hidden", "true"));
}

function ensureSchema() {
  const script = document.getElementById("soro-blog-jsonld");
  if (!script || script.getAttribute("data-rh-reviewed") === "1") return;
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(script.textContent || "{}");
  } catch {
    return;
  }
  if (data["@type"] !== "BlogPosting" || typeof data.url !== "string" || typeof data.datePublished !== "string") return;
  let slug: string | null = null;
  try {
    slug = new URL(data.url).searchParams.get("post");
  } catch {
    return;
  }
  if (!slug) return;
  const graph = soroArticleGraph({
    slug,
    title: String(data.headline || ""),
    excerpt: typeof data.description === "string" ? data.description : undefined,
    isoDate: data.datePublished,
    image: typeof data.image === "string" ? data.image : undefined,
  });
  if (!graph) return;
  script.textContent = JSON.stringify(graph);
  script.setAttribute("data-rh-reviewed", "1");
}

export default function SoroReviewerByline() {
  useEffect(() => {
    const root = document.getElementById("soro-blog");
    if (!root) return;
    const run = () => {
      ensureByline(root);
      ensureSchema();
    };
    run();
    const bodyObserver = new MutationObserver(run);
    bodyObserver.observe(root, { childList: true, subtree: true });
    const headObserver = new MutationObserver(ensureSchema);
    headObserver.observe(document.head, { childList: true });
    return () => {
      bodyObserver.disconnect();
      headObserver.disconnect();
    };
  }, []);
  return null;
}
