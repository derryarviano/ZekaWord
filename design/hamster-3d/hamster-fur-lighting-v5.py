import bpy,math,random
from mathutils import Vector
s=bpy.context.scene
for o in list(bpy.data.objects):
 if o.name.startswith('HERO_fur_'):bpy.data.objects.remove(o,do_unlink=True)
root=bpy.data.objects['RIG_hamster_root']
random.seed(32)
def coat(name,center,radii,count,ivory=False):
 c=Vector(center);rx,ry,rz=radii;verts=[];faces=[]
 for i in range(count):
  z=random.uniform(-1,1);a=random.uniform(0,2*math.pi);v=Vector((math.sqrt(1-z*z)*math.cos(a),math.sqrt(1-z*z)*math.sin(a),z))
  pt=c+Vector((rx*v.x,ry*v.y,rz*v.z))
  if name=='head' and pt.y<-.68 and pt.z>.99 and abs(abs(pt.x)-.23)<.13:continue
  n=Vector((v.x/rx,v.y/ry,v.z/rz)).normalized();t=n.cross(Vector((0,0,1)))
  if t.length<.1:t=n.cross(Vector((1,0,0)))
  t.normalize();length=random.uniform(.015,.033);w=.0008
  # Fine bent ribbons instead of thick conical spikes.
  points=[pt,pt+n*length*.5+Vector((0,0,-.004)),pt+n*length+Vector((0,0,-.012))]
  base=len(verts)
  for k,p in enumerate(points):
   width=w*(1-k*.45);verts.extend([p+t*width,p-t*width])
  faces.extend([(base,base+1,base+3,base+2),(base+2,base+3,base+5,base+4)])
 mesh=bpy.data.meshes.new('Fine fur '+name);mesh.from_pydata(verts,[],faces);mesh.update();ob=bpy.data.objects.new('HERO_fur_'+name,mesh);bpy.context.collection.objects.link(ob);ob.parent=root
 mesh.materials.append(bpy.data.materials['FUR_ivory' if ivory else 'FUR_warm_gold'])
 for p in mesh.polygons:p.use_smooth=True
coat('body',(0,-.25,.61),(.572,.452,.582),15000)
coat('head',(0,-.43,1.05),(.512,.392,.432),13000)
for side in [-1,1]:
 o=bpy.data.objects['HERO_cheek_'+str(side)];o.scale=(.26,.16,.24)
 coat('cheek'+str(side),(side*.23,-.73,.92),(.261,.161,.241),7000,True)
for name in ['FUR_ivory','FUR_warm_gold']:
 m=bpy.data.materials[name];m.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.88
# The back wall fills the full view; soften daylight and lighten the room.
bpy.data.objects['ROOM_back_wall'].scale.x=12
bpy.data.objects['LGT_key'].data.angle=.55
bpy.data.objects['LGT_key'].data.energy=2.0
bpy.data.objects['LGT_fill'].data.energy=900
bpy.data.objects['LGT_fill'].data.shadow_soft_size=3
s.world.use_nodes=True
bg=s.world.node_tree.nodes.get('Background')
if bg:bg.inputs['Color'].default_value=(.65,.72,.8,1);bg.inputs['Strength'].default_value=.5
s.view_settings.exposure=.5
s.camera.data.lens=35
t=artifacts.file(name='hamster-room-wide-v5.png',media_type='image/png');s.render.image_settings.media_type='IMAGE';s.render.image_settings.file_format='PNG';s.render.filepath=str(t.path);bpy.ops.render.render(write_still=True);t.publish()
result={'fur':'fine bent mesh ribbons','lighting':'softened','hero_parts':len(root.children)}

