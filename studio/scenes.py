from lib import *
import random
def fond_noir(force=.0):
    # le décor éclaire et se reflète, mais la caméra voit du noir
    w, m, b = ciel(force, 0); n, l = w.node_tree.nodes, w.node_tree.links; p = n.new('ShaderNodeLightPath'); x = n.new('ShaderNodeMath'); x.operation = 'MULTIPLY'; y = n.new('ShaderNodeMath'); y.operation = 'SUBTRACT'; y.inputs[0].default_value = 1
    l.new(p.outputs['Is Camera Ray'], y.inputs[1]); l.new(y.outputs[0], x.inputs[0]); x.inputs[1].default_value = force; l.new(x.outputs[0], b.inputs[1]); return b
def mat(nom, col, rug=.5, metal=0, bump=0, ech=40, coat=0):
    m = bpy.data.materials.new(nom); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = ech; t.inputs['Detail'].default_value = 10; t.inputs['Roughness'].default_value = .62; c = n.new('ShaderNodeTexCoord'); l.new(c.outputs['Object'], t.inputs['Vector'])
        p = n.new('ShaderNodeBump'); p.inputs['Strength'].default_value = bump; p.inputs['Distance'].default_value = .002; l.new(t.outputs[0], p.inputs['Height']); l.new(p.outputs[0], b.inputs['Normal'])
    return m
# --- ampoule suspendue devant un mur : deux couches de lumière, éteinte et allumée
def verre(bl=.28):
    for m in bpy.data.materials:
        if 'glass' not in m.name: continue
        n, l = m.node_tree.nodes, m.node_tree.links; out = next(x for x in n if x.type == 'OUTPUT_MATERIAL'); q = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
        t = n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.97, .975, .98, 1); g = n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .035; f = n.new('ShaderNodeLayerWeight'); f.inputs[0].default_value = bl; x = n.new('ShaderNodeMixShader')
        l.new(f.outputs['Fresnel'], x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); l.new(g.outputs[0], x.inputs[2]); l.new(x.outputs[0], out.inputs[0]); m.blend_method = 'BLEND'
def cyl(r, z0, z1, m, bv=.0015):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r, depth=z1 - z0, location=(0, 0, (z0 + z1) / 2)); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    b = o.modifiers.new('b', 'BEVEL'); b.width = bv; b.segments = 4; b.limit_method = 'ANGLE'; return o
def ampoule(allumee, vue='large'):
    fond_noir(.0 if allumee else .012); e, nv = objet('lightbulb_01'); verre(.1 if allumee else .28)
    for m in bpy.data.materials:
        q = next((x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None)
        if q and 'base' in m.name: q.inputs['Emission Strength'].default_value = 150 if allumee else 0
    e.rotation_euler = (math.radians(180), 0, math.radians(28))
    k = mat('bakelite', (.012, .011, .011), .28, 0, .05, 300, .3); cyl(.0165, -.008, .036, k); cyl(.0185, -.0095, .0005, k, .002); cyl(.0105, .034, .05, k, .004); cyl(.0031, .045, 1.2, mat('fil', (.02, .018, .016), .75, 0, .4, 900))
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, .2, 0), rotation=(math.radians(90), 0, 0)); mur = bpy.context.object; mur.data.materials.append(mat('enduit', (.2, .19, .18), .9, 0, .9, 16))
    c = Vector((0, 0, -.03))
    if not allumee:
        C = bpy.data.collections.new('sauf_mur')
        for o in bpy.data.objects:
            if o.type == 'MESH' and o != mur: C.objects.link(o)
        for i, o in enumerate((lampe((-.3, .1, .05), c, .05, .5, .5, (.8, .88, 1)), lampe((.3, .06, .0), c, .03, .5, .62, (.8, .88, 1)), lampe((-.9, -.7, .9), (0, .2, 0), .3, .3, .16, (.7, .82, 1)))):
            if i < 2: o.light_linking.receiver_collection = C
    else:
        d = bpy.data.lights.new('f', 'POINT'); d.energy = 2.9; d.color = (1, .55, .22); d.shadow_soft_size = .004; o = bpy.data.objects.new('f', d); bpy.context.scene.collection.objects.link(o); o.location = (0, 0, -.034); o.visible_camera = False; o.visible_glossy = False
    if vue == 'large': camera((0, -1.0, -.075), (0, 0, -.07), 74)
    else: camera((0, -1.0, -.02), (0, 0, -.012), 210)
