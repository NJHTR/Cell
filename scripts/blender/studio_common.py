"""Cell UI · 摄影棚级 3D 渲染公共库（Blender 4.5 LTS / Cycles OptiX）
用于实验场 01 的产品级液态玻璃渲染：无缝暗色反光地面 + 渐变背景 + 隐藏彩色光板
（只参与玻璃折射 / 反射）+ 圆形柔光箱 + 细长轮廓灯 + 泛光合成。

约定：物体在局部 XY 平面建模（Z 为厚度方向），由 Rig 旋转出 3/4 视角。
"""
import bpy
import math
import os
import sys
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from common import ROOT, smooth, assign, add_camera

ASSETS = os.path.join(ROOT, 'scripts', 'blender', 'assets')
BG_IMG = os.path.join(ASSETS, 'studio-bg.jpg')
FLOOR_Z = -1.05


# ---------------- 场景 ----------------
def reset_studio(samples=160, res=(1280, 900), bg_offset=(0.0, 0.0), bg_scale=1.0,
                 floor_z=FLOOR_Z, floor_rough=0.22, floor_metal=0.55, light_scale=1.0,
                 bg_strength=1.7, bg_rot=0.0):
    scene = common.reset()
    scene.render.film_transparent = False
    scene.cycles.samples = samples
    scene.cycles.max_bounces = 16
    scene.cycles.transmission_bounces = 16
    scene.cycles.glossy_bounces = 12
    scene.cycles.transparent_max_bounces = 16
    scene.cycles.caustics_reflective = True
    scene.cycles.caustics_refractive = True
    scene.cycles.use_denoising = True
    try:
        scene.view_settings.view_transform = 'Khronos PBR Neutral'
    except Exception as e:
        print('view transform fallback:', e)
    scene.view_settings.look = 'None'
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.render.resolution_percentage = 100

    # 深色环境底光
    w = bpy.data.worlds.new('StudioWorld')
    scene.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.018, 0.050, 0.145, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.75

    # 无缝高光深色地面（镜头俯视，地面铺满背景并倒映物体）
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, floor_z))
    floor = bpy.context.object
    floor.name = 'Floor'
    floor.scale = (220, 220, 1)
    fm = common._principled('FloorM', **{
        'Base Color': (0.012, 0.018, 0.034, 1.0),
        'Metallic': floor_metal,
        'Roughness': floor_rough,
        'IOR': 1.5,
        'Coat Weight': 0.8,
        'Coat Roughness': 0.045,
    })
    floor.data.materials.append(fm)

    # 渐变背景墙：只在地面反射与玻璃折射中出现，镜头不可见（避免硬边与地平线）
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 40.0, 5.0), rotation=(math.radians(90), 0, 0))
    bgp = bpy.context.object
    bgp.name = 'Backdrop'
    bgp.scale = (80.0, 50.0, 1)
    bm = bpy.data.materials.new('BackdropM')
    bm.use_nodes = True
    bnt = bm.node_tree
    bnt.nodes.clear()
    bout = bnt.nodes.new('ShaderNodeOutputMaterial')
    bem = bnt.nodes.new('ShaderNodeEmission')
    bem.inputs['Strength'].default_value = bg_strength
    btex = bnt.nodes.new('ShaderNodeTexImage')
    btex.image = bpy.data.images.load(BG_IMG)
    btex.extension = 'EXTEND'
    mapping = bnt.nodes.new('ShaderNodeMapping')
    base_loc = 2.0 if int(round(bg_rot)) % 360 == 180 else -1.0
    mapping.inputs['Location'].default_value = (base_loc + bg_offset[0], base_loc + bg_offset[1], 0)
    mapping.inputs['Scale'].default_value = (3.0 * bg_scale, 3.0 * bg_scale, 1)
    mapping.inputs['Rotation'].default_value = (0, 0, math.radians(bg_rot))
    tc = bnt.nodes.new('ShaderNodeTexCoord')
    bnt.links.new(tc.outputs['UV'], mapping.inputs['Vector'])
    bnt.links.new(mapping.outputs['Vector'], btex.inputs['Vector'])
    bnt.links.new(btex.outputs['Color'], bem.inputs['Color'])
    bnt.links.new(bem.outputs[0], bout.inputs['Surface'])
    bgp.data.materials.append(bm)
    bgp.visible_camera = False
    bgp.visible_glossy = True
    bgp.visible_transmission = True
    bgp.visible_diffuse = False

    # 隐藏彩色光板：只参与玻璃透射（折射），镜头与地面反射均不可见
    def hidden_emit(name, color, strength):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        out = nt.nodes.new('ShaderNodeOutputMaterial')
        em = nt.nodes.new('ShaderNodeEmission')
        em.inputs['Color'].default_value = (*color, 1)
        em.inputs['Strength'].default_value = strength
        tr = nt.nodes.new('ShaderNodeBsdfTransparent')
        lp = nt.nodes.new('ShaderNodeLightPath')
        mx = nt.nodes.new('ShaderNodeMath')
        mx.operation = 'MAXIMUM'
        nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0])
        nt.links.new(lp.outputs['Is Glossy Ray'], mx.inputs[1])
        mix = nt.nodes.new('ShaderNodeMixShader')
        nt.links.new(mx.outputs[0], mix.inputs['Fac'])
        nt.links.new(em.outputs[0], mix.inputs[1])
        nt.links.new(tr.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs['Surface'])
        return m

    def hidden_panel(name, loc, rot, size, color, strength):
        bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
        o = bpy.context.object
        o.name = name
        o.scale = (size[0], size[1], 1)
        o.data.materials.append(hidden_emit(name + 'M', color, strength))
        o.hide_render = False
        return o

    hidden_panel('BlueCard', (-3.9, 4.0, 0.7), (math.radians(88), 0, math.radians(20)), (3.2, 4.4), (0.05, 0.28, 1.0), 2.8)
    hidden_panel('CyanCard', (4.0, 3.8, 1.0), (math.radians(88), 0, math.radians(-20)), (3.0, 3.8), (0.06, 0.62, 1.0), 2.4)
    hidden_panel('WarmCard', (3.4, 4.2, -1.3), (math.radians(88), 0, math.radians(-12)), (3.4, 2.2), (1.0, 0.4, 0.12), 3.0)
    hidden_panel('VioletCard', (-0.8, 4.9, 2.5), (math.radians(88), 0, 0), (2.8, 2.4), (0.42, 0.22, 1.0), 2.2)
    hidden_panel('StripL', (-4.3, 4.5, 1.6), (math.radians(88), 0, math.radians(52)), (0.16, 4.8), (0.92, 0.96, 1.0), 4.5)
    hidden_panel('StripR', (4.3, 4.6, 1.4), (math.radians(88), 0, math.radians(-52)), (0.14, 4.4), (0.86, 0.93, 1.0), 4.0)
    # 实景柔光箱（反射 / 高光来源）
    def light(name, loc, target, energy, size, color, size_y=None, shape=None):
        data = bpy.data.lights.new(name, 'AREA')
        data.energy = energy * light_scale
        data.size = size
        data.color = color
        if size_y:
            data.shape = 'RECTANGLE'
            data.size_y = size_y
        else:
            data.shape = shape or 'DISK'
        obj = bpy.data.objects.new(name, data)
        bpy.context.collection.objects.link(obj)
        obj.location = loc
        obj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        obj.visible_camera = False
        return obj

    light('KeyStrip', (-4.6, -2.2, 5.6), (0, 0, 0.2), 130, 0.24, (1.0, 0.98, 0.95), size_y=4.8)
    light('TopStrip', (0.8, -3.6, 6.4), (0, 0, 0.2), 110, 0.26, (0.95, 0.97, 1.0), size_y=3.4)
    light('SoftTop', (-1.0, 2.8, 8.6), (0, 0, 0.2), 32, 5.0, (0.82, 0.90, 1.0))
    light('FillStrip', (4.8, -2.4, 2.8), (0, 0, 0.2), 100, 0.22, (0.55, 0.74, 1.0), size_y=4.2)
    light('WarmRim', (3.8, 3.2, 1.0), (0, 0, 0.2), 380, 1.0, (1.0, 0.62, 0.36), size_y=2.4)
    light('CoolRim', (-4.2, 2.2, 1.4), (0, 0, 0.2), 280, 0.8, (0.42, 0.72, 1.0), size_y=2.2)
    # 泛光合成
    scene.use_nodes = True
    nt = scene.node_tree
    nt.nodes.clear()
    rl = nt.nodes.new('CompositorNodeRLayers')
    glare = nt.nodes.new('CompositorNodeGlare')
    glare.glare_type = 'FOG_GLOW'
    glare.quality = 'HIGH'
    glare.threshold = 1.0
    glare.size = 6
    glare.mix = -0.86
    comp = nt.nodes.new('CompositorNodeComposite')
    nt.links.new(rl.outputs['Image'], glare.inputs['Image'])
    nt.links.new(glare.outputs['Image'], comp.inputs['Image'])
    return scene


