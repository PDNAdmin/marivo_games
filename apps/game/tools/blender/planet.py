"""planet_marivo: Earth as a painted toy. Coasts are Natural Earth 1:110m land (public domain)."""
from mathutils.kdtree import KDTree
from mathutils import noise
CENTRE=(17,3)
def lift(lon,lat):
 a,c=radians(lon),radians(lat);return V((cos(c)*sin(a),-cos(c)*cos(a),sin(c)))
MID=lift(*CENTRE)
TURN=Matrix.Rotation(-radians(CENTRE[0]),3,'Z')
def globe(lon,lat,r=1):
 "Longitude and latitude to the toy globe: Africa in front, and 1.2 times larger, easing back to true size."
 p=lift(lon,lat);d=MID.angle(p,0)
 if d>1e-6:
  full=radians(40);far=radians(120)
  k=d*1.2 if d<full else full*1.2+(d-full)*(far-full*1.2)/(far-full) if d<far else d
  p=Matrix.Rotation(k,3,MID.cross(p).normalized())@MID
 return (TURN@p)*r
def coast(ring):
 "Evens out the spacing and rounds the corners."
 p=[V(q) for q in ring[:-1]]
 even=[]
 for i,q in enumerate(p):
  n=p[(i+1)%len(p)];d=(n-q).length
  if d<.05:continue
  m=max(1,round(d/1.5));even+=[q.lerp(n,j/m) for j in range(m)]
 p=even
 for _ in range(2):p=[p[i-1]*.25+p[i]*.5+p[(i+1)%len(p)]*.25 for i in range(len(p))]
 out=[p[0]]
 for q in p[1:]:
  if (q-out[-1]).length>.85:out.append(q)
 if sum(a.x*out[(i+1)%len(out)].y-a.y*out[(i+1)%len(out)].x for i,a in enumerate(out))<0:out.reverse()
 return out
def area(r):return abs(sum(a[0]*c[1]-a[1]*c[0] for a,c in zip(r,r[1:])))/2
def rings():
 d=json.loads((ROOT/'apps/game/tools/blender/data/ne_110m_land.geojson').read_text());out=[]
 for f in d['features']:
  g=f['geometry'];ps=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
  for p in ps:
   if area(p[0])>9 and min(q[1] for q in p[0])>-62:out.append(coast(p[0]))
 return out
# Where the districts stand, as longitude and latitude on the enlarged Africa
anchors={'wedding_town':(-1.5,9.5),'friends_plaza':(14.5,12.5),'couple_garden':(38,8),'party_arena':(16,-13),'fashion_market':(-3,26),'stadium':(30,-22),'quest_trail':(25.5,-2)}
def wash(p):
 "Soft regional colour: golden north, green middle, pink and blue highlights."
 n=noise.noise(p*.34+V((3,1,7)));m=noise.noise(p*.29+V((11,5,2)));k=noise.noise(p*.8)
 lat=degrees(asin(max(-1,min(1,p.z/p.length))))
 base=srgbv(mix(C,O,.42))
 def to(c,t):
  nonlocal base
  base=base.lerp(srgbv(c),max(0,min(1,t)))
 to(H,(1-abs(lat-2)/17)*1.05+k*.4)
 to(O,(1-abs(lat-25)/13)*.36+k*.15)
 to(H,(abs(lat)-36)/16*.6)
 to(P,(n-.1)*1.9);to(BLUE,(m-.2)*1.5);to(C,(abs(lat)-58)/14)
 return base
def srgbv(c):return V(srgb(c))
def paint(me,fn):
 at=me.color_attributes.get('paint') or me.color_attributes.new(name='paint',type='FLOAT_COLOR',domain='CORNER')
 cache={}
 for l in me.loops:
  i=l.vertex_index
  if i not in cache:cache[i]=tuple(((j+.055)/1.055)**2.4 for j in fn(me.vertices[i].co,i))+(1,)
  at.data[l.index].color=cache[i]