# --- voiture bâchée : une lumière qui passe
def voiture(k, prof=0, haut=0):
    fond_noir(.03); e, nv = objet('covered_car'); e.rotation_euler[2] = math.radians(-24 if haut else -90 if prof else -58)
    g = sol(0, False, 90, (.011, .011, .012), .42); m = g.data.materials[0]; n, l = m.node_tree.nodes, m.node_tree.links; out = next(x for x in n if x.type == 'OUTPUT_MATERIAL'); q = n['Principled BSDF']
    co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / 6.5, 1 / 4.4, 1); gr = n.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'; rp = n.new('ShaderNodeMapRange'); rp.interpolation_type = 'SMOOTHSTEP'; rp.inputs[2].default_value = .75; tr = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader')
    l.new(co.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], gr.inputs[0]); l.new(gr.outputs[0], rp.inputs[0]); l.new(rp.outputs[0], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(q.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
    x = -4.2 + 8.4 * k
    lampe((x, -.9, 3.3), (x * .8, 0, .5), .5, 4.5, 420, (1, .965, .92))
    for o in (lampe((5, 4.2, 2.3), (0, 0, .8), 3, 1.2, 240, (.66, .79, 1)), lampe((-5.4, 3.6, 2), (0, 0, .8), 1.4, 2, 150, (.66, .79, 1)), lampe((0, -9, 3.2), (0, 0, .6), 4, 1, 26, (.8, .88, 1))): o.visible_glossy = False
    camera((0, -11.5, 1.5), (0, 0, .72), 82) if not haut else camera((0, -11.5, 1.9), (0, 0, .8), 92)
# --- rabot
def rabot(a=0, macro=False):
    ciel(.75, 40); e, nv = objet('hand_plane_no4'); A, B = boite(nv); c = (A + B) / 2
    for o in nv:
        if o.parent == e: o.location -= Vector((c.x, c.y, A.z))
    e.rotation_euler[2] = math.radians(a)
    sol(0)
    lampe((-.35, -.15, .75), (0, 0, .08), .5, .5, 9); lampe((.7, .3, .35), (0, 0, .08), .12, .8, 7); lampe((-.7, .4, .3), (0, 0, .08), .1, .7, 4)
    if macro: camera((-.2, -.34, .26), (.012, 0, .085), 100, 4)
    else: camera((0, -1.5, .42), (0, 0, .083), 100)
# --- pépinière
def feuilles():
    for m in bpy.data.materials:
        if 'leaves' in m.name:
            n, l = m.node_tree.nodes, m.node_tree.links; q = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); a0 = q.inputs['Alpha'].links[0].from_socket; g = n.new('ShaderNodeMath'); g.operation = 'GREATER_THAN'; g.inputs[1].default_value = .965; l.new(a0, g.inputs[0]); l.new(g.outputs[0], q.inputs['Alpha'])
            d0 = q.inputs['Base Color'].links[0].from_socket; h = n.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = 1.18; h.inputs['Value'].default_value = .78; l.new(d0, h.inputs['Color']); l.new(h.outputs[0], q.inputs['Base Color'])
            t = n.new('ShaderNodeBsdfTranslucent'); l.new(h.outputs[0], t.inputs[0]); x = n.new('ShaderNodeMixShader'); x.inputs[0].default_value = .22; out = next(y for y in n if y.type == 'OUTPUT_MATERIAL')
            tr = n.new('ShaderNodeBsdfTransparent'); z = n.new('ShaderNodeMixShader'); l.new(q.outputs[0], x.inputs[1]); l.new(t.outputs[0], x.inputs[2]); q.inputs['Alpha'].links and l.remove(q.inputs['Alpha'].links[0]); q.inputs['Alpha'].default_value = 1; l.new(g.outputs[0], z.inputs[0]); l.new(tr.outputs[0], z.inputs[1]); l.new(x.outputs[0], z.inputs[2]); l.new(z.outputs[0], out.inputs[0])
def jardin(macro=False, a=0):
    ciel(.62, 70); p, n1 = objet('potted_plant_02'); p.scale = (.72,) * 3; p.rotation_euler[2] = math.radians(20 + a); p.location = (.13, .08, 0)
    w, n2 = objet('watering_can_metal_01'); w.rotation_euler[2] = math.radians(-118); w.location = (-.2, -.16, .001)
    feuilles()
    sol(0); c = Vector((0, 0, .25))
    lampe((-1.1, -.9, 1.5), c, .8, .8, 30, (1, .97, .92)); lampe((1.5, .5, .9), c, .3, 1.5, 16); lampe((-.9, 1.1, .8), c, .3, 1.2, 12)
    if macro: camera((-.35, -1.05, .72), (.12, .02, .45), 110, 2.8)
    else: camera((0, -3.0, .66), (.0, 0, .285), 85)
# --- ardoises et marteau
def toit(macro=False):
    ciel(.35, 120); random.seed(4)
    bpy.ops.mesh.primitive_cube_add(size=1); a = bpy.context.object; a.scale = (.216, .32, .0045); bpy.ops.object.transform_apply(scale=True)
    M = [mat(f'ard{i}', c, r, 0, 1.0, 14, .1) for i, (c, r) in enumerate([((.030, .034, .041), .42), ((.038, .043, .052), .5), ((.024, .028, .034), .38), ((.046, .049, .058), .55)])]
    bv = a.modifiers.new('b', 'BEVEL'); bv.width = .0016; bv.segments = 2
    me = a.data
    for r in range(-9, 11):
        for c in range(-9, 10):
            o = a.copy(); o.data = me.copy(); o.data.materials.append(random.choice(M)); bpy.context.scene.collection.objects.link(o)
            o.location = ((c + (r % 2) / 2) * .221 + random.uniform(-.0012, .0012), r * .11, .004 + random.uniform(0, .0012)); o.rotation_euler = (math.radians(4.6 + random.uniform(-.25, .25)), random.uniform(-.004, .004), random.uniform(-.006, .006))
    bpy.data.objects.remove(a)
    h, n = objet('cross_pein_hammer'); h.rotation_euler = (math.radians(91.5), 0, math.radians(56)); h.location = (.035, .0, .031)
    lampe((-1.7, 1.3, .8), (0, 0, 0), .3, 1.2, 34 if macro else 50, (1, .93, .85)); lampe((1.6, .8, 1.4), (0, 0, 0), .8, .8, 12, (.75, .86, 1))
    if macro: camera((.5, -.62, .3), (.1, -.05, .02), 95, 4.5, (.17, -.1, .035))
    else: camera((.0, -1.0, 1.1), (0, .0, 0), 80)
# --- loquet sur une porte peinte
def loquet(k=0, macro=False, col=(.012, .05, .043)):
    ciel(.3, 200); m = mat('peint', col, .33, 0, .28, 70, .35)
    for i, (x0, x1) in enumerate([(-.62, -.33), (-.327, -.037), (-.034, .0565), (.0605, .25), (.253, .55), (.553, .85)]):
        bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, .02 + (.004 if i < 3 else 0), 0)); o = bpy.context.object; o.scale = (x1 - x0, .04, 1.6); bpy.ops.object.transform_apply(scale=True)
        b = o.modifiers.new('b', 'BEVEL'); b.width = .003; b.segments = 3; o.data.materials.append(m)
    e, nv = objet('gate_latch_01')
    for o in nv:
        if 'latch_01_latch' in o.name: o.location.x += .075 * k
        if 'hook' in o.name: o.rotation_mode = 'XYZ'; o.rotation_euler[0] = math.radians(-26 * min(1, k * 3) * (1 if k < 1 else 1))
    c = Vector((.07, 0, 0)); lampe((-.5, -.5, .55), c, .18, .5, 7, (1, .95, .88)); lampe((.75, -.3, -.1), c, .06, .7, 3.2, (.75, .87, 1))
    if macro: camera((-.16, -.34, .12), (.01, -.03, .004), 90, 3.2)
    else: camera((.07, -.95, .06), (.07, 0, 0), 92)
