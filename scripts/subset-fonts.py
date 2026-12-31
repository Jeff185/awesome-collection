#!/usr/bin/env python3
"""Merge Google Fonts slices and keep only the characters the site uses."""

import sys
from pathlib import Path

from fontTools.merge import Merger
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont


def main():
    if len(sys.argv) < 4:
        raise SystemExit("用法: subset-fonts.py 输出.woff2 字符文件 切片.woff2...")
    out = Path(sys.argv[1])
    text = Path(sys.argv[2]).read_text(encoding="utf-8")
    slices = sys.argv[3:]
    work = out.parent
    ttfs = []
    for index, slice_path in enumerate(slices):
        font = TTFont(slice_path)
        ttf = work / f"slice-{index}.ttf"
        font.flavor = None
        font.save(ttf)
        ttfs.append(str(ttf))
    merged = Merger().merge(ttfs)
    options = Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    subsetter = Subsetter(options=options)
    subsetter.populate(text=text)
    subsetter.subset(merged)
    merged.flavor = "woff2"
    merged.save(out)


if __name__ == "__main__":
    main()
