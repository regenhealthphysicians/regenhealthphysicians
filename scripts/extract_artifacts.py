#!/usr/bin/env python3
"""Clean Claude artboard HTML into page fragments for the Next.js preview."""
from __future__ import annotations

import json
import re
from copy import copy
from pathlib import Path

from bs4 import BeautifulSoup, NavigableString, Tag

REF = Path("/workspace/regen-os/site-redesign/reference")
OUT = Path("/workspace/regen-os/site-redesign/site/content/pages")
LOG = Path("/workspace/regen-os/site-redesign/site/content/confirm-log.json")

PHONE_DISPLAY = "(917) 905-9661"
PHONE_TEL = "tel:+19179059661"
HOURS = "Monday–Friday 10 AM–8 PM"

BLOB_MAP = {
    "394203442b68c79ef431c1d315a2f27b": "/images/photos/hero-runner.webp",
    "df23b4a5306f0b297c304221deaefe1f": "/images/photos/lifestyle-trail.webp",
    "f45f5867152f0802149303c6732d84f7": "/images/photos/lifestyle-ride.webp",
    "29fb528fea4ff3279321e1c26b7d1ffd": "/images/photos/lifestyle-trip.webp",
    "8dce2332c5c4c8e2d656b341389efb32": "/images/photos/science-cells.webp",
    # Do not invent patients or clinicians — use real clinic / lifestyle / physician photos.
    "5cc3b40ef38853ea79af0743456f5a57": "/images/clinic/madison-entrance.webp",
    "f292f85eb618623b8d28e84f26feeff5": "/images/clinic/madison-entrance.webp",
    "780d98a167bb1fa55f39a10f37e38d47": "/images/photos/lifestyle-trail.webp",
    "6a15e981b6b71f607c1732f080aaf291": "/images/photos/lifestyle-ride.webp",
    "a0483d9920a6c47d2ea39c576061c3ba": "/images/photos/texture-water.webp",
    "4f5f9e28a0e594d7926eaf8faba66c86": "/images/photos/hero-runner.webp",
    "b8c14a1b35e81ad421048f2d754697a6": "/images/photos/science-cells.webp",
}

ALT_OVERRIDE = {
    "5cc3b40ef38853ea79af0743456f5a57": "The Regen Health Physicians clinic at 575 Madison Avenue",
    "f292f85eb618623b8d28e84f26feeff5": "The Regen Health Physicians clinic at 575 Madison Avenue",
    "780d98a167bb1fa55f39a10f37e38d47": "Outdoor trail above a mountain valley",
    "6a15e981b6b71f607c1732f080aaf291": "Cyclists on a coastal road",
    "8dce2332c5c4c8e2d656b341389efb32": "Scientific visualization of cells (illustrative, not a practice photograph)",
    "a0483d9920a6c47d2ea39c576061c3ba": "Abstract water texture",
    "4f5f9e28a0e594d7926eaf8faba66c86": "Runner silhouetted against a sunset on a ridge",
    "b8c14a1b35e81ad421048f2d754697a6": "Scientific visualization of cells (illustrative, not a practice photograph)",
}

LINK_MAP = {
    "Main.dc.html": "/",
    "Book.dc.html": "/book",
    "Care-hair.dc.html": "/care/hair-restoration",
    "Care-joints.dc.html": "/care/joints-and-pain",
    "Care-longevity.dc.html": "/care/longevity",
    "Care-recovery.dc.html": "/care/recovery",
    "Care-sexual-health.dc.html": "/care/sexual-health",
    "Care-skin.dc.html": "/care/skin-and-aesthetics",
    "Condition-knee.dc.html": "/conditions/knee-arthritis",
    "Contact.dc.html": "/locations/new-york",
    "Evidence.dc.html": "/evidence-and-safety",
    "FAQ.dc.html": "/faq",
    "Learn.dc.html": "/learn",
    "Legal.dc.html": "/policies",
    "Article.dc.html": "/learn/stem-cells-vs-exosomes",
    "Memberships.dc.html": "/memberships",
    "Packages.dc.html": "/packages",
    "Physician-dhaliwal.dc.html": "/physician/ajit-dhaliwal",
    "Programs.dc.html": "/six-month-programs",
    "Reviews.dc.html": "/reviews",
    "Tx-exosomes.dc.html": "/treatments/exosomes",
    "Tx-muse.dc.html": "/treatments/20m-program",
    "Tx-peptides.dc.html": "/treatments/peptide-therapy",
    "Tx-prp.dc.html": "/treatments/prp",
    "Tx-stem-cell.dc.html": "/treatments/stem-cell-therapy",
    "About.dc.html": "/about",
}

