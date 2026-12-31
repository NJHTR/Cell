"""按 Apple 官方尺寸图（developer.apple.com/accessories/dimensional-drawings）建模：
  - iPhone 18 Pro Max：163.43 × 77.98 × 8.75 mm；屏幕活跃区 156.31 × 72.86，边宽 2.56；玻璃 161.03 × 75.58；
    相机台阶凸出 2.78、镜片玻璃再凸出 2.11；圆角 R≈12；三摄 + 闪光灯 / LiDAR；相机控制键；USB-C + 扬声器孔。
  - iPhone Duo（折叠态）：84.10 × 117.80 × 11.30 mm；外屏活跃区 77.17 × 112.28（玻璃 79.93 × 115.04），四周边宽 3.06；
    双摄横向岛；前摄 φ6.07；铰链脊。
  - MacBook Pro 16：352.93 × 244.23 mm；闭合厚 15.05（含脚垫 17.61）；脚垫 φ21.20；键盘 / 触控板 / 扬声器 / 接口。
  - Apple Watch Series 12 46mm：壳体 40.58 × 46.84；含表冠 42.55；玻璃 38.60 × 44.84；活跃区 32.45 × 36.69；
    背壳到玻璃 9.85、圆顶顶点到玻璃 12.33；表冠 φ9.25/φ7.00，中心 y≈+5.07；侧键中心 y≈−6.04；运动表带。
输出：site/experiment/assets/devices/{iphone-18-pro-max,iphone-duo,macbook-pro-16,watch-46}.webp（RGBA 透明底）
用法：blender.exe -b --python scripts/blender/build_apple_devices.py
环境变量：PREVIEW=1 输出小样到 scripts/.site-preview/apple-devices/；ONLY=iphone,duo,macbook,watch
"""
import bpy, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
import studio_common as sc
from studio_common import superquad, torus, frame_camera
from build_device import rounded_plane
from mathutils import Matrix, Vector

S = 0.025  # 1 mm = 0.025 BU（与概念手机同一量级）


def u(v):
    return v * S


PREVIEW = os.environ.get('PREVIEW', '0') == '1'
ONLY = [s.strip() for s in os.environ.get('ONLY', '').split(',') if s.strip()]
ROOT = common.ROOT
OUT = os.path.join(ROOT, 'scripts', '.site-preview', 'apple-devices') if PREVIEW else os.path.join(ROOT, 'site', 'experiment', 'assets', 'devices')
os.makedirs(OUT, exist_ok=True)
SAMPLES = 40 if PREVIEW else 112
PHONE_SCREEN = os.path.join(ROOT, 'scripts', 'blender', 'assets', 'phone-screen.jpg')
WATCH_FACE = os.path.join(ROOT, 'scripts', 'blender', 'assets', 'watch-face.jpg')
LAPTOP_SCREEN = os.path.join(ROOT, 'scripts', 'blender', 'assets', 'laptop-screen.jpg')
DUO_SCREEN = os.path.join(ROOT, 'scripts', 'blender', 'assets', 'duo-screen.jpg')

CUR = []


def want(k):
    return not ONLY or k in ONLY


def add(obj):
    CUR.append(obj)
    return obj


def smooth_all(obj):
    for p in obj.data.polygons:
        p.use_smooth = True


