"""Cell UI 3D 液态玻璃组件套装（Button / Switch / Slider / Lens / Panel）
输出：
  3d/{glb,obj,stl}/glass-*.{glb,obj,stl}
  site/assets/3d/{glass-button,glass-switch,glass-slider,glass-lens,glass-panel}.webp（透明单件）
  site/assets/3d/hero-kit.webp（透明主视觉组合，Hero / CTA 用）
  site/assets/3d/cta-emblem.webp（CTA 小尺寸徽标组合）
  docs/images/3d-kit-dark.webp（深色展示图，文档 / README 用）
"""
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

GLASS_BLUE = (0.84, 0.93, 1.0, 1.0)
ACCENT = (0.16, 0.48, 1.0, 1.0)
WHITE = (0.97, 0.985, 1.0, 1.0)

def mats():
    return {
        'glass': glass('G_Glass', tint=GLASS_BLUE, roughness=0.012, ior=1.5, coat=0.65),
        'accent': glass('G_Accent', tint=ACCENT, roughness=0.03, ior=1.48, coat=0.5),
        'frost': frosted('G_Frost', tint=(0.96, 0.985, 1.0, 1.0), roughness=0.24, ior=1.45),
        'ceramic': ceramic('G_Ceramic', color=WHITE, roughness=0.18, emission=0.08),
        'star': ceramic('G_Star', color=WHITE, roughness=0.2, emission=0.06),
    }

def studio_world_deep():
    return studio_world(top=(0.86, 0.95, 1.0), mid=(0.04, 0.2, 0.72), bot=(1.0, 0.5, 0.28), strength=0.95)

def lights_key(target=(0, 0, 0)):
    add_area('Key', (-3.4, -4.2, 4.8), target=target, energy=1200, size=4.0, color=(1.0, 0.98, 0.95))
    add_area('Fill', (4.6, -2.4, 2.4), target=target, energy=900, size=5.0, color=(0.55, 0.75, 1.0))
    add_area('Rim', (0.5, 4.2, 4.6), target=target, energy=1000, size=4.0, color=(0.8, 0.9, 1.0))
    add_area('Warm', (-3.6, 1.6, -1.6), target=target, energy=650, size=3.2, color=(1.0, 0.72, 0.55))
    add_area('Strip', (0, -1.2, 6.2), target=target, energy=650, size=3.0, color=(1.0, 1.0, 1.0))

def make_button(M):
    parts = []
    body = pill_prism('ButtonBody', width=2.4, height=1.0, thickness=0.5, mat=M['glass'], edge_bevel=0.045)
    parts.append(body)
    label = pill_prism('ButtonLabel', width=0.95, height=0.22, thickness=0.1, loc=(0, 0, 0.28), mat=M['ceramic'], edge_bevel=0.03)
    parts.append(label)
    return parts

def make_switch(M):
    parts = []
    track = pill_prism('SwitchTrack', width=2.5, height=1.02, thickness=0.46, mat=M['accent'], edge_bevel=0.045)
    parts.append(track)
    knob = sphere('SwitchKnob', radius=0.47, loc=(0.6, 0, 0.1), mat=M['ceramic'])
    parts.append(knob)
    return parts

def make_slider(M):
    parts = []
    track = pill_prism('SliderTrack', width=3.5, height=0.5, thickness=0.32, mat=M['frost'], edge_bevel=0.035)
    parts.append(track)
    fill = pill_prism('SliderFill', width=2.25, height=0.5, thickness=0.32, loc=(-0.625, 0, 0), mat=M['accent'], edge_bevel=0.035)
    parts.append(fill)
    knob = sphere('SliderKnob', radius=0.44, loc=(0.58, 0, 0.12), mat=M['ceramic'])
    parts.append(knob)
    return parts

def make_lens(M):
    return [sphere('GlassLens', radius=0.82, mat=M['glass'])]

def make_panel(M):
    parts = []
    panel = rounded_box('GlassPanel', size=(2.9, 1.85, 0.2), bevel_w=0.095, segments=12, mat=M['glass'])
    parts.append(panel)
    row = pill_prism('PanelBar', width=1.25, height=0.2, thickness=0.08, loc=(-0.55, 0.35, 0.13), mat=M['ceramic'], edge_bevel=0.025)
    parts.append(row)
    row2 = pill_prism('PanelBar2', width=0.82, height=0.16, thickness=0.08, loc=(-0.76, 0.0, 0.13), mat=M['ceramic'], edge_bevel=0.025)
    parts.append(row2)
    dot = sphere('PanelDot', radius=0.22, loc=(0.9, -0.45, 0.14), mat=M['accent'])
    parts.append(dot)
    return parts

