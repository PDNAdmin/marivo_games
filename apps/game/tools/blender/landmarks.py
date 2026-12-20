def pavilion(x,y,z,r,tall=1.36):
 disc(x,y,z,r,.032,C,16);h=r*tall
 for i in range(6):
  t=i*tau/6;X=x+r*.78*cos(t);yy=y+r*.78*sin(t)
  rod((X,yy,z+.03),(X,yy,z+h),.01,C,7)
  disc(X,yy,z+.03,.016,.019,G,7)
 lathe((x,y,z+h),[(0,0),(r,0),(r,.014),(r*.57,r*.18),(.012,r*.58),(0,r*.6)],T,12)
 hoop(x,y,z+h,r,.007,G,12,N=4)
 for i in range(6):rod((x+r*cos(i*pi/3),y+r*sin(i*pi/3),z+h+.009),(x,y,z+h+.6*r),.004,G,4)
 ball(x,y,z+h+.62*r,.018,G,7,4)
def fountain():
 pedestal()
 lathe((0,0,.12),[(0,0),(.226,0),(.234,.016),(.234,.063),(.224,.074),(.21,.074),(.205,.058),(0,.058)],lambda i,j:WATER if j==7 else G if j==4 else TAN if j==3 else C,28)
 for z,r in [(.183,.14),(.342,.084)]:
  lathe((0,0,z),[(0,0),(.05,0),(.054,.009),(.031,.05),(.048,.086),(r*.84,.109),(r,.14),(r,.15),(r*.9,.154),(0,.154)],lambda i,j:WATER if j==9 else G if j in (2,7) else TAN if j==4 else C,18)
  for t in [pi*.25+i*pi/2 for i in range(4)]:
   tube([((r-.018+.05*sin(u*pi/2))*cos(t),(r-.018+.05*sin(u*pi/2))*sin(t),z+.152+.04*u-.201*u*u) for u in [0,.2,.4,.6,.8,1]],.013,FOAM if t else T,5)
  ball((r+.03)*cos(t),(r+.03)*sin(t),z-.04 if z<.3 else .338,.02,FOAM,6,3,(1,1,.5))
 ball(0,0,.53,.038,G,10,6);rod((0,0,.55),(0,0,.595),.017,G,8,.002)
 for t in [-pi/2,pi/6,5*pi/6]:
  def pos(u,v):return ((.37+v)*cos(t)-u*sin(t),(.37+v)*sin(t)+u*cos(t))
  for v,z in [(0,.171),(.043,.216)]:
   box(*pos(0,v),z,.206,.078 if not v else .024,.022 if not v else .06,TAN if not v else C,.007,t+pi/2)
  for u in [-.087,.087]:
   x,y=pos(u,0);rod((x,y,.12),(x,y,.203),.013,G)
   rod((x,y,.203),(*pos(u,.047),.238),.011,G)
  bud(.273*cos(t+.78),.273*sin(t+.78),.143)
 hoop(0,0,.185,.231,.008,G,32,N=5)
def hedge_garden():
 pedestal()
 for s in [-1,1]:
  p=[(s*x,y,.193) for x,y in [(.117,-.319),(.188,-.274),(.26,-.209),(.335,-.1),(.364,.03),(.339,.165),(.272,.255),(.181,.304),(.09,.27),(0,.157)]]
  tube(p,.052,LEAF,8)
  for i in range(17):
   u=i*.5;k=int(u);x,y,z=V(p[k]).lerp(V(p[k+1]),u-k)
   ball(x,y,z+.016,.066-i%2*.007,LEAF if i%2 else mix(LEAF,LEAF2,.45),7,4,(1,1,1.02))
   if i in [2,6,10,14]:bud(x,y-.036,z+.066,Y if i!=6 else P)
 for j in range(7):box(0,-.405+.063*j,.126,.091,.056,.013,PEACH if j%2 else C,.004)
 pavilion(0,.05,.12,.142,1.75)
 for s in [-1,1]:ball(s*.2,-.02,.155,.045,LEAF2,8,5)
