"""Holt die neuesten und die Top-Ausgaben von Substack und schreibt data/posts.json.

Titelbilder werden lokal nach img/posts/ geladen, damit die Website keine
Substack-Server direkt aufruft (Datenschutz).
"""
import io
import json
import os
import urllib.request

from PIL import Image

BASE = "https://www.futureofmarketing.de"
UA = {"User-Agent": "fuchs-website-bot"}
COUNT = 4


def get_json(url):
    req = urllib.request.Request(url, headers=UA)
    return json.load(urllib.request.urlopen(req, timeout=30))


def save_cover(url, slug):
    dst = f"img/posts/{slug}.webp"
    if os.path.exists(dst) or not url:
        return dst
    req = urllib.request.Request(url, headers=UA)
    im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=30).read())).convert("RGB")
    w, h = 480, 320
    scale = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    left, top = (im.width - w) // 2, (im.height - h) // 2
    im.crop((left, top, left + w, top + h)).save(dst, "WEBP", quality=80)
    return dst


def fetch(sort):
    posts = []
    for p in get_json(f"{BASE}/api/v1/archive?sort={sort}&offset=0&limit=12"):
        if p.get("type") != "newsletter" or not p.get("slug"):
            continue
        posts.append({
            "date": (p.get("post_date") or "")[:10],
            "title": p.get("title", "").strip(),
            "subtitle": (p.get("subtitle") or p.get("description") or "").strip(),
            "url": p.get("canonical_url") or f"{BASE}/p/{p['slug']}",
            "image": save_cover(p.get("cover_image"), p["slug"]),
            "paid": p.get("audience") == "only_paid",
        })
        if len(posts) == COUNT:
            break
    return posts


os.makedirs("img/posts", exist_ok=True)
data = {"latest": fetch("new"), "top": fetch("top")}
if data["latest"] and data["top"]:
    with open("data/posts.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
