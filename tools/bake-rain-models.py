"""Rebuild the original Rain Blackout character meshes with Blender 5.2.

blender -b -t 4 --factory-startup -P tools/bake-rain-models.py
Right-handed metres. The player's camera looks down +Y in the source.
All animation pivots have the same bind orientation. The game poses them
directly so the same rigs can freeze, blend or play at variable speed.
"""
from pathlib import Path
from math import sin, cos, pi, tau
import sys
import bpy
import numpy as np
from mathutils import Vector, Euler, Matrix

OUT = Path(__file__).resolve().parents[1] / 'activities' / 'rain-blackout' / 'assets'
OUT.mkdir(parents=True, exist_ok=True)
INK, DARK, STEEL, TITANIUM = '10151e', '303c49', '687885', 'c7cccb'
ENAMEL, BRASS, AMBER = 'e1e3d9', 'a06e42', 'ff9b31'
RED, COAL, FABRIC = 'be3f21', '23242a', '414856'
BLUE, WHITE, FLARE = '299bc1', 'dcfbff', 'ff3613'


def texture(name, rgb, linear=True):
    h, w = rgb.shape[:2]
    tex = bpy.data.images.new(name, w, h, alpha=False)
    if linear:
        tex.colorspace_settings.name = 'Non-Color'
    data = np.ones((h, w, 4), dtype=np.float32)
    data[:, :, :3] = np.clip(rgb, 0, 1)
    tex.pixels.foreach_set(data.ravel())
    tex.pack()
    return tex


def materials():
    """Tileable brushed alloy with a baked roughness/metalness map and nicks."""
    rng = np.random.default_rng(725)
    size = 256
    y, x = np.mgrid[0:size, 0:size]
    rain = (np.sin(.14726 * x + .02454 * y) + np.sin(.27 * x - .123 * y)) * .023
    grain = rng.normal(0, .047, size=x.shape) + rng.normal(0, .019, size=(size, 1))
    wear = np.zeros_like(grain)
    for _ in range(240):
        ox, oy = rng.uniform(0, size, 2)
        a = rng.uniform(0, tau)
        for d in range(rng.integers(1, 20)):
            wear[int(oy+d*cos(a)) % size, int(ox+d*sin(a)) % size] = rng.uniform(.08, .48)
    rough = .32 + rain + grain + wear
    oxide = texture('Tarnish', np.dstack((np.ones_like(grain), rough, .61 - wear)))
    albedo = np.clip(.85 + grain*.74 + rain - wear, .36, .995)
    dust = texture('Wear', np.repeat(albedo[..., None], 3, axis=2), False)
    thread = np.sin((x+y)*tau/8) * np.cos((x-y)*tau/16)
    textile = .71 + .19*thread + grain*.74
    twill = texture('Twill', np.repeat(textile[..., None], 3, axis=2), False)
    mats = []
    for label in ['Plate', 'Weave', 'Ion', 'Beacon']:
        mat = bpy.data.materials.new(label)
        mat.use_nodes = True
        mat.use_backface_culling = True
        tree = mat.node_tree
        node = tree.nodes.get('Principled BSDF')
        node.inputs['Base Color'].default_value = (1, 1, 1, 1)
        node.inputs['Roughness'].default_value = .72 if label == 'Weave' else .24
        if label in ('Plate', 'Weave'):
            tint = tree.nodes.new('ShaderNodeTexImage')
            tint.image = dust if label == 'Plate' else twill
            tree.links.new(tint.outputs[0], node.inputs['Base Color'])
        if label == 'Plate':
            channels = tree.nodes.new('ShaderNodeSeparateColor')
            pbr = tree.nodes.new('ShaderNodeTexImage')
            pbr.image = oxide
            tree.links.new(pbr.outputs[0], channels.inputs[0])
            tree.links.new(channels.outputs[1], node.inputs['Roughness'])
            tree.links.new(channels.outputs[2], node.inputs['Metallic'])
        mats.append(mat)
    return mats


def linear(hexcode):
    return tuple(((i/255+.055)/1.055)**2.4 for i in bytes.fromhex(hexcode)) + (1,)


def start(name, scale=1):
    global asset, faces, points, bones, joint, texScale
    asset, faces, points, bones, texScale = name, [], [], {}, scale
    bind('Root')


def bind(key, at=(0, 0, 0), parent='Root'):
    global joint
    joint = key
    if key not in bones:
        bones[key] = (at, parent, [])