def planet_marivo():
 global COASTS,shore,land_h
 rs=rings();shore=KDTree(sum(len(r) for r in rs));k=0;land_h=0
 for r in rs:
  for p in r:shore.insert(globe(p.x,p.y),k);k+=1
 shore.balance()
 group('ocean','woven');ball(0,0,0,10,B,50,25)
 for r in rs:
  n=len(r);group('land')
  out=[(r[(i+1)%n]-r[i-1]).normalized() for i in range(n)];out=[V((u.y,-u.x)) for u in out]
  def at(p,q,h):return globe(p.x,max(-89,min(89,p.y)),h)
  # Rounded cliff
  prof=[(.5,9.96),(.42,10.07),(0,10.135)]
  v=[at(p+out[i]*o,0,h) for o,h in prof for i,p in enumerate(r)]
  add(v,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(2) for i in range(n)],C)
  xs=[p.x for p in r];ys=[p.y for p in r];pts=list(r);tree=KDTree(n)
  for i,p in enumerate(r):tree.insert((p.x,p.y,0),i)
  tree.balance();row=0;y=min(ys)+.9
  front=-25<sum(xs)/n<70
  while y<max(ys):
   step=(2.0 if y<38 and front else 2.7);sx=step/max(.22,cos(radians(y)))
   x=min(xs)+(row%2)*sx/2
   while x<max(xs):
    if tree.find((x,y,0))[2]>.8:pts.append(V((x,y)))
    x+=sx
   y+=step*.87;row+=1
  vs,_,fs,_,_,_=mathutils.geometry.delaunay_2d_cdt(pts,[],[list(range(n))],1,1e-4)
  live=sorted({i for f in fs for i in f});idx={i:j for j,i in enumerate(live)};top=[]
  for i in live:
   p=vs[i];q=globe(p.x,max(-89,min(89,p.y)));d=shore.find(q)[2]
   h=0 if tree.find((p.x,p.y,0))[2]<1e-3 else .075*min(1,d/.07)+max(0,noise.noise(q*5)+.12)*.2*min(1,d/.12)
   top.append(q*(10.135+h));land_h=max(land_h,h)
  add(top,[tuple(idx[i] for i in f) for f in fs],C)
 group('ice');lathe((0,0,0),[(0,-10.2),(1.4,-10.1),(2.5,-9.86),(3.2,-9.62),(3.45,-9.36)],C,28)
 # Toy trees and hills, away from the districts
 group('trees')
 spots=[globe(*a) for a in anchors.values()];placed=0;i=0
 while placed<150 and i<4000:
  i+=1;lon=-18+((i*.754877)%1)*68;lat=-34+((i*.569840)%1)*70
  p=V((lon,lat));inside=any(sum(((a.y>p.y)!=(c.y>p.y)) and p.x<(c.x-a.x)*(p.y-a.y)/(c.y-a.y)+a.x for a,c in zip(r,r[1:]+r[:1]))%2 for r in rs)
  q=globe(lon,lat)
  if not inside or shore.find(q)[2]<.035 or min((q-s).length for s in spots)<.135:continue
  if 17<lat<33 and i%5:continue
  placed+=1;m=q.to_track_quat('Z','Y').to_matrix();s=.1+.07*((i*.37)%1)
  if i%9==0:lathe(q*10.16,[(0,0),(s*2,0),(s*1.1,s*1.5),(0,s*2.2)],TAN,6,rot=m)
  else:lathe(q*10.17,[(0,0),(s*.9,s*.5),(s*.8,s*1.2),(0,s*1.9)],[LEAF,LEAF2,mix(LEAF,LEAF2,.5)][i%3],5,rot=m)
 group('clouds','cloud')
 for j,(lon,lat) in enumerate([(-38,30),(-30,-20),(62,2),(58,-34),(95,46),(128,14),(-112,-8),(-88,-42),(-150,36),(-72,30),(-8,-46),(48,56),(172,-26),(-30,60),(100,-30),(-170,5)]):
  q=globe(lon,lat);u=q.cross(V((0,0,1))).normalized();w=q.cross(u);m=q.to_track_quat('Z','Y').to_matrix();s=.8+.35*((j*.618)%1)
  for a,c,r in [(-.62,0,.34),(-.18,.12,.5),(.32,-.04,.42),(.74,.05,.27)]:
   lathe(q*(10.95)+u*a*s+w*c*s,[(0,-r*.45*s),(r*.8*s,-r*.3*s),(r*s,.1*s*r),(r*.62*s,.66*r*s),(0,.84*r*s)],C,7,rot=m)
 group('atmosphere','atmosphere_placeholder');ball(0,0,0,10.75,BLUE,36,18);group()
def planet_marivo_after():
 for o in S.objects:
  if o.type!='MESH':continue
  if o.name=='ocean':
   deep,near=srgbv(B).lerp(srgbv(BLUE),.22),srgbv(T).lerp(srgbv(BLUE),.55)
   paint(o.data,lambda p,i:near.lerp(deep,min(1,max(0,shore.find(p.normalized())[2]-.02)/.2)**.7))
  if o.name=='land':
   def col(p,i):
    q=wash(p);h=p.length
    return q.lerp(srgbv(PEACH),.75) if h<10.1 else q*(1+min(.14,(h-10.2)*.7))
   paint(o.data,lambda p,i:V([min(1,max(0,x)) for x in col(p,i)]))
  if o.name in('land','ocean'):
   for f in o.data.polygons:
    if f.normal.dot(f.center)<0:f.flip()
 for n,a in anchors.items():
  o=b.data.objects.new('anchor_'+n,None);S.collection.objects.link(o);u=globe(*a)
  o.location=u*10.2;o.rotation_mode='QUATERNION'
  # Blender's Z becomes Y in the game, so +Y points out and the landmark faces south.
  z=u.normalized();x=V((0,0,1)).cross(z).normalized();y=z.cross(x)
  o.rotation_quaternion=Matrix((x,y,z)).transposed().to_quaternion()
 town=b.data.scenes.get('wedding_town_lod')
 if town:
  hook=S.objects['anchor_wedding_town']
  for o in list(town.objects):
   if o.type=='MESH' and not o.parent:
    c=o.copy();c.name='town_'+o.name.split('.')[0].replace('wedding_town_lod','body');S.collection.objects.link(c);c.parent=hook;c.scale=(1.7,)*3;c.location=o.location*1.7
