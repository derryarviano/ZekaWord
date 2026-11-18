import bpy,math
from mathutils import Vector
s=bpy.context.scene
def mat(n):return bpy.data.materials[n]
def ell(n,loc,scale,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=loc);o=bpy.context.object;o.name=n;o.scale=scale;o.data.materials.append(mat(m))
 for p in o.data.polygons:p.use_smooth=True
 return o
def cube(n,loc,scale,m,bev=.06):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);mod=o.modifiers.new('Rounded edges','BEVEL');mod.width=bev;mod.segments=4;o.modifiers.new('Normals','WEIGHTED_NORMAL');o.data.materials.append(mat(m));return o
def tor(n,loc,r,t,m):
 bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=48,minor_segments=12,location=loc);o=bpy.context.object;o.name=n;o.data.materials.append(mat(m))
 for p in o.data.polygons:p.use_smooth=True
 return o
def rod(n,a,b,r,m):
 a,b=Vector(a),Vector(b);v=b-a;bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=v.length,location=(a+b)/2);o=bpy.context.object;o.name=n;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();o.data.materials.append(mat(m));return o
# Cream tummy, generous cheek silhouette, expressive eyes
ell('HERO_tummy',(0,-.72,.48),(.35,.115,.35),'MAT_cream')
for x in [-.23,.23]:
 ell('HERO_cheek_'+str(x),(x,-.78,.85),(.25,.16,.23),'MAT_cream')
 ell('HERO_eye_'+str(x),(x,-.787,1.042),(.087,.055,.112),'MAT_eyes')
 ell('HERO_glint_'+str(x),(x-.025,-.832,1.08),(.023,.015,.028),'MAT_highlight')
 ell('HERO_paw_'+str(x),(x*1.9,-.62,.56),(.12,.15,.17),'MAT_hamster_tan')
ell('HERO_muzzle',(0,-.866,.89),(.16,.10,.105),'MAT_cream')
ell('HERO_nose',(0,-.949,.956),(.068,.033,.045),'MAT_blush')
rod('HERO_smile_left',(0,-.963,.93),(-.045,-.957,.89),.012,'MAT_eyes')
rod('HERO_smile_right',(0,-.963,.93),(.045,-.957,.89),.012,'MAT_eyes')
for x in [-.037,.037]:cube('HERO_tooth_'+str(x),(x,-.956,.857),(.06,.035,.075),'MAT_highlight',.014)
for side in [-1,1]:
 for i in range(3):rod('HERO_whisker_'+str(side)+'_'+str(i),(side*.28,-.905,.90-i*.035),(side*.51,-.88,.94-i*.07),.005,'MAT_cream')
# Parent character components together with a ground pivot
bpy.ops.object.empty_add(type='PLAIN_AXES',location=(0,0,0));hero=bpy.context.object;hero.name='RIG_hamster_root'
for o in list(bpy.data.objects):
 if o.name.startswith('HERO_'):o.parent=hero
# Rounded sleeping house with a readable doorway (stylised recessed dark opening)
cube('PRP_house_body',(-1.35,.9,.43),(1.05,.9,.77),'MAT_mint',.18)
cube('PRP_house_roof',(-1.35,.9,.89),(1.22,1.02,.23),'MAT_coral',.11)
ell('PRP_house_door',(-1.35,.436,.36),(.24,.025,.29),'MAT_eyes')
ell('PRP_house_door_floor',(-1.35,.33,.09),(.24,.2,.04),'MAT_honey_wood')
# Cozy bed on left front
ell('PRP_bed_cushion',(-1.52,-.55,.14),(.47,.38,.10),'MAT_blush')
rim=tor('PRP_bed_rim',(-1.52,-.55,.17),.37,.09,'MAT_butter');rim.scale=(1.15,.86,.7)
# Exercise wheel: continuous solid band, two rims and stand
cx,cy,cz=1.35,.95,.95
verts=[];faces=[];N=64
for y in [-.23,.23]:
 for r in [.59,.67]:
  for i in range(N):
   a=i*2*math.pi/N;verts.append((cx+r*math.cos(a),cy+y,cz+r*math.sin(a)))
