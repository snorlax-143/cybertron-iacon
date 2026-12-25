"""Optional real Blender import check. Only runs with --background --factory-startup.

blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python checks/blender.py -- all
This script opens no .blend file, saves no scene and renders no frames.
"""

import argparse
import json
import math
from pathlib import Path
import struct
import sys

import bpy

ROOT = Path(__file__).resolve().parents[1] / "models"


def require(ok, reason):
    if not ok:
        raise RuntimeError(reason)


def inspect(path):
    with path.open("rb") as f:
        header = struct.unpack("<4sIII4s", f.read(20))
        doc = json.loads(f.read(header[3]))
    fields = doc["scenes"][0]["extras"]
    action = fields["observation"] == "motion"
    faces = sum(
        doc["accessors"][pr["indices"]]["count"] // 3
        for n in doc["nodes"]
        if "mesh" in n
        for pr in doc["meshes"][n["mesh"]]["primitives"]
    )
    targets = sum(len(m.get("weights", ())) for m in doc["meshes"])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 30
    scene.render.fps_base = 1
    scene.frame_start = 0
    scene.frame_set(0)
    require("FINISHED" in bpy.ops.import_scene.gltf(filepath=str(path)), "Import failed")
    objects = list(scene.objects)
    meshes = [ob for ob in objects if ob.type == "MESH"]
    require(len([ob for ob in objects if ob.type == "CAMERA"]) == 1, "Camera")
    require(faces and faces == sum(len(ob.data.polygons) for ob in meshes), "Geometry")
    require(all(ob.data.uv_layers and ob.active_material for ob in meshes), "UV or material")
    require(len([im for im in bpy.data.images if im.size[0] and im.size[1]]) >= 3, "Textures")
    blocks = [ob.data.shape_keys for ob in meshes if ob.data.shape_keys]
    require(sum(len(key.key_blocks) - 1 for key in blocks) == targets, "Shape keys")
    require(bool(bpy.data.actions) == action, "Animation")
    first = None
    motion = shape = 0.0
    for u in [0, 0.225, 0.563, 0.785, 1] if action else [0]:
        t = fields.get("duration", 0) * 30 * u
        scene.frame_set(math.floor(t), subframe=t % 1)
        world = [value for ob in meshes for row in ob.matrix_world for value in row]
        shapes = [key.value for keys in blocks for key in keys.key_blocks[1:]]
        require(all(map(math.isfinite, world + shapes)), "Nonfinite value")
        if first is None:
            first, neutral = world, shapes
        motion = max(motion, max(abs(a - b) for a, b in zip(world, first)))
        shape = max(shape, max((abs(a - b) for a, b in zip(shapes, neutral)), default=0.0))
    if action:
        require(motion > 1e-5, "Frozen action")
    if targets:
        require(shape > 1e-6, "Frozen shape keys")
    return [1, faces, int(action), targets, int(targets > 0)]


def main():
    require(
        bpy.app.background and "--factory-startup" in sys.argv and not bpy.data.filepath,
        "Use a new background process",
    )
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "group",
        choices=["all", "main", "actors", "forms", "motion", "views", "sample"],
        nargs="?",
        default="sample",
    )
    ap.add_argument("scenes", nargs="*", type=int)
    args = ap.parse_args(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else [])
    totals = [0] * 5
    for whole in sorted(ROOT.glob("*.glb")):
        if args.scenes and int(whole.name[:2]) not in args.scenes:
            continue
        for folder in ("main", "actors", "forms", "motion", "views"):
            if args.group not in {"all", "sample", folder}:
                continue
            paths = (
                [whole] if folder == "main" else sorted((ROOT / folder / whole.stem).glob("*.glb"))
            )
            if args.group == "sample" and folder != "main":
                paths = paths[:2]
            for path in paths:
                print("Import", path.relative_to(ROOT).as_posix(), flush=True)
                totals = [a + b for a, b in zip(totals, inspect(path))]
            if paths:
                print("OK", whole.stem, folder, len(paths), flush=True)
    require(totals[0], "No files")
    if args.group == "all" and not args.scenes:
        catalog = json.loads((ROOT.parent / "src" / "catalog.json").read_text("utf8"))
        clips = sum(row["roles"] + row.get("alternates", 0) for row in catalog.values())
        views = sum(len(row.get("views", [])) for row in catalog.values())
        require(totals[0] == len(catalog) + views + clips * 2 and totals[2] == clips, "Incomplete distribution")
    print(
        "Passed",
        bpy.app.version_string,
        dict(zip(("files", "triangles", "actions", "targets", "flexible"), totals)),
        flush=True,
    )


if __name__ == "__main__":
    main()
