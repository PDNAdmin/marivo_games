import bpy as b, bmesh, mathutils, json, math, struct, os
from math import *
from mathutils import Vector as V, Matrix
from mathutils.bvhtree import BVHTree
from pathlib import Path
ROOT=Path(__file__).resolve().parents[4]
MODELS=ROOT/'apps/game/src/assets/models'
PREVIEWS=ROOT/'previews'
MODELS.mkdir(parents=True,exist_ok=True)
C,G,I,T,Y,R,P,H,O,B=range(10)
palette=['F2E6C8','D9A441','1F2A6B','00506B','F0D020','E05030','E85C9A','5DBB63','F58A2B','0F3B52']
def srgb(c):return tuple(j/255 for j in bytes.fromhex(palette[c]))
def mix(a,b,t):
 "A shade between two palette colours, added to the palette."
 h=''.join('%02X'%round(255*(p+(q-p)*t)) for p,q in zip(srgb(a),srgb(b)))
 if h not in palette:palette.append(h)
 return palette.index(h)
def linear(c):return tuple(((j+.055)/1.055)**2.4 for j in srgb(c))+(1,)
# Every extra colour is a mix of two palette colours.
DP=len(palette);palette.append('352665')
TAN=mix(C,O,.26);PEACH=mix(C,R,.17);GROUT=mix(TAN,R,.3);TRUNK=mix(O,I,.5);SKIN=mix(O,I,.66)
LEAF=mix(H,T,.52);LEAF2=mix(H,T,.22)
BLUE=len(palette);palette.append('3FB4E8');RED=len(palette);palette.append('D9322B')
WATER=mix(T,BLUE,.55);FOAM=mix(BLUE,C,.65)
MATTE={LEAF,LEAF2,H,TRUNK}
def stripe(i,a,c):return [a,c][i%2]
EMIT={}
def material(n):
 m=b.data.materials.get(n)
 if m:return m
 m=b.data.materials.new(n);m.use_nodes=True
 nt=m.node_tree;p=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED')
 attr=nt.nodes.new('ShaderNodeVertexColor');attr.layer_name='paint';attr.location=(-500,320)
 nt.links.new(attr.outputs[0],p.inputs['Base Color'])
 p.inputs['Roughness'].default_value={'woven':.8,'matte':.75,'gold':.27,'tile':.45,'cloud':.9}.get(n,.36)
 if n=='gold':p.inputs['Metallic'].default_value=.82
 if n.startswith('emissive'):
  e=EMIT.get(n,(1,.49,.08,1));p.inputs['Emission Color'].default_value=e;p.inputs['Emission Strength'].default_value=.6
 if n=='atmosphere_placeholder':p.inputs['Alpha'].default_value=0;m.surface_render_method='DITHERED'
 return m
def begin(n):
 global S,buf,part,mat,pivots
 S=b.data.scenes.new(n);S.use_fake_user=True;S.unit_settings.system='METRIC'
 S.world=b.data.worlds.new('studio_'+n);S.world.color=(.36,.36,.36)
 S.world.use_nodes=True;next(k for k in S.world.node_tree.nodes if k.type=='BACKGROUND').inputs[0].default_value=(.48,.48,.48,1)
 S.render.engine='CYCLES';S.cycles.samples=20;S.cycles.use_denoising=True;S.render.resolution_percentage=100
 S.render.resolution_x=560;S.render.resolution_y=490
 S.view_settings.look='AgX - Medium High Contrast'
 buf={};part=n;mat='ceramic';pivots={}
def group(n='',m='ceramic',pivot=None):
 global part,mat
 part=n or S.name;mat=m
 if pivot:pivots[part]=V(pivot)
def add(v,f,c,smooth=True):
 for m in ({kind(x) for x in c} if isinstance(c,list) else {kind(c)}):
  vs,fs,cs,ss=buf.setdefault((part,m),([],[],[],[]));index={}
  for j,q in enumerate(f):
   cc=c[j] if isinstance(c,list) else c
   if kind(cc)!=m:continue
   q=[index.setdefault(i,len(vs)+len(index)) for i in q]
   for k in range(1,len(q)-1):
    fs.append((q[0],q[k],q[k+1]));cs.append(cc);ss.append(smooth)
  vs.extend(v[i] for i in index)
def kind(c):
 "Gold and leaves get their own material. Anything in a special group keeps that group's."
 return mat if mat!='ceramic' else 'gold' if c==G else 'matte' if c in MATTE else mat
