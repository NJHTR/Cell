"""实验场 01 · 摄影棚级液态玻璃 3D 组件（精细建模 + Cycles 全画幅渲染）
输出预览到 scripts/.site-preview/studio/*.webp；正式产物写入 site/experiment/assets/studio/。
用法：blender.exe -b --python scripts/blender/build_studio_kit.py
可用环境变量 ONLY=switch,button 只渲染部分对象；PREVIEW=1 输出小尺寸到 .site-preview。
"""
import bpy, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import ROOT, smooth, assign, sphere
import common
import studio_common as sc
from studio_common import superquad, star_solid, torus, text_mesh, render_shot, frame_camera, rig_and_place

ONLY = [s.strip() for s in os.environ.get('ONLY', '').split(',') if s.strip()]
PREVIEW = os.environ.get('PREVIEW', '0') == '1'
SAVE_ONLY = os.environ.get('SAVE_ONLY', '0') == '1'
OUT = os.path.join(ROOT, 'scripts', '.site-preview', 'studio') if PREVIEW else os.path.join(ROOT, 'site', 'experiment', 'assets', 'studio')
os.makedirs(OUT, exist_ok=True)
SAMPLES = 96 if PREVIEW else 224
RES = (1100, 800) if PREVIEW else (1440, 1080)


def want(name):
    return not ONLY or name in ONLY


# ---------------- 对象建模 ----------------
def build_switch(M):
    objs = []
    shell = superquad('SwitchShell', 1.58, 0.64, 0.42, e1=0.58, e2=0.36, mat=M['blue'])
    knob = sphere('SwitchKnob', radius=0.50, loc=(0.70, 0, 0.37), mat=M['ceramic'], segments=80, rings=56)
    knob.scale = (1, 1, 0.95)
    # 轨道左侧磨砂小标记条，增加材质层次
    mark = superquad('SwitchMark', 0.20, 0.075, 0.045, e1=0.7, e2=0.6, loc=(-0.72, 0, 0.43), mat=M['frost_solid'])
    objs += [shell, knob, mark]
    return objs, (64, 0, -15), (0, 0, 0.34), {'width': 3.5, 'height': 2.1, 'elev': 31}


def build_button(M):
    objs = []
    shell = superquad('BtnShell', 1.62, 0.68, 0.42, e1=0.58, e2=0.38, mat=M['clear'])
    glow = superquad('BtnLabel', 0.60, 0.17, 0.12, e1=0.68, e2=0.58, loc=(0, 0, 0.26), mat=M['frost_solid'])
    txt = text_mesh('BtnText', 'Continue', size=0.24, loc=(0, 0, 0.445), mat=M['white'], font_path='C:/Windows/Fonts/segoeuib.ttf', extrude=0.014, bevel_depth=0.004)
    objs += [shell, glow, txt]
    return objs, (62, 0, -14), (0, 0, 0.32), {'width': 3.5, 'height': 2.1, 'elev': 31}


def build_slider(M):
    objs = []
    track = superquad('SliderTrack', 2.28, 0.38, 0.27, e1=0.58, e2=0.38, mat=M['frost'])
    fill = superquad('SliderFill', 1.02, 0.28, 0.22, e1=0.60, e2=0.42, loc=(-0.92, 0, 0.16), mat=M['blue'])
    knob = sphere('SliderKnob', radius=0.46, loc=(0.66, 0, 0.35), mat=M['ceramic'], segments=80, rings=56)
    knob.scale = (1, 1, 0.96)
    # 轨道右侧三颗磨砂刻度点
    ticks = []
    for i, x in enumerate([1.42, 1.68, 1.94]):
        ticks.append(superquad('Tick%d' % i, 0.055, 0.055, 0.045, e1=0.8, e2=0.8, loc=(x, 0, 0.24), mat=M['frost_solid']))
    objs += [track, fill, knob] + ticks
    return objs, (62, 0, -13), (0, 0, 0.34), {'width': 5.1, 'height': 1.9, 'elev': 30}


def build_lens(M):
    ball = sphere('Lens', radius=1.05, loc=(0, 0, 0), mat=M['clear'], segments=128, rings=96)
    return [ball], (0, 0, 0), (0, 0, 0.02), {'width': 2.6, 'height': 2.5, 'elev': 34, 'target_z': -0.12}


