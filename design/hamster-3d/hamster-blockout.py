import bpy, math
from mathutils import Vector
s=bpy.context.scene
s.unit_settings.system='METRIC'
def mat(name,color):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=.43
 return m
wood=mat('MAT_honey_wood',(.72,.43,.21));floor=mat('MAT_vanilla',(.91,.75,.47));mint=mat('MAT_mint',(.37,.70,.62));tan=mat('MAT_hamster_tan',(.68,.39,.19));cream=mat('MAT_cream',(.98,.86,.65));pink=mat('MAT_blush',(.91,.48,.44));dark=mat('MAT_eyes',(.022,.033,.05));white=mat('MAT_highlight',(.99,.99,.95));coral=mat('MAT_coral',(.91,.29,.24));blue=mat('MAT_sky',(.25,.58,.77));yellow=mat('MAT_butter',(.98,.69,.21))
def cube(n,loc,scale,m,bevel=.07):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:mod=o.modifiers.new('Rounded edges','BEVEL');mod.width=bevel;mod.segments=3;o.modifiers.new('Normals','WEIGHTED_NORMAL')
 o.data.materials.append(m);return o
def ell(n,loc,scale,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=loc);o=bpy.context.object;o.name=n;o.scale=scale;o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 return o
cube('ENV_base',(0,0,-.16),(5,4,.3),wood,.15)
cube('ENV_floor',(0,0,.01),(4.85,3.85,.07),floor,.10)
for x in [-2.4,2.4]:cube('ENV_side_'+str(x),(x,0,.28),(.12,3.9,.48),mint)
cube('ENV_back',(0,1.9,.28),(4.9,.12,.48),mint)
# Hero silhouette, resting firmly on the floor
ell('HERO_body',(0,-.40,.55),(.50,.39,.54),tan)
ell('HERO_head',(0,-.49,.94),(.48,.36,.40),tan)
for x in [-.33,.33]:
 ell('HERO_ear_'+str(x),(x,-.46,1.24),(.16,.09,.18),tan)
 ell('HERO_ear_inner_'+str(x),(x,-.53,1.25),(.103,.036,.115),pink)
for x in [-.22,.22]:ell('HERO_foot_'+str(x),(x,-.63,.115),(.18,.18,.085),cream)
# Working delivery camera and portable lights
bpy.ops.object.camera_add(location=(6,-8,6));cam=bpy.context.object;cam.name='CAM_main';cam.rotation_euler=(Vector((0,0,.4))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=7;s.camera=cam
bpy.ops.object.light_add(type='SUN',location=(-3,-4,6));key=bpy.context.object;key.name='LGT_key';key.data.energy=2.0;key.rotation_euler=(.45,-.5,-.45);key.data.angle=.35
bpy.ops.object.light_add(type='POINT',location=(2,-3,4));bpy.context.object.name='LGT_fill';bpy.context.object.data.energy=350;bpy.context.object.data.shadow_soft_size=2
s.world=bpy.data.worlds.new('WORLD_studio');s.world.color=(.22,.22,.22)
s.render.engine='BLENDER_EEVEE';s.render.resolution_x=800;s.render.resolution_y=650;s.render.resolution_percentage=100
s.render.image_settings.media_type='IMAGE';s.render.image_settings.file_format='PNG'
target=artifacts.file(name='hamster-blockout.png',media_type='image/png');s.render.filepath=str(target.path);bpy.ops.render.render(write_still=True);target.publish()
result={'hero_height':1.42,'floor':[5,4],'camera':cam.name,'objects':len(bpy.data.objects)}

