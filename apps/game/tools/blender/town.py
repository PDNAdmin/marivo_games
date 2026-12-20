def bud(x,y,z,c=P):
 ball(x,y,z,.03,LEAF,6,4,(1.25,1,.87))
 for i in range(4):
  t=i*pi/2;ball(x+.012*cos(t),y+.012*sin(t),z+.018,.011,c,5,3)
 ball(x,y,z+.026,.009,Y,5,3)
def palm(x,y,h):
 rod((x,y,.12),(x,y,.12+h),.026,TRUNK,7,.016)
 for i in range(7):
  t=tau*i/7
  tube([(x+r*cos(t),y+r*sin(t),.12+h+z) for r,z in [(0,0),(.06,.048),(.116,.042),(.15,-.016)]],[.011,.033,.028,.003],LEAF2 if i%2 else LEAF,5)
 for i in [-1,1]:ball(x+i*.018,y,.12+h-.014,.019,TAN,5,3)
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
def wedding_town():
 # Four stage colours under the paving, in board order from the front, anti-clockwise.
 zone=[mix(P,C,.3),mix(BLUE,C,.3),mix(H,C,.3),mix(O,C,.3)];dark=[mix(P,C,.12),mix(BLUE,C,.12),mix(H,C,.12),mix(O,C,.12)]
 def floor(t,c):
  i=int(((t+3*pi/4)%tau)//(pi/2))%4
  return dark[i] if c in (TAN,PEACH) else zone[i]
 pedestal(1.6,floor)
 for i in range(3):disc(0,.11,.12+i*.033,.31-i*.032,.035,TAN if i!=1 else G,28)
 group('glow_ring','emissive_ring',(0,.17,.426));hoop(0,.17,.426,.252,.026,G,36,True,8);group()
 hoop(0,.175,.426,.288,.009,G,32,True,5)
 for i,t in enumerate([.39,.8,1.87,2.07,2.26,2.45,2.64,3.28]):
  bud(.266*cos(t),.14,.426+.266*sin(t),P if i%2 else O)
 peg.id=1
 for p in [(-.064,.078,.22,T),(.062,.078,.22,I),(-.44,-.29,.12,Y),(-.58,-.18,.12,H),(.48,.18,.12,R),(.53,.035,.12,P)]:peg(*p)
 for i,(x,y,c) in enumerate([(-.52,-.2,T),(.54,.14,R)]):
  group('umbrella_'+str(i+1),'woven',(x,y,.12))
  rod((x,y,.12),(x,y,.47),.009,G);canopy(x,y,.46,.165,c,C)
  group();disc(x,y,.245,.086,.016,C);rod((x,y,.12),(x,y,.25),.014,G)
 x=.414;y=-.335
 for i in range(3):
  r=.144-.035*i;z=.12+.1*i
  disc(x,y,z,r,.105,P if i%2 else mix(P,C,.25),20);hoop(x,y,z+.092,r,.01,C,18,N=5)
  hoop(x,y,z+.02,r,.006,G,18,N=4)
  for j in range(9):ball(x+r*cos(tau*j/9),y+r*sin(tau*j/9),z+.076,.012,C,5,3)
 bud(x,y,.444)
 box(-.466,.264,.26,.25,.235,.28,TAN,.016)
 lathe((-.466,.264,.39),[(0,0),(.19,0),(.196,.016),(.15,.052),(.1,.086),(.05,.118),(0,.128)],lambda i,j:R if (i+j)%2 else mix(R,RED,.5),14)
 for x in [-.54,-.458,-.376]:
  box(x,.142,.21,.054,.019,.144,T,.009)
  tube([(x+.034*cos(t*pi/8),.129,.266+.034*sin(t*pi/8)) for t in range(9)],.008,G)
 for x,y,h in [(-.4,.48,.445),(.314,.48,.455),(-.676,.055,.284),(-.173,-.493,.235)]:palm(x,y,h)
 for t in [3.73,3.84,4.48,4.6,4.72,4.84,5.95,6.07,.59,.73]:
  bud(.673*cos(t),.673*sin(t),.15,P if t<4.8 else R)
 for s in [-1,1]:
  x=s*.265;rod((x,-.092,.12),(x,-.092,.272),.014,G)
  group('votive_'+('left' if s<0 else 'right'),'emissive_candle');ball(x,-.092,.284,.024,Y,8,5,(1,1,1.38));group()
 for s in [-1,1]:
  disc(s*.264,-.099,.126,.046,.032,G,10)
  disc(s*.264,-.099,.151,.037,.06,C,10)
 for j in range(9):
  t=pi*(1.34+.26*j/8);ball(.636*cos(t),.636*sin(t),.15,.037,LEAF,6,4)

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
