"""实验场 01 · 手机滚动爆炸图（透明底序列帧 + 4 个分层隔离特写 + 锚点元数据）
输出：
  site/experiment/assets/exploded/frame-01..25.webp（1200×1200 RGBA，帧数常量 N_FRAMES 需与 experiment.js 的 EX_N 一致）
  site/experiment/assets/exploded/layers/{screen,frame,back,camera}.webp（1000×1000 RGBA）
  site/experiment/assets/exploded/meta.json（每帧图层锚点归一化坐标）
用法：blender.exe -b --python scripts/blender/build_exploded.py
环境变量：PREVIEW=1 输出小样到 scripts/.site-preview/exploded/；META_ONLY=1 只重算 meta.json；SKIP_LAYERS=1 只重渲帧序列
"""
import bpy, math, os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import ROOT, smooth, assign, sphere
import common
import studio_common as sc
from studio_common import superquad, frame_camera
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view
import build_device as bd

PREVIEW = os.environ.get('PREVIEW', '0') == '1'
META_ONLY = os.environ.get('META_ONLY', '0') == '1'
SKIP_LAYERS = os.environ.get('SKIP_LAYERS', '0') == '1'
OUT = os.path.join(ROOT, 'scripts', '.site-preview', 'exploded') if PREVIEW else os.path.join(ROOT, 'site', 'experiment', 'assets', 'exploded')
os.makedirs(os.path.join(OUT, 'layers'), exist_ok=True)
RES = 800 if PREVIEW else 1200
LAYER_RES = 700 if PREVIEW else 1000
SAMPLES = 48 if PREVIEW else 104
N_FRAMES = 25

RX, RY, RZ = 58.0, -40.0, -6.0
RIG_LOC = (0.0, 0.0, 1.0)
OFFSETS = {'screen': 2.35, 'frame': 0.0, 'back': -2.15, 'camera': -4.85}
ANCHORS = {
    'screen': (0.0, 0.0, 0.16),
    'frame': (0.0, 0.0, 0.0),
    'back': (0.0, 0.0, -0.16),
    'camera': (-0.44, 1.34, -0.25),
}
LAYER_OF = {
    'Bezel': 'screen', 'Screen': 'screen', 'DynamicIsland': 'screen',
    'Frame': 'frame', 'PowerBtn': 'frame', 'VolUp': 'frame', 'VolDown': 'frame', 'ActionBtn': 'frame',
    'BackPlate': 'back',
}


def layer_of(name):
    return LAYER_OF.get(name, 'camera')


def add_studio_reflector(name, loc, rot, size, color, strength):
    """只被反射 / 折射看到的前置柔光板（visible_camera=False，给透明底下的金属与玻璃提供影棚反光）。"""
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = (size[0], size[1], 1)
    m = bpy.data.materials.new(name + 'M')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*color, 1)
    em.inputs['Strength'].default_value = strength
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    o.data.materials.append(m)
    o.visible_camera = False
    o.visible_glossy = True
    o.visible_transmission = True
    o.visible_diffuse = False
    return o


def build_scene(res, samples):
    scene = sc.reset_studio(samples=samples, res=(res, res), floor_rough=0.24)
    scene.render.film_transparent = True
    scene.use_nodes = False
    fl = bpy.data.objects.get('Floor')
    if fl:
        fl.visible_camera = False
    # 前置柔光反射板：让钛金属中框与镜片在透明底上仍有影棚反光
    add_studio_reflector('FrontSoft', (0, -7.0, 2.5), (math.radians(90), 0, 0), (14, 11), (0.46, 0.58, 0.86), 0.95)
    add_studio_reflector('FrontWarm', (4.5, -4.5, 1.2), (math.radians(90), 0, math.radians(-30)), (4.0, 5.0), (1.0, 0.72, 0.5), 0.8)
    add_studio_reflector('FrontTop', (0, -2.0, 7.5), (0, 0, 0), (10, 4.0), (0.92, 0.96, 1.0), 1.0)
    objs = bd.build_phone()
    rig = bpy.data.objects.new('Rig', None)
    bpy.context.collection.objects.link(rig)
    for o in objs:
        o.parent = rig
    rig.matrix_world = Matrix.Translation(RIG_LOC) @ Matrix.Rotation(math.radians(RX), 4, 'X') @ Matrix.Rotation(math.radians(RZ), 4, 'Z') @ Matrix.Rotation(math.radians(RY), 4, 'Y')
    base_z = {o.name: o.location.z for o in objs}
    base_mat = {o.name: o.matrix_local.copy() for o in objs}
    layers = {k: [] for k in OFFSETS}
    for o in objs:
        layers[layer_of(o.name)].append(o)
    return scene, rig, objs, base_z, base_mat, layers


CAM_PIVOT = Vector((-0.44, 1.34, -0.25))


def set_explode(objs, base_z, base_mat, t):
    for o in objs:
        lk = layer_of(o.name)
        if lk == 'camera':
            ang = math.pi * t
            piv = CAM_PIVOT + Vector((0, 0, OFFSETS['camera'] * t))
            scl = 1.0 + 0.38 * t
            o.matrix_local = Matrix.Translation(piv) @ Matrix.Rotation(ang, 4, 'Y') @ Matrix.Scale(scl, 4) @ Matrix.Translation(-CAM_PIVOT) @ base_mat[o.name]
        else:
            o.location.z = base_z[o.name] + OFFSETS[lk] * t
    bpy.context.view_layer.update()


