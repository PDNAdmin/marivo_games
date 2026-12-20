def bud(x,y,z,c=P):
 ball(x,y,z,.03,LEAF,6,4,(1.25,1,.87))
 for i in range(4):
  t=i*pi/2;ball(x+.012*cos(t),y+.012*sin(t),z+.018,.011,c,5,3)
 ball(x,y,z+.026,.009,Y,5,3)
def canopy(x,y,z,r,c,d,n=16):
 lathe((x,y,z),[(0,-.012),(r*.96,-.012),(r,0),(.83*r,.27*r),(.44*r,.48*r),(0,.54*r)],lambda i,j:stripe(i,c,d),n)
 hoop(x,y,z-.006,r*.98,.005,G,n,N=4)
 ball(x,y,z+.56*r,.015,G,7,4)
def peg(x,y,z,c):
 group('guest_'+str(peg.id));peg.id+=1
 lathe((x,y,z),[(0,0),(.033,0),(.037,.006),(.025,.084),(.011,.095),(0,.096)],c,8)
 ball(x,y,z+.135,.027,c,7,3,(1,1,.62))
 ball(x,y,z+.116,.026,SKIN,8,5)
 hoop(x,y,z+.065,.026,.004,G,8,N=3);group()
ROSE=mix(P,C,.42);CORAL=mix(R,C,.42);BLUSH=mix(P,C,.74);DEEP=mix(P,R,.35);STONE=mix(C,O,.1);DARK=mix(I,O,.3);TILE=mix(R,RED,.35);TILE2=mix(R,O,.18)
def unit(N,L):return [(0 if i in [0,L] else sin(pi*i/L),-cos(pi*i/L)) for i in range(L+1)]
def blob(p,c,rot,scale,N=6,L=4):lathe(p,unit(N,L),c,N,scale,rot)
def facing(n):return V(n).normalized().to_track_quat('Z','Y').to_matrix()
def leaf(p,d,size,c=LEAF,up=(0,0,1)):
 "A flat pointed leaf that starts at p and grows along d."
 d=V(d).normalized();x=d;y=V(up).cross(x);y=y.normalized() if y.length>.01 else V((0,1,0));z=x.cross(y)
 m=Matrix((x,y,z)).transposed();blob(V(p)+d*size*.5,c,m,(size*.5,size*.2,size*.07),4,2)
def flower(p,r,c=CORAL,n=(0,0,1),big=False):
 a=facing(n)
 for i in range(5):
  q=a@Matrix.Rotation(tau*i/5,3,'Z')
  blob(V(p)+q@V((r*.52,0,r*.14)),c,q@Matrix.Rotation(-.42,3,'Y'),(r*.54,r*.44,r*.13),7 if big else 5,4 if big else 3)
 blob(V(p)+a@V((0,0,r*.2)),Y,a,(r*.17,r*.17,r*.2),5,3)
 if big:
  rod(V(p)+a@V((0,0,r*.1)),V(p)+a@V((r*.1,0,r*.72)),r*.045,O,4);blob(V(p)+a@V((r*.1,0,r*.76)),Y,a,(r*.09,r*.09,r*.09),5,3)
def bed(x,y,rx,ry,n,seed=1,z=.12,h=.07):
 "A mound of leaves and flowers with a gold edge."
 tube([(x+rx*cos(tau*i/22),y+ry*sin(tau*i/22),z+.006) for i in range(22)],.009,G,5,True)
 lathe((x,y,z),[(0,0),(1,0),(.93,h*.35),(.62,h*.72),(0,h*.86)],LEAF,14,(rx*.97,ry*.97,1))
 for i in range(int(n*2.6)):
  t=i*2.39996+seed;k=sqrt((i+.5)/(n*2.6));px,py=x+rx*.9*k*cos(t),y+ry*.9*k*sin(t);pz=z+h*(1-.62*k*k)
  leaf((px,py,pz),(cos(t*3.1),sin(t*3.1),.75),.052,LEAF2 if i%3==0 else LEAF)
 for i in range(n):
  t=i*2.39996+seed*1.7;k=sqrt((i+.4)/n)*.86;px,py=x+rx*k*cos(t),y+ry*k*sin(t)
  flower((px,py,z+h*(1.12-.62*k*k)),.027+.006*(i%3),[CORAL,ROSE,DEEP][(i+seed)%3],(cos(t)*k,sin(t)*k,1.1))
