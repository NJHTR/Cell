"""实验场 01 · 手机滚动爆炸图（旋转 + 平移 + 分层展开 + 镜头推拉，透明底序列帧 + 4 个分层隔离特写 + 锚点元数据）
输出：
  site/experiment/assets/exploded/frame-01..40.webp（1200×1200 RGBA，帧数常量 N_FRAMES 需与 experiment.js 的 EX_N 一致）
  site/experiment/assets/exploded/layers/{screen,frame,back,camera}.webp（1000×1000 RGBA）
  site/experiment/assets/exploded/meta.json（每帧图层锚点归一化坐标）
用法：blender.exe -b --python scripts/blender/build_exploded.py
环境变量：PREVIEW=1 输出小样到 scripts/.site-preview/exploded/；META_ONLY=1 只重算 meta.json；SKIP_LAYERS=1 只重渲帧序列
"""
import bpy, math, os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
import studio_common as sc
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view
import build_device as bd

PREVIEW = os.environ.get('PREVIEW', '0') == '1'
META_ONLY = os.environ.get('META_ONLY', '0') == '1'
SKIP_LAYERS = os.environ.get('SKIP_LAYERS', '0') == '1'
OUT = os.path.join(ROOT := common.ROOT, 'scripts', '.site-preview', 'exploded') if PREVIEW else os.path.join(common.ROOT, 'site', 'experiment', 'assets', 'exploded')
os.makedirs(os.path.join(OUT, 'layers'), exist_ok=True)
RES = 800 if PREVIEW else 1200
LAYER_RES = 700 if PREVIEW else 1000
SAMPLES = 48 if PREVIEW else 104
N_FRAMES = 40

# ---------------- 编排曲线（t = 滚动进度 0..1） ----------------
K_RX = [(0, 64), (0.35, 59), (0.75, 53), (1, 52)]          # 俯仰：镜头从高俯视慢慢压低
K_RY = [(0, -24), (0.32, -36), (0.78, -54), (1, -60)]        # 偏航：手机自转，逐步转出背面与右侧
K_RZ = [(0, 10), (0.4, 2), (0.8, -7), (1, -8)]              # 滚转：整体侧倾摆动
K_LOCX = [(0, 0.25), (0.5, 0.0), (1, -0.25)]                 # 整机平移
K_LOCY = [(0, 0.25), (1, -0.05)]
K_LOCZ = [(0, 1.20), (0.4, 0.90), (0.8, 0.40), (1, 0.25)]
K_ELEV = [(0, 28), (0.5, 30), (1, 31)]                       # 相机仰角
K_AZIM = [(0, 10), (0.4, 4), (0.8, -3), (1, -4)]           # 相机环绕方位角
K_MARGIN = [(0, 1.11), (0.08, 1.075), (0.4, 1.20), (0.62, 1.26), (0.82, 1.21), (1, 1.06)]  # 放大 → 拉远 → 推近

OFFSETS = {'screen': 2.35, 'frame': 0.0, 'back': -2.15, 'camera': -4.85}
LAYER_OF = {
    'FrontGlass': 'screen', 'Screen': 'screen', 'Island': 'screen',
    'Body': 'frame', 'ActionBtn': 'frame', 'VolUp': 'frame', 'VolDown': 'frame', 'PowerBtn': 'frame', 'CamControl': 'frame',
    'USBC': 'frame', 'Spk0': 'frame', 'Spk1': 'frame', 'Spk2': 'frame', 'Spk3': 'frame', 'Spk4': 'frame', 'Mic0': 'frame', 'Mic1': 'frame',
    'BackGlass': 'back',
}
# 非相机层的局部位移 / 局部旋转（度）/ 旋转支点（手机局部坐标）/ 展开时间窗
LAYER_MOTION = {
    'screen': {'off': (-0.60, 0.35, 2.55), 'rot': (-12.0, 16.0, -5.0), 'piv': (0.0, 0.0, 0.10), 'span': (0.05, 0.62)},
    'frame':  {'off': (0.0, 0.0, -0.08),  'rot': (0.0, -3.0, 4.0),   'piv': (0.0, 0.0, 0.0),  'span': (0.08, 0.60)},
    'back':   {'off': (0.75, -0.45, -2.25), 'rot': (10.0, -18.0, 6.0), 'piv': (0.0, 0.0, -0.10), 'span': (0.09, 0.66)},
}
CAM_PIVOT = Vector((0.0, 1.455, -0.14))
CAM_OFF = (1.30, -1.50, -2.15)
CAM_SPAN = (0.12, 0.74)
CAM_ROT = (6.0, 180.0, -12.0)   # 相机台阶局部 Rx / Ry(翻转) / Rz
CAM_SCALE = 0.16


