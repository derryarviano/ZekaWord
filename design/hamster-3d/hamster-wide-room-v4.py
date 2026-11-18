import bpy,math,random
from mathutils import Vector
s=bpy.context.scene
# Keep earlier revisions; replace only the first draft's character and house.
for o in list(bpy.data.objects):
 if o.name.startswith(('HERO_','RIG_hamster','PRP_house_')):bpy.data.objects.remove(o,do_unlink=True)
def mat(n,c,rough=.6):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;return m
gold=mat('FUR_warm_gold',(.66,.32,.09));cream=mat('FUR_ivory',(.96,.86,.66));pink=mat('SKIN_soft_pink',(.84,.40,.34));eye=mat('EYE_deep_brown',(.025,.014,.008),.1);glint=mat('EYE_glint',(1,1,.95),.1);wood=mat('WOOD_pale',(.72,.51,.29));wall=mat('ROOM_cream',(.88,.78,.61));cloth=mat('ROOM_curtain',(.96,.61,.24))
def ell(n,loc,scale,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,location=loc);o=bpy.context.object;o.name=n;o.scale=scale;o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def cube(n,loc,scale,m,bevel=.04):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 mod=o.modifiers.new('Soft edges','BEVEL');mod.width=bevel;mod.segments=3;o.modifiers.new('Normals','WEIGHTED_NORMAL');return o
def rod(n,a,b,r,m):
 a,b=Vector(a),Vector(b);v=b-a;bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=r,depth=v.length,location=(a+b)/2);o=bpy.context.object;o.name=n;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();o.data.materials.append(m);return o
body=ell('HERO_body',(0,-.25,.61),(.57,.45,.58),gold)
head=ell('HERO_head',(0,-.43,1.05),(.51,.39,.43),gold)
ell('HERO_belly',(0,-.61,.52),(.43,.16,.43),cream)
for side in [-1,1]:
 x=side*.23
 ell('HERO_cheek_'+str(side),(x,-.73,.92),(.30,.19,.27),cream)
 ell('HERO_ear_'+str(side),(side*.34,-.35,1.39),(.14,.075,.16),gold)
 ell('HERO_inner_ear_'+str(side),(side*.34,-.414,1.40),(.099,.025,.109),pink)
 ell('HERO_eye_'+str(side),(x,-.781,1.19),(.075,.048,.085),eye)
 ell('HERO_glint_'+str(side),(x-.02,-.822,1.22),(.018,.011,.021),glint)
 ell('HERO_foot_'+str(side),(side*.27,-.56,.13),(.16,.20,.075),pink)
 ell('HERO_arm_'+str(side),(side*.43,-.55,.64),(.12,.17,.20),gold)
 ell('HERO_hand_'+str(side),(side*.32,-.75,.60),(.12,.075,.08),pink)
 for j in range(3):
  rod('HERO_finger_'+str(side)+'_'+str(j),(side*.32+(j-1)*.026,-.79,.61),(side*.32+(j-1)*.026,-.825,.59),.010,pink)
ell('HERO_muzzle',(0,-.883,.98),(.15,.085,.10),cream)
ell('HERO_nose',(0,-.953,1.02),(.065,.035,.044),pink)
rod('HERO_mouth',(0,-.96,.99),(0,-.964,.95),.009,eye)
for side in [-1,1]:
 rod('HERO_smile_'+str(side),(0,-.96,.95),(side*.055,-.95,.96),.008,eye)
 for j in range(4):rod('HERO_whisker_'+str(side)+'_'+str(j),(side*.22,-.889,.96-j*.025),(side*(.60+j*.025),-.87,1.04-j*.065),.0025,cream)
# Actual tapered fur geometry; exportable, not a render-only particle system.
random.seed(73)
hairmats=[gold,cream,mat('FUR_gold_light',(.79,.45,.16)),mat('FUR_gold_dark',(.50,.23,.07))]
def fur(n,center,radii,count,ivory=False):
 verts=[];faces=[];indices=[]
 c=Vector(center);rx,ry,rz=radii
 for i in range(count):
  z=random.uniform(-1,1);a=random.uniform(0,2*math.pi);v=Vector((math.sqrt(1-z*z)*math.cos(a),math.sqrt(1-z*z)*math.sin(a),z))
  pt=c+Vector((rx*v.x,ry*v.y,rz*v.z))
  if n=='head' and pt.y<-.68 and pt.z>.99 and abs(abs(pt.x)-.23)<.13:continue
  normal=Vector((v.x/rx,v.y/ry,v.z/rz)).normalized()
  tangent=normal.cross(Vector((0,0,1)))
  if tangent.length<.1:tangent=normal.cross(Vector((1,0,0)))
  tangent.normalize();bit=normal.cross(tangent)
  length=random.uniform(.025,.047);width=random.uniform(.002,.004)
  tip=pt+normal*length+Vector((0,0,-.008))
  base=len(verts);verts.extend([pt+tangent*width,pt+bit*width,pt-tangent*width,pt-bit*width,tip])
  mi=1 if ivory else random.choice([0,0,0,2,3])
  for k in range(4):faces.append((base+k,base+(k+1)%4,base+4));indices.append(mi)
 mesh=bpy.data.meshes.new('Soft coat '+n);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('HERO_fur_'+n,mesh);bpy.context.collection.objects.link(o)
 for m in hairmats:mesh.materials.append(m)
 for p,mi in zip(mesh.polygons,indices):p.material_index=mi;p.use_smooth=True
