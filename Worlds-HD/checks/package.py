"""Rebuild checks, strict distribution list, reproducible offline ZIP and SHA-256 verification."""

from __future__ import annotations

import argparse
from hashlib import sha256
import json
from pathlib import Path
import re
import struct
import subprocess
import sys
import tempfile
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT.parent / "Worlds-HD.zip"
DUO = ROOT.parent / "WALL-E-HD.zip"
CHAPTERS = ("07-WALL-E", "08-Axiom")
CHAPTER_FILES = ("WALL-E.html", "WALL-E-PROMPTS.md", "双章说明.md")
SUMS = "SHA256SUMS.txt"
SCENES = ("rally", "orbit", "rift", "flock", "rain", "citadel", "earth", "axiom")
DOCS = ("README.md", "验收记录.md", "PROMPTS.md")
MODULES = """
action assembly bench brook chapters citadel citizens clearance commute corona coupe crew display district
docks flock form foundations glen gpu herder impact koi letters market model motion observe
optics orbit paddock pasture people planetary play player rain rainfx rally rays rift senate studio
transit vale volume weather axiom directive earth liner passengers probe promenade scrapyard
"""
SHADERS = "finish geometry light noise projection splat-fragment splat-vertex surface trace upscale"
TESTS = """
actions actors avenues bench bookmarks chapters compat context crossing driving finite fit frames framing graze hinges hull
impact import models observe optics paddock pasture-stance placement player projection session sight
smoke speed sprint stability stills studio survey traffic verify visibility inventory decks directive
"""
PRIVATE = re.compile(
    r"[a-z]:[\\/](?:users|vr|quest3apk|temp)[\\/]|t3[-]thread://|[.](?:mp4|mkv)\b", re.I
)


def require(ok, why):
    if not ok:
        raise ValueError(why)


def local(name):
    path = ROOT / name
    require(
        not set(name.split("/")).intersection({"..", ".", ""})
        and not any(ch in name for ch in "\\:")
        and path.resolve(strict=True) == path
        and path.is_relative_to(ROOT)
        and path.is_file()
        and path.stat().st_size,
        f"Unexpected or empty file {name}",
    )
    return path


def subject(path):
    with path.open("rb") as f:
        magic, version, size, extent, kind = struct.unpack("<4sIII4s", f.read(20))
        require(
            magic == b"glTF"
            and version == 2
            and size == path.stat().st_size
            and kind == b"JSON"
            and 0 < extent < size - 20,
            path.name,
        )
        return json.loads(f.read(extent))["scenes"][0]["extras"]["subject"]


def inventory():
    paths = ["index.html", *DOCS, *CHAPTER_FILES]
    paths += [f"src/{m}.js" for m in MODULES.split()]
    paths += [f"src/{m}.glsl" for m in SHADERS.split()]
    paths += [f"checks/{m}.cjs" for m in TESTS.split()]
    paths += [
        "src/bench.html",
        "src/chapters.css",
        "src/shell.html",
        "src/studio.html",
        "src/build.py",
        "src/studio.py",
        "src/export.cjs",
        "src/catalog.json",
        "src/motion.json",
        "checks/package.py",
        "checks/package-lock.json",
        "checks/package.json",
        "checks/requirements.txt",
        "checks/blender.py",
    ]
    catalog = json.loads(local("src/catalog.json").read_bytes())
    pages = sorted((ROOT / "build").glob("*.html"))
    require(len(pages) == len(catalog) == len(SCENES), "Expected a standalone page for each scene")
    for i, (page, key) in enumerate(zip(pages, SCENES), 1):
        name = page.stem
        rel = f"build/{page.name}"
        code = local(rel).read_text("utf8")
        meta = json.loads(code.split("const META=", 1)[1].split(";\n", 1)[0])
        require((int(meta["num"]), meta["id"], meta["name"]) == (i, key, name), rel)
        paths += [rel, f"src/covers/{i}-0.webp", f"src/covers/{i}-1.webp", f"models/{name}.glb"]
        for preset in catalog[key].get("views", []):
            paths.append(f"models/views/{name}/{preset['file']}.glb")
        folder = f"models/actors/{name}"
        actors = sorted((ROOT / folder).glob("*.glb"))
        require(len(actors) == catalog[key]["roles"], f"Subject count mismatch {name}")
        labels = set()
        for j, file in enumerate(actors, 1):
            rel = f"{folder}/{file.name}"
            label = subject(local(rel))
            require(label and label not in labels and file.stem == f"{j:02}-{label}", rel)
            labels.add(label)
            paths.append(rel)
            motion = f"models/motion/{name}/{file.stem}-动作.glb"
            require(subject(local(motion)) == label, motion)
            paths.append(motion)
            if key == "rally" or (key == "orbit" and j == 1):
                variant = "车形" if key == "rally" else "行星"
                form = f"models/forms/{name}/{file.stem}-{variant}.glb"
                require(subject(local(form)) == label, form)
                paths.append(form)
                motion = f"models/motion/{name}/{file.stem}-{variant}-动作.glb"
                require(subject(local(motion)) == label, motion)
                paths.append(motion)
    require(len(set(x.casefold() for x in paths)) == len(paths), "Duplicate release path")
    expected = len(catalog) + 2 * sum(row["roles"] + row.get("alternates", 0) for row in catalog.values())
    expected += sum(len(row.get("views", [])) for row in catalog.values())
    require(len([p for p in paths if p.endswith(".glb")]) == expected, f"Expected {expected} models")
    for name in paths:
        path = local(name)
        if path.suffix in {".glb", ".webp"}:
            continue
        content = path.read_text("utf8")
        require(not PRIVATE.search(content), f"Unexpected local reference in {name}")
        if path.suffix == ".html" and not name.startswith("src/"):
            require(not re.search(r"https?://|<script\s+src|fetch\(|__\w+__", content), name)
    return sorted(paths)