def build_emblem(M):
    objs = []
    tile = superquad('EmblemTile', 1.34, 1.34, 0.46, e1=0.52, e2=0.42, mat=M['clear'])
    star = star_solid('EmblemStar', radius=0.80, thickness=0.22, loc=(0, 0, 0.46), mat=M['frost_solid'], bevel_w=0.07, waist=0.30)
    objs += [tile, star]
    return objs, (58, 0, -17), (0, 0, 0.55), {'width': 3.6, 'height': 3.5, 'elev': 33}


def build_panel(M):
    objs = []
    slab = superquad('PanelSlab', 1.38, 1.02, 0.30, e1=0.50, e2=0.42, mat=M['clear'])
    bar1 = superquad('Bar1', 0.42, 0.095, 0.075, e1=0.7, e2=0.55, loc=(-0.55, 0.42, 0.28), mat=M['frost_solid'])
    bar2 = superquad('Bar2', 0.30, 0.085, 0.075, e1=0.7, e2=0.55, loc=(-0.67, 0.16, 0.28), mat=M['frost_solid'])
    orb = sphere('Orb', radius=0.21, loc=(0.64, -0.38, 0.27), mat=M['blue'], segments=64, rings=40)
    toggle = superquad('MiniToggle', 0.23, 0.12, 0.06, e1=0.7, e2=0.55, loc=(-0.5, -0.48, 0.29), mat=M['blue'])
    kn = sphere('MiniKnob', radius=0.135, loc=(-0.38, -0.48, 0.32), mat=M['ceramic'], segments=48, rings=32)
    objs += [slab, bar1, bar2, orb, toggle, kn]
    return objs, (58, 0, -16), (0, 0, 0.45), {'width': 3.6, 'height': 3.0, 'elev': 32}


def build_dock(M):
    objs = []
    shell = superquad('DockShell', 1.74, 0.56, 0.34, e1=0.60, e2=0.36, mat=M['clear'])
    xs = [-0.78, -0.26, 0.26, 0.78]
    mats = [M['frost_solid'], M['blue'], M['frost_solid'], M['ceramic']]
    for i, (x, m) in enumerate(zip(xs, mats)):
        objs.append(superquad('DockIcon%d' % i, 0.205, 0.205, 0.07, e1=0.62, e2=0.45, loc=(x, 0, 0.30), mat=m))
    # 第一枚图标上叠一颗小星，呼应品牌
    star = star_solid('DockStar', radius=0.10, thickness=0.05, loc=(-0.78, 0, 0.37), mat=M['chrome'], bevel_w=0.015, waist=0.34, steps=18, segs=4)
    objs.append(star)
    return objs, (60, 0, -14), (0, 0, 0.34), {'width': 3.9, 'height': 1.7, 'elev': 31}


def build_search(M):
    objs = []
    shell = superquad('SearchShell', 1.60, 0.44, 0.32, e1=0.62, e2=0.38, mat=M['clear'])
    field = superquad('SearchField', 1.00, 0.17, 0.085, e1=0.7, e2=0.55, loc=(0.22, 0, 0.26), mat=M['frost_solid'])
    ring = torus('SearchRing', major=0.125, minor=0.036, loc=(-0.94, 0.03, 0.32), mat=M['ceramic'])
    handle = superquad('SearchHandle', 0.055, 0.15, 0.032, e1=0.75, e2=0.65, loc=(-1.08, -0.13, 0.30), rot=(0, 0, math.radians(-45)), mat=M['ceramic'])
    caret = superquad('SearchCaret', 0.022, 0.16, 0.03, e1=0.8, e2=0.7, loc=(-0.58, 0, 0.32), mat=M['blue'])
    objs += [shell, field, ring, handle, caret]
    return objs, (61, 0, -14), (0, 0, 0.32), {'width': 3.7, 'height': 1.8, 'elev': 31}


