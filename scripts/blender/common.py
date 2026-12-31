"""Cell UI · Blender 3D 资产脚本公共库（Blender 4.5 LTS）
用法：blender.exe -b --python scripts/blender/<script>.py
依赖：仅 Blender 内置 bpy / mathutils，无第三方 Python 包。
"""
import bpy
import math
import os
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT_3D = os.path.join(ROOT, '3d')
OUT_SITE = os.path.join(ROOT, 'site', 'assets', '3d')
OUT_DOCS = os.path.join(ROOT, 'docs', 'images')


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.refresh_devices()
    except Exception:
        pass
    try:
        prefs.compute_device_type = 'OPTIX'
        prefs.get_devices()
        for d in prefs.devices:
            d.use = (d.type == 'OPTIX')
        scene.cycles.device = 'GPU'
    except Exception:
        scene.cycles.device = 'CPU'
    scene.cycles.samples = 128
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 12
    scene.cycles.transmission_bounces = 12
    scene.cycles.glossy_bounces = 8
    scene.cycles.transparent_max_bounces = 12
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.color_depth = '8'
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    return scene


def set_res(scene, w, h, samples=None):
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = 100
    if samples:
        scene.cycles.samples = samples


def studio_world(top=(0.94, 0.97, 1.0), mid=(0.72, 0.83, 1.0), bot=(1.0, 0.93, 0.88), strength=1.15):
    """渐变摄影棚环境：玻璃反射 / 折射到柔和的冷白 → 淡蓝 → 暖白渐变。"""
    world = bpy.data.worlds.new('StudioWorld')
    bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    bg = nt.nodes.new('ShaderNodeBackground')
    bg.inputs['Strength'].default_value = strength
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'EASE'
    e = ramp.color_ramp.elements
    e[0].position = 0.18
    e[0].color = (*bot, 1)
    e[1].position = 0.82
    e[1].color = (*top, 1)
    mid_el = ramp.color_ramp.elements.new(0.5)
    mid_el.color = (*mid, 1)
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    mapr = nt.nodes.new('ShaderNodeMapRange')
    mapr.inputs['From Min'].default_value = -1.0
    mapr.inputs['From Max'].default_value = 1.0
    mapr.inputs['To Min'].default_value = 0.0
    mapr.inputs['To Max'].default_value = 1.0
    tex = nt.nodes.new('ShaderNodeTexCoord')
    nt.links.new(tex.outputs['Generated'], sep.inputs['Vector'])
    nt.links.new(sep.outputs['Z'], mapr.inputs['Value'])
    nt.links.new(mapr.outputs['Result'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])
    return world


def add_area(name, loc, target=(0, 0, 0), energy=600, size=4.0, color=(1, 1, 1)):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = energy
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    direction = Vector(target) - Vector(loc)
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    return obj