def frame_camera(scene, target=(0.0, 0.0, 0.0), width=3.6, height=2.6, elev=32.0, lens=78.0,
                 aspect=1280 / 900, margin=1.22, fstop=4.0, x_offset=0.0):
    """按物体包围尺寸自动计算相机距离与俯视角度；相机始终位于 -Y 一侧。"""
    tan_h = 18.0 / lens
    tan_v = (18.0 / aspect) / lens
    dist = max((width * 0.5) / tan_h, (height * 0.5) / tan_v) * margin
    elev_r = math.radians(elev)
    tz = target[2]
    cam_loc = Vector((target[0] + x_offset, target[1] - math.cos(elev_r) * dist, tz + math.sin(elev_r) * dist))
    cam = add_camera(cam_loc, target=target, lens=lens)
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = dist
    cam.data.dof.aperture_fstop = fstop
    return cam


# ---------------- 材质 ----------------
def mat_glass(name, tint=(0.97, 0.99, 1.0), rough=0.0, ior=1.5, coat=1.0, coat_rough=0.01,
              thin=180.0, thin_ior=1.33, absorb=None, density=0.1):
    mat = common._principled(name, **{
        'Base Color': (*tint, 1.0),
        'Metallic': 0.0,
        'Roughness': rough,
        'IOR': ior,
        'Transmission Weight': 1.0,
        'Coat Weight': coat,
        'Coat Roughness': coat_rough,
        'Thin Film Thickness': thin,
        'Thin Film IOR': thin_ior,
    })
    if absorb is not None and density > 0:
        nt = mat.node_tree
        out = nt.nodes.get('Material Output')
        vol = nt.nodes.new('ShaderNodeVolumeAbsorption')
        vol.inputs['Color'].default_value = (*absorb, 1.0)
        vol.inputs['Density'].default_value = density
        nt.links.new(vol.outputs[0], out.inputs['Volume'])
    return mat