def party_stage():
 pedestal()
 for j in range(3):disc(0,.084,.12+j*.026,.257-j*.018,.03,TAN if j!=1 else C,22,scale=(1,.81,1))
 box(0,.213,.341,.456,.058,.301,DP,.012)
 tube([(-.224,.154,.18)]+[(.224*cos(i*pi/20),.154,.438+.145*sin(pi*i/20)) for i in range(20,-1,-1)]+[(.224,.154,.18)],.024,T,8)
 tube([(.244*cos(i*pi/20),.15,.443+.164*sin(pi*i/20)) for i in range(21)],.008,G)
 for s in [-1,1]:
  for j in range(3):
   tube([(s*(.21-j*.028),.128,.49),(s*(.205-j*.013),.114,.318),(s*(.204-j*.027),.126,.2)],[.03,.022,.031],T,7)
  rod((s*.236,.12,.193),(s*.236,.12,.459),.014,G)
 for j in range(2):
  pts=[(.2*i/6,.075,.415+j*.074+.065*(i/6)**2) for i in range(-6,7)]
  tube(pts,.003,G,4)
  group('bulbs_'+str(j+1),'emissive_bulbs')
  for x,y,z in pts[j::2]:ball(x,y,z-.012,.011,Y,6,4)
  group()
 box(-.334,.044,.278,.12,.119,.316,C,.013)
 for z in (.135,.425):box(-.334,.044,z,.13,.129,.02,G,.005)
 for j in range(3):
  r=.042 if j==1 else .028
  rod((-.334,-.016,.195+j*.083),(-.334,-.028,.195+j*.083),r,B,14)
  ball(-.334,-.029,.195+j*.083,r*.44,WATER,7,4,(1,.42,1))
 pavilion(.33,.021,.12,.097)
 for k in range(3):ball(.033*(k-1),.134,.602-.019*abs(k-1),.025,G,8,4,(.8,.6,1.5))
def fabric_market():
 pedestal()
 for j,(x,r,c,d) in enumerate([(-.192,.093,T,C),(.227,.076,I,G)]):
  z=.433-j*.041
  for s in [-1,1]:
   rod((x+s*r*1.88,.029,.12),(x+s*r*1.88,.029,z),.013,C,8)
  box(x,.125,.188,4*r,.206,.131,C,.009)
  box(x,.121,.262,4*r+.012,.22,.023,TAN)
  group('awning_'+str(j+1),'woven');canopy(x,.126,z,.222-j*.042,c,d);group()
  for k in range(3):
   xx=x+(k-1)*1.14*r;col=[T,I,O][k]
   for l in range(2):
    zz=.302+l*.072
    rod((xx,.191,zz),(xx,.012,zz),.035,stripe(l,col,[Y,P,C][k]),9)
    hoop(xx,.007,zz,.022,.004,stripe(l,G,col),8,True,4)
   box(xx,-.006,.192,r*.94,.023,.134,[T,DP,O][k])
   for u in range(3):box(xx,-.02,.151+.04*u,r*.84,.008,.009,[Y,G,I][(k+u)%3],.002)
 disc(.023,-.176,.12,.084,.021,G,14)
 rod((.023,-.176,.14),(.023,-.176,.505),.012,G)
 lathe((.023,-.176,.205),[(0,0),(.102,0),(.105,.011),(.062,.122),(.039,.164),(.062,.221),(.058,.235),(.016,.266),(0,.27)],lambda i,j:G if j==5 else C if j>7 else stripe(i,T,Y if i%4==1 else mix(T,BLUE,.35)),16)
 hoop(.023,-.176,.37,.041,.009,G,16)
 ball(.023,-.176,.503,.019,G,7,4)
 for j in range(4):
  z=.22+.028*j
  hoop(.023,-.176,z,.103-.009*j,.003,G,10,N=3)
