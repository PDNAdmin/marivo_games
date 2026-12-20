"""board_ring: the 44-space ring of the game board, in the game's own units (layout.ts).
START is bottom left and play runs anti-clockwise. Pictures and words are added by the game."""
CORNER,SPACE,INNER=1.6,1.0,10.0
EDGE=INNER/2+CORNER/2
HALF=EDGE+CORNER/2
for n,c in [('pink',(.87,.11,.32,1)),('blue',(.05,.46,.8,1)),('green',(.11,.5,.12,1)),('orange',(.9,.25,.02,1))]:EMIT['emissive_zone_'+n]=c
def pose(i):
 side,k=divmod(i,11);along=-EDGE if k==0 else -INNER/2+SPACE*(k-.5);t=side*pi/2
 return along*cos(t)+EDGE*sin(t),along*sin(t)-EDGE*cos(t),t,CORNER if k==0 else SPACE
def rounded(w,d,r,n=4):
 "Corner points of a rounded rectangle, anti-clockwise."
 return [(sx*(w/2-r)+r*cos(a),sy*(d/2-r)+r*sin(a)) for q,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for a in [(q+j/n)*pi/2 for j in range(n+1)]]
def slab(w,d,r,prof,c,at=(0,0),a=0,n=4):
 "A rounded block. prof is (inset, height) from the bottom up."
 v=[];f=[];cols=[];N=4*(n+1)
 for j,(e,z) in enumerate(prof):
  for x,y in rounded(w-2*e,d-2*e,max(r-e,.004),n):v.append((at[0]+x*cos(a)-y*sin(a),at[1]+x*sin(a)+y*cos(a),z))
  if j:
   for i in range(N):f.append(((j-1)*N+i,(j-1)*N+(i+1)%N,j*N+(i+1)%N,j*N+i));cols.append(c(j) if callable(c) else c)
 f+=[tuple(reversed(range(N))),tuple(range(len(v)-N,len(v)))];cols+=[c(0) if callable(c) else c,c(len(prof)) if callable(c) else c]
 add(v,f,cols)
def board_ring():
 S2=2*HALF
 # Purple base with a soft edge, and a gold rim around the top.
 slab(S2+.62,S2+.62,.42,[(.16,-.5),(.04,-.46),(0,-.38),(0,-.16),(.03,-.09),(.1,-.05),(.2,-.045)],DP,n=8)
 tube([(x,y,-.045) for x,y in rounded(S2+.26,S2+.26,.22,6)],.052,G,8,True)
 tube([(x,y,-.36) for x,y in rounded(S2+.625,S2+.625,.42,6)],.028,G,6,True)
 # Inner floor and its gold edge
 slab(INNER-.06,INNER-.06,.12,[(0,-.06),(0,-.028),(.02,-.02)],mix(DP,I,.35),n=3)
 tube([(x,y,-.02) for x,y in rounded(INNER-.08,INNER-.08,.12,4)],.026,G,6,True)
 zone=[('pink',P),('blue',BLUE),('green',H),('orange',O)]
 for s,(n,c) in enumerate(zone):
  # A glowing strip along each side of the middle, and a line of studs outside it.
  t=s*pi/2;group('zone_'+n,'emissive_zone_'+n)
  x,y=4.56*sin(t),-4.56*cos(t)
  slab(8.5,.34,.16,[(0,-.03),(0,.0),(.02,.016)],c,(x,y),t,n=3);group()
 for s,(n,c) in enumerate([('blessing',H),('wahala',RED)]):
  x,y=((-3.12,-3.88),(3.12,3.88))[s];a=0 if s==0 else pi
  group('deck_'+n)
  slab(1.34,1.8,.16,[(0,-.03),(0,.02),(.03,.045)],c,(x,y),a)
  tube([(x+p,y+q,.045) for p,q in rounded(1.2,1.66,.12,3)],.014,G,5,True)
  for k in range(7):
   j=(k*37%11-5)*.004
   slab(1.0,1.46,.09,[(0,.046+k*.034),(0,.046+k*.034+.027)],C if k%2 else TAN,(x+j,y-j),a+j*1.6,n=2)
  slab(1.0,1.46,.09,[(0,.284),(0,.306),(.012,.314)],c,(x,y),a,n=3);group()
 for i in range(44):
  x,y,t,w=pose(i);s=i//11;trim=G if i%11==0 else zone[s][1]
  group('tile_%02d'%i,'tile',(x,y,0))
  slab(w-.05,CORNER-.05,.075,[(0,-.05),(0,-.018),(.008,-.004),(.026,0)],lambda j,trim=trim:C if j==4 else trim,(x,y),t,n=3)
  group()
def board_ring_after():
 # The top of each space covers 0 to 1 in UV, upright when read from outside the board.
 for i in range(44):
  x,y,t,w=pose(i);o=S.objects['tile_%02d'%i];me=o.data;uv=me.uv_layers.new(name='uv')
  for l in me.loops:
   p=me.vertices[l.vertex_index].co;u=p.x*cos(t)+p.y*sin(t);v=-p.x*sin(t)+p.y*cos(t)
   uv.data[l.index].uv=(u/w+.5,v/CORNER+.5)
  e=b.data.objects.new('tile_anchor_%02d'%i,None);S.collection.objects.link(e);e.location=(x,y,0);e.rotation_euler.z=t
  for q in range(4):
   # The same four standing places as seatPosition() in layout.ts
   a=b.data.objects.new('slot_%s_%02d'%('abcd'[q],i),None);S.collection.objects.link(a);a.parent=e
   a.location=(-.25 if q%2==0 else .25,-(.28-(q//2)*.5),0)