# --- vieux portable
def portable(k=0):
    ciel(.85, 40); e, nv = objet('classic_laptop'); im = bpy.data.images.load(os.environ['STUDIO'] + '/vieux.png', check_existing=True)
    for o in nv:
        if 'screen' in o.name:
            u = o.data.uv_layers[0]; idx = [i for i, m in enumerate(o.data.materials) if 'screen' in m.name][0]
            for f in o.data.polygons:
                if f.material_index == idx:
                    for li in f.loop_indices: v = o.data.vertices[o.data.loops[li].vertex_index].co; u.data[li].uv = ((v.x + .2238) / .4484, (v.z - .0583) / .3666)
            m = o.data.materials[idx]; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; t = n.new('ShaderNodeTexImage'); t.image = im
            b.inputs['Base Color'].default_value = (.01, .01, .01, 1); b.inputs['Roughness'].default_value = .28; l.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .95
            o.rotation_mode = 'XYZ'; o.rotation_euler[0] = math.radians(-14 + 103 * k)
    e.rotation_euler[2] = math.radians(-20); sol(-.001); c = Vector((0, 0, .18))
    lampe((-1, -.5, 1.9), c, 1.1, 1.1, 40); lampe((1.5, .3, .8), c, .3, 1.5, 16)
    camera((0, -3.1, .98), (0, 0, .2), 95)