fur('body',(0,-.25,.61),(.571,.451,.581),3600)
fur('head',(0,-.43,1.05),(.511,.391,.431),2800)
for side in [-1,1]:fur('cheek'+str(side),(side*.23,-.73,.92),(.301,.191,.271),1100,True)
bpy.ops.object.empty_add(type='PLAIN_AXES');hero=bpy.context.object;hero.name='RIG_hamster_root'
for o in list(bpy.data.objects):
 if o.name.startswith('HERO_'):o.parent=hero
# Enclosure extends beyond the frame rather than floating on a studio pedestal.
bpy.data.objects['ENV_floor'].scale=(1.55,1.55,1)
bpy.data.objects['ENV_base'].scale=(1.55,1.55,1)
for n,x in [('ENV_side_-2.4',-3.72),('ENV_side_2.4',3.72)]:
 o=bpy.data.objects[n];o.location.x=x;o.scale.y=1.55
o=bpy.data.objects['ENV_back'];o.location.y=2.91;o.scale.x=1.52
# Wooden arched sleeping hut: continuous shell and a genuinely open entrance.
verts=[];faces=[];N=32
for y in [.68,1.65]:
 for r in [.59,.42]:
  for i in range(N+1):
   a=i*math.pi/N;verts.append((-1.63+r*math.cos(a),y,.15+r*math.sin(a)))
L=N+1
for j,k in [(0,L),(2*L,3*L),(0,2*L),(L,3*L)]:
 for i in range(N):faces.append((j+i,j+i+1,k+i+1,k+i))
mesh=bpy.data.meshes.new('Arch hut shell');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('PRP_house_arch',mesh);bpy.context.collection.objects.link(o);mesh.materials.append(wood)
cube('PRP_house_floor',(-1.63,1.18,.10),(1.18,.98,.12),wood)
ell('PRP_house_bedding',(-1.63,1.30,.20),(.37,.28,.09),cream)
# Richer room background; props are softened, with quiet space behind the pet.
cube('ROOM_back_wall',(0,5.2,2.9),(18,.2,6),wall)
cube('ROOM_floor',(0,3,-.36),(30,30,.10),wood)
sky=mat('WINDOW_sky',(.53,.79,.86));trim=mat('ROOM_white',(.97,.90,.75))
cube('ROOM_window',(1.5,5.07,3.05),(3.8,.08,2.9),sky)
for x in [-.4,1.5,3.4]:cube('ROOM_window_frame',(x,4.99,3.05),(.07,.08,3),trim,.01)
for z in [1.6,3.05,4.5]:cube('ROOM_window_bar',(1.5,4.99,z),(3.9,.08,.075),trim,.01)
for x in [-.65,3.65]:
 for j in range(6):ell('ROOM_curtain',(x+j*.045,4.87,3),(.10,.12,1.55),cloth)
# Background bookshelf, with varied book heights and colors.
shelfwood=mat('ROOM_shelf_wood',(.61,.38,.19))
for x in [-4.6,-2.7]:cube('ROOM_shelf_side',(x,4.6,2.1),(.12,.55,4.1),shelfwood)
for z in [.3,1.45,2.6,3.75]:cube('ROOM_shelf_board',(-3.65,4.6,z),(2,.6,.10),shelfwood)
colors=[bpy.data.materials[n] for n in ['MAT_mint','MAT_coral','MAT_sky','MAT_butter']]
for row in range(3):
 for j in range(7):
  h=.5+random.random()*.35;cube('ROOM_book',(-4.4+j*.23,4.45,.39+row*1.15+h/2),(.16,.28,h),colors[(row+j)%4],.015)
# Cushioned seat in the background.
cube('ROOM_seat',(0,3.8,.62),(2.0,.8,.5),colors[0],.18)
cube('ROOM_seat_back',(0,4.05,1.0),(2.0,.22,.7),colors[0],.12)
ell('ROOM_cushion',(.5,3.82,1.04),(.35,.13,.32),cloth)
cam=bpy.data.objects['CAM_main'];cam.location=(2.55,-5.6,2.65);cam.rotation_euler=(Vector((0,.65,.83))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='PERSP';cam.data.lens=32;cam.data.clip_end=100
# Warm daylight that also travels with the GLB.
key=bpy.data.objects['LGT_key'];key.data.energy=2.7;key.rotation_euler=(.38,-.50,-.45);key.data.angle=.22
bpy.data.objects['LGT_fill'].data.energy=500
s.world.color=(.4,.4,.4);s.view_settings.exposure=.35
s.render.resolution_x=1100;s.render.resolution_y=650;s.render.resolution_percentage=100
t=artifacts.file(name='hamster-room-wide-v4.png',media_type='image/png');s.render.image_settings.media_type='IMAGE';s.render.image_settings.file_format='PNG';s.render.filepath=str(t.path);bpy.ops.render.render(write_still=True);t.publish()
result={'hero':'furred golden hamster','fur':'exportable mesh tufts','camera':'wide perspective','objects':len(bpy.data.objects),'animation':'not yet rigged'}