def lathe(pos,prof,c,N=16,scale=(1,1,1),rot=None,phase=0):
 v=[];f=[];cols=[];last=[]
 for j,(r,z) in enumerate(prof):
  ring=[]
  for i in range(N if r else 1):
   t=i*tau/N+phase;u=V((scale[0]*r*cos(t),scale[1]*r*sin(t),z*scale[2]))
   ring.append(len(v));v.append(V(pos)+(rot@u if rot else u))
  if j:
   for i in range(N):
    q=[last[i%len(last)],last[(i+1)%len(last)],ring[(i+1)%len(ring)],ring[i%len(ring)]]
    f.append(tuple(dict.fromkeys(q)));cols.append(c(i,j) if callable(c) else c)
  last=ring
 add(v,f,cols)
def disc(x,y,z,r,h,c,N=16,e=.14,scale=(1,1,1)):
 d=min(h*.32,r*e)
 lathe((x,y,z),[(0,0),(r-d,0),(r,d),(r,h-d),(r-d,h),(0,h)],c,N,scale)
def ball(x,y,z,r,c,N=8,L=5,sc=(1,1,1)):
 lathe((x,y,z),[(0 if i in [0,L] else r*sin(pi*i/L),-r*cos(pi*i/L)) for i in range(L+1)],c,N,sc)
def rod(a,d,r,c,N=7,r2=None):
 u=V(d)-V(a);h=u.length
 lathe(a,[(0,0),(r,0),(r2 or r,h),(0,h)],c,N,rot=u.to_track_quat('Z','Y').to_matrix())
def tube(points,r,c,N=6,loop=False):
 p=list(map(V,points));v=[];f=[];axis=None
 for i,u in enumerate(p):
  t=(p[(i+1)%len(p) if loop else min(i+1,len(p)-1)]-p[i-1 if i or loop else 0]).normalized()
  if axis is None:axis=t.orthogonal().normalized()
  axis=(axis-t*axis.dot(t)).normalized();y=t.cross(axis)
  for j in range(N):
   a=tau*j/N;v.append(u+(axis*cos(a)+y*sin(a))*(r[i] if isinstance(r,list) else r))
   if i or loop:
    k=((i-1)%len(p))*N;l=i*N
    f.append((k+j,k+(j+1)%N,l+(j+1)%N,l+j))
 if not loop:f.extend([tuple(reversed(range(N))),tuple(range(len(v)-N,len(v)))])
 add(v,f,c)
def hoop(x,y,z,r,w,c,n=24,vertical=False,N=6):
 tube([(x+r*cos(t),y if vertical else y+r*sin(t),z+r*sin(t) if vertical else z) for t in [i*tau/n for i in range(n)]],w,c,N,True)
