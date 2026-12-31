"""实验场 01 · On Device 连续手机序列（透明底 4:5，与 Hero 同机位起步 → 正面 → 锁屏特写 → 翻转到背面）
输出：site/experiment/assets/journey/frame-01..30.webp（1024×1280 RGBA）
用法：blender.exe -b --python scripts/blender/build_journey.py
环境变量：PREVIEW=1 渲染 6 个关键时刻小样到 scripts/.site-preview/journey/
"""
import bpy, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
import studio_common as sc
from studio_common import frame_camera
from mathutils import Matrix
import build_device as bd

PREVIEW = os.environ.get('PREVIEW', '0') == '1'
OUT = os.path.join(common.ROOT, 'scripts', '.site-preview', 'journey') if PREVIEW else os.path.join(common.ROOT, 'site', 'experiment', 'assets', 'journey')
os.makedirs(OUT, exist_ok=True)
N_FRAMES = 30
RES = (600, 750) if PREVIEW else (1024, 1280)
SAMPLES = 40 if PREVIEW else 112

# 关键姿态（与 build_device.py 的 hero / front / screen / back 同机位）
# 参数：rx/ry/rz 整机旋转，loc_z 高度；tx/ty/tz 相机目标，width/height 取景范围，elev 仰角，margin 留白，fstop 景深，lens 焦距
POSES = [
    (0.0, dict(rx=66, ry=-24, rz=-5, loc_z=1.0, tx=0.0, ty=0.0, tz=0.92, width=4.2, height=5.7, elev=27, margin=1.06, fstop=5.0, lens=78)),
    (1 / 3, dict(rx=67, ry=-14, rz=-3, loc_z=1.0, tx=0.0, ty=0.0, tz=0.95, width=3.6, height=5.4, elev=27, margin=1.10, fstop=5.0, lens=78)),
    (2 / 3, dict(rx=68, ry=-12, rz=-2, loc_z=1.0, tx=0.0, ty=-0.15, tz=1.76, width=2.55, height=3.3, elev=26, margin=1.08, fstop=4.0, lens=86)),
    (1.0, dict(rx=66, ry=158, rz=4, loc_z=1.0, tx=0.0, ty=0.0, tz=0.95, width=4.1, height=5.6, elev=27, margin=1.08, fstop=5.0, lens=78)),
]
KEYS = ['rx', 'ry', 'rz', 'loc_z', 'tx', 'ty', 'tz', 'width', 'height', 'elev', 'margin', 'fstop', 'lens']


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def pose_at(t):
    for (t0, a), (t1, b) in zip(POSES, POSES[1:]):
        if t <= t1:
            k = ease((t - t0) / (t1 - t0))
            return {name: a[name] + (b[name] - a[name]) * k for name in KEYS}
    return dict(POSES[-1][1])


def build():
    scene = sc.reset_studio(samples=SAMPLES, res=RES, floor_rough=0.24, bg_offset=(0.02, 0.02), bg_scale=1.0)
    scene.render.film_transparent = True
    scene.use_nodes = False
    fl = bpy.data.objects.get('Floor')
    if fl:
        fl.visible_camera = False
    objs = bd.build_phone()
    rig = bpy.data.objects.new('PhoneRig', None)
    bpy.context.collection.objects.link(rig)
    for o in objs:
        o.parent = rig
    return scene, rig


def apply_pose(rig, p):
    rig.matrix_world = (Matrix.Translation((0, 0, p['loc_z']))
                        @ Matrix.Rotation(math.radians(p['rx']), 4, 'X')
                        @ Matrix.Rotation(math.radians(p['rz']), 4, 'Z')
                        @ Matrix.Rotation(math.radians(p['ry']), 4, 'Y'))


def render_frame(scene, rig, t, path, quality=86):
    p = pose_at(t)
    apply_pose(rig, p)
    cam = frame_camera(scene, target=(p['tx'], p['ty'], p['tz']), width=p['width'], height=p['height'],
                       elev=p['elev'], lens=p['lens'], aspect=RES[0] / RES[1], margin=p['margin'], fstop=p['fstop'])
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.quality = quality
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam, do_unlink=True)


def make_all():
    t0 = time.time()
    scene, rig = build()
    if PREVIEW:
        for t in (0.0, 0.12, 1 / 3, 0.5, 2 / 3, 0.83, 1.0):
            render_frame(scene, rig, t, os.path.join(OUT, 'preview-t%03d.webp' % int(round(t * 100))), 88)
            print('PREVIEW', round(t, 3), round(time.time() - t0, 1), 's')
        return
    for i in range(N_FRAMES):
        t = i / (N_FRAMES - 1)
        render_frame(scene, rig, t, os.path.join(OUT, 'frame-%02d.webp' % (i + 1)), 86)
        print('FRAME', i + 1, '/', N_FRAMES, round(time.time() - t0, 1), 's')
    print('JOURNEY DONE in', round(time.time() - t0, 1), 's')


make_all()
