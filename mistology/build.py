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

import json
import os
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
PUG_DIR = os.path.join(ROOT, "pug")
DATA_DIR = os.path.join(ROOT, "data")
CSS_DIR = os.path.join(ROOT, "css")
JS_DIR = os.path.join(ROOT, "js")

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
            "Пярун, Велес, Сварог, Лёля, Мокаш і Стрыбог: багі, якія кіравалі "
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


def make_env():
    from jinja2 import Environment, FileSystemLoader
    from pypugjs.ext.jinja import PyPugJSExtension

    env = Environment(loader=FileSystemLoader(PUG_DIR), autoescape=False)
    env.add_extension(PyPugJSExtension)
    env.globals["imageVariant"] = image_variant
    return env


def build_html(site, data):
    for page in PAGES:
        env = make_env()
        template = env.get_template(page["tpl"])
        html = template.render(
            site=site,
            page=page,
            active=page["active"],
            data=data.get(page["active"], {}),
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
    build_html(site, data)
    build_js_data(data)
    print("Готово.")


if __name__ == "__main__":
    sys.exit(main())
