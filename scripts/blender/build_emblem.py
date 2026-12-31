"""Cell UI 3D 品牌徽标：玻璃圆角方块 + 凸起四角星
输出：
  3d/{glb,obj,stl,blend}/cell-emblem.*
  site/assets/3d/emblem-hero.webp（透明，Hero / CTA 主视觉）
  docs/images/3d-emblem.webp（文档展示图）
"""
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

scene = reset()
studio_world(top=(0.86, 0.95, 1.0), mid=(0.04, 0.2, 0.72), bot=(1.0, 0.5, 0.28), strength=0.95)

# 材质
m_glass = glass('EmblemGlass', tint=(0.84, 0.93, 1.0, 1.0), roughness=0.012, ior=1.5, coat=0.65)
m_star = ceramic('SparkleCeramic', color=(0.96, 0.985, 1.0, 1.0), roughness=0.2, emission=0.06)

# 圆角方块 + 星标（先建在 XY 平面，由父级 Empty 倾斜）
root = bpy.data.objects.new('CellEmblem', None)
bpy.context.collection.objects.link(root)

tile = rounded_box('EmblemTile', size=(2.5, 2.5, 0.84), loc=(0, 0, 0), bevel_w=0.36, segments=16, mat=m_glass)
tile.parent = root
star = star_prism('Sparkle', radius=0.86, thickness=0.24, loc=(0, 0, 0.49), mat=m_star, bevel_w=0.05, waist=0.3)
star.parent = root

root.rotation_euler = (math.radians(62), math.radians(4), math.radians(-15))
root.location = (0, 0, 0.05)

# 灯光
add_area('Key', (-3.4, -4.2, 4.8), energy=1200, size=4.0, color=(1.0, 0.98, 0.95))
add_area('Fill', (4.6, -2.4, 2.4), energy=900, size=5.0, color=(0.55, 0.75, 1.0))
add_area('Rim', (0.5, 4.2, 4.6), energy=1000, size=4.0, color=(0.8, 0.9, 1.0))
add_area('Warm', (-3.6, 1.6, -1.6), energy=650, size=3.2, color=(1.0, 0.72, 0.55))
add_area('Strip', (0, -1.2, 6.2), energy=650, size=3.0, color=(1.0, 1.0, 1.0))

add_camera((0, -7.4, 1.75), target=(0, 0, 0.02), lens=78)

# 导出（先应用修改器再导出更稳）
for o in [tile, star]:
    apply_mods(o)
os.makedirs(os.path.join(OUT_3D, 'glb'), exist_ok=True)
os.makedirs(os.path.join(OUT_3D, 'obj'), exist_ok=True)
os.makedirs(os.path.join(OUT_3D, 'stl'), exist_ok=True)
os.makedirs(os.path.join(OUT_3D, 'blend'), exist_ok=True)
export_glb([tile, star], os.path.join(OUT_3D, 'glb', 'cell-emblem.glb'))
export_obj([tile, star], os.path.join(OUT_3D, 'obj', 'cell-emblem.obj'))
export_stl([tile, star], os.path.join(OUT_3D, 'stl', 'cell-emblem.stl'))
save_blend(os.path.join(OUT_3D, 'blend', 'cell-emblem.blend'))

# 渲染
set_res(scene, 1100, 1100, samples=96)
render_webp(scene, os.path.join(OUT_SITE, 'emblem-hero.webp'), quality=92, transparent=True)
render_webp(scene, os.path.join(OUT_DOCS, '3d-emblem.webp'), quality=90, transparent=True)
print('EMBLEM DONE')