def stadium():
 pedestal()
 lathe((0,0,.12),[(0,0),(.398,0),(.406,.014),(.406,.128),(.402,.14),(.38,.14),(.368,.123),(.288,.049),(.27,.042),(0,.042)],lambda i,j:(I if (i//2)%5 else C) if j==7 else G if j==4 else TAN if j in (2,5,8) else LEAF2 if j==9 else C,40,(1,.83,1))
 for j in range(14):
  t=tau*j/14
  def pt(u,z,k=1):return ((.408*cos(t)-u*sin(t))*k,(.408*sin(t)+u*cos(t))*.83*k,z)
  rod(pt(-.072,.13),pt(-.072,.248),.009,G,6)
  # inset round-headed doorway
  v=[pt(-.044,.135),pt(.044,.135)]+[pt(.044*cos(k*pi/8),.192+.044*sin(k*pi/8)) for k in range(9)]
  add(v,[tuple(range(len(v)))],I,False)
  tube(v[2:]+[v[0]],.007,G,4)
 for z,r in [(.265,.398),(.225,.341),(.208,.322)]:
  tube([(r*cos(t*tau/32),r*.83*sin(t*tau/32),z) for t in range(32)],.006,G if z>.25 else I,5,True)
 disc(0,0,.162,.094,.065,I,18);disc(0,0,.227,.102,.017,G,18)
 lathe((0,0,.244),[(0,0),(.072,0),(.07,.022),(.03,.04),(.02,.07),(.028,.088),(.022,.1),(.06,.12),(.09,.155),(.1,.205),(.104,.236),(.11,.244),(.1,.252),(0,.262)],G,24)
 for s in [-1,1]:
  tube([(s*x,0,z) for x,z in [(.1,.462),(.128,.49),(.158,.488),(.172,.462),(.164,.43),(.135,.402),(.1,.385),(.068,.372)]],.012,G,6)
  tube([(s*.217,-.055,.165),(s*.171,-.055,.165),(s*.171,.055,.165),(s*.217,.055,.165)],.004,C,4)
 lathe((0,0,.502),[(0,0),(.05,0),(.03,.016),(0,.018)],G,14);ball(0,0,.532,.022,G)
def quest_trail():
 pedestal()
 def h(x,y):return .142+.185*max(0,1-(x*x+y*y)/.212)**.55+.11*y
 lathe((0,0,0),[(0,.122),(.447,.122),(.454,.14),(.43,.203),(.35,.261),(.25,.297),(.14,.318),(0,.326)],lambda i,j:LEAF if j<3 else mix(LEAF,LEAF2,.35) if j<5 else mix(LEAF,LEAF2,.7),32)
 # wind up the mound
 def z(x,y):
  r=hypot(x,y);P=[(0,.326),(.14,.318),(.25,.297),(.35,.261),(.43,.203),(.454,.14)]
  for (a,b),(c,d) in zip(P,P[1:]):
   if r<=c:return b+(d-b)*(r-a)/(c-a)
  return .137
 v=[];f=[]
 for i in range(41):
  y=-.435+i*.0205;x=.109*sin((y+.435)*14.7)
  for j in range(7):
   X=x+.021*(j-3);v.append((X,y,z(X,y)+.009))
   if i and j:
    k=i*7+j;f.append((k-8,k-7,k,k-1))
 add(v,f,[[C,TAN,PEACH,C][(q[0]//7//2*3+q[0]%7//2)%4] for q in f])
 for j in [0,6]:tube(v[j::7],.006,G,5)
 for i in range(2,40,2):tube(v[i*7:i*7+7],.0016,G,3)
 for i,(x,y) in enumerate([(.205,-.306),(-.188,-.195),(.123,-.075),(-.18,.056),(.234,.155),(-.105,.29)]):
  u=z(x,y)
  lathe((x,y,u-.012),[(0,0),(.029,0),(.029,.024),(.013,.03),(.014,.083),(.033,.092),(0,.092)],lambda i,j:G if j>4 else C,7)
  group('lantern_'+str(i+1),'emissive_lantern');lathe((x,y,u+.079),[(0,0),(.024,0),(.032,.052),(0,.052)],Y,6);group()
  lathe((x,y,u+.13),[(0,0),(.044,0),(.043,.008),(.01,.036),(0,.042)],I,8)
  ball(x,y,u+.173,.011,G,6,4)
  for k in range(3):rod((x+.025*cos(k*tau/3),y+.025*sin(k*tau/3),u+.076),(x+.031*cos(k*tau/3),y+.031*sin(k*tau/3),u+.135),.003,G,4)
 rod((-.267,-.238,.229),(-.267,-.238,.444),.013,G)
 for i in range(2):box(-.267+(-1)**i*.022,-.255,.362+i*.054,.148,.029,.043,O,.009)
 for x,y in [(.31,-.145),(-.32,.16),(-.3,-.1),(.123,.317)]:
  for j in range(3):ball(x+j*.024,y,z(x+j*.024,y),.032,LEAF2 if j!=1 else C,6,4)