def layer_of(name):
    return LAYER_OF.get(name, 'camera')


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def span(t, a, b):
    return ease((t - a) / (b - a))


def key(t, keys):
    if t <= keys[0][0]:
        return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t <= t1:
            return v0 + (v1 - v0) * ease((t - t0) / (t1 - t0))
    return keys[-1][1]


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
    add_studio_reflector('FrontSoft', (0, -7.0, 2.5), (math.radians(90), 0, 0), (18, 13), (0.46, 0.58, 0.86), 0.95)
    add_studio_reflector('FrontWarm', (5.5, -4.5, 1.2), (math.radians(90), 0, math.radians(-30)), (5.0, 6.0), (1.0, 0.72, 0.5), 0.8)
    add_studio_reflector('FrontTop', (0, -2.0, 8.0), (0, 0, 0), (12, 5.0), (0.92, 0.96, 1.0), 1.0)
    objs = bd.build_phone()
    rig = bpy.data.objects.new('Rig', None)
    bpy.context.collection.objects.link(rig)
    for o in objs:
        o.parent = rig
    base_mat = {o.name: o.matrix_local.copy() for o in objs}
    layers = {k: [] for k in OFFSETS}
    for o in objs:
        layers[layer_of(o.name)].append(o)
    return scene, rig, objs, base_mat, layers


def set_pose(rig, objs, base_mat, t):
    """整机旋转 + 平移；四层按各自时间窗展开（位移 + 局部旋转），三摄模组翻转放大。"""
    rx, ry, rz = key(t, K_RX), key(t, K_RY), key(t, K_RZ)
    rig.matrix_world = (Matrix.Translation((key(t, K_LOCX), key(t, K_LOCY), key(t, K_LOCZ)))
                        @ Matrix.Rotation(math.radians(rx), 4, 'X')
                        @ Matrix.Rotation(math.radians(rz), 4, 'Z')
                        @ Matrix.Rotation(math.radians(ry), 4, 'Y'))
    for o in objs:
        lk = layer_of(o.name)
        if lk == 'camera':
            e = span(t, *CAM_SPAN)
            rot = (Matrix.Rotation(math.radians(CAM_ROT[1] * e), 4, 'Y')
                   @ Matrix.Rotation(math.radians(CAM_ROT[2] * e), 4, 'Z')
                   @ Matrix.Rotation(math.radians(CAM_ROT[0] * e), 4, 'X'))
            scl = 1.0 + CAM_SCALE * e
            off = Matrix.Translation(Vector(CAM_OFF) * e)
            o.matrix_local = (off @ Matrix.Translation(CAM_PIVOT) @ rot @ Matrix.Scale(scl, 4)
                              @ Matrix.Translation(-CAM_PIVOT) @ base_mat[o.name])
        else:
            m = LAYER_MOTION[lk]
            e = span(t, *m['span'])
            off = Matrix.Translation(Vector(m['off']) * e)
            rx2, ry2, rz2 = [math.radians(a * e) for a in m['rot']]
            piv = Vector(m['piv'])
            rot = Matrix.Rotation(ry2, 4, 'Y') @ Matrix.Rotation(rx2, 4, 'X') @ Matrix.Rotation(rz2, 4, 'Z')
            o.matrix_local = off @ Matrix.Translation(piv) @ rot @ Matrix.Translation(-piv) @ base_mat[o.name]
    bpy.context.view_layer.update()