def pair_inventory(names):
    # Build a separate allowlist for the companion. Never copy QA captures,
    # local tooling, gallery-only assets, or unlisted user files.
    wanted = set(CHAPTER_FILES)
    for stem in CHAPTERS:
        wanted.update((f"build/{stem}.html", f"models/{stem}.glb"))
        for kind in ("actors", "motion", "views"):
            folder = f"models/{kind}/{stem}/"
            wanted.update(n for n in names if n.startswith(folder) and n.endswith(".glb"))
    require(wanted.issubset(names), "Missing companion file")
    require(sum(n.endswith(".glb") for n in wanted) == 27, "Expected 27 companion models")
    return sorted(wanted)


def check_links(names):
    from urllib.parse import unquote

    for doc in [n for n in names if n.endswith(".md")]:
        for dest in re.findall(r"\]\(([^)]+)\)", local(doc).read_text("utf8")):
            rel = unquote(dest.split("#")[0])
            directory = rel.endswith("/") and any(name.startswith(rel) for name in names)
            require(not rel or rel in names or directory, f"Unpackaged link in {doc}: {rel}")


def check_build():
    # Read-only regeneration detects stale binaries even when the filename is unchanged.
    for command in [
        [sys.executable, "src/build.py"],
        ["node", "src/export.cjs"],
        ["node", "src/export.cjs", "--views"],
        ["node", "src/export.cjs", "--actors"],
        ["node", "src/export.cjs", "--motion"],
        [sys.executable, "src/studio.py"],
    ]:
        subprocess.run([*command, "--check"], cwd=ROOT, check=True)


def hashes(names):
    return {name: sha256(local(name).read_bytes()).hexdigest() for name in names}


def manifest(digests):
    return "".join(f"{value}  {name}\n" for name, value in digests.items()).encode("utf8")


def verify(path, digests):
    with ZipFile(path) as z:
        require(z.namelist() == [*digests, SUMS], "Unexpected file list or duplicate ZIP entry")
        require(z.read(SUMS) == manifest(digests), "Stale SHA-256 manifest")
        # ZipFile.read checks CRC for every entry. Also compare against the source tree.
        for name, value in digests.items():
            require(sha256(z.read(name)).hexdigest() == value, f"Payload changed in {name}")
    print(path.name, len(digests) + 1, "entries", path.stat().st_size, "bytes verified")


def write(z, name, data):
    info = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    method = ZIP_STORED if name.endswith(".webp") else ZIP_DEFLATED
    z.writestr(info, data, compress_type=method, compresslevel=5)


def pack(digests, target=OUT):
    require(not target.is_symlink() and (not target.exists() or target.is_file()), target.name)
    with tempfile.NamedTemporaryFile(
        prefix=".worlds-", suffix=".partial", dir=target.parent, delete=False
    ) as f:
        tmp = Path(f.name)
    try:
        with ZipFile(tmp, "w", allowZip64=True) as z:
            for name in digests:
                write(z, name, local(name).read_bytes())
            write(z, SUMS, manifest(digests))
        verify(tmp, hashes(digests))
        tmp.replace(target)
        print(target.name, sha256(target.read_bytes()).hexdigest())
    finally:
        tmp.unlink(missing_ok=True)


def self_test():
    # Mutate only small, in-memory fixtures, never the working pages or models.
    from io import BytesIO

    good = {"index.html": sha256(b"test").hexdigest()}
    for problem in ["content", "extra", "sum"]:
        f = BytesIO()
        with ZipFile(f, "w") as z:
            write(z, "index.html", b"stale" if problem == "content" else b"test")
            if problem == "extra":
                write(z, "qa/unwanted.txt", b"extra")
            write(z, SUMS, b"changed" if problem == "sum" else manifest(good))
        try:
            verify(f, good)
        except ValueError as err:
            print("Rejected", problem, str(err))
        else:
            raise RuntimeError("Accepted malformed archive")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    group = ap.add_mutually_exclusive_group()
    group.add_argument(
        "--check", action="store_true", help="check build products without writing a ZIP"
    )
    group.add_argument(
        "--verify", type=Path, nargs="?", const=OUT, help="compare a ZIP with this tree"
    )
    group.add_argument(
        "--verify-pair", type=Path, nargs="?", const=DUO, help="compare a companion ZIP with this tree"
    )
    group.add_argument("--negative", action="store_true", help="reject corrupted ZIP fixtures")
    options = ap.parse_args()
    if options.negative:
        self_test()
    else:
        names = inventory()
        pair = pair_inventory(names)
        check_links(names)
        check_links(pair)
        if options.verify_pair:
            verify(options.verify_pair, hashes(pair))
        elif options.verify:
            verify(options.verify, hashes(names))
        else:
            check_build()
            if not options.check:
                pack(hashes(names))
                pack(hashes(pair), DUO)
            else:
                print(len(names), "gallery files and", len(pair), "companion files checked")