def build_hero(M):
    objs, _, _, _ = build_emblem(M)
    rig_and_place(objs, rot=(53, 0, -21), loc=(-2.2, 0.55, 1.05), scale=1.16)
    objs, _, _, _ = build_lens(M)
    rig_and_place(objs, rot=(0, 0, 0), loc=(2.2, 0.35, 0.48), scale=1.18)
    objs, _, _, _ = build_switch(M)
    rig_and_place(objs, rot=(62, 0, -14), loc=(0.55, -1.65, 0.68), scale=0.90)
    objs, _, _, _ = build_slider(M)
    rig_and_place(objs, rot=(65, 0, -9), loc=(-1.85, -2.1, 0.58), scale=0.80)
    objs, _, _, _ = build_button(M)
    rig_and_place(objs, rot=(58, 0, 11), loc=(0.35, 1.9, 1.55), scale=0.72)

SHOTS = [
    ('switch', build_switch, {'bg_offset': (0.0, 0.0), 'bg_scale': 1.0}),
    ('button', build_button, {'bg_offset': (0.12, 0.05), 'bg_scale': 1.12, 'bg_rot': 180}),
    ('slider', build_slider, {'bg_offset': (-0.08, 0.02), 'bg_scale': 1.15}),
    ('lens', build_lens, {'bg_offset': (0.0, 0.0), 'bg_scale': 1.0}),
    ('emblem', build_emblem, {'bg_offset': (0.06, 0.04), 'bg_scale': 1.18, 'bg_rot': 180}),
    ('panel', build_panel, {'bg_offset': (-0.10, 0.06), 'bg_scale': 1.2}),
    ('dock', build_dock, {'bg_offset': (0.08, -0.04), 'bg_scale': 1.15, 'bg_rot': 180}),
    ('search', build_search, {'bg_offset': (-0.05, -0.02), 'bg_scale': 1.1}),
]

for name, builder, opts in SHOTS:
    if SAVE_ONLY or not want(name):
        continue
    t0 = time.time()
    scene = sc.reset_studio(samples=SAMPLES, res=RES, bg_offset=opts.get('bg_offset', (0, 0)), bg_scale=opts.get('bg_scale', 1.0), bg_rot=opts.get('bg_rot', 0.0))
    M = sc.make_materials()
    objs, rot, loc, cam = builder(M)
    rig_and_place(objs, rot=rot, loc=loc)
    target_z = cam.get('target_z', 0.05)
    frame_camera(scene, target=(0, 0, target_z), width=cam['width'], height=cam['height'], elev=cam.get('elev', 32), lens=78, aspect=RES[0] / RES[1], margin=1.12, fstop=4.0)
    reveal = superquad('Reveal', 0.01, 0.01, 0.01, mat=None) if False else None
    out = os.path.join(OUT, name + '.webp')
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.quality = 90 if PREVIEW else 92
    scene.render.filepath = out
    bpy.ops.render.render(write_still=True)
    print('DONE', name, round(time.time() - t0, 1), 's ->', out)

if want('hero'):
    t0 = time.time()
    hres = (880, 660) if PREVIEW else (1760, 1320)
    scene = sc.reset_studio(samples=(64 if PREVIEW else 224), res=hres, bg_offset=(0.02, 0.02), bg_scale=1.0, floor_rough=0.27)
    M = sc.make_materials()
    build_hero(M)
    frame_camera(scene, target=(0, 0, 0.08), width=9.2, height=6.7, elev=27, lens=72, aspect=hres[0] / hres[1], margin=1.04, fstop=5.0)
    out = os.path.join(OUT, 'hero.webp')
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.quality = 90 if PREVIEW else 92
    scene.render.filepath = out
    if not SAVE_ONLY:
        bpy.ops.render.render(write_still=True)
        print('DONE hero', round(time.time() - t0, 1), 's ->', out)

# 保存 Blender 源文件与 GLB（实验场 01 的 3D 资产源）
if (not PREVIEW) and (SAVE_ONLY or want('hero')):
    blend_path = os.path.join(ROOT, '3d', 'blend', 'studio-kit.blend')
    common.save_blend(blend_path)
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    try:
        common.export_glb(meshes, os.path.join(ROOT, '3d', 'glb', 'studio-kit.glb'))
        print('EXPORTED studio-kit.glb', len(meshes), 'meshes')
    except Exception as e:
        print('glb export failed', e)
    print('SAVED', blend_path)
    if SAVE_ONLY:
        import sys as _sys
        _sys.exit(0)
