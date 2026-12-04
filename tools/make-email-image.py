#!/usr/bin/env python3
# 使い方: python3 tools/make-email-image.py 'メールアドレス'
# 必要なもの: Fontconfig（fc-match）、Python の fonttools（python3 -m pip install fonttools）

import argparse
from pathlib import Path
import subprocess
from xml.etree import ElementTree as ET

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont


def make_svg(address, font):
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    scale = 13 / font["head"].unitsPerEm
    ascender = font["hhea"].ascent * scale
    descender = font["hhea"].descent * scale
    svg = ET.Element("svg", xmlns="http://www.w3.org/2000/svg")
    paths = ET.SubElement(svg, "g", fill="#756a73")

    advance = 0
    left = right = 0
    top, bottom = ascender, descender
    for character in address:
        glyph_name = cmap.get(ord(character))
        if glyph_name is None:
            raise ValueError("選択された書体で表示できない文字が含まれています。")
        glyph = glyphs[glyph_name]
        outline = SVGPathPen(glyphs)
        bounds = BoundsPen(glyphs)
        glyph.draw(outline)
        glyph.draw(bounds)
        if bounds.bounds:
            x_min, y_min, x_max, y_max = bounds.bounds
            left = min(left, (advance + x_min) * scale)
            right = max(right, (advance + x_max) * scale)
            top = max(top, y_max * scale)
            bottom = min(bottom, y_min * scale)
            ET.SubElement(paths, "path", d=outline.getCommands(),
                          transform=f"translate({advance * scale:g}) scale({scale:g} {-scale:g})")
        advance += glyph.width

    width = max(right, advance * scale) - left + 2
    height = top - bottom + 2
    svg.attrib.update(width=f"{width:g}", height=f"{height:g}",
                      viewBox=f"{left - 1:g} {-top - 1:g} {width:g} {height:g}")
    ET.indent(svg)
    return ET.tostring(svg, encoding="unicode") + "\n"


def main():
    parser = argparse.ArgumentParser(description="連絡先メールアドレスをパスだけのSVGにします。")
    parser.add_argument("address")
    args = parser.parse_args()
    local, separator, domain = args.address.rpartition("@")
    if not (local and separator and domain) or any(char.isspace() for char in args.address):
        parser.error("メールアドレスを1つ指定してください。")

    try:
        font_file, font_index = subprocess.check_output(
            ["fc-match", "-f", "%{file}\n%{index}", "Zen Maru Gothic,M PLUS Rounded 1c,Noto Sans CJK JP,sans-serif"],
            text=True,
        ).splitlines()
        with TTFont(font_file, fontNumber=int(font_index)) as font:
            svg = make_svg(args.address, font)
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        parser.error(str(error))

    output = Path(__file__).resolve().parents[1] / "img" / "contact-email.svg"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(svg, encoding="utf-8")


if __name__ == "__main__":
    main()