def palm(x,y,h,lean=.05,n=9,size=1):
 pts=[(x+lean*(i/6)**2,y,.12+h*i/6) for i in range(7)]
 tube(pts,[.03-.012*i/6 for i in range(7)],TRUNK,7)
 for i in range(1,10):
  k=i/10*6;j=int(k);f=k-j;p=V(pts[j]).lerp(V(pts[min(j+1,6)]),f);hoop(p.x,p.y,p.z,.027-.011*k/6,.005,mix(O,I,.4),8,N=3)
 top=V(pts[-1])
 for i in range(n):
  t=tau*i/n+.2*(i%2);r=(.205 if i%2 else .18)*size;rise=.07 if i%2 else .03
  spine=[top+V((r*k*cos(t),r*k*sin(t),(rise*sin(pi*k*.85)*1.5-.11*k*k)*size)) for k in [0,.25,.5,.75,1]]
  c=LEAF2 if i%3 else LEAF;tube(spine,[.008,.007,.006,.004,.002],c,4)
  for j in range(1,9):
   k=j/8.6*4;a=int(k);p=spine[a].lerp(spine[min(a+1,4)],k-a);L=.068*size*(1-.5*abs(j/8-.4))
   for s in [-1,1]:
    d=V((cos(t)*.75-s*sin(t),sin(t)*.75+s*cos(t),-.34));leaf(p,d,L,c)
 for i in range(4):ball(top.x+.02*cos(i*tau/4),top.y+.02*sin(i*tau/4),top.z-.016,.014,TAN,5,3)
def lantern(x,y,h=.1,z=.12):
 box(x,y,z+h/2,.052,.052,h,STONE,.006);box(x,y,z+h+.006,.066,.066,.014,G,.003)
 group('votive_%d'%len(buf),'emissive_candle');box(x,y,z+h+.044,.034,.034,.056,Y,.003);group()
 for a in [-1,1]:
  for d in [-1,1]:rod((x+a*.021,y+d*.021,z+h+.012),(x+a*.021,y+d*.021,z+h+.078),.004,G,4)
 lathe((x,y,z+h+.076),[(0,0),(.042,0),(.036,.01),(.012,.028),(.006,.034),(.008,.04),(0,.046)],G,8)
def urn(x,y,z=.12):
 box(x,y,z+.03,.1,.1,.06,STONE,.008)
 lathe((x,y,z+.06),[(0,0),(.034,0),(.036,.008),(.016,.022),(.016,.034),(.046,.07),(.052,.1),(.06,.112),(.06,.12),(.046,.12)],lambda i,j:G if j in(2,7,8) else STONE,14)
 for i in range(16):
  t=i*2.39996;leaf((x+.03*cos(t),y+.03*sin(t),z+.18),(cos(t),sin(t),.25+.5*(i%3)),.07,LEAF2 if i%3==0 else LEAF)
 for i in range(11):
  k=(i+.5)/11;e=1-k*1.02;r=sqrt(max(0,1-e*e));t=i*2.39996;n=V((r*cos(t),r*sin(t),max(e,.02)+.1))
  flower(V((x,y,z+.2))+n*.062,.036,[CORAL,ROSE,BLUSH][i%3],n)
