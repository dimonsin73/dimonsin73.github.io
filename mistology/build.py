#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Сборка статического сайта «Міфічная Беларусь».

Что делает:
  1. Рендерит Pug-шаблоны (pug/*.pug) с данными из data/*.json → *.html в корне.
  2. Компилирует SASS (sass/main.scss) → css/main.css.
  3. Генерирует js/data.js с данными для модалок/интерактива.

Запуск:
    python3 build.py

Требования:
    pip install -r requirements.txt
    (pypugjs, jinja2, libsass)

Стили — собственные SASS-модули на BEM-классах (sass/*.scss).
"""

import datetime
import json
import os
import sys
from xml.sax.saxutils import escape as xml_escape

ROOT = os.path.dirname(os.path.abspath(__file__))
PUG_DIR = os.path.join(ROOT, "pug")
DATA_DIR = os.path.join(ROOT, "data")
CSS_DIR = os.path.join(ROOT, "css")
JS_DIR = os.path.join(ROOT, "js")
IMAGES_DIR = os.path.join(ROOT, "images")

# Адрес сайта для canonical, og:url, sitemap и robots.
# Переопределяется переменной окружения SITE_URL при сборке.
SITE_URL = os.environ.get("SITE_URL", "https://dimonsin73.github.io/mistology").rstrip("/")
OG_IMAGE = SITE_URL + "/images/og-image.webp"

PAGES = [
    dict(
        out="index.html",
        tpl="index.pug",
        active="home",
        title="Міфічная Беларусь — энцыклапедыя народнай культуры і вераванняў",
        description=(
            "Багі, духі, абрады, замовы і артэфакты беларускай міфалогіі. "
            "Энцыклапедыя народнай культуры: Пярун, Велес, Сварог, Лесун, "
            "Купалле, Каляды і іншыя вобразы беларускай традыцыі."
        ),
    ),
    dict(
        out="pantheon.html",
        tpl="pantheon.pug",
        active="pantheon",
        title="Пантэон — багі і бажаствы беларускай міфалогіі | Міф Беларусі",
        description=(
            "Пярун, Велес, Сварог, Мокаш, Дажбог і Стрыбог: багі, якія кіравалі "
            "стыхіямі і лёсамі людзей. Атрыбуты, свяшчэнныя жывёлы і расліны."
        ),
    ),
    dict(
        out="bestiary.html",
        tpl="bestiary.pug",
        active="bestiary",
        title="Бэстыярый — духі і пачвары беларускіх зямель | Міф Беларусі",
        description=(
            "Лесуны, русалкі, дамавікі, кікімары, багнікі і палудніцы. "
            "Апісанні, звычкі і спосабы абароны ад духаў беларускага лесу, "
            "вады, дому і поля."
        ),
    ),
    dict(
        out="rituals.html",
        tpl="rituals.pug",
        active="rituals",
        title="Абрады — каляндарны цыкл беларускіх свят | Міф Беларусі",
        description=(
            "Каляды, Гуканне вясны, Купалле і Дзяды — чатыры брамы года. "
            "Абрадавыя дзеянні і сакральныя сімвалы беларускай традыцыі."
        ),
    ),
    dict(
        out="spells.html",
        tpl="spells.pug",
        active="spells",
        title="Замовы — сакральныя тэксты беларускіх знахароў | Міф Беларусі",
        description=(
            "Замовы на здароўе, ураджай, абарону і каханне, запісаныя "
            "этнографамі ў XIX–XX стагоддзях. Тэксты і спосабы ўжывання."
        ),
    ),
    dict(
        out="artifacts.html",
        tpl="artifacts.pug",
        active="artifacts",
        title="Строі і артэфакты — арнамент і традыцыйны строй | Міф Беларусі",
        description=(
            "Сімвалы беларускага арнаменту, традыцыйны строй і сакральныя "
            "артэфакты: кашуля, фартух, паяс, андарак, каменны тапар і дукаты."
        ),
    ),
]


def load(name):
    with open(os.path.join(DATA_DIR, name), encoding="utf-8") as f:
        return json.load(f)


def image_variant(path, tier):
    """Путь к адаптивной копии изображения: -lg / -md / -sm."""
    base, _ = os.path.splitext(path)
    return "%s-%s.webp" % (base, tier)


def page_url(out):
    """Абсолютный адрес страницы; главная — с завершающим слешем."""
    suffix = "" if out == "index.html" else out
    return SITE_URL + "/" + suffix


def build_og_image():
    """Обложка 1200x630 для соцсетей из фона главной страницы."""
    src = os.path.join(IMAGES_DIR, "backgrounds", "bg-home.jpg")
    out = os.path.join(IMAGES_DIR, "og-image.webp")
    if not os.path.exists(src):
        print("  og    skipped (нет bg-home.jpg)")
        return
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        print("  og    skipped (Pillow не установлен)")
        return

    with Image.open(src) as original:
        image = original.convert("RGBA")
    size = (1200, 630)
    scale = max(size[0] / image.width, size[1] / image.height)
    image = image.resize((round(image.width * scale), round(image.height * scale)))
    left = (image.width - size[0]) // 2
    top = (image.height - size[1]) // 2
    image = image.crop((left, top, left + size[0], top + size[1]))
    image = Image.alpha_composite(
        image, Image.new("RGBA", size, (5, 9, 14, 150))
    )

    font = None
    for candidate in (
        "/usr/share/fonts/dejavu/DejaVuSerif-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
    ):
        try:
            font = ImageFont.truetype(candidate, 76)
            break
        except OSError:
            pass
    if font:
        draw = ImageDraw.Draw(image)
        draw.text((80, 470), "Міф Беларусі", font=font, fill=(249, 125, 20, 255))

    image.convert("RGB").save(out, "WEBP", quality=85)
    print("  og    %-18s %6.1f KB" % ("images/og-image.webp", os.path.getsize(out) / 1024))


def build_robots():
    text = "User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n" % SITE_URL
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8") as f:
        f.write(text)
    print("  txt   %-18s %6.1f KB" % ("robots.txt", len(text.encode()) / 1024))


def build_sitemap():
    today = datetime.date.today().isoformat()
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for page in PAGES:
        lines.extend(
            [
                "  <url>",
                "    <loc>%s</loc>" % xml_escape(page_url(page["out"])),
                "    <lastmod>%s</lastmod>" % today,
                "    <changefreq>monthly</changefreq>",
                "    <priority>%s</priority>" % ("1.0" if page["out"] == "index.html" else "0.8"),
                "  </url>",
            ]
        )
    lines.append("</urlset>")
    text = "\n".join(lines) + "\n"
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(text)
    print("  xml   %-18s %6.1f KB" % ("sitemap.xml", len(text.encode()) / 1024))


def make_env():
    from jinja2 import Environment, FileSystemLoader
    from pypugjs.ext.jinja import PyPugJSExtension

    env = Environment(loader=FileSystemLoader(PUG_DIR), autoescape=False)
    env.add_extension(PyPugJSExtension)
    env.globals["imageVariant"] = image_variant
    return env


def build_html(site, data):
    website_id = SITE_URL + "/#website"
    for page in PAGES:
        env = make_env()
        template = env.get_template(page["tpl"])
        canonical = page_url(page["out"])
        structured = {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "WebSite",
                    "@id": website_id,
                    "url": SITE_URL + "/",
                    "name": site["brand"],
                    "description": site["tagline"],
                    "inLanguage": "be",
                    "publisher": {"@type": "Organization", "name": site["brand"]},
                },
                {
                    "@type": "WebPage",
                    "@id": canonical + "#webpage",
                    "url": canonical,
                    "name": page["title"],
                    "description": page["description"],
                    "isPartOf": {"@id": website_id},
                    "inLanguage": "be",
                },
            ],
        }
        html = template.render(
            site=site,
            page=page,
            active=page["active"],
            data=data.get(page["active"], {}),
            canonical=canonical,
            ogImage=OG_IMAGE,
            ldJson=json.dumps(structured, ensure_ascii=False),
        )
        out_path = os.path.join(ROOT, page["out"])
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(html)
        print("  html  %-18s %6.1f KB" % (page["out"], len(html.encode()) / 1024))


def build_css():
    try:
        import sass
    except ImportError:
        print("  css   skipped (libsass не установлен)")
        return
    css = sass.compile(filename=os.path.join(ROOT, "sass", "main.scss"), output_style="expanded")
    with open(os.path.join(CSS_DIR, "main.css"), "w", encoding="utf-8") as f:
        f.write(css)
    print("  css   %-18s %6.1f KB" % ("css/main.css", len(css.encode()) / 1024))


def build_js_data(payload):
    js = "/* Сгенерировано build.py из data/*.json — не редактируйте вручную. */\n"
    js += "window.MIF_DATA = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n"
    with open(os.path.join(JS_DIR, "data.js"), "w", encoding="utf-8") as f:
        f.write(js)
    print("  js    %-18s %6.1f KB" % ("js/data.js", len(js.encode()) / 1024))


def prepare(site, data):
    """Добавляет производные поля, которые удобнее считать здесь, а не в Pug."""

    # Узлы сезонного колеса: подмешиваем данные самого обряда
    rituals = data["rituals"]
    by_id = {item["id"]: item for item in rituals["items"]}
    rituals["wheelNodes"] = []
    for node in rituals["wheel"]["nodes"]:
        item = by_id[node["id"]]
        rituals["wheelNodes"].append({**node, **item})


def main():
    print("Сборка «Міфічная Беларусь»")
    site = load("site.json")
    data = {name: load(name + ".json") for name in ("pantheon", "bestiary", "rituals", "spells", "artifacts")}
    prepare(site, data)
    build_css()
    build_og_image()
    build_html(site, data)
    build_js_data(data)
    build_robots()
    build_sitemap()
    print("Готово.")


if __name__ == "__main__":
    sys.exit(main())
