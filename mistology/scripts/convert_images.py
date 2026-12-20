#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Готовит изображения сайта для адаптивной отдачи.

1. Все JPG/PNG внутри images/ получают WebP-копию (если её ещё нет).
2. Для изображений, которые реально использует сайт (ссылки из data/*.json
   плюс фон главной), создаются три копии разного качества/размера:

   - <name>-lg.webp — десктоп, до 1600 px, quality 82
   - <name>-md.webp — планшет, до 900 px,  quality 68
   - <name>-sm.webp — телефон,  до 480 px,  quality 50

Запуск:
    /tmp/opencode/venv/bin/python scripts/convert_images.py
"""

import json
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
IMAGES_DIR = ROOT / "images"
DATA_DIR = ROOT / "data"

TIERS = (
    ("lg", 1600, 82),
    ("md", 900, 68),
    ("sm", 480, 50),
)

EXTRA_ACTIVE = ("images/backgrounds/bg-home.webp",)


def to_webp(path):
    return Path(path).with_suffix(".webp").as_posix()


def active_images():
    """Собирает относительные пути картинок, которые использует сайт."""
    found = {to_webp(path) for path in EXTRA_ACTIVE}

    for data_file in sorted(DATA_DIR.glob("*.json")):
        payload = json.loads(data_file.read_text(encoding="utf-8"))

        def walk(node):
            if isinstance(node, str):
                lowered = node.lower()
                if node.startswith("images/") and lowered.endswith(
                    (".jpg", ".jpeg", ".png", ".webp")
                ):
                    found.add(to_webp(node))
            elif isinstance(node, dict):
                for value in node.values():
                    walk(value)
            elif isinstance(node, list):
                for value in node:
                    walk(value)

        walk(payload)

    return sorted(found)


def best_source(webp_path):
    """Берём PNG/JPG как источник, если он есть, иначе уже готовый WebP."""
    for ext in (".png", ".jpg", ".jpeg"):
        candidate = webp_path.with_suffix(ext)
        if candidate.exists():
            return candidate
    return webp_path if webp_path.exists() else None


def save_webp(source, target, quality):
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).copy()
    image.save(target, "WEBP", quality=quality, method=6)
    return image


def convert_all_to_webp():
    made = 0
    for source in sorted(IMAGES_DIR.rglob("*")):
        if source.suffix.lower() not in (".jpg", ".jpeg", ".png"):
            continue
        target = source.with_suffix(".webp")
        if target.exists():
            continue
        save_webp(source, target, TIERS[0][2])
        made += 1
    return made


def make_variants():
    made = 0
    for relative in active_images():
        webp_path = ROOT / relative
        source = best_source(webp_path)
        if source is None:
            print("  ! пропущен (нет источника): %s" % relative)
            continue

        with Image.open(source) as opened:
            base = ImageOps.exif_transpose(opened).copy()

        for tier, max_width, quality in TIERS:
            target = webp_path.with_name("%s-%s.webp" % (webp_path.stem, tier))
            image = base.copy()
            if image.width > max_width:
                height = round(image.height * max_width / image.width)
                image = image.resize(
                    (max_width, height), Image.Resampling.LANCZOS
                )
            image.save(target, "WEBP", quality=quality, method=6)
            made += 1

        print("  ok %s" % relative)
    return made


def main():
    print("WebP + адаптивные копии")
    converted = convert_all_to_webp()
    print("  новых WebP из JPG/PNG: %d" % converted)
    variants = make_variants()
    print("  адаптивных копий: %d" % variants)
    print("Готово.")


if __name__ == "__main__":
    main()
