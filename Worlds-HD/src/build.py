"""Build portable, offline WebGL dioramas. Run from any directory."""

import sys, json, re, subprocess
from pathlib import Path

base = Path(__file__).resolve().parent
out = base.parent / "build"
items = {
    "earth": (
        "07-WALL-E", "荒废地球", "WALL·E  /  EARTH", "ffbf62", "扫描幼苗", "瓦力",
        "压块,降落,相遇,幼苗",
        "瓦力压好一块废铁，翻开铁盒，发现旧靴里的新芽。跟着探测蓝光看伊娃降落，等到雨伞撑开。",
    ),
    "axiom": (
        "08-Axiom", "真理号", "WALL·E  /  AXIOM", "75e9ff", "靠港", "瓦力",
        "飞船,机库,大道,泳池",
        "随回收飞船入港。点顶部按钮展开船体，或单独查看机库、大道和顶层。B 会导出眼前的甲板。",
    ),
    "rally": (
        "01-Iacon-5000",
        "铁堡 5000",
        "IACON GRAND PRIX",
        "ffbd55",
        "冲刺",
        "跟车",
        "外弯,车头,尾焰,全景",
        "层叠赛道间，车手在疾跑和车形之间切换。跟上领跑者，穿过磁力门。",
    ),
    "orbit": (
        "02-Unicron",
        "宇宙大帝",
        "UNICRON · AWAKENING",
        "ffc471",
        "变身",
        "星环",
        "行星,展开,面甲,全身",
        "拆解星环，翻开行星外壳，看一颗机械行星如何站起来。",
    ),
    "rift": (
        "03-Dinobots",
        "峡谷交锋",
        "DINOBOTS × DEVASTATOR",
        "c3f071",
        "齐攻",
        "俯冲",
        "列阵,大力神,钢锁,峡谷",
        "五只机器恐龙围攻大力神。沿熔岩裂谷俯冲，捕捉还击的一刻。",
    ),
    "flock": (
        "04-Highland",
        "牧归",
        "THE LAST PASTURE",
        "ffde97",
        "归拢",
        "跟犬",
        "远山,牧人,羊群,溪流",
        "在风吹过的山坡上，牧羊人和边境牧羊犬领着羊群走过溪畔。",
    ),
    "citadel": (
        "06-Cybertron",
        "赛博坦 · 铁堡",
        "CYBERTRON · IACON",
        "77e2fa",
        "点亮铁堡",
        "市民",
        "议会塔,市集,能源井,车站",
        "中央是铁堡议会塔。机器人市民在高架步道通行、乘车和维修，能源井的光沿着城市逐层升上塔冠。",
    ),
    "rain": (
        "05-Neon",
        "零点雨巷",
        "MIDNIGHT · DISTRICT 07",
        "62ece9",
        "列车",
        "追车",
        "街角,摊档,天桥,城际线",
        "高架列车穿过霓虹楼群。雨幕下，夜班车停在深夜营业的摊档旁。",
    ),
}


def read(f):
    return (base / f).read_text("utf8").replace("\r\n", "\n")


def assemble(k, *, check=False):
    name, cn, en, color, event, follow, views, info = items[k]
    idx = name[1]
    meta = dict(
        name=name,
        cn=cn,
        en=en,
        num=idx,
        color=color,
        action=event,
        follow=follow,
        views=views.split(","),
        info=info,
        id=k,
    )
    meta["frames"] = json.loads(read("catalog.json"))[k]["frames"]
    groups = {
        "earth": ["letters", "directive", "probe", "scrapyard"],
        "axiom": ["letters", "directive", "probe", "passengers", "liner", "promenade"],
        "rally": ["paddock"],
        "orbit": ["planetary"],
        "rift": ["impact"],
        "flock": ["pasture", "glen", "brook", "herder", "vale"],
        "citadel": ["foundations", "senate", "docks", "crew", "citizens", "clearance", "corona"],
        "rain": [
            "letters",
            "district",
            "market",
            "transit",
            "coupe",
            "commute",
            "people",
            "koi",
            "weather",
            "rainfx",
        ],
    }
    scene = "\n".join(read(unit + ".js") for unit in groups.get(k, []) + [k])
    js = (
        "const META="
        + json.dumps(meta, ensure_ascii=False)
        + ";\n"
        + read("form.js")
        + read("motion.js").replace("__PROFILES__", read("motion.json"))
        + read("volume.js")
        + read("rays.js")
        + "\nconst scene=(()=>{\n"
        + scene
        + "\n})();\n"
        + read("model.js")
        + read("gpu.js")
        + read("optics.js")
        + "\n"
        + "\n"
        + read("observe.js")
        + read("play.js")
    )
    for token, file in [
        ("PROJECTION", "projection"),
        ("NOISE", "noise"),
        ("SURFACE", "surface"),
        ("LIGHT", "light"),
        ("TRACE", "trace"),
        ("UPSCALE", "upscale"),
        ("SPLAT_VERTEX", "splat-vertex"),
        ("SPLAT_FRAGMENT", "splat-fragment"),
        ("FINISH", "finish"),
        ("GEOMETRY", "geometry"),
    ]:
        raw = read(file + ".glsl")
        assert "\x60" not in raw and "$" not in raw
        js = js.replace("__" + token + "__", "\x60" + raw + "\x60")
    html = (
        read("shell.html")
        .replace("@CN", cn)
        .replace("@EN", en)
        .replace("@ACCENT", color)
        .replace("@NO", "0" + idx)
        .replace("@INFO", info)
    )
    html = html.replace("__CODE__", js)
    assert not re.search(r"(?:fetch\(|https?://|<script\s+src|TODO|FIXME|__\w+__)", html)
    res = subprocess.run(
        ["node", "--check"],
        input=html.split("<script>")[1].split("</script>")[0].encode(),
        capture_output=True,
    )
    if res.returncode:
        raise RuntimeError(res.stderr.decode("utf8", "replace"))
    # Fail before replacing a working page when generated vertices are invalid.
    subprocess.run(
        ["node", str(base.parent / "checks" / "finite.cjs"), "--stdin"],
        input=html.encode("utf8"),
        check=True,
    )
    path = out / (name + ".html")
    if check:
        if not path.is_file() or path.read_bytes() != html.encode():
            raise ValueError(f"Rebuild {name} with python src/build.py {k}")
    else:
        path.write_bytes(html.encode())
    print(k, len(html.encode()), flush=True)


if __name__ == "__main__":
    out.mkdir(exist_ok=True)
    check = "--check" in sys.argv
    for k in [s for s in sys.argv[1:] if s != "--check"] or items.keys():
        if k not in items:
            raise ValueError("Unknown scene " + k)
        assemble(k, check=check)
