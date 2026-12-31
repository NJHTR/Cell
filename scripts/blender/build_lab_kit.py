"""生成首页交互 3D 实验室用的干净 GLB（5 组可拆解部件 + 可动开关/滑块旋钮）
输出：site/assets/3d/lab-kit.glb、3d/glb/lab-kit.glb、3d/blend/lab-kit.blend
坐标：Blender 中 X 右 / Z 上 / -Y 朝相机；导出 glTF 后为 Y 上、+Z 朝观众。
"""
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from mathutils import Matrix

scene = reset()
studio_world()
# 材质（仅用于 GLB 导出命名；网页端按名称替换为 MeshPhysicalMaterial）
m_glass = glass('G_Glass', tint=(0.84, 0.93, 1.0, 1.0), roughness=0.012, ior=1.5, coat=0.65)
m_accent = glass('G_Accent', tint=(0.16, 0.48, 1.0, 1.0), roughness=0.03, ior=1.48, coat=0.5)
m_frost = frosted('G_Frost', tint=(0.96, 0.985, 1.0, 1.0), roughness=0.24, ior=1.45)
m_ceramic = ceramic('G_Ceramic', color=(0.97, 0.985, 1.0, 1.0), roughness=0.18, emission=0.08)
m_star = ceramic('G_Star', color=(0.98, 0.99, 1.0, 1.0), roughness=0.2, emission=0.06)


def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    obj.data.name = name
    return obj


def place_unit(objs, loc, scale=1.0):
    mat = Matrix.Translation(loc) @ Matrix.Diagonal((scale, scale, scale, 1.0)) @ Matrix.Rotation(math.radians(90), 4, 'X')
    for o in objs:
        o.matrix_world = mat @ o.matrix_world
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    for o in objs:
        smooth(o)


# 1. Emblem（方块 + 星标合并）
tile = rounded_box('Emblem', size=(2.5, 2.5, 0.84), bevel_w=0.36, segments=16, mat=m_glass)
star = star_prism('Star', radius=0.86, thickness=0.24, loc=(0, 0, 0.49), mat=m_star, bevel_w=0.05, waist=0.3)
emblem = join([tile, star], 'Emblem')
place_unit([emblem], (0.0, 0.0, 0.18), 1.0)

# 2. Button（胶囊 + 磨砂标签合并）
bbody = pill_prism('ButtonBody', width=2.4, height=1.0, thickness=0.5, mat=m_glass, edge_bevel=0.045)
blabel = pill_prism('ButtonLabel', width=0.95, height=0.22, thickness=0.1, loc=(0, 0, 0.28), mat=m_ceramic, edge_bevel=0.03)
button = join([bbody, blabel], 'Button')
place_unit([button], (-2.55, 0.0, 0.78), 0.68)

# 3. Switch（轨道 + 旋钮，分开以便点击切换）
strack = pill_prism('SwitchTrack', width=2.5, height=1.02, thickness=0.46, mat=m_accent, edge_bevel=0.045)
sknob = sphere('SwitchKnob', radius=0.47, loc=(0.6, 0, 0.1), mat=m_ceramic)
place_unit([strack, sknob], (1.82, -0.3, -1.18), 0.7)

# 4. Slider（轨道 + 蓝色填充 + 旋钮，旋钮可拖动 / 滑动）
sltrack = pill_prism('SliderTrack', width=3.5, height=0.5, thickness=0.32, mat=m_frost, edge_bevel=0.035)
slfill = pill_prism('SliderFill', width=2.25, height=0.5, thickness=0.38, loc=(-0.625, 0, 0), mat=m_accent, edge_bevel=0.04)
slknob = sphere('SliderKnob', radius=0.44, loc=(0.58, 0, 0.12), mat=m_ceramic)
place_unit([sltrack, slfill, slknob], (-1.98, -0.3, -1.34), 0.7)

# 5. Lens
lens = sphere('Lens', radius=0.82, mat=m_glass)
place_unit([lens], (2.42, 0.1, 0.66), 0.84)

# 导出全部网格
meshes = [emblem, button, strack, sknob, sltrack, slfill, slknob, lens]
for o in meshes:
    o.select_set(False)
os.makedirs(os.path.join(OUT_3D, 'glb'), exist_ok=True)
os.makedirs(os.path.join(OUT_3D, 'blend'), exist_ok=True)
export_glb(meshes, os.path.join(OUT_3D, 'glb', 'lab-kit.glb'))
# 同时复制一份到站点
import shutil
shutil.copyfile(os.path.join(OUT_3D, 'glb', 'lab-kit.glb'), os.path.join(OUT_SITE, 'lab-kit.glb'))
save_blend(os.path.join(OUT_3D, 'blend', 'lab-kit.blend'))
print('LAB KIT DONE')
