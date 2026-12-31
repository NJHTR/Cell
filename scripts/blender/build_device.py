"""实验场 01 · 3D 手机设备建模与影棚渲染（Blender 4.5 / Cycles）
输出：site/experiment/assets/device/{phone-hero,phone-front,phone-screen,phone-back}.webp（RGBA 透明底抠像，直接落在页面底色上）
用法：blender.exe -b --python scripts/blender/build_device.py
环境变量 PREVIEW=1 输出小样到 scripts/.site-preview/device/；ONLY=hero,front,screen,back
"""
import bpy, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import ROOT, smooth, assign, sphere
import common
import studio_common as sc
from studio_common import superquad, torus, render_shot, frame_camera
from mathutils import Matrix, Vector

PREVIEW = os.environ.get('PREVIEW', '0') == '1'
TRANS = os.environ.get('TRANS', '1') == '1'
ONLY = [s.strip() for s in os.environ.get('ONLY', '').split(',') if s.strip()]
OUT = os.path.join(ROOT, 'scripts', '.site-preview', 'device') if PREVIEW else os.path.join(ROOT, 'site', 'experiment', 'assets', 'device')
os.makedirs(OUT, exist_ok=True)
SAMPLES = 96 if PREVIEW else 192
RES = (880, 1100) if PREVIEW else (1280, 1600)
SCREEN_IMG = os.path.join(ROOT, 'scripts', 'blender', 'assets', 'phone-screen.jpg')


def want(n):
    return not ONLY or n in ONLY


def rounded_plane(name, w, h, r, z, mat=None, seg=10):
    """带圆角的平面网格（扇形三角化 + 线性 UV，用于屏幕与黑边）。"""
    pts = []
    corners = [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]
    for cx, cy, a0 in corners:
        for k in range(seg + 1):
            a = math.radians(a0 + 90 * k / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a), z))
    n = len(pts)
    verts = [(0, 0, z)] + pts
    faces = []
    for i in range(n):
        faces.append((0, 1 + i, 1 + (i + 1) % n))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    uv = mesh.uv_layers.new(name='UVMap')
    for li, loop in enumerate(mesh.loops):
        v = mesh.vertices[loop.vertex_index].co
        uv.data[li].uv = (v.x / w + 0.5, v.y / h + 0.5)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if mat:
        assign(obj, mat)
    return obj


def screen_material():
    m = common._principled('ScreenM', **{
        'Base Color': (0.008, 0.010, 0.014, 1.0),
        'Metallic': 0.0,
        'Roughness': 0.05,
        'IOR': 1.5,
        'Coat Weight': 1.0,
        'Coat Roughness': 0.02,
    })
    nt = m.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(SCREEN_IMG)
    tex.extension = 'EXTEND'
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = 1.08
    return m


def build_phone():
    """真实的 iPhone 18 Pro Max 模型（按 Apple 官方尺寸图，见 build_apple_devices.py / docs/research/apple-dimensional-drawings.md）。"""
    import build_apple_devices as bad
    bad.CUR = []
    M = bad.make_mats()
    bad.build_iphone18(M)
    return list(bad.CUR)


def place(objs, rx, ry, rz, loc):
    rig = bpy.data.objects.new('PhoneRig', None)
    bpy.context.collection.objects.link(rig)
    for o in objs:
        if o.parent is None:
            o.parent = rig
    mat = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rx), 4, 'X') @ Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Rotation(math.radians(ry), 4, 'Y')
    rig.matrix_world = mat
    return rig


def make_shot(name, rx, ry, rz, loc_z, target, width, height, elev=27, margin=1.12, fstop=5.0, lens=78, bg_offset=(0.0, 0.0), bg_scale=1.0, bg_rot=0.0, floor_rough=0.24):
    t0 = time.time()
    scene = sc.reset_studio(samples=SAMPLES, res=RES, bg_offset=bg_offset, bg_scale=bg_scale, bg_rot=bg_rot, floor_rough=floor_rough)
    if TRANS:
        scene.render.film_transparent = True
        scene.use_nodes = False
        fl = bpy.data.objects.get('Floor')
        if fl:
            fl.visible_camera = False
    objs = build_phone()
    place(objs, rx, ry, rz, (0, 0, loc_z))
    frame_camera(scene, target=target, width=width, height=height, elev=elev, lens=lens, aspect=RES[0] / RES[1], margin=margin, fstop=fstop)
    out = os.path.join(OUT, name + '.webp')
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA' if TRANS else 'RGB'
    scene.render.image_settings.quality = 90 if PREVIEW else 92
    scene.render.filepath = out
    bpy.ops.render.render(write_still=True)
    print('DONE', name, round(time.time() - t0, 1), 's ->', out)


if __name__ == '__main__':
    # 正面 3/4 主视觉
    if want('hero'):
        make_shot('phone-hero', rx=66, ry=-24, rz=-5, loc_z=1.0, target=(0, 0, 0.92), width=4.2, height=5.7, elev=27, margin=1.06, bg_offset=(0.02, 0.02), bg_scale=1.0)
    # 正面（故事章节 01）
    if want('front'):
        make_shot('phone-front', rx=67, ry=-14, rz=-3, loc_z=1.0, target=(0, 0, 0.95), width=3.6, height=5.4, elev=27, margin=1.1, bg_offset=(0.14, 0.02), bg_scale=1.12, bg_rot=180)
    # 屏幕上半特写（故事章节 02）
    if want('screen'):
        make_shot('phone-screen', rx=68, ry=-12, rz=-2, loc_z=1.0, target=(0, -0.15, 1.76), width=2.55, height=3.3, elev=26, margin=1.08, fstop=4.0, bg_offset=(-0.1, 0.05), bg_scale=1.12, lens=86)
    # 背面 3/4（故事章节 03）
    if want('back'):
        make_shot('phone-back', rx=66, ry=158, rz=4, loc_z=1.0, target=(0, 0, 0.95), width=4.1, height=5.6, elev=27, margin=1.08, bg_offset=(-0.08, 0.04), bg_scale=1.1, bg_rot=180, floor_rough=0.27)

    # 保存建模源文件与 GLB
    if not PREVIEW:
        try:
            common.save_blend(os.path.join(ROOT, '3d', 'blend', 'device-kit.blend'))
            meshes = [o for o in bpy.data.objects if o.type == 'MESH']
            common.export_glb(meshes, os.path.join(ROOT, '3d', 'glb', 'device-kit.glb'))
            print('EXPORTED device-kit.glb', len(meshes), 'meshes; SAVED device-kit.blend')
        except Exception as e:
            print('save failed', e)
