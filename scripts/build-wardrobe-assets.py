"""Original modular GLB meshes, fitted to WOPH's v6 hamster in metres/Y-up.
These are editable first-pass geometry; not the generated PNG outfit previews.
"""
import json,struct,math,pathlib,copy
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'prototype/assets/wardrobe/models';OUT.mkdir(parents=True,exist_ok=True)
def read_glb(path):
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);pos=20+n;nb=struct.unpack_from('<I',b,pos)[0];return j,b[pos+8:pos+8+nb]
def write_glb(path,j,b):
 j['buffers']=[{'byteLength':len(b)}];s=json.dumps(j,separators=(',',':')).encode();s+=b' '*((-len(s))%4);b+=b'\0'*((-len(b))%4)
 path.write_bytes(struct.pack('<III',0x46546c67,2,28+len(s)+len(b))+struct.pack('<II',len(s),0x4e4f534a)+s+struct.pack('<II',len(b),0x004e4942)+b)
def extract(j,b,roots):
 keep=set()
 def visit(i):
  if i in keep:return
  keep.add(i)
  for c in j['nodes'][i].get('children',[]):visit(c)
 for r in roots:visit(r)
 # Copy only geometry, materials and buffer ranges actually used by the chosen nodes.
 nodes=sorted(keep);mi=sorted({j['nodes'][n]['mesh'] for n in nodes if 'mesh' in j['nodes'][n]});mats=sorted({p['material'] for m in mi for p in j['meshes'][m]['primitives'] if 'material'in p});acs=sorted({a for m in mi for p in j['meshes'][m]['primitives'] for a in list(p['attributes'].values())+([p['indices']] if 'indices'in p else [])});views=sorted({j['accessors'][a]['bufferView'] for a in acs});maps=[{v:i for i,v in enumerate(seq)} for seq in [nodes,mi,mats,acs,views]];nm,mm,mt,am,vm=maps
 out={'asset':{'version':'2.0','generator':'WOPH wardrobe asset builder'},'scene':0,'scenes':[{'nodes':[nm[r] for r in roots]}],'nodes':[],'meshes':[],'materials':[copy.deepcopy(j['materials'][m]) for m in mats],'accessors':[],'bufferViews':[]};buf=bytearray()
 for v in views:
  bv=copy.deepcopy(j['bufferViews'][v]);start=bv.get('byteOffset',0);chunk=b[start:start+bv['byteLength']];buf.extend(b'\0'*((-len(buf))%4));bv['byteOffset']=len(buf);bv['buffer']=0;buf.extend(chunk);out['bufferViews'].append(bv)
 for a in acs:
  x=copy.deepcopy(j['accessors'][a]);x['bufferView']=vm[x['bufferView']];out['accessors'].append(x)
 for m in mi:
  x=copy.deepcopy(j['meshes'][m]);
  for p in x['primitives']:
   p['attributes']={k:am[v] for k,v in p['attributes'].items()}
   if 'indices'in p:p['indices']=am[p['indices']]
   if 'material'in p:p['material']=mt[p['material']]
  out['meshes'].append(x)
 for n in nodes:
  x=copy.deepcopy(j['nodes'][n]);x.pop('extensions',None)
  if 'children'in x:x['children']=[nm[c] for c in x['children']]
  if 'mesh'in x:x['mesh']=mm[x['mesh']]
  out['nodes'].append(x)
 return out,bytes(buf)