KNOWN_REPLACEMENTS = [
    (re.compile(r"\[Confirm clinic hours\]", re.I), HOURS),
    (re.compile(r"\[Hours:\s*confirm\]", re.I), HOURS),
    (re.compile(r"\[Phone hours:\s*confirm\]", re.I), HOURS),
    (re.compile(r"\[confirm public address\]", re.I), ""),
    (re.compile(r"About\s*\[30\]\s*minutes,?\s*", re.I), ""),
]

CONFIRM_RE = re.compile(r"\[(?:[Cc]onfirm[^\]]*)\]")
PLACEHOLDER_REVIEW = re.compile(
    r"\[Verified Google review[^\]]*\]|\[First name, last initial\]|\[Month 2026\]",
    re.I,
)
HEADSHOT_RE = re.compile(r"Photo\s*·\s*(.+?)\s*headshot", re.I)
HEADSHOT_MAP = {
    "ajit dhaliwal": "/images/team/ajit-dhaliwal.webp",
    "dr. ajit dhaliwal": "/images/team/ajit-dhaliwal.webp",
    "dr. ravneet dhaliwal": "/images/team/ravneet-dhaliwal.webp",
    "ravneet dhaliwal": "/images/team/ravneet-dhaliwal.webp",
    "jhonelle gravesandy": "/images/team/jhonelle-gravesandy.webp",
    "irene kim": "/images/team/irene-kim.webp",
    "jay maly": "/images/team/jay-maly.webp",
    "rohit mahankali": "/images/team/rohit-mahankali.webp",
}

confirm_log: list[dict] = []

ATTR_STRIP = re.compile(r"^data-dc")


def find_root(soup: BeautifulSoup) -> Tag:
    for d in soup.find_all("div"):
        if "DM Sans" in (d.get("style") or ""):
            return d
    return soup.body


def rewrite_href(href: str) -> str:
    if not href:
        return href
    if href.startswith("tel:+1929") or href.startswith("tel:929"):
        return PHONE_TEL
    raw = href.strip()
    path, frag = raw, ""
    if "#" in raw:
        path, frag = raw.split("#", 1)
        frag = "#" + frag
    base = path.split("/")[-1] if path else path
    if base in LINK_MAP:
        dest = LINK_MAP[base]
        if frag == "#areas" and dest == "/":
            return "/#areas"
        if frag == "#gfe":
            return "/policies#gfe" if dest != "/policies" else dest + frag
        return dest + (frag if dest != "/" or frag == "#areas" else frag)
    if raw.lower() in {"sms terms", "/sms-terms"}:
        return "https://regenhealthny.com/sms-terms"
    return href


def apply_text_replacements(s: str) -> str:
    s = s.replace("(929) 577-3424", PHONE_DISPLAY)
    s = s.replace("929-577-3424", "917-905-9661")
    s = s.replace("929.577.3424", "917.905.9661")
    for rx, repl in KNOWN_REPLACEMENTS:
        s = rx.sub(repl, s)
    s = s.replace("REGEN HEALTHPHYSICIANS", "REGEN HEALTH PHYSICIANS")
    return s


def strip_attrs(tag: Tag) -> None:
    # drop editor attrs
    for attr in list(tag.attrs):
        if attr.startswith("data-dc") or attr in {"data-dc-tpl", "data-dc-editor-hover"}:
            del tag.attrs[attr]


def walk_rewrite(root: Tag, page: str) -> None:
    for tag in list(root.find_all(True)):
        strip_attrs(tag)
        if tag.name == "a" and tag.has_attr("href"):
            tag["href"] = rewrite_href(tag["href"])
        if tag.name == "img":
            src = tag.get("src") or ""
            m = re.search(r"/_blob/([a-f0-9]+)", src)
            if m:
                key = m.group(1)
                if key in BLOB_MAP:
                    tag["src"] = BLOB_MAP[key]
                if key in ALT_OVERRIDE:
                    tag["alt"] = ALT_OVERRIDE[key]
                elif not tag.get("alt"):
                    tag["alt"] = ""
            # headshot placeholders sometimes aren't imgs — handled below
        if tag.name == "svg":
            # keep logos and line fields
            pass

    # text nodes
    for node in list(root.descendants):
        if isinstance(node, NavigableString) and node.parent and node.parent.name not in {"script", "style"}:
            original = str(node)
            updated = apply_text_replacements(original)
            if updated != original:
                node.replace_with(updated)

    # Headshot text placeholders → real photos
    for node in list(root.find_all(string=HEADSHOT_RE)):
        m = HEADSHOT_RE.search(str(node))
        if not m:
            continue
        name = m.group(1).strip()
        src = HEADSHOT_MAP.get(name.lower())
        if not src:
            continue
        parent = node.parent
        img = root.new_tag("img", src=src, alt=name)
        img["style"] = "width:100%;height:100%;object-fit:cover;object-position:center top;"
        # replace the text node; if parent is a photo well, drop the label
        node.replace_with(img)

    hide_placeholders(root, page)