for j,k in [(0,N),(2*N,3*N),(0,2*N),(N,3*N)]:
 for i in range(N):q=(i+1)%N;faces.append((j+i,j+q,k+q,k+i))
mesh=bpy.data.meshes.new('Wheel solid running surface');mesh.from_pydata(verts,[],faces);mesh.update();wheel=bpy.data.objects.new('PRP_wheel_drum',mesh);bpy.context.collection.objects.link(wheel);wheel.data.materials.append(mat('MAT_sky'))
for y in [cy-.23,cy+.23]:
 o=tor('PRP_wheel_rim',(cx,y,cz),.63,.045,'MAT_mint');o.rotation_euler.x=math.pi/2
cube('PRP_wheel_base',(cx,cy+.31,.12),(1.15,.75,.16),'MAT_coral')
rod('PRP_wheel_support',(cx,cy+.4,.20),(cx,cy+.4,cz),.055,'MAT_coral')
rod('PRP_wheel_axle',(cx,cy+.43,cz),(cx,cy-.03,cz),.055,'MAT_butter')
for a in [0,math.pi/2,math.pi,3*math.pi/2]:rod('PRP_wheel_back_support',(cx,cy+.24,cz),(cx+.59*math.cos(a),cy+.24,cz+.59*math.sin(a)),.025,'MAT_mint')
# Food bowl with seeds, water bowl, play ball, gentle brush
bowl=tor('PRP_food_bowl',(0,-1.24,.20),.25,.08,'MAT_coral')
ell('PRP_food_base',(0,-1.24,.12),(.27,.27,.06),'MAT_coral')
ell('PRP_food_fill',(0,-1.24,.19),(.215,.215,.035),'MAT_honey_wood')
for i in range(7):
 a=i*2.4;ell('PRP_seed_'+str(i),(.13*math.cos(a),-1.24+.13*math.sin(a),.235),(.045,.025,.018),'MAT_butter')
tor('PRP_water_rim',(1.38,-.70,.17),.27,.065,'MAT_sky')
ell('PRP_water_surface',(1.38,-.70,.145),(.24,.24,.025),'MAT_highlight')
ell('PRP_ball',(.88,-1.24,.26),(.22,.22,.22),'MAT_coral')
o=tor('PRP_ball_stripe',(.88,-1.24,.26),.217,.015,'MAT_butter');o.rotation_euler=(.7,.4,0)
cube('PRP_brush_handle',(-.91,-1.35,.13),(.16,.55,.10),'MAT_mint',.04)
cube('PRP_brush_head',(-.91,-1.10,.18),(.32,.32,.13),'MAT_mint',.07)
for x in [-1.00,-.91,-.82]:
 for y in [-1.18,-1.10,-1.02]:rod('PRP_brush_bristle',(x,y,.08),(x,y,.15),.012,'MAT_cream')
# Separate optional bottle, with water fill and a nozzle
rod('PRP_bottle_body',(2.0,.5,.6),(2.0,.5,1.20),.14,'MAT_sky')
ell('PRP_bottle_top',(2.0,.5,1.2),(.15,.15,.08),'MAT_butter')
rod('PRP_bottle_nozzle',(2.0,.5,.6),(1.83,.32,.43),.025,'MAT_highlight')
cube('PRP_bottle_stand',(2.0,.64,.38),(.10,.10,.68),'MAT_mint')
# Light studio ground and background improve contrast
cube('ENV_studio_ground',(0,0,-.39),(200,200,.12),'MAT_cream',.01)
s.world.color=(.35,.35,.35)
s.camera.data.ortho_scale=7.1
s.render.resolution_x=1000;s.render.resolution_y=850
s.render.image_settings.media_type='IMAGE';s.render.image_settings.file_format='PNG'
t=artifacts.file(name='hamster-playroom.png',media_type='image/png');s.render.filepath=str(t.path);bpy.ops.render.render(write_still=True);t.publish()
result={'objects':len(bpy.data.objects),'hero_root':'RIG_hamster_root','props':'house bed wheel food water ball brush bottle','static_assets':True}