class Model:
 def __init__(self,name,color):
  self.name=name;self.parts=[];self.color=color
 def mesh(self,n,verts,faces,color=None):self.parts.append((n,verts,faces,color or self.color))
 def sphere(self,n,c,r,color=None,nu=24,nv=14):
  vs=[];fs=[]
  for i in range(nv+1):
   a=math.pi*i/nv
   for k in range(nu):
    t=2*math.pi*k/nu;vs.append([c[0]+r[0]*math.sin(a)*math.cos(t),c[1]+r[1]*math.cos(a),c[2]+r[2]*math.sin(a)*math.sin(t)])
  for i in range(nv):
   for k in range(nu):a=i*nu+k;d=i*nu+(k+1)%nu;fs.extend([(a,d,d+nu),(a,d+nu,a+nu)])
  self.mesh(n,vs,fs,color)
 def torus(self,n,c,rx,ry,tube,color=None,plane='xy'):
  vs=[];fs=[];N=40;K=8
  for i in range(N):
   a=2*math.pi*i/N
   for k in range(K):
    t=2*math.pi*k/K;x=(rx+tube*math.cos(t))*math.cos(a);y=(ry+tube*math.cos(t))*math.sin(a);z=tube*math.sin(t);q=[x,y,z] if plane=='xy' else [x,z,y];vs.append([c[d]+q[d] for d in range(3)])
  for i in range(N):
   for k in range(K):a=i*K+k;b=i*K+(k+1)%K;d=((i+1)%N)*K+k;e=((i+1)%N)*K+(k+1)%K;fs.extend([(a,b,e),(a,e,d)])
  self.mesh(n,vs,fs,color)
 def shell(self,n,rings,color=None,start=0,end=2*math.pi):
  vs=[];fs=[];N=48
  for y,rx,rz,zc in rings:
   for i in range(N+1):a=start+(end-start)*i/N;vs.append([rx*math.cos(a),y,zc+rz*math.sin(a)])
  for row in range(len(rings)-1):
   for i in range(N):a=row*(N+1)+i;b=a+N+1;fs.extend([(a,b,a+1),(a+1,b,b+1)])
  self.mesh(n,vs,fs,color)
 def export(self,path):
  j={'asset':{'version':'2.0','generator':'Original WOPH modular wardrobe v1'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'WARD_'+self.name,'children':[]}],'meshes':[],'materials':[],'accessors':[],'bufferViews':[]};b=bytearray()
  def acc(data,typ,component):
   b.extend(b'\0'*((-len(b))%4));offset=len(b);flat=[v for x in data for v in (x if isinstance(x,(tuple,list)) else [x])];b.extend(struct.pack('<'+('f' if component==5126 else 'I')*len(flat),*flat));vi=len(j['bufferViews']);j['bufferViews'].append({'buffer':0,'byteOffset':offset,'byteLength':len(b)-offset});a={'bufferView':vi,'componentType':component,'count':len(data),'type':typ}
   if typ=='VEC3' and component==5126:a.update(min=[min(x[d] for x in data) for d in range(3)],max=[max(x[d] for x in data) for d in range(3)])
   j['accessors'].append(a);return len(j['accessors'])-1
  for name,vs,faces,color in self.parts:
   normals=[[0.,0.,0.] for _ in vs]
   for a,c,d in faces:
    u=[vs[c][i]-vs[a][i] for i in range(3)];v=[vs[d][i]-vs[a][i] for i in range(3)];n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
    for ix in [a,c,d]:normals[ix]=[normals[ix][i]+n[i] for i in range(3)]
   for i,n in enumerate(normals):length=math.sqrt(sum(x*x for x in n)) or 1;normals[i]=[x/length for x in n]
   rgb=[int(color[k:k+2],16)/255 for k in (1,3,5)];mi=len(j['materials']);j['materials'].append({'name':name,'doubleSided':True,'pbrMetallicRoughness':{'baseColorFactor':rgb+[1],'metallicFactor':0,'roughnessFactor':.78}});pi=acc(vs,'VEC3',5126);ni=acc(normals,'VEC3',5126);ii=acc([x for f in faces for x in f],'SCALAR',5125);mesh=len(j['meshes']);j['meshes'].append({'name':name,'primitives':[{'attributes':{'POSITION':pi,'NORMAL':ni},'indices':ii,'material':mi}]});j['nodes'][0]['children'].append(len(j['nodes']));j['nodes'].append({'name':name,'mesh':mesh})
  write_glb(path,j,bytes(b))