def fit_bounds(objs, elev=30.0, azim=0.0):
    pts = []
    for o in objs:
        if o.type != 'MESH':
            continue
        for c in o.bound_box:
            pts.append(o.matrix_world @ Vector(c))
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    center = (mn + mx) * 0.5
    er, ar = math.radians(elev), math.radians(azim)
    right = Vector((math.cos(ar), math.sin(ar), 0.0))
    up = Vector((-math.sin(ar) * math.sin(er), math.cos(ar) * math.sin(er), math.cos(er)))
    hw = max(abs((p - center).dot(right)) for p in pts)
    hh = max(abs((p - center).dot(up)) for p in pts)
    return center, hw, hh


def frame_camera_orbit(scene, center, hw, hh, elev=30.0, azim=0.0, lens=72.0, aspect=1.0, margin=1.16, fstop=18.0):
    """环绕相机：保持俯视仰角，按方位角绕 Z 轴环绕，并按包围尺寸自动调整距离。"""
    tan_h = 18.0 / lens
    tan_v = (18.0 / aspect) / lens
    dist = max(hw / tan_h, hh / tan_v) * margin
    er, ar = math.radians(elev), math.radians(azim)
    loc = center + Vector((math.sin(ar) * math.cos(er), -math.cos(ar) * math.cos(er), math.sin(er))) * dist
    cam = sc.add_camera(loc, target=(center.x, center.y, center.z), lens=lens)
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = dist
    cam.data.dof.aperture_fstop = fstop
    return cam


def camera_for_pose(scene, objs, t):
    elev, azim, margin = key(t, K_ELEV), key(t, K_AZIM), key(t, K_MARGIN)
    center, hw, hh = fit_bounds(objs, elev=elev, azim=azim)
    cam = frame_camera_orbit(scene, center, hw, hh, elev=elev, azim=azim, lens=72.0, aspect=1.0, margin=margin)
    return cam


def layer_center(layers, k):
    pts = []
    for o in layers[k]:
        if o.type != 'MESH':
            continue
        for c in o.bound_box:
            pts.append(o.matrix_world @ Vector(c))
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return (mn + mx) * 0.5


def render_webp(scene, path, quality=90):
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.quality = quality
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def make_all():
    t0 = time.time()
    scene, rig, objs, base_mat, layers = build_scene(RES, SAMPLES)
    if PREVIEW:
        for t in (0.0, 0.08, 0.2, 0.4, 0.6, 0.8, 1.0):
            set_pose(rig, objs, base_mat, t)
            camera_for_pose(scene, objs, t)
            render_webp(scene, os.path.join(OUT, 'preview-t%02d.webp' % int(round(t * 10))), 88)
            print('PREVIEW', t, round(time.time() - t0, 1), 's')
        return

    anchors = {k: [] for k in OFFSETS}
    for i in range(N_FRAMES):
        t = i / (N_FRAMES - 1)
        set_pose(rig, objs, base_mat, t)
        cam = camera_for_pose(scene, objs, t)
        bpy.context.view_layer.update()
        for k in OFFSETS:
            wp = layer_center(layers, k)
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
    set_pose(rig, objs, base_mat, 1.0)
    for k, olist in layers.items():
        for o in objs:
            o.hide_render = o not in olist
        vis = [o for o in objs if not o.hide_render]
        scene.render.resolution_x = LAYER_RES
        scene.render.resolution_y = LAYER_RES
        c, hw, hh = fit_bounds(vis, elev=28, azim=8)
        frame_camera_orbit(scene, c, hw, hh, elev=28, azim=8, lens=72, aspect=1.0, margin=1.18)
        render_webp(scene, os.path.join(OUT, 'layers', k + '.webp'), 90)
        print('LAYER', k, round(time.time() - t0, 1), 's')
    for o in objs:
        o.hide_render = False
    print('EXPLODED DONE in', round(time.time() - t0, 1), 's')


make_all()