def make_emblem(M):
    parts = []
    tile = rounded_box('EmblemTile', size=(2.5, 2.5, 0.84), bevel_w=0.36, segments=16, mat=M['glass'])
    parts.append(tile)
    star = star_prism('EmblemStar', radius=0.86, thickness=0.24, loc=(0, 0, 0.49), mat=M['star'], bevel_w=0.05, waist=0.3)
    parts.append(star)
    return parts

def orient_for_hero(objs, rot=(math.radians(62), math.radians(4), math.radians(-15)), loc=(0, 0, 0)):
    empty = bpy.data.objects.new('Rig', None)
    bpy.context.collection.objects.link(empty)
    for o in objs:
        o.parent = empty
    empty.rotation_euler = rot
    empty.location = loc
    return empty

def export_set(objs, base):
    for o in objs:
        apply_mods(o)
    export_glb(objs, os.path.join(OUT_3D, 'glb', base + '.glb'))
    export_obj(objs, os.path.join(OUT_3D, 'obj', base + '.obj'))
    export_stl(objs, os.path.join(OUT_3D, 'stl', base + '.stl'))

def clear_objects(objs):
    for o in objs:
        bpy.data.objects.remove(o, do_unlink=True)

SINGLES = [
    ('glass-button', make_button, (0, -5.0, 0.2), (0, 0, 0), 44, 85),
    ('glass-switch', make_switch, (0, -5.0, 0.2), (0, 0, 0), 46, 85),
    ('glass-slider', make_slider, (0, -5.5, 0.2), (0, 0, 0), 44, 85),
    ('glass-lens', make_lens, (0, -4.6, 0.15), (0, 0, 0), 50, 85),
    ('glass-panel', make_panel, (0, -5.7, 0.4), (0, 0, 0), 48, 85),
]

# ---- 单件：导出 + 透明渲染 ----
for name, builder, cam_loc, target, cam_lens, rot_x in SINGLES:
    scene = reset()
    studio_world_deep()
    M = mats()
    objs = builder(M)
    # 倾斜 3/4 视角展示厚度
    rig = bpy.data.objects.new('Rig', None)
    bpy.context.collection.objects.link(rig)
    for o in objs:
        if o.parent is None:
            o.parent = rig
    rig.rotation_euler = (math.radians(rot_x), math.radians(2), math.radians(-14))
    export_set(objs, name)
    lights_key()
    add_camera(cam_loc, target=target, lens=cam_lens)
    set_res(scene, 900, 900, samples=80)
    render_webp(scene, os.path.join(OUT_SITE, name + '.webp'), quality=92, transparent=True)
    print('DONE', name)

# ---- Hero 组合：徽标 + 镜片 + 开关 + 滑块 + 按钮（透明，浮在 ASCII 流体上） ----
scene = reset()
studio_world_deep()
M = mats()
rig_emblem = bpy.data.objects.new('RigEmblem', None); bpy.context.collection.objects.link(rig_emblem)
emblem = make_emblem(M)
for o in emblem: o.parent = rig_emblem
rig_emblem.location = (-0.35, 0.35, 0.2)
rig_emblem.rotation_euler = (math.radians(62), math.radians(6), math.radians(-16))
rig_emblem.scale = (1.05, 1.05, 1.05)

lens = make_lens(M)
rig_lens = bpy.data.objects.new('RigLens', None); bpy.context.collection.objects.link(rig_lens)
for o in lens: o.parent = rig_lens
rig_lens.location = (1.95, 0.68, 0.78); rig_lens.scale = (0.86, 0.86, 0.86)

sw = make_switch(M)
rig_sw = bpy.data.objects.new('RigSwitch', None); bpy.context.collection.objects.link(rig_sw)
for o in sw: o.parent = rig_sw
rig_sw.location = (1.18, -1.28, 0.46); rig_sw.rotation_euler = (math.radians(64), math.radians(-4), math.radians(14)); rig_sw.scale = (0.58, 0.58, 0.58)

sl = make_slider(M)
rig_sl = bpy.data.objects.new('RigSlider', None); bpy.context.collection.objects.link(rig_sl)
for o in sl: o.parent = rig_sl
rig_sl.location = (-2.1, -1.42, 0.4); rig_sl.rotation_euler = (math.radians(66), math.radians(4), math.radians(18)); rig_sl.scale = (0.54, 0.54, 0.54)