def make(item):
 id,slot=item['id'],item['slot'];m=Model(id,item['color']);trim='#fff0c9'
 if slot in ['top','outfit']:
  rings=[(.30,.54,.51,.25),(.48,.62,.56,.25),(.68,.62,.56,.25),(.89,.52,.45,.25)]
  if 'vest'in id or 'cardigan'in id:
   m.shell('back and sides',rings,start=math.pi*.60,end=math.pi*2.4);m.sphere('left pocket',(-.33,.55,.76),(.11,.10,.022),trim);m.sphere('right pocket',(.33,.55,.76),(.11,.10,.022),trim)
  else:m.shell('bodice',rings)
  m.torus('collar',(0,.88,.25),.50,.43,.019,trim,plane='xz')
  if slot=='top':m.torus('hem',(0,.30,.25),.54,.51,.012,trim,plane='xz')
  for x in [-.46,.46]:m.sphere('short sleeve',(x,.74,.43),(.12,.09,.17))
 if slot=='bottom' or slot=='outfit':
  skirt='skirt'in id or 'dress'in id
  if skirt:m.shell('flared skirt',[(.29,.67,.57,.25),(.43,.65,.57,.25),(.52,.58,.52,.25)])
  else:
   m.shell('shorts waist',[(.26,.50,.46,.25),(.38,.60,.54,.25),(.51,.61,.55,.25)])
   for x in [-.29,.29]:m.sphere('trouser leg',(x,.25 if 'trousers'not in id else .21,.31),(.25,.12 if 'trousers'not in id else .18,.37))
  m.torus('waistband',(0,.50,.25),.605,.54,.018,trim,plane='xz')
  if 'overalls'in id:
   for x in [-.34,.34]:m.sphere('overall strap',(x,.79,.73),(.045,.17,.022),trim);m.sphere('button',(x,.77,.76),(.026,.026,.012),'#ad7950')
 if slot=='neck':
  if 'bandana'in id:m.mesh('triangular scarf',[[-.38,.83,.81],[.38,.83,.81],[0,.58,.86]],[(0,1,2)]);m.torus('neck band',(0,.83,.25),.48,.48,.024,plane='xz')
  else:
   for x in [-.10,.10]:m.sphere('bow loop',(x,.84,.85),(.115,.065,.045))
   m.sphere('bow knot',(0,.84,.89),(.048,.043,.03),trim)
 if slot=='face':
  goggles='goggles'in id;y=1.44 if goggles else 1.19;z=.58 if goggles else .86
  for x in [-.23,.23]:m.torus('frame',(x,y,z),.145,.14,.014 if not goggles else .025);m.sphere('temple',(x*1.65,y,z-.10),(.075,.012,.15))
  m.sphere('bridge',(0,y,z),(.11,.014,.015),trim)
 if slot=='head':
  if 'bow'in id:
   for x in [-.105,.105]:m.sphere('head bow',(x,1.49,.39),(.12,.07,.055));m.sphere('knot',(0,1.49,.43),(.04,.045,.03),trim)
  elif 'flower'in id:
   m.torus('headband',(0,1.39,.36),.41,.16,.017,plane='xz')
   for i in range(5):a=i*math.pi*2/5;m.sphere('petal',(-.32+.07*math.cos(a),1.48+.07*math.sin(a),.52),(.055,.055,.025))
   m.sphere('flower center',(-.32,1.48,.54),(.035,.035,.018),'#edc459')
  else:
   m.sphere('hat crown',(0,1.46,.30),(.30,.14,.27));m.torus('brim',(0,1.40,.30),.42,.34,.035,plane='xz');m.torus('hat ribbon',(0,1.44,.30),.29,.26,.020,trim,plane='xz')
 if slot=='bag':
  satchel='satchel'in id or 'star'in id;c=(-.57,.53,.31) if satchel else (0,.60,-.25);m.sphere('bag body',c,(.19,.23,.12) if satchel else (.29,.28,.13));m.sphere('bag pocket',(c[0],c[1]-.06,c[2]-.11),(.14,.12,.04),trim)
  for x in [-.34,.34]:m.torus('shoulder strap',(x,.72,.25),.055,.13,.018,trim)
  if 'star'in id:
   vs=[(c[0],c[1],c[2]+.13)]
   for k in range(10):a=k*math.pi/5;r=.11 if k%2==0 else .05;vs.append((c[0]+math.sin(a)*r,c[1]+math.cos(a)*r,c[2]+.135))
   m.mesh('star badge',vs,[(0,k+1,(k+1)%10+1) for k in range(10)],trim)
 if slot=='bag-charm':m.sphere('apple',(.30,.46,-.29),(.065,.067,.05));m.sphere('leaf',(.32,.54,-.28),(.05,.018,.02),'#92bf8c')
 m.export(OUT/(id+'.glb'))
if __name__=='__main__':
 catalog=json.loads((ROOT/'design/hamster-3d/wardrobe/catalog-v2.json').read_text())
 for item in catalog['items']:make(item)
 j,b=read_glb(ROOT/'artifacts/hamster-3d/hamster-room-wide-v6.glb');root=next(i for i,n in enumerate(j['nodes']) if n.get('name')=='RIG_hamster_root');j,b=extract(j,b,[root]);write_glb(OUT/'hamster-base.glb',j,b)
 print('Built',len(catalog['items']),'separate wearables and one hamster base. Geometry draft; animated fit not approved.')