def mat_frosted(name='Frost', tint=(0.90, 0.95, 1.0), rough=0.26, transmission=0.95, coat=0.45):
    return common._principled(name, **{
        'Base Color': (*tint, 1.0),
        'Metallic': 0.0,
        'Roughness': rough,
        'IOR': 1.45,
        'Transmission Weight': transmission,
        'Coat Weight': coat,
        'Coat Roughness': 0.07,
    })


def mat_solid(name, color, rough=0.22, coat=0.5, transmission=0.0, ior=1.45, emission=0.0):
    mat = common._principled(name, **{
        'Base Color': (*color, 1.0),
        'Metallic': 0.0,
        'Roughness': rough,
        'IOR': ior,
        'Transmission Weight': transmission,
        'Coat Weight': coat,
        'Coat Roughness': 0.04,
    })
    if emission > 0:
        mat.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (*color, 1.0)
        mat.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = emission
    return mat


def make_materials():
    return {
        'clear': mat_glass('GlassClear', tint=(0.97, 0.99, 1.0), absorb=(0.62, 0.86, 1.0), density=0.10),
        'blue': mat_glass('GlassBlue', tint=(0.20, 0.52, 1.0), ior=1.48, thin=110, absorb=(0.16, 0.42, 1.0), density=0.16),
        'cyan': mat_glass('GlassCyan', tint=(0.42, 0.86, 1.0), ior=1.48, thin=110, absorb=(0.25, 0.72, 1.0), density=0.22),
        'frost': mat_frosted('FrostGlass', tint=(0.92, 0.96, 1.0), rough=0.25, transmission=0.96, coat=0.45),
        'frost_solid': common._principled('FrostLabel', **{'Base Color': (0.94, 0.97, 1.0, 1.0), 'Metallic': 0.0, 'Roughness': 0.32, 'IOR': 1.45, 'Transmission Weight': 0.42, 'Coat Weight': 0.5, 'Coat Roughness': 0.06, 'Emission Color': (0.90, 0.95, 1.0, 1.0), 'Emission Strength': 0.045}),
        'ceramic': mat_solid('Ceramic', (0.90, 0.93, 0.97), rough=0.06, coat=0.9, ior=1.5),
        'white': mat_solid('WhiteInk', (0.95, 0.97, 1.0), rough=0.25, coat=0.3, emission=0.06),
        'chrome': common._principled('Chrome', **{
            'Base Color': (0.82, 0.87, 0.95, 1.0), 'Metallic': 1.0, 'Roughness': 0.09,
            'IOR': 1.5, 'Coat Weight': 0.3, 'Coat Roughness': 0.05,
        }),
    }


