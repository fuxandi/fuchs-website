"""Holt die neuesten und die Top-Ausgaben von Substack und schreibt data/posts.json.

Titelbilder werden lokal nach img/posts/ geladen, damit die Website keine
Substack-Server direkt aufruft (Datenschutz).
"""
import html
import io
import json
import os
import re
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

from PIL import Image

BASE = "https://www.futureofmarketing.de"
UA = {
    "User-Agent": "Mozilla/5.0 (compatible; fuchs-website-bot/1.0)",
    "Accept": "application/json, text/xml;q=0.9, */*;q=0.8",
}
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


def archive(sort):
    last = None
    for limit in (12, 10, None):
        url = f"{BASE}/api/v1/archive?sort={sort}&offset=0" + (f"&limit={limit}" if limit else "")
        try:
            return get_json(url)
        except urllib.error.HTTPError as e:
            print(f"{url}: HTTP {e.code}")
            last = e
    raise last


def fetch_feed():
    """Fallback: neueste Ausgaben aus dem RSS-Feed (ohne Paid-Info)."""
    req = urllib.request.Request(f"{BASE}/feed", headers=UA)
    root = ET.fromstring(urllib.request.urlopen(req, timeout=30).read())
    old = {p["url"]: p for p in load_old().get("latest", []) + load_old().get("top", [])}
    posts = []
    for it in root.iter("item"):
        link = (it.findtext("link") or "").strip()
        slug = link.rstrip("/").rsplit("/", 1)[-1]
        enc = it.find("enclosure")
        posts.append({
            "date": parsedate_to_datetime(it.findtext("pubDate")).date().isoformat(),
            "title": (it.findtext("title") or "").strip(),
            "subtitle": old.get(link, {}).get("subtitle")
            or html.unescape(re.sub(r"<[^>]+>", "", it.findtext("description") or "")).strip(),
            "url": link,
            "image": save_cover(enc.get("url") if enc is not None else None, slug),
            "paid": old.get(link, {}).get("paid", False),
        })
        if len(posts) == COUNT:
            break
    return posts


def load_old():
    try:
        with open("data/posts.json", encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def fetch(sort):
    posts = []
    for p in archive(sort):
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
old = load_old()
try:
    latest = fetch("new")
except urllib.error.HTTPError as e:
    print(f"Archiv-API nicht erreichbar ({e.code}), nehme RSS-Feed")
    latest = fetch_feed()
try:
    top = fetch("top")
except urllib.error.HTTPError as e:
    print(f"Top-Ausgaben nicht erreichbar ({e.code}), behalte bisherige")
    top = old.get("top", [])
data = {"latest": latest, "top": top}
if data["latest"] and data["top"]:
    with open("data/posts.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