def finish():
    data = bpy.data.armatures.new(asset + 'Bones')
    rig = bpy.data.objects.new(asset, data)
    scene = bpy.context.scene.collection
    scene.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for key, (at, parent, _) in bones.items():
        b = data.edit_bones.new(asset+'_'+key)
        b.head, b.tail = at, Vector(at)+Vector((0, .06, 0))
        if key != 'Root':
            b.parent = data.edit_bones[asset+'_'+parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    mesh = bpy.data.meshes.new(asset+'Skin')
    mesh.from_pydata(points, [], [f[0] for f in faces])
    mesh.update()
    obj = bpy.data.objects.new(asset+'Skin', mesh)
    scene.objects.link(obj)
    obj.parent = rig
    for mat in palette:
        mesh.materials.append(mat)
    uv = mesh.uv_layers.new()
    tint = mesh.color_attributes.new(name='Tint', type='BYTE_COLOR', domain='CORNER')
    mesh.color_attributes.active_color = tint
    for poly, (_, color, mat, smooth) in zip(mesh.polygons, faces):
        poly.material_index, poly.use_smooth = mat, smooth
        axis = max(range(3), key=lambda k: abs(poly.normal[k]))
        rgba = linear(color)
        for i, v in zip(poly.loop_indices, poly.vertices):
            p = points[v]
            uv.data[i].uv = (p[(axis+1)%3] * texScale, p[(axis+2)%3] * texScale)
            tint.data[i].color = rgba
    for key, (_, _, ids) in bones.items():
        group = obj.vertex_groups.new(name=asset+'_'+key)
        if ids:
            group.add(ids, 1, 'REPLACE')
    obj.modifiers.new('Articulation', 'ARMATURE').object = rig
    print(asset, len(points), 'points', len(faces), 'faces')


def vertex(p):
    i = len(points)
    bones[joint][2].append(i)
    points.append(p)
    return i


def loft(at, rings, color, rot=(0, 0, 0), mat=0, smooth=False):
    m = rot if isinstance(rot, Matrix) else Euler(rot).to_matrix()
    origin = Vector(at)
    last = None
    for k, row in enumerate(rings):
        ids = [vertex(origin + m @ Vector(v)) for v in row]
        if last is None:
            faces.append((ids[::-1], color, mat, False))
        else:
            # Exposed bevels catch a pale line of worn base metal.
            edge = color
            if not mat and len(rings) == 4 and k != 2 and color != INK:
                edge = bytes(int(a*.78+b*.22) for a, b in
                             zip(bytes.fromhex(color), bytes.fromhex(TITANIUM))).hex()
            for i in range(len(ids)):
                faces.append(([last[i-1], last[i], ids[i], ids[i-1]], edge, mat, smooth))
        last = ids
    faces.append((last, color, mat, False))


def plate(at, dims, color, rot=(0, 0, 0), mat=0, bevel=.12, chamfer=.35):
    x, y, z = [n/2 for n in dims]
    b = min(x, y, z)*bevel
    cut = min(x, y)*chamfer
    def outline(d, h):
        a, c = x-d, y-d
        return [(a, c-cut, h), (a-cut, c, h), (-a+cut, c, h), (-a, c-cut, h),
                (-a, -c+cut, h), (-a+cut, -c, h), (a-cut, -c, h), (a, -c+cut, h)]
    steps = [outline(b, -z), outline(0, -z+b), outline(0, z-b), outline(b, z)]
    loft(at, steps if b else steps[1:3], color, rot, mat)


def tube(at, radius, depth, color, rot=(0, 0, 0), mat=0, n=16, taper=1, bevel=.1):
    z, b = depth/2, min(radius, radius*taper, depth/2)*bevel
    def circle(r, h):
        return [(r*cos(tau*i/n), r*sin(tau*i/n), h) for i in range(n)]
    steps = [circle(radius-b, -z), circle(radius, -z+b),
             circle(radius*taper, z-b), circle(radius*taper-b, z)]
    loft(at, steps if b else steps[1:3], color, rot, mat, n > 10 and not bevel)


def segment(a, b, r, color, mat=0, box=False, **kwargs):
    axis = Vector(b)-Vector(a)
    orientation = axis.to_track_quat('Z', 'Y').to_matrix()
    mid = (Vector(a)+Vector(b))*.5
    if box:
        plate(mid, (r, r, axis.length), color, orientation, mat, **kwargs)
    else:
        tube(mid, r, axis.length, color, orientation, mat, **kwargs)


FRONT = (pi/2, 0, 0)
SIDE = (0, pi/2, 0)


def visor(y, z, radius, lamp=FLARE, x=0, n=24):
    """Layered optic facing the viewer, with an indexed iris."""
    for offset, r, color, mat in [(0, 1, INK, 0), (.12, .94, STEEL, 0),
                                    (.16, .87, DARK, 0), (.21, .77, lamp, 3),
                                    (.24, .71, INK, 0), (.27, .55, lamp, 2),
                                    (.31, .33, WHITE, 2)]:
        tube((x, y-offset*radius, z), r*radius, radius*.12, color, FRONT, mat, n)
    for i in range(8):
        a = i*tau/8
        plate((x+.84*radius*cos(a), y-.255*radius, z+.84*radius*sin(a)),
              (.18*radius, .055*radius, .085*radius), BRASS, (0, -a, 0), bevel=0)


def fastener(x, y, z, r=.005):
    tube((x, y, z), r, r*.41, TITANIUM, n=10, bevel=0)
    tube((x, y, z+r*.21), r*.61, r*.12, INK, n=6, bevel=0)


def halo(center, size, width, depth, count, fraction, color, mat=0, offset=0):
    x, y, z = center
    for i in range(count):
        a = offset + tau*i/count
        plate((x+size*cos(a), y, z+size*sin(a)),
              (width, depth, 2*size*sin(pi/count)*fraction), color, (0, -a, 0), mat, .09)


def gloves():
    """Segmented finger armour, ballistic weave, flexible wrist seals."""
    for s in (-1, 1):
        left = s < 0
        palm = Vector((-.091, .61, -.03) if left else (.039, .328, -.101))
        wrist = Vector((-.163, .51, -.082) if left else (.079, .227, -.147))
        elbow = Vector((-.54, .113, -.172) if left else (.276, -.01, -.217))
        bind('LHand' if left else 'RHand', wrist)
        axis = elbow-wrist
        segment(wrist, elbow, .056, COAL, 1, n=12, taper=1.45)
        for i in range(6):
            t = .033*i
            segment(wrist+axis*t, wrist+axis*(t+.026), .06+t*.05,
                    BRASS if i == 3 else DARK, 1, n=14, bevel=.34)
        for i in range(3):
            t = .216+i*.221
            segment(wrist+axis*t, wrist+axis*(t+.205), .073+.013*i,
                    (STEEL, DARK, INK)[i], n=8, taper=1.07)
        if left:
            base = wrist+axis*.315
            plate(base+Vector((0, 0, .065)), (.094, .066, .034), INK, (0, 0, .57))
            for i in range(4):
                plate(base+Vector((.012*i-.016, .008*i-.01, .083)),
                      (.008, .035, .004), BLUE, (0, 0, .57), 3)
        segment(wrist, palm, .05, INK, 1, n=10)
        if left:
            for i in range(5):
                plate((-.153+i*.0091, .532+i*.0121, -.03+i*.008),
                      (.061, .013, .013), FABRIC, (.32, 0, -.59), 1)
            for suture in (-1, 1):
                segment((-.159+suture*.026, .522, -.026),
                        (-.111+suture*.026, .576, .009), .002, BRASS, n=6, bevel=0)
            plate((-.16, .556, -.018), (.027, .056, .04), INK, (.41, .29, -.53))
            plate((-.167, .551, -.001), (.017, .031, .009), BRASS, (.41, .29, -.53))
        plate(palm, (.068, .106, .074), COAL, (0, .16*s, -.1*s), 1, .27)
        plate(palm+Vector((.028*s, -.003, .009)), (.026, .081, .053), DARK, (0, .15*s, 0), bevel=.36)
        for i in range(4):
            a = palm+Vector((.003*s, (i-1.5)*.023, -.018))
            b = a+Vector((-.013*s, .004, -.026))
            c = b+Vector((-.055*s, .005, -.004))
            segment(a, b, .013, FABRIC, 1, n=8)
            segment(b, c, .011, COAL, 1, n=8)
            plate(a+Vector((.033*s, 0, .029)), (.028, .021, .033), INK, bevel=.31)
            plate(a+Vector((.039*s, 0, .031)), (.024, .014, .024), STEEL, bevel=.31)
        thumb = palm+Vector((.003*s, -.029, .01))
        tip = thumb+Vector((-.018*s, .054, .055))
        segment(thumb, tip, .021, INK, 1, n=12)
        segment(tip, tip+Vector((-.014*s, .041, .009)), .015, FABRIC, 1, n=10)
        plate(tip, (.032, .039, .029), STEEL, (.21, 0, 0))
        plate(thumb+Vector((-.006*s, .034, .04)), (.035, .037, .025),
              DARK, (.66, 0, 0), bevel=.27)


def device(index):
    start(('arc', 'surge', 'lumen')[index], 3.7)
    lamp = (BLUE, AMBER, '9468ff')[index]
    shell = (ENAMEL, RED, '7681ab')[index]
    # Encapsulated field cell held between two articulated ceramic arms.
    plate((0, .417, -.021), (.117, .55, .118), INK, bevel=.18)
    plate((0, .44, -.03), (.129, .321, .114), DARK, bevel=.22)
    plate((0, .628, -.032), (.093, .183, .097), COAL, mat=1)
    for i in range(7):
        plate((0, .559+.022*i, -.034), (.108, .015, .101), DARK, mat=1)
    plate((0, .288, .006), (.153, .197, .109), DARK, bevel=.16)
    plate((0, .298, .049), (.112, .158, .039), INK)
    plate((0, .299, .068), (.097, .134, .014), INK)
    # Sloped telemetry bezel. Its display is mounted in models.js.
    plate((0, .2, .048), (.096, .062, .016), STEEL, (.77, 0, 0))
    plate((0, .192, .055), (.086, .055, .011), INK, (.77, 0, 0))
    for s in (-1, 1):
        plate((s*.052, .171, .023), (.017, .067, .021), BRASS, (.33, 0, 0))
        plate((s*.047, .181, .041), (.027, .071, .021), INK, (.33, 0, 0))
        plate((s*.046, .184, .051), (.012, .042, .004), lamp, (.33, 0, 0), 3)
        plate((s*.077, .327, .016), (.028, .173, .044), DARK)
        for i in range(6):
            y = .263+i*.02
            plate((s*.091, y, .018), (.009, .008, .024), INK, (.34, 0, 0), bevel=0)
            plate((s*.092, y+.001, .012), (.009, .004, .012), BRASS, (.34, 0, 0), bevel=0)
        plate((s*.071, .355, .043), (.015, .094, .013), BRASS)
        plate((s*.027, .247, .076), (.018, .005, .003), STEEL)
        for i in range(4):
            plate((s*.047, .223+.006*i, .064), (.017, .003, .006), COAL)
    for s in (-1, 1):
        plate((s*.057, .321, .052), (.028, .212, .032), shell, (0, .29*s, 0))
        plate((s*.079, .308, .013), (.02, .17, .053), INK, (0, .075*s, 0))
        plate((s*.087, .313, .017), (.009, .086, .011), lamp, mat=3)
        for y in (.261, .378):
            fastener(s*.054, y, .069)
        for i in range(7):
            plate((s*.048, .288+i*.008, .071), (.009, .003, .003),
                  BRASS if i < 4 else INK, (0, 0, -.29*s), bevel=0)
    # Rear gauge. An illuminated iris, graduations and fine metallic trim.
    for z, r, tint, m in [(.074, .041, STEEL, 0), (.077, .038, INK, 0),
                          (.078, .03, lamp, 2), (.079, .027, INK, 0)]:
        tube((0, .308, z), r, .004, tint, mat=m, n=32)
    for i in range(20):
        a = tau*i/20
        plate((.034*cos(a), .308+.034*sin(a), .08), (.004, .0015, .001),
              TITANIUM, (0, 0, a), bevel=0)
    for i in range(index+1):
        plate(((i-index*.5)*.011, .308, .082), (.006, .025, .002), WHITE, (0, 0, -.28), 2)
    # Floating aperture with a ceramic yoke and illuminated graduation marks.
    for s in (-1, 1):
        plate((s*.05, .466, .096), (.021, .067, .068), DARK, (0, s*.22, 0))
        tube((s*.048, .43, .099), .008, .008, STEEL, FRONT, n=12)
        tube((s*.048, .424, .099), .004, .005, INK, FRONT, n=8)
    halo((0, .47, .131), .058, .008, .022, 16, 1.032, INK)
    halo((0, .456, .131), .058, .004, .005, 16, .96, STEEL)
    halo((0, .455, .131), .052, .002, .003, 16, .72, lamp, 3)
    # Forward energy conduit with interlaced exposed power bands.
    for i in range(3):
        plate((0, .415+.048*i, .049), (.096, .037, .021), INK)
        for s in (-1, 1):
            plate((s*.023, .415+.048*i, .059), (.039, .008, .005), lamp, (0, 0, -.3*s), 2)
    for i in range(2):
        plate((0, .352+.01*i, .077), (.049, .005, .003), BRASS)
    bind('Cell', (0, .685, .007))
    length = (.308, .255, .48)[index]
    tube((0, .572+length*.5, .007), .046, length, lamp, FRONT, 2, n=12)
    for i in range(6):
        y = .585+i*length*.163
        tube((0, y, .007), .052, .021, INK, FRONT, n=12)
        tube((0, y, .007), .055, .011, BRASS if i%3 == 0 else STEEL, FRONT, n=12)
    for s in (-1, 1):
        bind('Port' if s < 0 else 'Starboard', (s*.05, .44, 0))
        plate((s*.061, .466, -.003), (.056, .181, .119), shell, (0, .13*s, .02*s))
        plate((s*.073, .456, .052), (.035, .126, .015), DARK, (0, .13*s, 0))
        for i in range(4):
            plate((s*.071, .422+i*.018, .061), (.023, .007, .006),
                  BRASS if not i else STEEL, (0, .13*s, -.26*s), bevel=0)
        for y in (.395, .523):
            fastener(s*.054, y, .058)
        # Different silhouettes for the three resonance modes.
        width = (.045, .082, .034)[index]
        x = .044+width/2
        plate((s*x, .585+length*.43, .013), (width, length, .087), shell,
              (0, s*.22, -.045*s), bevel=.21)
        plate((s*(x-.009), .587+length*.44, .059), (.026, length*.95, .021),
              INK, (0, s*.22, -.045*s))
        plate((s*(x-.009), .586+length*.44, .069), (.011, length*.64, .008),
              lamp, (0, s*.22, -.045*s), 2)
        plate((s*(x+width*.56), .58+length*.42, .018), (.012, length*.86, .026),
              DARK, (0, s*.22, -.045*s))
        plate((s*(x+width*.59), .58+length*.41, .019), (.012, length*.5, .012),
              lamp, (0, s*.22, -.045*s), 3)
        for i in range(5):
            plate((s*(x+width*.48), .54+length*(.3+i*.054), .039),
                  (.013, .008, .021), INK, (.36, 0, 0), bevel=0)
        if index == 1:
            for i in range(5):
                plate((s*.096, .581+i*.05, .019), (.069, .038, .124), DARK,
                      (0, s*.24, 0))
                plate((s*.085, .581+i*.05, .081), (.038, .013, .008), shell)
        if index == 2:
            segment((s*.052, .45, .048), (s*.025, .892, .079), .006, BRASS)
            plate((s*.032, .86, .075), (.013, .138, .015), lamp, (0, 0, s*.15), 2)
        if not index:
            for i in range(4):
                plate((s*.072, .699+.024*i, .012), (.051, .015, .12), STEEL,
                      (0, s*.21, 0))
    bind('Root')
    halo((0, .537, .019), .058, .015, .024, 12, .965, INK)
    visor(.537, .019, .039, lamp)
    gloves()
    finish()


def drone():
    """Cormorant. A free-spinning gyroscope in a split swept-wing shroud."""
    start('drone', 1.7)
    tube((0, .035, .57), .313, .475, DARK, FRONT, n=12, taper=.86, bevel=.33)
    visor(-.199, .57, .257)
    plate((0, .015, .84), (.311, .525, .122), ENAMEL, (-.12, 0, 0))
    plate((0, -.225, .896), (.079, .277, .036), RED, (-.12, 0, 0))
    tube((0, 0, .293), .22, .16, INK, n=10, taper=.75)
    tube((0, 0, .21), .16, .035, AMBER, mat=2, n=10)
    tube((0, 0, .16), .082, .075, WHITE, mat=3, n=10, taper=1.55)
    for s in (-1, 1):
        key = 'Left' if s < 0 else 'Right'
        bind(key, (s*.224, 0, .57))
        segment((s*.185, 0, .57), (s*.544, .03, .68), .084, STEEL, n=8)
        for i in range(3):
            plate((s*(.454+i*.085), .112*i, .715-i*.094),
                  (.131, .526, .276), (TITANIUM, RED, STEEL)[i],
                  (.31, .24*s, -.29*s), bevel=.19)
        plate((s*.432, -.09, .845), (.102, .637, .051), ENAMEL, (.4, .26*s, -.28*s))
        segment((s*.445, .042, .596), (s*.582, .277, .253), .08, INK, box=True)
        segment((s*.582, .277, .253), (s*.679, .377, .086), .052, RED, box=True)
        tube((s*.45, -.054, .523), .13, .162, DARK, n=8, taper=1.23)
        tube((s*.45, -.054, .435), .12, .032, AMBER, mat=2, n=10)
        visor(-.228, .653, .079, AMBER, s*.414, n=12)
    bind('Rotor', (0, 0, .57))
    halo((0, -.151, .57), .348, .048, .05, 9, .83, BRASS)
    halo((0, -.176, .57), .348, .025, .01, 9, .51, AMBER, 2)
    finish()


def walker(s, rear, giant):
    x = s*(.59 if giant else .18)
    y = rear*(.39 if giant else 0)
    hip = (x, y, 1.12 if giant else 1)
    knee = (x*1.32, y*1.57-.121, .704 if giant else .576)
    ankle = (x*1.43, y*1.85+.036, .197)
    name = ('Left' if s < 0 else 'Right') + ('Rear' if rear > 0 else '')
    bind(name, hip)
    segment(hip, knee, .22 if giant else .12, DARK, n=8, taper=.79)
    segment(hip, knee, .333 if giant else .154, STEEL, box=True)
    tube(knee, .17 if giant else .123, .342 if giant else .221, INK, SIDE, n=10)
    tube(knee, .098, .39 if giant else .239, BRASS, SIDE, n=8)
    bind(name+'Knee', knee, name)
    segment(knee, ankle, .133 if giant else .081, COAL, 1, n=8, taper=.81)
    r = .268 if giant else .163
    plate((knee[0], knee[1]-.078, knee[2]-.139),
          (r, r*.79, .335), TITANIUM, (.299, s*.088, 0), bevel=.2)
    plate((knee[0], knee[1]-r*.41-.078, knee[2]-.097),
          (r*.62, .031, .142), RED, (.299, s*.088, 0))
    ax, ay = ankle[:2]
    plate((ax, ay-.037, .104), (r*1.39, r*1.93, .162), INK, bevel=.29)
    plate((ax, ay-.027, .036), (r*1.41, r*1.96, .067), DARK, mat=1)
    for t in (-1, 1):
        plate((ax+t*r*.35, ay-r*.71, .091), (r*.638, r, .132), STEEL, (.21, 0, 0))


def guard():
    """Sentinel. Narrow waist, masked brow, heavy collar and buoyancy rig."""
    start('guard', 1.24)
    for s in (-1, 1):
        walker(s, 0, False)
    bind('Torso', (0, 0, 1))
    plate((0, 0, 1.041), (.478, .356, .214), STEEL)
    for i in range(3):
        plate((0, -.012, 1.176+i*.087), (.387+.043*i, .338, .076), INK)
        plate((0, -.172, 1.208+i*.087), (.226+.036*i, .081, .059), DARK)
    plate((0, .04, 1.571), (.645, .452, .406), DARK, bevel=.22)
    plate((0, .221, 1.61), (.512, .237, .602), STEEL, bevel=.24)
    for s in (-1, 1):
        tube((s*.204, .274, 1.635), .119, .59, INK, n=8)
        tube((s*.204, .274, 1.914), .099, .037, BRASS, n=8)
        plate((s*.157, -.184, 1.569), (.303, .146, .278), TITANIUM, (.17, -.21*s, .14*s))
        plate((s*.213, -.249, 1.63), (.126, .039, .082), RED, (.17, -.21*s, .14*s))
    visor(-.257, 1.555, .145, AMBER, n=16)
    bind('Head', (0, 0, 1.795), 'Torso')
    tube((0, 0, 1.923), .188, .329, INK, n=8, taper=1.13)
    plate((0, -.028, 2.038), (.401, .395, .173), ENAMEL, (.14, 0, 0), bevel=.35)
    plate((0, -.175, 1.956), (.354, .127, .122), INK)
    plate((0, -.242, 1.974), (.277, .024, .042), FLARE, mat=2)
    plate((0, -.256, 1.974), (.097, .01, .016), WHITE, mat=3)
    plate((0, -.128, 1.852), (.228, .169, .122), STEEL, (-.31, 0, 0))
    for s in (-1, 1):
        plate((s*.167, -.112, 1.907), (.086, .147, .174), RED, (0, s*.15, 0))
        x = s*.402
        bind('ArmL' if s < 0 else 'ArmR', (x, 0, 1.649), 'Torso')
        segment((x, 0, 1.65), (x*1.22, -.025, 1.275), .101, INK, n=8)
        plate((x, 0, 1.679), (.256, .344, .266), RED if s < 0 else ENAMEL,
              (0, s*.341, 0), bevel=.264)
        for i in range(3):
            plate((x*1.06, -.008, 1.616-.054*i), (.224, .259, .041), STEEL, (0, .391*s, 0))
        tube((x*1.2, -.025, 1.292), .14, .204, BRASS, SIDE, n=8)
        plate((x*1.178, -.214, 1.318), (.233, .431, .194), DARK, bevel=.29)
        plate((x*1.178, -.253, 1.411), (.172, .331, .056), STEEL)
        visor(-.411, 1.325, .102, FLARE, x*1.178, 12)
    finish()


def heavy():
    """Harbour tug. Four reverse-jointed legs under a broad armoured shell."""
    start('heavy', .9)
    for s in (-1, 1):
        for t in (-1, 1):
            walker(s, t, True)
    bind('Torso', (0, 0, 1.22))
    plate((0, 0, 1.389), (1.622, 1.459, .64), INK, bevel=.257)
    plate((0, .014, 1.807), (1.543, 1.367, .556), STEEL, bevel=.212)
    for s in (-1, 1):
        for i in range(3):
            plate((s*(.719+.037*i), -.471+.527*i, 1.817-i*.035),
                  (.652, .486, .765), RED if i == 1 else '866c52',
                  (.181, s*.429, s*.105), bevel=.21)
        plate((s*.729, -.729, 1.701), (.579, .176, .481), DARK, (0, .197*s, .132*s))
        for i in range(3):
            plate((s*.184, -.728, 1.331+.089*i), (.281, .141, .066), STEEL, (.171, .154*s, 0))
        plate((s*.428, -.729, 1.848), (.215, .117, .186), STEEL)
        for i in range(3):
            plate((s*(.362+.059*i), -.786, 1.848), (.034, .017, .126), INK, (0, .211, 0))
        plate((s*.305, -.657, 1.013), (.278, .226, .262), DARK)
        for i in range(3):
            plate((s*.305, -.77, 1.069-.046*i), (.171, .021, .022), BRASS)
        for i in range(4):
            plate((s*(.653+i*.055), -.823, 1.698),
                  (.029, .036, .269), AMBER, (0, .277*s, .132*s), 3, 0)
        tube((s*.787, .606, 2.258), .16, .775, INK, n=8)
        for k in range(4):
            tube((s*.787, .606, 2.44+.046*k), .176, .028, BRASS, n=8, bevel=0)
    bind('Head', (0, 0, 2.012), 'Torso')
    plate((0, .08, 2.384), (1.335, 1.478, .806), DARK, bevel=.271)
    for i in range(4):
        plate((0, -.431+.319*i, 2.813-.119*i),
              (1.079, .321, .29), TITANIUM if i < 3 else STEEL, (-.24, 0, 0))
    for s in (-1, 1):
        plate((s*.523, -.117, 2.462), (.351, 1.08, .75), RED, (-.048, s*.192, 0), bevel=.29)
        tube((s*.705, -.058, 2.46), .249, .122, BRASS, SIDE, n=12)
        plate((s*.627, -.69, 2.483), (.219, .393, .162), INK)
        visor(-.838, 2.479, .094, AMBER, s*.627, 12)
    visor(-.655, 2.369, .371)
    bind('Rotor', (0, -.683, 2.369), 'Head')
    halo((0, -.704, 2.369), .402, .054, .095, 12, .788, BRASS)
    finish()


def boss():
    """The lake engine. A floating broken orrery with six unfolding petals."""
    start('boss', .481)
    tube((0, .339, 3.236), .814, 4.76, INK, n=12, taper=2.1)
    for i in range(7):
        z = 1.15+i*.424
        tube((0, .321, z), 1.126+.115*i, .301, STEEL if i%2 else DARK, n=12, taper=1.108)
        tube((0, .321, z+.163), 1.103+.115*i, .081, FLARE, mat=3, n=12)
    for s in (-1, 1):
        for i in range(3):
            segment((s*(.591+i*.253), .239*i-.288, 2.41), (s*(1.005+i*.354), .64*i-.973, .145+.217*i),
                    .304, TITANIUM if i == 0 else BRASS, n=6, taper=.187)
            plate((s*(1.451+i*.242), 0, 3.031+.319*i), (.746, 1.536, 1.69),
                  DARK if i == 1 else '9b4534', (0, s*1.06, s*.27), bevel=.209)
    bind('Torso', (0, 0, 3.751))
    plate((0, .236, 5.398), (4.446, 2.556, 3.028), INK, bevel=.34)
    plate((0, .051, 6.647), (3.154, 2.877, 1.242), BRASS, (.16, 0, 0))
    for s in (-1, 1):
        for i in range(3):
            plate((s*(.427+.388*i), .035, 7.082-.284*i), (.593, 2.57, 1.163),
                  TITANIUM, (.211, s*.151, 0))
        segment((s*1.21, .17, 6.731), (s*2.187, .31, 8.313), .324, STEEL, n=6, taper=.187)
        visor(-1.014, 5.794, .531, AMBER, s*1.965, 16)
        bind('Left' if s < 0 else 'Right', (s*1.785, 0, 5.876), 'Torso')
        tube((s*2.416, .143, 5.826), 1.064, 1.654, DARK, SIDE, n=12)
        segment((s*2.627, .121, 5.72), (s*3.839, -.215, 3.906), .519, STEEL, n=8)
        for i in range(4):
            x, z = s*(2.879+.242*i), 6.636-.471*i
            plate((x, -.146+.133*i, z), (1.244, 2.083-.133*i, .712),
                  RED if i == 1 else TITANIUM, (.211, s*.294, -.167*s), bevel=.21)
            plate((x, -1.185+.195*i, z-.211), (.746, .058, .066), FLARE, (0, s*.294, -.167*s), 3)
        plate((s*3.79, -.417, 3.972), (1.404, 1.918, 1.624), DARK, bevel=.367)
        visor(-1.245, 3.972, .656, FLARE, s*3.79)
        for i in range(3):
            x = s*(3.317+i*.475)
            segment((x, -.406, 3.493), (x*1.048, -.752, 2.468), .208, BRASS, n=6)
            segment((x*1.048, -.752, 2.468), (x*.961, -1.532, 2.152), .198, STEEL, n=6, taper=.174)
    bind('Rotor', (0, 1.337, 5.234), 'Torso')
    halo((0, 1.337, 5.234), 3.524, .346, .817, 18, .918, STEEL)
    halo((0, .931, 5.234), 3.493, .114, .051, 18, .833, AMBER, 2)
    halo((0, 1.337, 5.234), 3.158, .161, .344, 9, .953, BRASS)
    halo((0, 1.329, 5.234), 3.749, .258, .649, 6, .092, TITANIUM)
    bind('Head', (0, 0, 5.295), 'Torso')
    visor(-1.249, 5.295, 1.478, FLARE, n=40)
    for i in range(6):
        a = i*tau/6
        dx, dz = cos(a), sin(a)
        bind('Petal'+str(i), (1.471*dx, -1.124, 5.295+1.471*dz), 'Head')
        for r, y, w, h, d, tint, m in [
                (1.101, -1.887, 1.256, .499, 1.04, DARK, 0),
                (1.154, -2.107, 1.206, .229, .869, TITANIUM, 0),
                (1.043, -2.222, .868, .086, .212, INK, 0),
                (1.043, -2.269, .494, .032, .068, FLARE, 3)]:
            plate((r*dx, y, 5.295+r*dz), (w, h, d), tint, (0, -a, 0), m)
    finish()


def export(name, builders):
    global palette
    bpy.ops.wm.read_factory_settings(use_empty=True)
    palette = materials()
    for build in builders:
        build()
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / (name+'.glb')), export_format='GLB',
        export_animations=False, export_vertex_color='ACTIVE',
        export_image_format='AUTO', export_shared_accessors=True,
        export_skins=True, export_influence_nb=4,
        export_copyright='Rain Blackout / Lianqiu Lake. Original geometries & procedural textures.')


args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
if not args or 'armory' in args:
    export('armory', [lambda i=i: device(i) for i in range(3)])
if not args or 'sentinels' in args:
    export('sentinels', [drone, guard, heavy])
if not args or 'leviathan' in args:
    export('leviathan', [boss])