def is_placeholder_text(text: str) -> bool:
    t = text.strip()
    if not t:
        return False
    if PLACEHOLDER_REVIEW.search(t) and CONFIRM_RE.sub("", PLACEHOLDER_REVIEW.sub("", t)).strip() in {"", "·", "•", "—", "-"}:
        return True
    if CONFIRM_RE.search(t) and CONFIRM_RE.sub("", t).strip() in {"", ".", "·"}:
        return True
    # whole text is a confirm + maybe a short label
    cleaned = CONFIRM_RE.sub("", t).strip()
    if CONFIRM_RE.search(t) and len(cleaned) < 8:
        return True
    return bool(PLACEHOLDER_REVIEW.fullmatch(t))


def hide_placeholders(root: Tag, page: str) -> None:
    # Remove leftover confirm tags after known replacements; hide blocks that are only placeholders.
    for node in list(root.find_all(string=True)):
        if not isinstance(node, NavigableString):
            continue
        text = str(node)
        if not (CONFIRM_RE.search(text) or PLACEHOLDER_REVIEW.search(text)):
            continue
        parent = getattr(node, "parent", None)
        if parent is None:
            continue
        confirm_log.append(
            {
                "page": page,
                "text": re.sub(r"\s+", " ", text).strip()[:300],
                "action": "pending",
            }
        )
        # If this is the founder-story sentence, hide the whole sentence/parent paragraph
        if re.search(r"founder story", text, re.I) or (
            "regenerative treatment helped him" in text.lower() and CONFIRM_RE.search(text)
        ):
            block = parent
            if block and block.name not in {"p", "li", "blockquote", "figcaption", "h1", "h2", "h3", "h4"}:
                block = parent.parent if parent else None
            if block and isinstance(block, Tag):
                confirm_log[-1]["action"] = "hid founder-story sentence pending confirmation"
                block.decompose()
                continue
        # Review quote cards
        if PLACEHOLDER_REVIEW.search(text):
            card = parent
            for _ in range(6):
                if not card or not isinstance(card, Tag):
                    break
                # climb to a card-looking container
                st = card.get("style") or ""
                if "border-radius" in st or card.name in {"article", "figure", "blockquote"}:
                    confirm_log[-1]["action"] = "hid unverified review card"
                    card.decompose()
                    break
                card = card.parent
            else:
                if parent:
                    parent.decompose()
                    confirm_log[-1]["action"] = "hid unverified review text"
            continue
        # Block that is only a confirm tag
        block = parent
        if block and is_placeholder_text(block.get_text(" ", strip=True)):
            confirm_log[-1]["action"] = "hid unconfirmed element"
            # climb one if the parent is a tiny wrapper
            up = block.parent
            if up and isinstance(up, Tag) and is_placeholder_text(up.get_text(" ", strip=True)):
                up.decompose()
            else:
                block.decompose()
            continue
        # Strip the tag, leave the rest of the sentence
        new = CONFIRM_RE.sub("", text)
        new = re.sub(r"  +", " ", new).strip(" ,;")
        confirm_log[-1]["action"] = "removed [confirm] tag, left surrounding copy"
        node.replace_with(new)


def section_kind(tag: Tag) -> str:
    if tag.name == "header":
        return "header"
    if tag.name == "footer":
        return "footer"
    st = tag.get("style") or ""
    txt = tag.get_text(" ", strip=True)[:80]
    if tag.name == "div" and "rgb(8, 43, 50)" in st and "Physician-led care on Madison" in txt:
        return "utility"
    return "section"


