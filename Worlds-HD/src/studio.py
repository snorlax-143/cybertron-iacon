"""Build one offline gallery out of the complete, standalone pages.

A browser worker runs the exact same CPU model builder used by export.cjs.
Run checks/stills.cjs --covers before --refresh when art or cameras change.
"""

import base64
import json
from pathlib import Path
import subprocess
import sys
import re

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
COVERS = SRC / "covers"
QA = ROOT / "qa"


def refresh():
    from PIL import Image

    COVERS.mkdir(exist_ok=True)
    count = len(json.loads((SRC / "catalog.json").read_text("utf-8")))
    for i in (list(map(int, sys.argv[2:])) if sys.argv[1:2] == ["--refresh"] and len(sys.argv)>2 else range(1, count + 1)):
        assert 1 <= i <= count
        for variant, width in enumerate((1280, 1088)):
            src = QA / f"cover{i}-{variant}.png"
            im = Image.open(src).convert("RGB")
            assert im.width >= width and im.width * 9 == im.height * 16
            im.resize((width, width * 9 // 16), Image.Resampling.LANCZOS).save(
                COVERS / f"{i}-{variant}.webp", quality=90 if not variant else 86, method=6
            )


def encoded(p):
    return base64.b64encode(p.read_bytes()).decode("ascii")


def embedded(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")


def make(*, check=False, pair=False):
    index = json.loads((SRC / "catalog.json").read_text("utf-8"))
    docs = (ROOT / "PROMPTS.md").read_bytes().decode("utf-8")
    parts = re.split(r"\n## ", docs)
    assert len(parts) == 2 + len(index), "Expected one common prompt and a brief per world"
    common, *briefs = [piece.strip().split("\n", 1)[1].strip() for piece in parts[1:]]
    export = json.loads(subprocess.check_output(["node", str(SRC / "export.cjs"), "--browser"]))
    assets = []
    for n, page in enumerate(sorted((ROOT / "build").glob("[0-9][0-9]-*.html")), start=1):
        code = page.read_text("utf-8")
        raw = code.split("const META=", 1)[1].split(";\n", 1)[0]
        meta = json.loads(raw)
        assert int(meta["num"]) == n and meta["name"] == page.stem
        cat = index[meta["id"]]
        assert cat["frames"] == meta["frames"], f"Rebuild scene {n} before building gallery"
        assert briefs[n - 1].startswith(meta["cn"]), meta["cn"]
        row = {k: meta[k] for k in ("name", "id", "cn", "en", "num", "color", "action")}
        row.update(
            description=cat["copy"],
            tag=cat["tag"],
            roles=cat["roles"],
            brief=briefs[n - 1],
            time=export["moments"][n],
            page=encoded(page),
            art=["data:image/webp;base64," + encoded(COVERS / f"{n}-{v}.webp") for v in range(2)],
        )
        assets.append(row)
    assert len(assets) == len(index)
    if pair:
        assets = [item for item in assets if item["id"] in ("earth", "axiom")]
        assert [item["id"] for item in assets] == ["earth", "axiom"]
        common = (common
            .replace("提供车手的人形与车形、机械行星的巨人与行星形态。只在变形完整时保存默认单体。",
                     "首页可直接跳到压块、发现新芽、降落、撑伞、接驳、清扫、舰桥与甲板展开。提供故事关键姿态、整船、剖面、三层展开和独立甲板的模型下载。")
            .replace("每个角色和额外形态", "两章中的每个可跟随对象"))
        docs = ("# 机器人总动员 · 双章互动版提示词\n\n"
                "请结合自己提供的角色与场景参考素材使用。\n\n## 通用要求\n\n"
                + common + "\n")
        for n, item in enumerate(assets, start=1):
            item["num"] = n
            item["views"] = index[item["id"]]["views"]
            docs += f"\n## {n:02}\n\n" + item["brief"] + "\n"
        prompt_file = ROOT / "WALL-E-PROMPTS.md"
        if check:
            if not prompt_file.is_file() or prompt_file.read_bytes() != docs.encode("utf8"):
                raise ValueError("Rebuild the gallery and chapter prompts with python src/studio.py")
        else:
            prompt_file.write_bytes(docs.encode("utf8"))
    script = "\n".join(
        (SRC / file).read_text("utf8")
        for file in ("assembly.js", "player.js", "display.js", "bench.js", "studio.js")
    )
    template = (SRC / "studio.html").read_text("utf8")
    if pair:
        template = (template
            .replace("<title>微缩世界 · 八景</title>", "<title>机器人总动员 · 双章微缩世界</title>")
            .replace("<h1>微缩世界</h1>", "<h1>机器人总动员</h1>")
            .replace("MINIATURE WORLDS", "WALL·E　/　TWO WORLDS")
            .replace("赛博坦用 N", "荒废地球用 N"))
        styles, close, rest = template.partition("</style>")
        if not close:
            raise ValueError("Missing style block in studio.html")
        template = styles.rstrip(" \t") + "\n" + (SRC / "chapters.css").read_text("utf8") + "\n" + close + rest
        script += "\n" + (SRC / "chapters.js").read_text("utf8")
    markup = (
        template.replace("<!-- BENCH -->", (SRC / "bench.html").read_text("utf8"))
        .replace("__STUDIO__", script)
        .replace("__WORLDS__", embedded(assets))
        .replace(
            "__MODEL__",
            embedded(dict(prefix=export["prefix"], build=export["build"], motion=export["motion"])),
        )
        .replace("__TEXTS__", embedded(dict(common=common, all=docs, name="WALL-E-PROMPTS.md" if pair else "PROMPTS.md")))
    )
    assert not re.search(r"(?:https?://|<script\s+src|fetch\(|__\w+__)", markup)
    subprocess.run(
        ["node", "--check"],
        input=markup.split("<script>")[1].split("</script>")[0].encode("utf8"),
        check=True,
    )
    output = ROOT / ("WALL-E.html" if pair else "index.html")
    if check:
        if not output.is_file() or output.read_bytes() != markup.encode("utf8"):
            raise ValueError("Rebuild the gallery with python src/studio.py")
    else:
        output.write_bytes(markup.encode("utf8"))
    print(
        output.name,
        len(markup.encode("utf8")),
        len(assets),
        "worlds",
        sum(a["roles"] for a in assets),
        "subjects",
    )


if __name__ == "__main__":
    if "--refresh" in sys.argv:
        refresh()
    make(check="--check" in sys.argv)
    make(check="--check" in sys.argv, pair=True)