def parasol(x,y,z,r,c,d):
 N=24
 def col(i,j):return c if (i//2)%2 else d
 lathe((x,y,z),[(0,-.004),(r*.94,-.02),(r,-.026),(r*1.0,0),(.86*r,.2*r),(.58*r,.38*r),(.26*r,.48*r),(0,.51*r)],col,N)
 hoop(x,y,z+.002,r*.995,.005,G,N,N=4)
 for i in range(12):ball(x+r*.985*cos(tau*(i+.5)/12),y+r*.985*sin(tau*(i+.5)/12),z-.032,.011,c if i%2 else d,5,3,(1,1,1.3))
 lathe((x,y,z+.5*r),[(0,0),(.014,0),(.02,.014),(.008,.03),(.012,.04),(0,.054)],G,8)
def chair(x,y,a):
 u=lambda p,q,z:(x+p*cos(a)-q*sin(a),y+p*sin(a)+q*cos(a),z)
 lathe((x,y,.195),[(0,0),(.034,0),(.037,.006),(.034,.014),(0,.016)],BLUSH,10)
 for p,q in [(-.026,-.026),(.026,-.026),(-.026,.026),(.026,.026)]:rod(u(p,q,.12),u(p*.9,q*.9,.197),.005,G,5)
 tube([u(-.032,.028,.2),u(-.033,.034,.27),u(-.018,.037,.302),u(.018,.037,.302),u(.033,.034,.27),u(.032,.028,.2)],.006,G,5)
 for p in [-.013,0,.013]:rod(u(p,.033,.21),u(p,.037,.298),.003,G,4)
def table(x,y,r=.092):
 N=36;rows=[(r,.272),(r*1.01,.262),(r*1.05,.2),(r*1.14,.122)]
 v=[];f=[]
 for j,(q,z) in enumerate(rows):
  for i in range(N):
   t=tau*i/N;w=q*(1+.055*(j/3)*cos(9*t));v.append((x+w*cos(t),y+w*sin(t),z))
   if j:f.append(((j-1)*N+i,(j-1)*N+(i+1)%N,j*N+(i+1)%N,j*N+i))
 add(v,f,C);lathe((x,y,.268),[(0,0),(r,0),(r,.006),(0,.008)],C,24);hoop(x,y,.272,r*1.005,.004,G,30,N=4)
 for i in range(4):
  t=tau*i/4+.6;disc(x+r*.62*cos(t),y+r*.62*sin(t),.276,.019,.004,C,10);hoop(x+r*.62*cos(t),y+r*.62*sin(t),.28,.018,.002,G,10,N=3)
 for i in range(5):
  t=tau*i/5;n=V((cos(t)*.8,sin(t)*.8,.8 if i else 1));flower(V((x,y,.296))+n*.018,.02,[CORAL,ROSE][i%2],n)
def arch_panel(p,u,w,h,c,n=8):
 "A flat doorway with a round top, on a wall that runs along u."
 u=V(u);r=w/2;pts=[V(p)+u*-r,V(p)+u*r]+[V(p)+u*(r*cos(pi*i/n))+V((0,0,h-r+r*sin(pi*i/n))) for i in range(n+1)]
 add(pts,[tuple(range(len(pts)))],c,False)
 return pts
def villa(x,y):
 w,d,h=.27,.24,.26;z=.12
 box(x,y,z+.012,w+.05,d+.05,.024,STONE,.006);box(x,y,z+h/2,w,d,h,TAN,.008);box(x,y,z+h-.008,w+.024,d+.024,.02,C,.004)
 for px in [-.084,0,.084]:
  q=V((x+px,y-d/2-.0035,z+.024));arch_panel(q,(1,0,0),.06,.165,DARK)
  tube([q+V((-.03,-.002,0)),q+V((-.03,-.002,.13))]+[q+V((-.03*cos(pi*i/6),-.002,.135+.03*sin(pi*i/6))) for i in range(7)]+[q+V((.03,-.002,0))],.006,C,5)
 for px in [-.126,-.042,.042,.126]:
  rod((x+px,y-d/2-.03,z+.02),(x+px,y-d/2-.03,z+.2),.0105,C,8);box(x+px,y-d/2-.03,z+.205,.03,.03,.014,G,.003);box(x+px,y-d/2-.03,z+.028,.03,.03,.016,C,.003)
 box(x,y-d/2-.028,z+.22,w+.03,.05,.018,C,.004)
 for s in [-1,1]:
  for py in [-.05,.05]:
   q=V((x+s*(w/2+.0035),y+py,z+.085));arch_panel(q,(0,s,0),.05,.1,mix(Y,O,.4) if py<0 else T)
   tube([q+V((s*.002,-.025,0)),q+V((s*.002,-.025,.075))]+[q+V((s*.002,-.025*cos(pi*i/5),.075+.025*sin(pi*i/5))) for i in range(6)]+[q+V((s*.002,.025,0))],.005,G,4)
   box(q.x+s*.008,q.y,q.z-.006,.02,.064,.01,C,.002)
   for j in range(3):flower((q.x+s*.018,q.y+(j-1)*.02,q.z+.006),.013,DEEP if j%2 else CORAL,(s,0,.8))
 a,e,top=w/2+.035,d/2+.045,z+h+.15;eave=z+h+.002
 add([(x-a,y-e,eave),(x+a,y-e,eave),(x+a,y+e,eave),(x-a,y+e,eave),(x,y,top)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(3,2,1,0)],TILE,False)
 for side in range(4):
  half,out=(a,e) if side%2==0 else (e,a);n=11
  for i in range(n):
   k=(i+.5)/n*2-1;f=1-abs(k)
   def at(s,l):
    p={0:(s,-l),1:(l,s),2:(-s,l),3:(-l,-s)}[side];return V((x+p[0],y+p[1],0))
   lo=at(k*half,out*1.02);hi=at(k*half,out*(1-f));lo.z=eave;hi.z=eave+(top-eave)*f
   m=lo.lerp(hi,.5);tube([lo+V((0,0,.004)),m+V((0,0,.005)),hi+V((0,0,.004))],[.0135,.012,.009],TILE2 if i%2 else TILE,5)
 for sx,sy in [(-1,-1),(1,-1),(1,1),(-1,1)]:tube([(x+sx*a,y+sy*e,eave+.006),(x,y,top+.006)],.011,TILE,6)
 lathe((x,y,top-.004),[(0,0),(.024,0),(.02,.012),(.01,.02),(.019,.036),(.014,.05),(.004,.064),(0,.08)],G,10)
def cake(x,y):
 N=56;rows=[(.152,.25),(.156,.236),(.162,.19),(.185,.122)];v=[];f=[]
 for j,(q,z) in enumerate(rows):
  for i in range(N):
   t=tau*i/N;w=q*(1+.05*(j/3)*cos(14*t));v.append((x+w*cos(t),y+w*sin(t),z))
   if j:f.append(((j-1)*N+i,(j-1)*N+(i+1)%N,j*N+(i+1)%N,j*N+i))
 add(v,f,C);lathe((x,y,.246),[(0,0),(.153,0),(.153,.008),(0,.01)],C,32);hoop(x,y,.25,.154,.005,G,36,N=5)
 for i in range(10):
  a,b_=tau*i/10,tau*(i+1)/10;tube([(x+.163*cos(a+(b_-a)*k),y+.163*sin(a+(b_-a)*k),.243-.036*sin(pi*k)) for k in [0,.2,.4,.6,.8,1]],[.006,.013,.017,.017,.013,.006],ROSE,5)
  ball(x+.166*cos(a),y+.166*sin(a),.243,.011,G,6,4)
 z=.254
 for k,(r,h) in enumerate([(.118,.086),(.09,.08),(.064,.074),(.04,.06)]):
  lathe((x,y,z),[(0,0),(r,0),(r,h-.008),(r-.008,h),(0,h)],[ROSE,BLUSH,ROSE,BLUSH][k],28)
  for i in range(int(r*210)):t=tau*i/int(r*210);ball(x+r*cos(t),y+r*sin(t),z+.006,.0085,C,5,3)
  hoop(x,y,z+h-.004,r-.002,.0035,G,26,N=4)
  for i in range(int(r*90)):t=tau*(i+.5)/int(r*90);ball(x+(r+.001)*cos(t),y+(r+.001)*sin(t),z+h*.52,.006,G if i%2 else C,5,3)
  z+=h
 for i in range(17):
  k=i/16;t=-2.1+k*2.5;zz=.262+k*.3;r=.126-.092*k;n=V((cos(t),sin(t),.45))
  flower((x+r*cos(t),y+r*sin(t),zz),.026-.006*k,[CORAL,DEEP,C,ROSE][i%4],n)
  if i%2:leaf((x+r*cos(t),y+r*sin(t),zz),(cos(t+1.3),sin(t+1.3),.3),.042,LEAF2)
 flower((x,y,z+.012),.036,CORAL,(0,-.3,1),True)
 for i in range(5):leaf((x,y,z+.004),(cos(i*1.256),sin(i*1.256),.2),.05,LEAF)
def lights(a,d,sag,n,tag):
 a,d=V(a),V(d);pts=[a.lerp(d,i/n)-V((0,0,sag*sin(pi*i/n))) for i in range(n+1)];tube(pts,.0026,DARK,3)
 group('votive_string%s'%tag,'emissive_candle')
 for p in pts[1:-1]:ball(p.x,p.y,p.z-.012,.0115,Y,6,4,(1,1,1.25))
 group()
def wedding_town():
 "After marivo-world-images/03-wedding-town.png. The guests are the designer's figurines, placed by the game."
 pedestal(1.6)
 # The way to the couple
 box(0,-.46,.1215,.168,.56,.006,DEEP,.001)
 for s in [-1,1]:box(s*.078,-.46,.1235,.008,.56,.006,G,.001)
 for i in range(26):
  t=i*2.39996;ball((.062*sin(t*1.7)),-.2-.5*((i*.618)%1),.127,.0065,[BLUSH,C,ROSE][i%3],5,2,(1.3,1,.3))
 for i in range(3):
  r=.315-.038*i;lathe((0,.11,.12+i*.034),[(0,0),(r,0),(r,.024),(r+.007,.028),(r+.007,.034),(r-.003,.036),(0,.036)],lambda i,j:G if j in(3,4) else STONE,44)
 # The arch
 hoop(0,.21,.49,.29,.034,G,56,True,12);hoop(0,.196,.49,.262,.009,C,48,True,5)
 group('glow_ring','emissive_ring',(0,.21,.49));hoop(0,.178,.49,.29,.0065,Y,56,True,5);group()
 for s in [-1,1]:box(s*.2,.21,.245,.1,.1,.06,STONE,.01);box(s*.2,.21,.278,.11,.11,.012,G,.003)
 def on(t,out=0):return V(((.29+out)*cos(t),.17,.49+(.29+out)*sin(t)))
 for t,r,c in [(2.62,.078,CORAL),(2.2,.088,ROSE),(1.84,.07,CORAL),(1.55,.05,BLUSH),(.42,.07,CORAL),(.12,.052,ROSE),(2.95,.05,BLUSH),(.72,.044,DEEP)]:
  p=on(t,.012)
  for i in range(7):
   a=tau*i/7+t;leaf(p,(cos(a),-.25,sin(a)),r*1.5,LEAF2 if i%2 else LEAF,(0,-1,0))
  flower(p+V((0,-.02,0)),r,c,(.25*cos(t),-1,.2),True)
 for t in [2.42,2.04,1.7,.28,.58,2.8,3.1,1.4,-.02]:
  p=on(t,-.02);flower(p+V((0,-.012,0)),.028,[ROSE,DEEP,C][int(t*10)%3],(0,-1,.2))
  for i in range(3):leaf(p,(cos(t*9+i*2),-.2,sin(t*9+i*2)),.06,LEAF,(0,-1,0))
 for s in [-1,1]:urn(s*.375,.02);lantern(s*.3,-.16,.085)
 lantern(.15,-.62,.1);lantern(-.15,-.62,.1)
 for i,(x,y,c) in enumerate([(-.51,-.22,T),(.565,.13,DEEP)]):
  table(x,y)
  group('umbrella_'+str(i+1),'woven',(x,y,.12));parasol(x,y,.5,.185,c,C);group()
  rod((x,y,.27),(x,y,.51),.008,G,8)
  for a in [2.2,4.6]:
   chair(x+.15*cos(a),y+.15*sin(a),a-pi/2)
 cake(.43,-.34);villa(-.47,.3)
 palm(-.27,.56,.42,-.03);palm(.33,.5,.46,.05);palm(-.69,.03,.27,-.03,8,.8);palm(.6,.36,.3,.04,8,.8);palm(-.27,-.52,.24,.03,8,.78)
 bed(-.28,-.5,.135,.085,10,1);bed(-.5,-.46,.09,.06,6,2);bed(.18,-.36,.05,.05,0,1) if False else None
 bed(.68,-.1,.05,.1,7,3);bed(-.7,-.1,.045,.09,6,4);bed(.3,.57,.15,.075,9,5);bed(-.2,.62,.1,.055,6,6);bed(.64,.34,.07,.075,6,2);bed(-.69,.08,.05,.06,4,5);bed(.22,-.64,.0,.0,0) if False else None
 bed(0,.52,.12,.06,8,3)
 lights((-.28,.55,.55),(0,.21,.79),.045,9,'a');lights((0,.21,.79),(.36,.5,.59),.045,9,'b')
 lights((-.47,.3,.6),(-.28,.55,.55),.02,5,'c')

def wedding_town_lod():
 "The same town in under 2,000 triangles, for the planet."
 zone=[mix(P,C,.3),mix(BLUE,C,.3),mix(H,C,.3),mix(O,C,.3)]
 lathe((0,0,0),[(0,0),(.78,0),(.8,.02),(.79,.035),(.79,.09),(.8,.1),(.785,.12),(0,.12)],lambda i,j:I if j==4 else zone[int(((i/32*tau+3*pi/4)%tau)//(pi/2))%4] if j==7 else G,32)
 disc(0,.11,.12,.3,.05,C,16)
 group('glow_ring','emissive_ring',(0,.17,.426));hoop(0,.17,.44,.27,.04,G,26,True,6);group()
 for x,c in [(-.064,T),(.062,I)]:
  lathe((x,.06,.17),[(0,0),(.045,0),(.03,.11),(0,.12)],c,7);ball(x,.06,.32,.036,SKIN,6,4)
 for x,y,c in [(-.5,-.22,T),(.54,.14,R)]:
  rod((x,y,.12),(x,y,.46),.014,G,5);lathe((x,y,.44),[(0,0),(.2,0),(.15,.06),(0,.11)],lambda i,j:stripe(i,c,C),12)
 for i in range(3):disc(.42,-.33,.12+.1*i,.15-.038*i,.1,P if i%2 else mix(P,C,.25),12)
 box(-.47,.27,.25,.25,.235,.26,TAN,.016);lathe((-.47,.27,.38),[(0,0),(.2,0),(0,.14)],R,8)
 for x,y,h in [(-.4,.5,.4),(.33,.49,.42),(-.15,-.52,.22)]:
  rod((x,y,.12),(x,y,.12+h),.028,TRUNK,5,.018)
  for i in range(6):
   t=tau*i/6;tube([(x+r*cos(t),y+r*sin(t),.12+h+z) for r,z in [(0,0),(.09,.05),(.17,-.02)]],[.015,.036,.004],LEAF2 if i%2 else LEAF,3)
 for j in range(5):
  t=pi*(1.36+.06*j);ball(.64*cos(t),.64*sin(t),.15,.045,LEAF,6,3)
