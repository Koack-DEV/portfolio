import bpy, math, os, sys
from mathutils import Vector, Matrix
D = os.environ['MODELES']
def neuf(w=1200, h=900, spp=96, alpha=True, look='AgX - Medium High Contrast', expo=0.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type == 'OPTIX'
    c = s.cycles
    c.device = 'GPU'; c.samples = spp; c.adaptive_threshold = 0.02
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    try: c.denoising_use_gpu = True
    except Exception: pass
    c.max_bounces = 10; c.transmission_bounces = 10; c.transparent_max_bounces = 12
    c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6
    r = s.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    r.film_transparent = alpha; r.use_persistent_data = True
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if alpha else 'RGB'
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = look; s.view_settings.exposure = expo
    return s
def ciel(force=1.0, rot=0.0):
    w = bpy.data.worlds.new('m'); bpy.context.scene.world = w; w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    t = n.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(D + '/studio/studio_small_09_2k.hdr', check_existing=True)
    m = n.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value[2] = math.radians(rot)
    c = n.new('ShaderNodeTexCoord')
    l.new(c.outputs['Generated'], m.inputs[0]); l.new(m.outputs[0], t.inputs[0]); l.new(t.outputs[0], n['Background'].inputs[0])
    n['Background'].inputs[1].default_value = force
    return w, m, n['Background']
def objet(id):
    av = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f'{D}/{id}/{id}.gltf')
    nv = [o for o in bpy.data.objects if o not in av]
    e = bpy.data.objects.new(id, None); bpy.context.scene.collection.objects.link(e)
    for o in nv:
        if o.parent is None: o.parent = e
    bpy.context.view_layer.update()
    return e, nv
def boite(nv):
    bpy.context.view_layer.update()
    P = [o.matrix_world @ Vector(c) for o in nv if o.type == 'MESH' for c in o.bound_box]
    a = Vector(min(p[i] for p in P) for i in range(3)); b = Vector(max(p[i] for p in P) for i in range(3))
    return a, b
def sol(z=0.0, catcher=True, taille=40, col=(.8, .8, .8), rug=.6):
    bpy.ops.mesh.primitive_plane_add(size=taille, location=(0, 0, z)); o = bpy.context.object
    o.is_shadow_catcher = catcher
    m = bpy.data.materials.new('sol'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rug
    o.data.materials.append(m); return o
def vise(o, c): o.rotation_euler = (Vector(c) - o.location).to_track_quat('-Z', 'Y').to_euler()
def lampe(pos, vers, w, h, e, col=(1, 1, 1), spread=180):
    d = bpy.data.lights.new('l', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y, d.energy, d.color = w, h, e, col; d.spread = math.radians(spread)
    o = bpy.data.objects.new('l', d); bpy.context.scene.collection.objects.link(o); o.location = pos; vise(o, vers); return o
def camera(pos, vers, f=85, ouv=None, foc=None):
    d = bpy.data.cameras.new('c'); d.lens = f; o = bpy.data.objects.new('c', d); bpy.context.scene.collection.objects.link(o)
    o.location = pos; vise(o, vers); bpy.context.scene.camera = o; d.clip_start = .005
    if ouv: d.dof.use_dof = True; d.dof.focus_distance = (Vector(foc or vers) - o.location).length; d.dof.aperture_fstop = ouv
    return o
def rendre(f): bpy.context.scene.render.filepath = f; bpy.ops.render.render(write_still=True)