def extract_page(name: str, merge_continued: bool = False) -> str:
    soup = BeautifulSoup((REF / f"artifact-{name}.html").read_text(errors="replace"), "lxml")
    root = find_root(soup)
    # work on a copy of the root
    root = BeautifulSoup(str(root), "lxml").find("div")
    walk_rewrite(root, name)

    if merge_continued:
        cont_soup = BeautifulSoup(
            (REF / "artifact-home-continued.html").read_text(errors="replace"), "lxml"
        )
        cont = find_root(cont_soup)
        cont = BeautifulSoup(str(cont), "lxml").find("div")
        walk_rewrite(cont, "home-continued")
        kids = [c for c in list(cont.children) if isinstance(c, Tag)]
        for k in kids:
            kind = section_kind(k)
            if kind in {"utility", "header"}:
                continue
            root.append(copy(k))

    # ids
    for tag in root.find_all(["section", "div"]):
        txt = tag.get_text(" ", strip=True)[:40]
        if txt.startswith("What brings you in"):
            tag["id"] = "areas"
        if "Good Faith Estimate" in tag.get_text(" ", strip=True)[:200] or "right to a Good Faith" in tag.get_text(" ", strip=True):
            # only set if not already
            if "Good Faith Estimate" in (tag.find(["h1", "h2", "h3", "h4"]) or tag).get_text(" ", strip=True) if tag.find(["h1","h2","h3","h4"]) else False:
                tag["id"] = tag.get("id") or "gfe"

    # FAQ buttons: mark for hydration
    for btn in root.find_all("button"):
        label = btn.get_text(" ", strip=True)
        if label in {"+", "–", "-", "−"} or (len(label) <= 2 and "+" in label):
            btn["data-faq-toggle"] = "true"
            btn["type"] = "button"
    # also + characters as text in clickable rows
    for tag in root.find_all(True):
        t = tag.get_text(" ", strip=True)
        if t in {"+", "＋"} and tag.name in {"button", "span", "div"}:
            tag["data-faq-toggle"] = "true"

    # Add areas id if missed — search headings
    for h in root.find_all(["h2", "p", "h1"]):
        if h.get_text(" ", strip=True) == "What brings you in?":
            sec = h.find_parent("section") or h.parent
            if isinstance(sec, Tag):
                sec["id"] = "areas"
            break

    # Make header nav identifiable
    for header in root.find_all("header"):
        header["data-site-header"] = "true"
        # add a mobile menu button if not present
        if not header.find(attrs={"data-mobile-toggle": True}):
            btn = soup.new_tag("button")
            btn["type"] = "button"
            btn["data-mobile-toggle"] = "true"
            btn["aria-label"] = "Open menu"
            btn["class"] = "mobile-menu-btn"
            btn.string = "Menu"
            # insert near end of header inner wrap if possible
            wrap = header.find("div")
            (wrap or header).append(btn)

    html = str(root)
    # residual 929
    html = html.replace("(929) 577-3424", PHONE_DISPLAY)
    html = html.replace("tel:+19295773424", PHONE_TEL)
    return html


PAGES = {
    "home": ("home", True),
    "book-consultation": ("book-consultation", False),
    "consultation-requested": ("consultation-requested", False),
    "packages": ("packages", False),
    "memberships": ("memberships", False),
    "six-month-programs": ("six-month-programs", False),
    "care-hair-restoration": ("care-hair-restoration", False),
    "care-joints-and-pain": ("care-joints-and-pain", False),
    "care-longevity": ("care-longevity", False),
    "care-recovery": ("care-recovery", False),
    "care-sexual-health": ("care-sexual-health", False),
    "care-skin-and-aesthetics": ("care-skin-and-aesthetics", False),
    "condition-knee-arthritis": ("condition-knee-arthritis", False),
    "treatment-20m-program": ("treatment-20m-program", False),
    "treatment-exosomes": ("treatment-exosomes", False),
    "treatment-peptide-therapy": ("treatment-peptide-therapy", False),
    "treatment-prp": ("treatment-prp", False),
    "treatment-stem-cell-therapy": ("treatment-stem-cell-therapy", False),
    "trust-physician-ajit-dhaliwal": ("trust-physician-ajit-dhaliwal", False),
    "trust-physicians-and-team": ("trust-physicians-and-team", False),
    "trust-faq": ("trust-faq", False),
    "trust-patient-reviews": ("trust-patient-reviews", False),
    "trust-visit-and-contact": ("trust-visit-and-contact", False),
    "trust-evidence-and-safety": ("trust-evidence-and-safety", False),
    "trust-learn": ("trust-learn", False),
    "trust-article-stem-cells-vs-exosomes": ("trust-article-stem-cells-vs-exosomes", False),
    "trust-policies": ("trust-policies", False),
}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for out_name, (src, merge) in PAGES.items():
        html = extract_page(src, merge_continued=merge)
        (OUT / f"{out_name}.html").write_text(html)
        print(f"wrote {out_name} {len(html)} bytes")
    # dedupe log
    LOG.write_text(json.dumps(confirm_log, indent=2))
    print("confirm items", len(confirm_log))


if __name__ == "__main__":
    main()