# ---------------- 几何 ----------------
def sp(v, e):
    return math.copysign(abs(v) ** e, v)


def superquad(name, a, b, c, e1=0.55, e2=0.45, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, seg_u=112, seg_v=56):
    """超椭球（圆润鹅卵石 / 果冻体）：a、b 为面内半宽半高，c 为半厚，e1 控制厚度圆弧，e2 控制平面方圆。"""
    verts = []
    for j in range(seg_v + 1):
        v = -math.pi / 2 + math.pi * j / seg_v
        cv, sv = math.cos(v), math.sin(v)
        for i in range(seg_u):
            u = -math.pi + 2 * math.pi * i / seg_u
            cu, su = math.cos(u), math.sin(u)
            verts.append((a * sp(cv, e1) * sp(cu, e2), b * sp(cv, e1) * sp(su, e2), c * sp(sv, e1)))
    faces = []
    for j in range(seg_v):
        for i in range(seg_u):
            i2 = (i + 1) % seg_u
            faces.append((j * seg_u + i, j * seg_u + i2, (j + 1) * seg_u + i2, (j + 1) * seg_u + i))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    smooth(obj)
    if mat:
        assign(obj, mat)
    return obj


def star_solid(name, radius=0.82, thickness=0.22, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bevel_w=0.06, waist=0.28, steps=26, segs=8):
    pts = common.sparkle_points(radius, waist, steps=steps)
    n = len(pts)
    z0, z1 = -thickness / 2, thickness / 2
    verts = [(x, y, z0) for x, y in pts] + [(x, y, z1) for x, y in pts]
    faces = [list(range(n - 1, -1, -1)), list(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append([i, j, j + n, i + n])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    if bevel_w > 0:
        common.bevel(obj, bevel_w, segs)
    smooth(obj)
    if mat:
        assign(obj, mat)
    return obj


def torus(name, major=0.12, minor=0.035, loc=(0, 0, 0), rot=(0, 0, 0), mat=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=48, minor_segments=18, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    smooth(obj)
    if mat:
        assign(obj, mat)
    return obj


def text_mesh(name, body, size=0.28, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, font_path='C:/Windows/Fonts/segoeuib.ttf', extrude=0.025, bevel_depth=0.006, spacing=1.0):
    font = None
    if os.path.exists(font_path):
        try:
            font = bpy.data.fonts.load(font_path)
        except Exception as e:
            print('font load failed', e)
    curve = bpy.data.curves.new(name, 'FONT')
    curve.body = body
    curve.size = size
    curve.align_x = 'CENTER'
    curve.align_y = 'CENTER'
    curve.extrude = extrude
    curve.bevel_depth = bevel_depth
    curve.bevel_resolution = 3
    curve.space_character = spacing
    if font:
        curve.font = font
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    try:
        bpy.ops.object.convert(target='MESH')
    except Exception as e:
        print('text convert failed', e)
    obj = bpy.context.object
    smooth(obj)
    if mat:
        assign(obj, mat)
    return obj


def rig_and_place(objs, rot=(64, 0, -16), loc=(0, 0, 0.2), scale=1.0):
    rig = bpy.data.objects.new('Rig', None)
    bpy.context.collection.objects.link(rig)
    for o in objs:
        if o.parent is None:
            o.parent = rig
    rig.rotation_euler = (math.radians(rot[0]), math.radians(rot[1]), math.radians(rot[2]))
    rig.location = loc
    rig.scale = (scale, scale, scale)
    return rig


def render_shot(scene, path, samples=None):
    if samples:
        scene.cycles.samples = samples
    common.render(scene, path, transparent=False)
    print('DONE', os.path.basename(path), 'samples', scene.cycles.samples)