def add_camera(loc, target=(0, 0, 0), lens=70, ortho=None):
    cam_data = bpy.data.cameras.new('Camera')
    cam_data.lens = lens
    if ortho:
        cam_data.type = 'ORTHO'
        cam_data.ortho_scale = ortho
    cam = bpy.data.objects.new('Camera', cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = loc
    direction = Vector(target) - Vector(loc)
    cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = cam
    return cam


# ---------------- 材质 ----------------
def _principled(name, **kw):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    for k, v in kw.items():
        if k in bsdf.inputs:
            bsdf.inputs[k].default_value = v
    return mat


def glass(name='Glass', tint=(0.93, 0.97, 1.0, 1.0), roughness=0.025, ior=1.46, coat=0.35):
    return _principled(
        name,
        **{
            'Base Color': tint,
            'Metallic': 0.0,
            'Roughness': roughness,
            'IOR': ior,
            'Transmission Weight': 1.0,
            'Coat Weight': coat,
            'Coat Roughness': 0.02,
            'Alpha': 1.0,
        }
    )


def frosted(name='Frosted', tint=(0.97, 0.99, 1.0, 1.0), roughness=0.28, ior=1.45):
    return _principled(
        name,
        **{
            'Base Color': tint,
            'Metallic': 0.0,
            'Roughness': roughness,
            'IOR': ior,
            'Transmission Weight': 1.0,
            'Coat Weight': 0.2,
            'Coat Roughness': 0.15,
        }
    )


def accent_glass(name='AccentGlass', base=(0.12, 0.42, 1.0, 1.0), roughness=0.04):
    return glass(name, tint=base, roughness=roughness, ior=1.48, coat=0.5)


def ceramic(name='Ceramic', color=(0.97, 0.985, 1.0, 1.0), roughness=0.16, emission=0.18):
    mat = _principled(
        name,
        **{
            'Base Color': color,
            'Metallic': 0.0,
            'Roughness': roughness,
            'IOR': 1.45,
            'Coat Weight': 0.5,
            'Coat Roughness': 0.05,
            'Emission Color': color,
            'Emission Strength': emission,
        }
    )
    return mat


def assign(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)


# ---------------- 几何 ----------------
def smooth(obj):
    if obj.type == 'MESH':
        for p in obj.data.polygons:
            p.use_smooth = True


def bevel(obj, width=0.2, segments=10, angle=None, weighted=False):
    mod = obj.modifiers.new('Bevel', 'BEVEL')
    mod.width = width
    mod.segments = segments
    mod.limit_method = 'ANGLE' if angle is not None else 'NONE'
    if angle is not None:
        mod.angle_limit = math.radians(angle)
    mod.miter_outer = 'MITER_ARC'
    if weighted:
        wn = obj.modifiers.new('WN', 'WEIGHTED_NORMAL')
        wn.keep_sharp = True
    smooth(obj)
    return mod


def apply_mods(obj):
    bpy.context.view_layer.objects.active = obj
    for m in list(obj.modifiers):
        try:
            bpy.ops.object.modifier_apply(modifier=m.name)
        except Exception as e:
            print('apply modifier failed', obj.name, m.name, e)
    smooth(obj)


def rounded_box(name, size=(1, 1, 1), loc=(0, 0, 0), bevel_w=0.2, segments=12, mat=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel_w > 0:
        bevel(obj, bevel_w, segments)
    smooth(obj)
    if mat:
        assign(obj, mat)
    return obj


def capsule(name, radius=0.5, length=2.0, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, segments=14):
    """沿 X 轴的胶囊 / 圆角条：length 为全长，radius 为厚度的一半。"""
    w = max(length, radius * 2.02)
    h = radius * 2
    t = radius * 2
    obj = rounded_box(name, size=(w, h, t), loc=loc, rot=rot, bevel_w=radius * 0.96, segments=segments, mat=mat)
    return obj


def sphere(name, radius=0.5, loc=(0, 0, 0), mat=None, segments=48, rings=32):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, segments=segments, ring_count=rings, location=loc)
    obj = bpy.context.object
    obj.name = name
    smooth(obj)
    if mat:
        assign(obj, mat)
    return obj


def sparkle_points(radius=1.0, waist=0.26, steps=22, rotation=0.0):
    """四角星（曲边）：四个尖端 + 每段以腰部为控制点的二次贝塞尔曲线采样。"""
    pts = []
    tips = [(0, radius), (radius, 0), (0, -radius), (-radius, 0)]
    ctrl_dist = radius * waist
    ctrls = [(ctrl_dist * math.cos(math.pi / 4), ctrl_dist * math.sin(math.pi / 4)),
             (ctrl_dist * math.cos(-math.pi / 4), ctrl_dist * math.sin(-math.pi / 4)),
             (ctrl_dist * math.cos(-3 * math.pi / 4), ctrl_dist * math.sin(-3 * math.pi / 4)),
             (ctrl_dist * math.cos(3 * math.pi / 4), ctrl_dist * math.sin(3 * math.pi / 4))]
    for i in range(4):
        p0 = tips[i]
        p2 = tips[(i + 1) % 4]
        c = ctrls[i]
        # 控制点放在两尖端中点方向上，半径 ctrl_dist
        mx, my = (p0[0] + p2[0]) / 2, (p0[1] + p2[1]) / 2
        ml = math.hypot(mx, my) or 1
        cx, cy = mx / ml * ctrl_dist, my / ml * ctrl_dist
        for k in range(steps):
            t = k / steps
            x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * cx + t ** 2 * p2[0]
            y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * cy + t ** 2 * p2[1]
            if rotation:
                xr = x * math.cos(rotation) - y * math.sin(rotation)
                yr = x * math.sin(rotation) + y * math.cos(rotation)
                x, y = xr, yr
            pts.append((x, y))
    return pts


def star_prism(name, radius=0.95, thickness=0.16, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bevel_w=0.03, waist=0.26):
    pts = sparkle_points(radius, waist)
    n = len(pts)
    z0, z1 = -thickness / 2, thickness / 2
    verts = [(x, y, z0) for x, y in pts] + [(x, y, z1) for x, y in pts]
    faces = []
    faces.append(list(range(n - 1, -1, -1)))
    faces.append(list(range(n, 2 * n)))
    for i in range(n):
        a = i
        b = (i + 1) % n
        faces.append([a, b, b + n, a + n])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    if bevel_w > 0:
        bevel(obj, bevel_w, 5)
    smooth(obj)
    if mat:
        assign(obj, mat)
    return obj


# ---------------- 输出 ----------------
def render(scene, path, transparent=True):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    scene.render.film_transparent = transparent
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return path


def render_webp(scene, path, quality=90, transparent=True):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    scene.render.film_transparent = transparent
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    try:
        scene.render.image_settings.quality = quality
    except Exception:
        pass
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return path


def export_glb(objs, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_materials='EXPORT', export_cameras=False, export_lights=False)


def export_obj(objs, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.wm.obj_export(filepath=path, export_selected_objects=True, export_materials=False, apply_modifiers=True)


def export_stl(objs, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.wm.stl_export(filepath=path, export_selected_objects=True, apply_modifiers=True)


def save_blend(path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=path)


def pill_prism(name, width=2.0, height=0.8, thickness=0.4, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, edge_bevel=0.035, steps=20):
    """胶囊形柱体：X 方向长 width，Y 方向高 height（两端半圆），Z 方向厚 thickness。"""
    r = height / 2
    half_straight = max(0.0, width / 2 - r)
    pts = []
    # 右半圆（-90° → 90°）
    for i in range(steps + 1):
        a = -math.pi / 2 + math.pi * i / steps
        pts.append((half_straight + r * math.cos(a), r * math.sin(a)))
    # 左半圆（90° → 270°）
    for i in range(steps + 1):
        a = math.pi / 2 + math.pi * i / steps
        pts.append((-half_straight + r * math.cos(a), r * math.sin(a)))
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
    if edge_bevel > 0:
        bevel(obj, edge_bevel, 4, angle=35)
    smooth(obj)
    if mat:
        assign(obj, mat)
    return obj