def rounded_pts(w, h, r, seg=10):
    r = min(r, w / 2 - 1e-6, h / 2 - 1e-6)
    pts = []
    corners = [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]
    for cx, cy, a0 in corners:
        for k in range(seg + 1):
            a = math.radians(a0 + 90 * k / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def slab(name, w, h, d, r, mat=None, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.0, seg=12):
    """圆角矩形厚板（XY 平面轮廓，厚度沿 Z）。"""
    pts = rounded_pts(w, h, r, seg)
    n = len(pts)
    verts = [(x, y, -d / 2) for x, y in pts] + [(x, y, d / 2) for x, y in pts]
    faces = []
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    faces.append(tuple(range(n - 1, -1, -1)))
    faces.append(tuple(range(n, 2 * n)))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    smooth_all(obj)
    if bevel > 0:
        mod = obj.modifiers.new('Bevel', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        mod.limit_method = 'ANGLE'
        mod.angle_limit = math.radians(50)
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        try:
            bpy.ops.object.modifier_apply(modifier=mod.name)
        except Exception as e:
            print('bevel skip', e)
        obj.select_set(False)
        smooth_all(obj)
    return add(obj)


def lens(name, x, y, z, r_out, mat_ring, mat_glass, mat_core, out=-1.0, r_glass=None, r_core=None, thick=None):
    """镜头模组：金属环 + 玻璃球面 + 内芯；out=-1 表示朝 -Z（背面）。"""
    r_glass = r_glass or r_out * 0.82
    r_core = r_core or r_out * 0.36
    ring_in = r_glass * 0.98
    tube = (r_out - ring_in) * 0.5
    if tube <= 0.001:
        tube = r_out * 0.1
    major = r_out - tube
    t_obj = torus(name + '_ring', major=major, minor=tube, loc=(x, y, z), mat=mat_ring)
    add(t_obj)
    g = add(superquad(name + '_glass', r_glass, r_glass, r_glass * 0.28, e1=0.92, e2=0.92, loc=(x, y, z + out * r_glass * 0.16), mat=mat_glass, seg_u=48, seg_v=24))
    add(superquad(name + '_core', r_core, r_core, r_core * 0.16, e1=0.9, e2=0.9, loc=(x, y, z + out * r_glass * 0.34), mat=mat_core, seg_u=32, seg_v=18))
    return g


def button(name, x, y, z, sx, sy, sz, mat, e1=0.7, e2=0.7):
    return add(superquad(name, sx, sy, sz, e1=e1, e2=e2, loc=(x, y, z), mat=mat, seg_u=40, seg_v=24))


def screen_mat(name, img_path, strength=1.08):
    m = common._principled(name, **{
        'Base Color': (0.008, 0.010, 0.014, 1.0), 'Metallic': 0.0, 'Roughness': 0.05,
        'IOR': 1.5, 'Coat Weight': 1.0, 'Coat Roughness': 0.02,
    })
    nt = m.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(img_path)
    tex.extension = 'EXTEND'
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = strength
    return m


MM = {}


def make_mats():
    def P(name, **kw):
        # 把简写键转换为 Blender Principled 输入名
        aliases = {'BaseColor': 'Base Color', 'Coat': 'Coat Weight', 'CoatRoughness': 'Coat Roughness'}
        fixed = {aliases.get(k, k): v for k, v in kw.items()}
        return common._principled(name, **fixed)
    M = {}
    M['titanium'] = P('Titanium', BaseColor=(0.60, 0.62, 0.66, 1.0), Metallic=1.0, Roughness=0.22, Coat=0.25)
    M['titanium_dark'] = P('TitaniumDark', BaseColor=(0.16, 0.19, 0.26, 1.0), Metallic=1.0, Roughness=0.24, Coat=0.3)
    M['aluminum'] = P('Aluminum', BaseColor=(0.52, 0.54, 0.58, 1.0), Metallic=1.0, Roughness=0.30, Coat=0.2)
    M['alu_dark'] = P('AluminumDark', BaseColor=(0.06, 0.07, 0.085, 1.0), Metallic=0.7, Roughness=0.32)
    M['black'] = P('BlackGlass', BaseColor=(0.003, 0.004, 0.006, 1.0), Roughness=0.06, Coat=1.0, CoatRoughness=0.02)
    M['backglass'] = P('BackGlass', BaseColor=(0.010, 0.030, 0.115, 1.0), Metallic=0.25, Roughness=0.16, Coat=1.0, CoatRoughness=0.035)
    M['plateau'] = P('Plateau', BaseColor=(0.016, 0.042, 0.14, 1.0), Metallic=0.35, Roughness=0.13, Coat=1.0, CoatRoughness=0.03)
    M['duo_body'] = P('DuoBody', BaseColor=(0.055, 0.075, 0.13, 1.0), Metallic=0.85, Roughness=0.25, Coat=0.35)
    M['lensring'] = P('LensRing', BaseColor=(0.62, 0.65, 0.70, 1.0), Metallic=1.0, Roughness=0.15)
    M['lensglass'] = P('LensGlass', BaseColor=(0.004, 0.006, 0.012, 1.0), Metallic=0.2, Roughness=0.025, Coat=1.0, CoatRoughness=0.01)
    M['lenscore'] = P('LensCore', BaseColor=(0.02, 0.05, 0.16, 1.0), Metallic=0.5, Roughness=0.08, Coat=1.0)
    M['ceramic'] = P('Ceramic', BaseColor=(0.92, 0.94, 0.96, 1.0), Roughness=0.18, Coat=0.6, CoatRoughness=0.08)
    M['ceramic_warm'] = P('CeramicWarm', BaseColor=(0.98, 0.86, 0.62, 1.0), Roughness=0.25, Coat=0.3)
    M['dark'] = P('DarkCut', BaseColor=(0.004, 0.005, 0.008, 1.0), Roughness=0.2)
    M['port'] = P('Port', BaseColor=(0.01, 0.012, 0.016, 1.0), Roughness=0.35)
    M['key'] = P('Key', BaseColor=(0.012, 0.014, 0.018, 1.0), Roughness=0.42, Coat=0.1)
    M['keycap'] = P('KeyCap', BaseColor=(0.040, 0.043, 0.052, 1.0), Roughness=0.34)
    M['trackpad'] = P('Trackpad', BaseColor=(0.36, 0.38, 0.42, 1.0), Metallic=0.65, Roughness=0.22, Coat=0.4)
    M['rubber'] = P('Rubber', BaseColor=(0.018, 0.035, 0.09, 1.0), Roughness=0.55, Coat=0.15)
    M['rubber_dark'] = P('RubberDark', BaseColor=(0.02, 0.022, 0.028, 1.0), Roughness=0.6)
    M['crown'] = P('Crown', BaseColor=(0.56, 0.60, 0.66, 1.0), Metallic=1.0, Roughness=0.2, Coat=0.3)
    M['sensor'] = P('Sensor', BaseColor=(0.01, 0.015, 0.03, 1.0), Metallic=0.4, Roughness=0.05, Coat=1.0)
    M['orange'] = P('OrangeRing', BaseColor=(1.0, 0.32, 0.08, 1.0), Roughness=0.35, Coat=0.3)
    M['watchcase'] = P('WatchCase', BaseColor=(0.52, 0.56, 0.62, 1.0), Metallic=1.0, Roughness=0.24, Coat=0.3)
    M['watchback'] = P('WatchBack', BaseColor=(0.02, 0.05, 0.14, 1.0), Metallic=0.15, Roughness=0.18, Coat=0.8)
    M['screen_phone'] = screen_mat('PhoneScreen', PHONE_SCREEN)
    M['screen_duo'] = screen_mat('DuoScreen', DUO_SCREEN)
    M['screen_watch'] = screen_mat('WatchScreen', WATCH_FACE, 1.15)
    M['screen_laptop'] = screen_mat('LaptopScreen', LAPTOP_SCREEN, 1.05)
    MM.clear()
    MM.update(M)
    return M


# ---------------- iPhone 18 Pro Max ----------------
def build_iphone18(M):
    W, H, T = 77.98, 163.43, 8.75
    add(superquad('Body', u(W / 2), u(H / 2), u(T / 2), e1=0.17, e2=0.24, mat=M['titanium'], seg_u=160, seg_v=72))
    # 前玻璃 + 活跃屏（玻璃 75.58 × 161.03，活跃区 72.86 × 156.31，边宽 2.56）
    slab('FrontGlass', u(75.58), u(161.03), u(0.7), u(13.2), M['black'], loc=(0, 0, u(T / 2 - 0.33)), bevel=u(0.25))
    add(rounded_plane('Screen', u(72.86), u(156.31), u(11.4), u(T / 2 + 0.075), mat=M['screen_phone']))
    CUR[-1].location.y = u(1.0)
    add(superquad('Island', u(10.6), u(3.1), u(0.10), e1=0.9, e2=0.9, loc=(0, u(H / 2 - 12.6), u(T / 2 + 0.11)), mat=M['dark'], seg_u=64, seg_v=24))
    # 背面玻璃
    slab('BackGlass', u(W - 2.4), u(H - 2.4), u(0.7), u(12.5), M['backglass'], loc=(0, 0, -u(T / 2 - 0.33)), bevel=u(0.25))
    # 全宽相机台阶：台阶凸出 2.78 mm，镜片再凸出 2.11 mm
    pz = -u(T / 2 - 0.25 + 3.0 / 2)
    outer = -u(T / 2 - 0.25 + 3.0)
    slab('CamPlateau', u(68.0), u(38.0), u(3.0), u(11.7), M['plateau'], loc=(0, u(58.2), pz), bevel=u(0.85))
    lz = outer - u(0.5)
    lens('Cam1', u(21.0), u(66.6), lz, u(7.2), M['lensring'], M['lensglass'], M['lenscore'], out=-1.0)
    lens('Cam2', u(21.0), u(49.8), lz, u(7.2), M['lensring'], M['lensglass'], M['lenscore'], out=-1.0)
    lens('Cam3', u(2.0), u(58.2), lz, u(7.2), M['lensring'], M['lensglass'], M['lenscore'], out=-1.0)
    # 闪光灯 / LiDAR / 麦克风
    add(superquad('Flash', u(3.5), u(3.5), u(0.7), e1=0.95, e2=0.95, loc=(-u(24.5), u(67.8), outer - u(0.3)), mat=M['ceramic_warm'], seg_u=40, seg_v=20))
    add(superquad('Lidar', u(3.4), u(3.4), u(0.6), e1=0.95, e2=0.95, loc=(-u(24.5), u(49.0), outer - u(0.25)), mat=M['dark'], seg_u=40, seg_v=20))
    add(superquad('BackMic', u(0.7), u(0.7), u(0.4), e1=0.9, e2=0.9, loc=(-u(24.5), u(58.4), outer - u(0.15)), mat=M['dark'], seg_u=24, seg_v=12))
    # 侧键：左 操作键 / 音量+ / 音量−；右 电源键 + 相机控制（齐平）
    button('ActionBtn', -u(W / 2 + 0.28), u(27.5), 0, u(0.42), u(3.6), u(1.33), M['titanium'])
    button('VolUp', -u(W / 2 + 0.28), u(11.0), 0, u(0.42), u(5.0), u(1.33), M['titanium'])
    button('VolDown', -u(W / 2 + 0.28), -u(6.0), 0, u(0.42), u(5.0), u(1.33), M['titanium'])
    button('PowerBtn', u(W / 2 + 0.28), u(9.0), 0, u(0.42), u(8.0), u(1.33), M['titanium'])
    button('CamControl', u(W / 2 + 0.10), -u(31.5), -u(0.4), u(0.20), u(6.2), u(1.5), M['titanium'], e1=0.6, e2=0.6)
    # 底部：USB-C + 5 扬声器孔 + 2 麦克风孔
    add(superquad('USBC', u(4.35), u(0.55), u(1.3), e1=0.9, e2=0.8, loc=(0, -u(H / 2 + 0.12), 0), mat=M['port'], seg_u=40, seg_v=20))
    for i in range(5):
        add(superquad('Spk%d' % i, u(0.72), u(0.45), u(0.72), e1=0.95, e2=0.95, loc=(u(8.6 + i * 2.1), -u(H / 2 + 0.1), 0), mat=M['port'], seg_u=24, seg_v=12))
    for i in range(2):
        add(superquad('Mic%d' % i, u(0.55), u(0.4), u(0.55), e1=0.95, e2=0.95, loc=(-u(8.2 + i * 2.1), -u(H / 2 + 0.1), 0), mat=M['port'], seg_u=24, seg_v=12))


# ---------------- iPhone Duo（折叠态） ----------------
def build_duo(M):
    W, H, T = 84.10, 117.80, 11.30
    cx = -u(2.2)
    add(superquad('Body', u((W - 3.5) / 2), u(H / 2), u(T / 2), e1=0.19, e2=0.34, loc=(cx, 0, 0), mat=M['duo_body'], seg_u=144, seg_v=64))
    # 铰链脊（右侧）
    hx = u(W / 2 - 5.4)
    h = add(superquad('Hinge', u(5.45), u(H / 2 - 0.5), u(5.45), e1=0.5, e2=0.5, loc=(hx, 0, 0), mat=M['titanium_dark'], seg_u=64, seg_v=40))
    slab('HingeLine', u(0.9), u(H - 4), u(0.25), u(0.4), M['dark'], loc=(hx, 0, u(5.42)))
    slab('HingeLineB', u(0.9), u(H - 4), u(0.25), u(0.4), M['dark'], loc=(hx, 0, -u(5.42)))
    # 外屏（玻璃 79.93 × 115.04，活跃区 77.17 × 112.28，边宽 3.06）
    slab('FrontGlass', u(79.93), u(115.04), u(0.7), u(10.8), M['black'], loc=(cx, 0, u(T / 2 - 0.33)), bevel=u(0.25))
    add(rounded_plane('Screen', u(77.17), u(112.28), u(9.6), u(T / 2 + 0.075), mat=M['screen_duo']))
    CUR[-1].location.x = cx
    CUR[-1].location.y = u(0.6)
    # 前摄开孔 φ6.07（右上）
    add(superquad('PunchHole', u(3.03), u(3.03), u(0.09), e1=0.98, e2=0.98, loc=(cx + u(27.5), u(H / 2 - 12.5), u(T / 2 + 0.10)), mat=M['dark'], seg_u=40, seg_v=20))
    # 背玻璃 + 横向双摄岛（左上）
    slab('BackGlass', u(W - 4.5), u(H - 2.6), u(0.7), u(10.8), M['backglass'], loc=(cx, 0, -u(T / 2 - 0.33)), bevel=u(0.25))
    px = u(W / 2 - 28.0)
    py = u(H / 2 - 17.0)
    pz = -u(T / 2 - 0.25 + 3.0 / 2)
    outer = -u(T / 2 - 0.25 + 3.0)
    slab('CamIsland', u(51.0), u(24.5), u(3.0), u(12.0), M['plateau'], loc=(px, py, pz), bevel=u(0.85))
    lz = outer - u(0.45)
    lens('DuoCam1', px + u(11.5), py, lz, u(7.2), M['lensring'], M['lensglass'], M['lenscore'], out=-1.0)
    lens('DuoCam2', px - u(5.0), py, lz, u(7.2), M['lensring'], M['lensglass'], M['lenscore'], out=-1.0)
    add(superquad('DuoFlash', u(2.7), u(2.7), u(0.6), e1=0.95, e2=0.95, loc=(px - u(18.8), py + u(3.2), outer - u(0.25)), mat=M['ceramic_warm'], seg_u=36, seg_v=18))
    add(superquad('DuoSensor', u(2.5), u(2.5), u(0.5), e1=0.95, e2=0.95, loc=(px - u(18.8), py - u(4.6), outer - u(0.2)), mat=M['dark'], seg_u=36, seg_v=18))
    # 侧键（左缘）
    button('DuoKey1', -u(W / 2 + 0.25), u(12.0), 0, u(0.4), u(7.5), u(1.5), M['titanium_dark'])
    button('DuoKey2', -u(W / 2 + 0.25), -u(4.0), 0, u(0.4), u(5.5), u(1.5), M['titanium_dark'])
    # 底部 USB-C + 扬声器
    add(superquad('DuoUSBC', u(4.35), u(0.55), u(1.3), e1=0.9, e2=0.8, loc=(cx, -u(H / 2 + 0.12), 0), mat=M['port'], seg_u=40, seg_v=20))
    for i in range(5):
        add(superquad('DuoSpk%d' % i, u(0.72), u(0.45), u(0.72), e1=0.95, e2=0.95, loc=(cx + u(8.4 + i * 2.1), -u(H / 2 + 0.1), 0), mat=M['port'], seg_u=24, seg_v=12))


# ---------------- MacBook Pro 16 ----------------
def curved_strap(name, width, thick, y0, z0, R, deg, mat, bottom=False, seg=22, holes=False):
    """沿 YZ 平面圆弧扫出的表带（从 y0,z0 沿 +Y（或 −Y）出发，向下/后弯曲）。"""
    th_max = math.radians(deg)
    cy = y0
    cz = z0 - R
    verts = []
    faces = []
    for i in range(seg + 1):
        th = th_max * i / seg
        sgn = -1.0 if bottom else 1.0
        for rr in (R - thick / 2, R + thick / 2):
            for sx in (-width / 2, width / 2):
                y = cy + sgn * rr * math.sin(th)
                z = cz + rr * math.cos(th)
                verts.append((sx, y, z))
    # ring order: [inner-left, inner-right, outer-left, outer-right]
    for i in range(seg):
        a = i * 4
        b = (i + 1) * 4
        faces += [(a, a + 1, b + 1, b), (a + 2, b + 2, b + 3, a + 3), (a, b, b + 2, a + 2), (a + 1, a + 3, b + 3, b + 1)]
    faces += [(0, 2, 3, 1), (seg * 4, seg * 4 + 1, seg * 4 + 3, seg * 4 + 2)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    smooth_all(obj)
    mod = obj.modifiers.new('Bevel', 'BEVEL')
    mod.width = thick * 0.28
    mod.segments = 3
    mod.limit_method = 'ANGLE'
    mod.angle_limit = math.radians(60)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    try:
        bpy.ops.object.modifier_apply(modifier=mod.name)
    except Exception as e:
        print('strap bevel skip', e)
    obj.select_set(False)
    smooth_all(obj)
    if holes:
        # 表带孔（沿弧线分布的小圆片）
        for k in range(6):
            th = th_max * (0.42 + 0.085 * k)
            rr = R
            y = cy - rr * math.sin(th) * 1.0 if bottom else cy + rr * math.sin(th)
            z = cz + (R + thick / 2 + 0.002)
            h = add(superquad('StrapHole%d' % k, u(1.9), u(1.9), thick * 0.16, e1=0.95, e2=0.95, loc=(0, y, z - (thick * 0.02)), mat=MM['rubber_dark'], seg_u=24, seg_v=12))
            h.rotation_euler = (th * (1 if bottom else -1), 0, 0)
    return add(obj)


def build_macbook(M):
    # 闭合尺寸 352.93 × 244.23，厚 15.05（无脚垫）/17.61（含 2.56 脚垫）；展开约 102°
    W, D = 352.93, 244.23
    foot = 2.56
    base_t = 10.6
    lid_t = 4.6
    z_floor = 0.0
    # 4 个脚垫 φ21.20
    for sx in (-1, 1):
        for sy in (-1, 1):
            f = add(superquad('Foot%d%d' % (sx, sy), u(10.6), u(10.6), u(foot / 2), e1=0.92, e2=0.92, loc=(sx * u(W / 2 - 27.0), sy * u(D / 2 - 26.5), u(foot / 2)), mat=M['rubber_dark'], seg_u=40, seg_v=24))
    # 底座（顶面 = 脚垫 + 底座厚度）
    z_base_bot = u(foot)
    z_base_top = u(foot + base_t)
    base_zc = (z_base_bot + z_base_top) / 2
    slab('Base', u(W), u(D), u(base_t), u(14.5), M['aluminum'], loc=(0, 0, base_zc), bevel=u(1.6))
    # 键盘凹槽 + 键帽 6 行 × 14 列
    kw, kd = 17.6, 16.4
    gap = 1.9
    kb_w = 14 * kw + 13 * gap
    kb_x0 = -kb_w / 2 + kw / 2
    kb_y0 = u(92.0)
    slab('KeyboardWell', u(kb_w + 8), u(6 * kd + 5 * gap + 10), u(0.4), u(4.0), M['key'], loc=(0, kb_y0 - u((6 * kd + 5 * gap) / 2 - kd / 2), z_base_top + u(0.05)))
    for r in range(5):
        for c in range(14):
            x = kb_x0 + c * (kw + gap)
            y = kb_y0 - r * (kd + gap)
            slab('Key%d_%d' % (r, c), u(kw - 0.8), u(kd - 0.8), u(0.9), u(2.4), M['keycap'], loc=(u(x), u(y), z_base_top + u(0.35)), bevel=u(0.35), seg=6)
    y5 = kb_y0 - 5 * (kd + gap)
    for c in (0, 1, 2, 3, 10, 11, 12, 13):
        slab('Key5_%d' % c, u(kw - 0.8), u(kd - 0.8), u(0.9), u(2.4), M['keycap'], loc=(u(kb_x0 + c * (kw + gap)), u(y5), z_base_top + u(0.35)), bevel=u(0.35), seg=6)
    space_w = 5 * (kw + gap) - gap - 0.8
    slab('KeySpace', u(space_w), u(kd - 0.8), u(0.9), u(2.4), M['keycap'], loc=(u(-(kw + gap) * 0.5), u(y5), z_base_top + u(0.35)), bevel=u(0.35), seg=6)
    # 两侧扬声器格栅
    for sx in (-1, 1):
        slab('SpeakerGrill%d' % sx, u(18), u(108), u(0.35), u(2.6), M['dark'], loc=(sx * u(148.0), u(43.0), z_base_top + u(0.06)))
    # 触控板（玻璃）
    slab('Trackpad', u(162), u(100), u(0.4), u(6.0), M['trackpad'], loc=(0, -u(64.0), z_base_top + u(0.12)), bevel=u(0.2))
    # 转轴
    hy = u(D / 2 - 10.5)
    hz = z_base_top - u(1.0)
    hcyl = add(superquad('HingeCyl', u(155), u(4.6), u(4.4), e1=0.95, e2=0.95, loc=(0, hy, hz), mat=M['alu_dark'], seg_u=80, seg_v=32))
    # 屏幕盖（本地 XY 平面，+Z 为屏幕正面，随后绕 X 旋转 78° 立起，底部接转轴）
    Wl, Dl = W, 236.0
    lid_th = 4.6
    lid_objs_start = len(CUR)
    slab('LidShell', u(Wl), u(Dl), u(lid_th), u(14.5), M['aluminum'], loc=(0, 0, 0), bevel=u(1.4))
    slab('LidGlass', u(Wl - 8.0), u(Dl - 8.0), u(0.6), u(10.5), M['black'], loc=(0, 0, u(lid_th / 2 + 0.05)), bevel=u(0.2))
    scr = add(rounded_plane('LaptopScreen', u(344.0), u(222.5), u(7.0), u(lid_th / 2 + 0.40), mat=M['screen_laptop']))
    scr.location.y = u(7.5)
    # 刘海
    add(superquad('Notch', u(13.0), u(3.4), u(0.15), e1=0.7, e2=0.8, loc=(0, u(Dl / 2 - 11.0), u(lid_th / 2 + 0.44)), mat=M['dark'], seg_u=40, seg_v=16))
    lid_objs = CUR[lid_objs_start:]
    # 旋转并定位到转轴：lid 本地原点为中心，底边 local y=-Dl/2
    ang = math.radians(78.0)
    rot = Matrix.Rotation(ang, 4, 'X')
    pivot = Vector((0, u(Dl / 2), 0))
    # 目标：本地底边中心落到 (0, hy, hz + u(1.0))，且屏幕正面朝 -Y 略微朝上
    target = Vector((0, hy + u(4.0), hz + u(3.4)))
    # 先绕原点旋转，再把本地底边中心 (0, u(Dl/2)? 不：底边 local y=-Dl/2) 移到 target
    bottom_local = Vector((0, -u(Dl / 2), 0))
    bottom_rot = rot @ bottom_local
    mat = Matrix.Translation(target - bottom_rot) @ rot
    for o in lid_objs:
        o.matrix_world = mat @ o.matrix_world
    # 侧边接口（深色内嵌）
    # 左侧：SD 卡、USB-C、HDMI；右侧：耳机孔、2× USB-C、MagSafe
    def port(name, side, y, h, w, mat_=None):
        x = side * u(W / 2 - 2.0)
        add(superquad(name, u(2.2), u(w / 2), u(h / 2), e1=0.85, e2=0.8, loc=(x + side * u(0.2), u(y), z_base_top - u(4.4)), mat=mat_ or M['port'], seg_u=36, seg_v=18))
    # 左：SD 24×2.0，USB-C 8.6×2.6，HDMI 14×4.0
    port('PortSD', -1, 26, 2.0, 24.0)
    port('PortUSBC_L', -1, 2, 2.6, 8.7)
    port('PortHDMI', -1, -24, 4.0, 14.0)
    # 右：耳机 3.5、USB-C ×2、MagSafe 椭圆
    add(superquad('PortJack', u(2.4), u(1.75), u(1.75), e1=0.95, e2=0.95, loc=(u(W / 2), u(34), z_base_top - u(4.4)), mat=M['port'], seg_u=32, seg_v=18))
    port('PortUSBC_R1', 1, 8, 2.6, 8.7)
    port('PortUSBC_R2', 1, -8, 2.6, 8.7)
    port('PortMagSafe', 1, -34, 2.8, 11.0)


# ---------------- Apple Watch Series 12 46mm ----------------
def build_watch(M):
    Wc, Hc = 40.58, 46.84
    Tb = 9.85
    # 表壳：圆角方形鹅卵石体
    add(superquad('Case', u(Wc / 2), u(Hc / 2), u(Tb / 2), e1=0.34, e2=0.46, mat=M['watchcase'], seg_u=128, seg_v=56))
    # 前盖玻璃 38.60 × 44.84 与活跃区 32.45 × 36.69
    slab('CoverGlass', u(38.60), u(44.84), u(1.5), u(13.6), M['black'], loc=(0, 0, u(Tb / 2 - 0.45)), bevel=u(0.6))
    add(rounded_plane('WatchScreen', u(32.45), u(36.69), u(10.2), u(Tb / 2 + 0.36), mat=M['screen_watch']))
    # 表冠：右侧偏上（中心 y≈+5.07，表冠 φ9.25 / 中心盘 φ7.00）
    cy, cz = u(5.2), u(0.6)
    cxo = u(Wc / 2 + 0.6)
    add(superquad('CrownBase', u(2.4), u(5.0), u(5.0), e1=0.9, e2=0.9, loc=(cxo - u(0.8), cy, cz), mat=M['watchcase'], seg_u=40, seg_v=24))
    add(superquad('CrownBody', u(2.4), u(4.6), u(4.6), e1=0.88, e2=0.88, loc=(cxo + u(1.2), cy, cz), mat=M['crown'], seg_u=48, seg_v=24))
    # 防滑齿纹：沿 X 轴排列的细环
    for i in range(7):
        t = torus('CrownRidge%d' % i, major=u(4.45), minor=u(0.5), loc=(cxo + u(0.1 + i * 0.55), cy, cz), rot=(0, math.radians(90), 0), mat=M['crown'])
        add(t)
    add(torus('CrownAccent', major=u(4.82), minor=u(0.42), loc=(cxo - u(1.15), cy, cz), rot=(0, math.radians(90), 0), mat=M['orange']))
    add(superquad('CrownCap', u(0.5), u(4.6), u(4.6), e1=0.9, e2=0.9, loc=(cxo + u(3.55), cy, cz), mat=M['crown'], seg_u=48, seg_v=24))
    # 侧键：右侧偏下（中心 y≈−6.04）
    button('SideButton', u(Wc / 2 + 0.55), -u(7.6), u(0.4), u(0.85), u(6.8), u(2.1), M['watchcase'], e1=0.6, e2=0.65)
    # 背面：蓝宝石传感器圆顶（顶点到玻璃 12.33 → 背壳外凸约 2.48）+ 8 颗传感器 + 充电环
    dome_z = -u(Tb / 2 - 0.9)
    add(superquad('SensorDome', u(12.2), u(12.2), u(1.7), e1=0.92, e2=0.92, loc=(0, 0, dome_z - u(0.5)), mat=M['sensor'], seg_u=72, seg_v=32))
    for i in range(8):
        a = math.radians(i * 45.0)
        add(superquad('SensorDot%d' % i, u(1.25), u(1.25), u(0.35), e1=0.95, e2=0.95, loc=(u(6.6) * math.cos(a), u(6.6) * math.sin(a), dome_z - u(2.35)), mat=M['lenscore'], seg_u=24, seg_v=12))
    add(torus('ChargeRing', major=u(9.0), minor=u(0.32), loc=(0, 0, dome_z - u(2.12)), mat=M['dark']))
    # 左侧扬声器长孔 + 麦克风孔
    add(superquad('SpeakerSlot', u(0.55), u(7.2), u(0.9), e1=0.9, e2=0.85, loc=(-u(Wc / 2 - 0.1), 0, 0), mat=M['port'], seg_u=32, seg_v=16))
    add(superquad('MicHole', u(0.45), u(0.7), u(0.7), e1=0.95, e2=0.95, loc=(-u(Wc / 2 - 0.1), u(13.0), 0), mat=M['port'], seg_u=24, seg_v=12))
    # 运动表带：上下两段从表壳背面弯出，形成环
    y0 = u(Hc / 2 - 1.5)
    z0 = -u(3.0)
    curved_strap('BandTop', u(23.0), u(2.8), y0, z0, u(60.0), 96.0, M['rubber'], bottom=False, holes=False)
    curved_strap('BandBottom', u(23.0), u(2.8), -y0, z0, u(60.0), 92.0, M['rubber'], bottom=True, holes=True)
    # 表耳连接件（表带与表壳之间金属滑块）
    for sy in (-1, 1):
        slab('Lug%d' % sy, u(25.5), u(6.0), u(6.5), u(2.8), M['watchcase'], loc=(0, sy * u(Hc / 2 - 1.0), -u(2.2)), bevel=u(0.6))


# ---------------- 灯光 / 相机 / 渲染 ----------------
def add_studio_reflector(name, loc, rot, size, color, strength):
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


def fit_bounds(objs, elev=26.0):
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


def shoot(key, builder, name, rx, ry, rz, zloc, elev, margin, res, lens=78.0, fstop=16.0, refl=1.0):
    t0 = time.time()
    global CUR
    CUR = []
    r = (int(res[0] * (0.5 if PREVIEW else 1)), int(res[1] * (0.5 if PREVIEW else 1)))
    scene = sc.reset_studio(samples=SAMPLES, res=r, floor_rough=0.24)
    scene.render.film_transparent = True
    scene.use_nodes = False
    fl = bpy.data.objects.get('Floor')
    if fl:
        fl.visible_camera = False
    big = max(res) / 1200.0
    add_studio_reflector('FrontSoft', (0, -9.0 * big, 2.8 * big), (math.radians(90), 0, 0), (20 * big, 14 * big), (0.46, 0.58, 0.86), 0.95 * refl)
    add_studio_reflector('FrontWarm', (6.0 * big, -5.5 * big, 1.2 * big), (math.radians(90), 0, math.radians(-30)), (6 * big, 7 * big), (1.0, 0.72, 0.5), 0.8 * refl)
    add_studio_reflector('FrontTop', (0, -2.0, 8.5 * big), (0, 0, 0), (12 * big, 5 * big), (0.92, 0.96, 1.0), 1.0 * refl)
    M = make_mats()
    builder(M)
    meshes = [o for o in CUR if o.type == 'MESH']
    root = bpy.data.objects.new('Root', None)
    bpy.context.collection.objects.link(root)
    for o in meshes:
        o.parent = root
    root.matrix_world = (Matrix.Translation((0, 0, zloc)) @ Matrix.Rotation(math.radians(rx), 4, 'X')
                         @ Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Rotation(math.radians(ry), 4, 'Y'))
    bpy.context.view_layer.update()
    center, hw, hh = fit_bounds(meshes, elev=elev)
    frame_camera(scene, target=(center.x, center.y, center.z), width=hw * 2, height=hh * 2, elev=elev, lens=lens, aspect=r[0] / r[1], margin=margin, fstop=fstop)
    out = os.path.join(OUT, name + '.webp')
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.quality = 88 if PREVIEW else 91
    scene.render.filepath = out
    bpy.ops.render.render(write_still=True)
    print('SHOT', name, round(time.time() - t0, 1), 's ->', out)


def main():
    if want('iphone'):
        shoot('iphone', build_iphone18, 'iphone-18-pro-max-front', rx=64, ry=-22, rz=-4, zloc=1.05, elev=26, margin=1.22, res=(1200, 1500), fstop=14)
        shoot('iphone', build_iphone18, 'iphone-18-pro-max-back', rx=64, ry=158, rz=4, zloc=1.05, elev=26, margin=1.22, res=(1200, 1500), fstop=14)
    if want('duo'):
        shoot('duo', build_duo, 'iphone-duo-front', rx=62, ry=24, rz=4, zloc=1.05, elev=26, margin=1.22, res=(1200, 1500), fstop=14)
        shoot('duo', build_duo, 'iphone-duo-back', rx=62, ry=158, rz=4, zloc=1.05, elev=26, margin=1.22, res=(1200, 1500), fstop=14)
    if want('macbook'):
        # 笔记本建模时已立起屏幕（屏幕法线朝 -Y），这里只做小角度后仰与转向
        shoot('macbook', build_macbook, 'macbook-pro-16', rx=-8, ry=-27, rz=0, zloc=1.4, elev=22, margin=1.22, res=(1600, 1200), fstop=16, refl=0.6)
    if want('watch'):
        shoot('watch', build_watch, 'watch-46-front', rx=56, ry=-38, rz=-4, zloc=1.5, elev=24, margin=1.14, res=(1200, 1500), fstop=18, refl=0.55)
        shoot('watch', build_watch, 'watch-46-back', rx=56, ry=152, rz=5, zloc=1.5, elev=24, margin=1.14, res=(1200, 1500), fstop=18, refl=0.55)



if __name__ == '__main__':
    main()