btn = make_button(M)
rig_btn = bpy.data.objects.new('RigBtn', None); bpy.context.collection.objects.link(rig_btn)
for o in btn: o.parent = rig_btn
rig_btn.location = (-2.18, 1.22, 0.36); rig_btn.rotation_euler = (math.radians(60), math.radians(-6), math.radians(-24)); rig_btn.scale = (0.52, 0.52, 0.52)

lights_key()
add_camera((0, -12.5, 2.2), target=(0, 0, 0.4), lens=64)
set_res(scene, 1500, 1250, samples=110)
render_webp(scene, os.path.join(OUT_SITE, 'hero-kit.webp'), quality=92, transparent=True)
# 合并导出组合 GLB
all_objs = emblem + lens + sw + sl + btn
for o in all_objs: apply_mods(o)
export_glb(all_objs, os.path.join(OUT_3D, 'glb', 'glass-kit.glb'))
save_blend(os.path.join(OUT_3D, 'blend', 'hero-kit.blend'))
print('DONE hero-kit')

# CTA 小徽标：单徽标 + 小透镜（透明）
scene = reset()
studio_world_deep()
M = mats()
rig_emblem = bpy.data.objects.new('RigEmblem', None); bpy.context.collection.objects.link(rig_emblem)
emblem = make_emblem(M)
for o in emblem: o.parent = rig_emblem
rig_emblem.location = (0, 0, 0.15)
rig_emblem.rotation_euler = (math.radians(62), math.radians(4), math.radians(-14))
rig_emblem.scale = (1.05, 1.05, 1.05)
lens = sphere('CtaLens', radius=0.3, loc=(1.42, 0.52, 0.85), mat=M['glass'])
lights_key()
add_camera((0, -7.9, 1.25), target=(0, 0, 0.16), lens=80)
set_res(scene, 900, 900, samples=96)
render_webp(scene, os.path.join(OUT_SITE, 'cta-emblem.webp'), quality=92, transparent=True)
print('DONE cta-emblem')

# 深色展示图（文档 / README 横幅）：深蓝背景 + 完整套装
scene = reset()
studio_world(top=(0.75, 0.88, 1.0), mid=(0.03, 0.08, 0.22), bot=(0.35, 0.15, 0.3), strength=0.85)
M = mats()
rig_emblem = bpy.data.objects.new('RigEmblem', None); bpy.context.collection.objects.link(rig_emblem)
emblem = make_emblem(M)
for o in emblem: o.parent = rig_emblem
rig_emblem.location = (-0.62, 0.42, 0.35)
rig_emblem.rotation_euler = (math.radians(62), math.radians(6), math.radians(-16))
rig_emblem.scale = (1.12, 1.12, 1.12)
lens = make_lens(M); rig_lens = bpy.data.objects.new('RigLens', None); bpy.context.collection.objects.link(rig_lens)
for o in lens: o.parent = rig_lens
rig_lens.location = (1.72, 0.28, 1.05); rig_lens.scale = (0.86, 0.86, 0.86)
sw = make_switch(M); rig_sw = bpy.data.objects.new('RigSwitch', None); bpy.context.collection.objects.link(rig_sw)
for o in sw: o.parent = rig_sw
rig_sw.location = (0.85, -1.12, 0.72); rig_sw.rotation_euler = (math.radians(64), math.radians(-4), math.radians(14)); rig_sw.scale = (0.72, 0.72, 0.72)
sl = make_slider(M); rig_sl = bpy.data.objects.new('RigSlider', None); bpy.context.collection.objects.link(rig_sl)
for o in sl: o.parent = rig_sl
rig_sl.location = (-1.72, -1.28, 0.62); rig_sl.rotation_euler = (math.radians(66), math.radians(4), math.radians(18)); rig_sl.scale = (0.66, 0.66, 0.66)
btn = make_button(M); rig_btn = bpy.data.objects.new('RigBtn', None); bpy.context.collection.objects.link(rig_btn)
for o in btn: o.parent = rig_btn
rig_btn.location = (-1.98, 1.32, 0.55); rig_btn.rotation_euler = (math.radians(60), math.radians(-6), math.radians(-24)); rig_btn.scale = (0.62, 0.62, 0.62)
lights_key()
add_camera((0, -12.5, 2.2), target=(0, 0, 0.4), lens=64)
set_res(scene, 1600, 1000, samples=110)
render_webp(scene, os.path.join(OUT_DOCS, '3d-kit-dark.webp'), quality=90, transparent=False)
print('DONE 3d-kit-dark')