def box(x,y,z,w,d,h,c,e=.006,a=0):
 e=min(e,w*.24,d*.24,h*.24);v=[];f=[]
 for j,(Z,E) in enumerate([(-h/2,e),(-h/2+e,0),(h/2-e,0),(h/2,e)]):
  for i in range(8):
   s,t=[(1,1),(-1,1),(-1,-1),(1,-1)][i//2]
   X=s*(w/2-E-(e*.9 if (i%2==1)==(s==t) else 0));Y=t*(d/2-E-(0 if (i%2==1)==(s==t) else e*.9))
   v.append((x+X*cos(a)-Y*sin(a),y+X*sin(a)+Y*cos(a),z+Z))
   if j:
    k=(j-1)*8+i;l=(j-1)*8+(i+1)%8;f.append((k,l,l+8,k+8))
 f.extend([tuple(reversed(range(8))),tuple(range(24,32))]);add(v,f,c,False)
def pedestal(s=1,floor=None,top=True):
 lathe((0,0,0),[(0,0),(.474,0),(.49,.005),(.5,.016),(.5,.024),(.493,.03),(.493,.092),(.5,.099),(.5,.108),(.49,.12),(.476,.121),(.472,.117),(0,.117)],lambda i,j:I if j==6 else C if j==2 else GROUT if j>11 else G,44,(s,s,1))
 for i in range(28):
  t=tau*i/28
  def pt(a,z):return (.4955*s*sin(t+a),-.4955*s*cos(t+a),z)
  v=[pt(-.066,.038),pt(.066,.038),pt(0,.087),pt(-.027,.05),pt(.027,.05),pt(0,.071)]
  add(v,[(j,(j+1)%3,3+(j+1)%3,j+3) for j in range(3)],G,False)
 if top:paving(s,floor)
def paving(s=1,floor=None,rings=(.06,.145,.23,.315,.394,.468),counts=(9,15,20,24,28)):
 "Stones laid in rings. Their corners also carry the soft shadow of whatever stands on them."
 lathe((0,0,.119),[(0,0),(rings[0]*s-.004,0)],floor(0,0) if floor else TAN,8)
 for k,n in enumerate(counts):
  a,b=rings[k]*s+.003,rings[k+1]*s-.003
  for i in range(n):
   t=tau*(i+(k%2)*.5)/n;w=tau/n-.007/((a+b)/2)
   c=[C,TAN,PEACH,C,TAN][(i*7+k*3)%5]
   if floor:c=floor(t+tau/n/2,c)
   add([(r*cos(u),r*sin(u),.12) for r,u in [(a,t),(b,t),(b,t+w/2),(b,t+w),(a,t+w),(a,t+w/2)]],[(0,1,2,5),(5,2,3,4)],c,False)
SHADOW=(.5,.33,.3)
def ball_rays(n=28):
 out=[]
 for i in range(n):
  z=1-(i+.5)/n*.94;a=i*2.399963;r=sqrt(1-z*z);out.append(V((r*cos(a),r*sin(a),z)))
 return out
def finish(ao=.3,strength=1.0,skip=()):
 "Builds the meshes and bakes soft contact shadows into the vertex colours."
 count=0;allv=[];allf=[]
 for (n,m),(v,f,c,sm) in buf.items():
  if n in skip:continue
  o=len(allv);allv.extend(v);allf.extend(tuple(o+i for i in q) for q in f)
 tree=BVHTree.FromPolygons(allv,allf) if ao else None;rays=ball_rays()
 made={}
 for (n,m),(v,f,c,sm) in buf.items():
  pivot=pivots.get(n,V((0,0,0)))
  key=n if (n,'ceramic')==(n,m) or not any(a==n and b=='ceramic' for a,b in buf) else n+'_'+m
  me=b.data.meshes.new(key);me.from_pydata([V(p)-pivot for p in v],[],f);me.update()
  attr=me.color_attributes.new(name='paint',type='FLOAT_COLOR',domain='CORNER')
  me.polygons.foreach_set('use_smooth',sm)
  bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free()
  me.update();seen={};out=[];normals=me.corner_normals
  for p in me.polygons:
   base=linear(c[p.index])
   for li in p.loop_indices:
    w=1
    if tree and n not in skip and not m.startswith('emissive'):
     no=V(normals[li].vector);vi=me.loops[li].vertex_index;kk=(vi,round(no.x,1),round(no.y,1),round(no.z,1));w=seen.get(kk)
     if w is None:
      q=no.to_track_quat('Z','Y');at=V(v[vi])+no*ao*.012;hit=0;tot=0
      for d in rays:
       u=q@d;tot+=d.z
       h=tree.ray_cast(at,u,ao)[3]
       if h is not None:hit+=d.z*(1-h/ao)**.6
      w=seen[kk]=max(0,1-strength*1.15*max(0,hit/tot-.2))
    out.extend([base[i]*(SHADOW[i]*(1-w)+w) for i in range(3)]+[1])
  me.color_attributes['paint'].data.foreach_set('color',out)
  me.materials.append(material(m));o=b.data.objects.new(key,me);S.collection.objects.link(o);o.location=pivot
  made.setdefault(n,[]).append(o);count+=len(me.polygons)
 # Extra materials of a moving part follow that part.
 for n,os in made.items():
  if n in pivots and len(os)>1:
   for o in os[1:]:o.parent=os[0];o.location=(0,0,0)
 print(S.name,count)
SIZE={'planet_marivo':21,'wedding_town':1.6,'wedding_town_lod':1.6,'board_ring':15,'balloon':1.9,'trophy':1.2,'jollof_pot':1.9}
def studio():
 s=SIZE.get(S.name,1);big=S.name=='planet_marivo'
 def aim(o,pos):
  o.location=V(pos)*s;o.rotation_euler=(V((0,0,0 if big else .237*s))-o.location).to_track_quat('-Z','Y').to_euler()
 for j,(p,w) in enumerate([((-1.6,-2.2,3.2),108),((2,-1,1.8),54),((.6,2,2.2),90)]):
  l=b.data.lights.new('soft','AREA');l.size=2*s;l.energy=w*s*s;l.color=(1,.89,.75) if j!=1 else (.84,.91,1)
  o=b.data.objects.new('softbox',l);S.collection.objects.link(o);aim(o,p)
 ca=b.data.cameras.new('ortho');ca.type='ORTHO';ca.ortho_scale=1.14*s;ca.clip_end=500
 o=b.data.objects.new('review',ca);S.collection.objects.link(o);S.camera=o
def render(s,view):
 big=s.name=='planet_marivo';size=SIZE.get(s.name,1)
 cam=s.camera;target=V((0,0,0 if big else size*(.02 if s.name=='board_ring' else .225)))
 cam.location=target+V({'front':(-.9 if not big else 0,-3,1.5 if not big else .33),'side':(3,0,.66),'top':(0,-.001,3)}[view])*size
 cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(PREVIEWS/'after'/(s.name+'_'+view+'.png'))
 b.ops.render.render(scene=s.name,write_still=True)