def fit_bounds(objs, elev=30.0):
    pts = []
    for o in objs:
        if o.type != 'MESH':
            continue
        for c in o.bound_box:
            pts.append(o.matrix_world @ Vector(c))
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    center = (mn + mx) * 0.5
    er = math.radians(elev)
    right = Vector((1, 0, 0))
    up = Vector((0, math.sin(er), math.cos(er)))
    hw = max(abs((p - center).dot(right)) for p in pts)
    hh = max(abs((p - center).dot(up)) for p in pts)
    return center, hw, hh


def make_camera(scene, center, hw, hh, elev=30.0, lens=72.0, aspect=1.0, margin=1.06, fstop=14.0):
    return frame_camera(scene, target=(center.x, center.y, center.z), width=hw * 2, height=hh * 2,
                        elev=elev, lens=lens, aspect=aspect, margin=margin, fstop=fstop)


def render_webp(scene, path, quality=90):
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.quality = quality
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def make_all():
    t0 = time.time()
    scene, rig, objs, base_z, base_mat, layers = build_scene(RES, SAMPLES)
    # 起点：合拢手机居中；终点：完全拆开；逐帧对相机做平滑变焦
    set_explode(objs, base_z, base_mat, 0.0)
    c0, w0, h0 = fit_bounds(objs, elev=30)
    set_explode(objs, base_z, base_mat, 1.0)
    c1, w1, h1 = fit_bounds(objs, elev=30)
    if PREVIEW:
        for t, name in [(0.0, 'preview-t0'), (0.5, 'preview-t05'), (1.0, 'preview-t1')]:
            set_explode(objs, base_z, base_mat, t)
            center = c0.lerp(c1, t)
            hw = w0 + (w1 - w0) * t
            hh = h0 + (h1 - h0) * t
            make_camera(scene, center, hw, hh, elev=30, lens=72, aspect=1.0, margin=1.16)
            render_webp(scene, os.path.join(OUT, name + '.webp'), 88)
            print('PREVIEW', name, round(time.time() - t0, 1), 's')
            if t == 0.0:
                # 也保存一下自动锚点，方便前端调试
                pass
        # isolated camera layer preview
        set_explode(objs, base_z, base_mat, 1.0)
        for k in layers:
            for o in objs:
                o.hide_render = o not in layers[k]
        vis = [o for o in objs if not o.hide_render]
        c, hw, hh = fit_bounds(vis, elev=30)
        # camera layer is small; render overview instead? keep layer camera
        make_camera(scene, c, hw, hh, elev=30, lens=72, aspect=1.0, margin=1.2)
        render_webp(scene, os.path.join(OUT, 'preview-layer-camera.webp'), 88)
        print('PREVIEW layer camera', round(time.time() - t0, 1), 's')
        return

    anchors = {k: [] for k in OFFSETS}
    for i in range(N_FRAMES):
        t = i / (N_FRAMES - 1)
        # ease camera slightly so zoom-out feels smooth
        s = t * t * (3 - 2 * t)
        set_explode(objs, base_z, base_mat, t)
        center = c0.lerp(c1, s)
        hw = w0 + (w1 - w0) * s
        hh = h0 + (h1 - h0) * s
        cam = make_camera(scene, center, hw, hh, elev=30, lens=72, aspect=1.0, margin=1.16)
        bpy.context.view_layer.update()
        for k, a in ANCHORS.items():
            if k == 'camera':
                ci = next(o for o in objs if o.name == 'CameraIsland')
                wp = ci.matrix_world.translation.copy()
            else:
                wp = rig.matrix_world @ Vector((a[0], a[1], a[2] + OFFSETS[k] * t))
            co = world_to_camera_view(scene, cam, wp)
            anchors[k].append([round(co.x, 5), round(co.y, 5)])
        if not META_ONLY:
            render_webp(scene, os.path.join(OUT, 'frame-%02d.webp' % (i + 1)), 88)
            print('FRAME', i + 1, '/', N_FRAMES, round(time.time() - t0, 1), 's')
    meta = {
        'frames': N_FRAMES,
        'aspect': 1.0,
        'layers': list(OFFSETS.keys()),
        'anchors': anchors,
    }
    with open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f)
    if META_ONLY:
        print('META DONE')
        return

    # 4 个分层隔离特写
    if SKIP_LAYERS:
        print('EXPLODED DONE (skip layers) in', round(time.time() - t0, 1), 's')
        return
    set_explode(objs, base_z, base_mat, 1.0)
    for k, olist in layers.items():
        for o in objs:
            o.hide_render = o not in olist
        vis = [o for o in objs if not o.hide_render]
        scene.render.resolution_x = LAYER_RES
        scene.render.resolution_y = LAYER_RES
        c, hw, hh = fit_bounds(vis, elev=30)
        make_camera(scene, c, hw, hh, elev=30, lens=72, aspect=1.0, margin=1.18)
        render_webp(scene, os.path.join(OUT, 'layers', k + '.webp'), 90)
        print('LAYER', k, round(time.time() - t0, 1), 's')
    for o in objs:
        o.hide_render = False
    print('EXPLODED DONE in', round(time.time() - t0, 1), 's')


make_all()