# --- objets posés à plat, vus du dessus
PLAT = {'marteau': ('cross_pein_hammer', (90, 0, 0), 1), 'cle': ('combination_wrench', (0, 0, 0), 1), 'rabot': ('hand_plane_no4', (-90, 0, 0), 1), 'loquet': ('gate_latch_01', (-90, 0, 0), 1.15), 'ampoule': ('lightbulb_01', (90, 0, 0), 1.35), 'arrosoir': ('watering_can_metal_01', (0, -90, -90), 1), 'plante': ('potted_plant_02', (0, 0, 30), .55)}
def plat(nom, ppm=2000, marge=.07):
    id, r, s = PLAT[nom]; ciel(.62, 40); e, nv = objet(id); verre(); feuilles(); e.scale = (s,) * 3; e.rotation_euler = [math.radians(x) for x in r]
    a, b = boite(nv); e.location = -Vector(((a.x + b.x) / 2, (a.y + b.y) / 2, a.z)); a, b = boite(nv)
    sol(0); lampe((-1.3, 1.2, 2.1), (0, 0, 0), .55, .55, 92, (1, .98, .95)); lampe((1.6, -.4, 1.6), (0, 0, 0), 1, 1, 14); lampe((.5, .4, 5), (0, 0, 0), 3.2, 3.2, 60)
    w, h = b.x - a.x + 2 * marge, b.y - a.y + 2 * marge; c = camera((0, 0, 3), (0, 0, 0)); c.data.type = 'ORTHO'; c.data.ortho_scale = max(w, h); c.rotation_euler = (0, 0, 0)
    R = bpy.context.scene.render; R.resolution_x, R.resolution_y = round(w * ppm), round(h * ppm); print('##', nom, R.resolution_x, R.resolution_y)
