import json, math, os, numpy as np
from PIL import Image, ImageDraw

W,H,PX,PY = 112,96,48,88
OUT=(27,18,16)
YY,XX = np.mgrid[0:H,0:W]
def hx(s): return tuple(int(s[i:i+2],16) for i in (1,3,5))
def mul(c,f): return tuple(max(0,min(255,int(v*f))) for v in c)
SKINS=[("#764b3d","#bd8060","#e3b18b"),("#694534","#a86e50","#d29a73"),("#875b46","#cb9370","#edc39d"),("#594036","#986248","#c98d69"),("#79513f","#b98260","#dfaa81"),("#6d4c3f","#b57a5b","#dba27b")]
STEEL=((84,90,98),(158,166,170),(232,236,228))
WOOD=((66,42,26),(112,74,42),(154,108,62))
LEATHER=((62,40,28),(108,72,45),(150,106,66))
BLOOD=((74,13,13),(140,22,22),(196,42,34))

# ---------- primitives ----------
def capsule(a,b,r0,r1):
    ax,ay=a; bx,by=b; dx,dy=bx-ax,by-ay; L=dx*dx+dy*dy or 1e-6
    t=np.clip(((XX-ax)*dx+(YY-ay)*dy)/L,0,1)
    return (XX-ax-t*dx)**2+(YY-ay-t*dy)**2 <= (r0+(r1-r0)*t)**2
def poly(pts):
    im=Image.new('1',(W,H)); ImageDraw.Draw(im).polygon([(round(x),round(y)) for x,y in pts],fill=1); return np.array(im,bool)
def line(pts,w=1):
    im=Image.new('1',(W,H)); ImageDraw.Draw(im).line([(round(x),round(y)) for x,y in pts],fill=1,width=w); return np.array(im,bool)
def ell(c,rx,ry): return ((XX-c[0])/rx)**2+((YY-c[1])/ry)**2<=1.0
def shift(m,dx,dy):
    o=np.zeros_like(m)
    o[max(dy,0):H+min(dy,0), max(dx,0):W+min(dx,0)] = m[max(-dy,0):H+min(-dy,0), max(-dx,0):W+min(-dx,0)]
    return o

class Canvas:
    def __init__(s): s.c=np.zeros((H,W,4),np.uint8)
    def fill(s,m,col): s.c[m]=(*col,255)
    def part(s,m,ramp,outline=True,shade=True,rim=1):
        if not m.any(): return
        if outline:
            d=shift(m,1,0)|shift(m,-1,0)|shift(m,0,1)|shift(m,0,-1)
            s.fill(d&~m,OUT)
        s.fill(m,ramp[1])
        if shade:
            dark=m&(~shift(m,rim,0)|~shift(m,0,-1))     # back / under edge
            light=m&(~shift(m,-1,0)|~shift(m,0,1))&~dark  # front / top edge
            s.fill(dark,ramp[0]); s.fill(light,ramp[2])
    def img(s): return Image.fromarray(s.c,'RGBA')

# ---------- skeleton ----------
def ik(root,end,l1,l2,bend):
    dx,dy=end[0]-root[0],end[1]-root[1]; d=math.hypot(dx,dy) or 1e-6
    d2=min(d,l1+l2-0.01); ux,uy=dx/d,dy/d; end=(root[0]+ux*d2,root[1]+uy*d2)
    a=(l1*l1-l2*l2+d2*d2)/(2*d2); h=math.sqrt(max(0,l1*l1-a*a))
    return (root[0]+ux*a-uy*h*bend, root[1]+uy*a+ux*h*bend), end
def vec(a,l): return (math.cos(math.radians(a))*l, math.sin(math.radians(a))*l)
def add(p,q): return (p[0]+q[0],p[1]+q[1])

# pose: hip(x,y) lean head front-foot back-foot weapon-hand off-hand(rel. shoulder) weapon-angle off-angle rot
def P(hx_=0,hy=-23,lean=10,hd=0,ff=(9,0),bf=(-9,0),wh=(5,9),oh=(10,5),wa=-20,oa=-30,rot=0,draw=0.0,dy=0):
    return dict(hip=(hx_,hy),lean=lean,hd=hd,ff=ff,bf=bf,wh=wh,oh=oh,wa=wa,oa=oa,rot=rot,draw=draw,dy=dy)
def lerp(a,b,t):
    if isinstance(a,tuple): return tuple(lerp(x,y,t) for x,y in zip(a,b))
    return a+(b-a)*t

def joints(p,build):
    hipx,hipy=p['hip']; hip=(PX+hipx,PY+hipy)
    up=vec(-90+p['lean'],15); neck=add(hip,up)
    sh=add(hip,(up[0]*0.86,up[1]*0.86))
    head=add(neck,vec(-90+p['lean']*0.5+p['hd'],6))
    j=dict(hip=hip,neck=neck,sh=sh,head=head)
    for k,foot,off in (('f',p['ff'],2),('b',p['bf'],-2)):
        h=(hip[0]+off,hip[1]); ft=(PX+foot[0],PY+foot[1]-1)
        knee,ft=ik(h,ft,12.5,12.5,-1); j[k+'hipj']=h; j[k+'knee']=knee; j[k+'foot']=ft
    for k,hand,off in (('w',p['wh'],-2),('o',p['oh'],3)):
        s=(sh[0]+off,sh[1]); elbow,hd=ik(s,add(s,hand),8.5,8.5,1); j[k+'sh']=s; j[k+'el']=elbow; j[k+'hand']=hd
    ang=dict(wa=p['wa'],oa=p['oa'],lean=p['lean'])
    if p['rot'] or p['dy']:
        c=(PX-4,PY-3); r=math.radians(p['rot']); cs,sn=math.cos(r),math.sin(r)
        for k,(x,y) in list(j.items()):
            x-=c[0]; y-=c[1]; j[k]=(c[0]+x*cs-y*sn, min(PY-2, c[1]+x*sn+y*cs+p['dy']))
        for k in ang: ang[k]+=p['rot']
    if abs(p['rot'])>30:
        low=max(v[1] for v in j.values())
        k_=min(1.0,(abs(p['rot'])-30)/55)
        for k,(x,y) in list(j.items()): j[k]=(x, y+((PY-4)-low)*k_)
    j.update(ang); return j

# ---------- equipment ----------
def blade(cv,hand,a,length,w,curve=0,guard=True):
    u=vec(a,1); n=(-u[1],u[0])
    if guard: cv.part(capsule(add(hand,(n[0]*2.2,n[1]*2.2)),add(hand,(-n[0]*2.2,-n[1]*2.2)),.7,.7),LEATHER)
    pts=[hand]
    for i in range(1,6):
        t=i/5; bend=curve*max(0,t-.45)**1.3*9
        pts.append((hand[0]+u[0]*length*t+n[0]*bend*-1, hand[1]+u[1]*length*t+n[1]*bend*-1))
    m=np.zeros((H,W),bool)
    for i in range(5):
        r0=w*(1 if i<4 else .9); r1=w if i<3 else w*(.8 if i==3 else .15)
        m|=capsule(pts[i],pts[i+1],r0,r1)
    cv.part(m,STEEL)
    cv.fill(line(pts[1:4])&m,STEEL[2])
def pole(cv,hand,a,head,col):
    u=vec(a,1); n=(-u[1],u[0])
    butt=add(hand,(-u[0]*13,-u[1]*13)); tip=add(hand,(u[0]*21,u[1]*21))
    cv.part(capsule(butt,tip,.8,.8),WOOD)
    def at(d,s=0): return (tip[0]+u[0]*d+n[0]*s, tip[1]+u[1]*d+n[1]*s)
    if head=='spear': cv.part(poly([at(0,-2),at(8),at(0,2),at(-1)]),STEEL)
    elif head=='trident':
        cv.part(capsule(at(0,-4),at(0,4),.8,.8),col)
        for s in (-4,0,4): cv.part(capsule(at(0,s),at(6 if s==0 else 5,s),.8,.5),STEEL,shade=False); cv.fill(line([at(1,s),at(5,s)]),STEEL[2])
    else:
        cv.part(capsule(at(-1,-4),at(-1,4),.8,.8),col); cv.part(poly([at(0,-3.4),at(9),at(0,3.4)]),STEEL)
def axe(cv,hand,a):
    u=vec(a,1); n=(-u[1],u[0])
    def at(d,s=0): return (hand[0]+u[0]*d+n[0]*s, hand[1]+u[1]*d+n[1]*s)
    cv.part(capsule(at(-4),at(17),1,1),WOOD)
    cv.part(poly([at(11,0),at(9,7),at(14,9),at(19,7),at(16,0)]),STEEL); cv.fill(line([at(9,7),at(14,9),at(19,7)]),STEEL[2])
def scissor(cv,el,hand,a,metal):
    u=vec(a,1); n=(-u[1],u[0])
    def at(d,s=0): return (hand[0]+u[0]*d+n[0]*s, hand[1]+u[1]*d+n[1]*s)
    cv.part(capsule(el,at(3),2.4,2.8),metal)
    cv.part(capsule(at(3),at(6),.9,.9),STEEL)
    m=ell(at(8),5.5,5.5)&~ell(at(11),4.6,4.6); cv.part(m,STEEL)
def bow(cv,hand,pull,draw):
    x,y=hand
    pts=[(x-3,y-14),(x+1,y-12),(x+3,y-6),(x+1,y),(x+3,y+6),(x+1,y+12),(x-3,y+14)]
    cv.part(line(pts,2),WOOD,shade=False)
    if draw>.05:
        cv.fill(line([pts[0],pull,pts[-1]]),(214,204,170))
        cv.part(capsule(pull,(x+7,y),.5,.5),WOOD,shade=False); cv.part(poly([(x+7,y-2),(x+11,y),(x+7,y+2)]),STEEL)
    else: cv.fill(line([pts[0],pts[-1]]),(214,204,170))
def crossbow(cv,hand,a,draw,metal):
    u=vec(a,1); n=(-u[1],u[0])
    def at(d,s=0): return (hand[0]+u[0]*d+n[0]*s, hand[1]+u[1]*d+n[1]*s)
    cv.part(capsule(at(-6),at(11),1.6,1.2),WOOD)
    cv.part(line([at(6,-8),at(10,-4),at(11,0),at(10,4),at(6,8)],2),metal,shade=False)
    cv.fill(line([at(6,-8),at(1 if draw>.5 else 6,0),at(6,8)]),(214,204,170))
    if draw>.5: cv.part(capsule(at(1),at(13),.5,.5),STEEL,shade=False)
def shield(cv,kind,c,tilt,cloth,metal):
    x,y=c; a=math.radians(tilt)
    def R(pts): return [(x+px*math.cos(a)-py*math.sin(a), y+px*math.sin(a)+py*math.cos(a)) for px,py in pts]
    if kind=='scutum':
        cv.part(poly(R([(-5,-15),(0,-16),(5,-14),(6,0),(5,14),(0,16),(-5,15),(-4,0)])),cloth)
        cv.fill(line(R([(-4,-14),(4,-13),(5,0),(4,13),(-4,14)])),metal[1])
        cv.fill(line(R([(1,-10),(2,10)])),metal[1]); cv.part(ell(R([(1.5,0)])[0],2.2,2.8),metal)
        for s in (-7,7): cv.fill(line(R([(-2,s),(0,s-2),(3,s)])),metal[2])
    elif kind=='parmula':
        cv.part(poly(R([(-4,-7),(3,-8),(5,0),(3,8),(-4,7),(-3,0)])),cloth)
        cv.fill(line(R([(-3,-6),(3,-6),(4,0),(3,6),(-3,6)])),metal[1]); cv.part(ell(R([(0.5,0)])[0],1.8,1.8),metal)
    elif kind in('round','hoplon'):
        rx,ry=(5,8.5) if kind=='round' else (7,12)
        cv.part(ell(c,rx,ry),metal); cv.part(ell(c,rx-1.6,ry-1.8),cloth,outline=False)
        if kind=='round': cv.part(ell(c,1.8,2.2),metal)
        else:
            cv.fill(line([(x-3,y+6),(x+.5,y-6),(x+4,y+6)],2),metal[2])
def net(cv,c,spread,col):
    x,y=c; ex=7+spread*9; ey=14-spread*3
    pts=[(x-1,y),(x+ex,y+3),(x+ex*.8,y+ey+5),(x-ex*.5,y+ey+3)]
    m=poly(pts); lattice=m&(((XX+YY)%4==0)|((XX-YY)%4==0))
    cv.fill(shift(lattice,0,1)&~lattice,OUT); cv.fill(lattice,(190,176,136)); cv.fill(line(pts+[pts[0]])&m,(150,134,98))
    for p in pts[1:]: cv.part(ell(p,1.3,1.3),STEEL,shade=False)
def lasso(cv,hand,spread):
    x,y=hand; c=(x+2+spread*14,y+4-spread*10)
    r=ell(c,5+spread*3,4+spread*2)&~ell(c,3.6+spread*3,2.6+spread*2)
    cv.fill(shift(r,0,1),OUT); cv.fill(r,(196,166,112)); cv.fill(line([hand,(c[0]-3,c[1])]),(196,166,112))

# ---------- body ----------
def draw_fighter(k,p,seed=0):
    cv=Canvas(); j=joints(p,k['build'])
    cloth=(hx(k['shade']),hx(k['cloth']),hx(k['light'])); metal=(hx(k['metalShade']),hx(k['metal']),hx(k['metalLight']))
    skin=tuple(hx(c) for c in SKINS[k.get('skin',seed)%6]); far=tuple(mul(c,.68) for c in skin)
    fm=tuple(mul(c,.68) for c in metal); hair=k.get('hair',((38,24,18),(70,44,28),(112,74,44)))
    b={'heavy':1.0,'lean':-0.45,'stocky':.6,'athletic':0.1}.get(k['build'],.1)
    cid=k['id']; armor=k['armor']; weapon=k['weapon']; sh=k['shield']
    def leg(s,sk,mt,greave):
        h,kn,ft=j[s+'hipj'],j[s+'knee'],j[s+'foot']
        thigh=capsule(h,kn,3.1+b*.6,2.0+b*.3); shin=capsule(kn,ft,2.1+b*.3,1.3)
        cv.part(thigh|shin,sk)
        cv.fill(shin&capsule(add(kn,((ft[0]-kn[0])*.3-1,(ft[1]-kn[1])*.3)),add(kn,((ft[0]-kn[0])*.3-1,(ft[1]-kn[1])*.3)),1.2,1.2),sk[2])
        if greave: cv.part(capsule(add(kn,(0,0)),add(kn,((ft[0]-kn[0])*.85,(ft[1]-kn[1])*.85)),2.6+b*.3,1.8),mt); cv.fill(ell(kn,1.2,1.2),mt[2])
        fd=vec(p['rot'],1)
        cv.part(capsule(add(ft,(-fd[0],-fd[1])),add(ft,(fd[0]*3.5,fd[1]*3.5)),1.4,1.2),LEATHER)
        for t in (.72,.86): cv.fill(shin&capsule(lerp(kn,ft,t),lerp(kn,ft,t),1.9,1.9)&((YY+XX)%2==0),LEATHER[1]) if not greave else None
    def arm(s,sk,mt,manica):
        a,el,hd=j[s+'sh'],j[s+'el'],j[s+'hand']
        up=capsule(a,el,2.7+b*.6,1.9+b*.2); lo=capsule(el,hd,2.0+b*.2,1.3)
        cv.part(up,sk); cv.part(lo,sk)
        if manica=='bands':
            for seg,r in ((( a,el),2.9+b*.5),((el,hd),2.2+b*.3)):
                m=capsule(seg[0],seg[1],r,r-.6); cv.part(m,mt)
                for t in (.25,.55,.85): q=lerp(seg[0],seg[1],t); cv.fill(m&ell(q,1.1,1.1),mt[0])
        elif manica=='wrap': cv.part(lo,((120,104,80),(176,160,128),(214,200,166)))
        elif manica=='bracer': cv.part(capsule(lerp(el,hd,.35),lerp(el,hd,.95),2.1,1.6),mt)
        elif manica=='cestus': cv.part(capsule(lerp(el,hd,.3),hd,2.0,1.8),LEATHER); cv.part(ell(hd,2.8,2.8),metal)
        cv.part(ell(hd,1.7,1.7),sk if manica!='cestus' else metal,outline=True)
    greaves={'crest':(True,False),'high':(True,True),'attic':(True,True),'open':(False,False),'closed':(True,False),'kabuto':(True,True)}.get(k['helmet'],(False,False))
    if cid=='spartan': greaves=(True,True)
    manica={'murmillo':'bands','secutor':'bands','thraex':'bands','hoplomachus':'wrap','provocator':'bracer','retiarius':'bands','dimachaerus':'wrap','bestiarius':'wrap','laquearius':'bracer','scissor':'bracer','samurai':'bands','norse_raider':'bracer','sagittarius':'bracer','ballistarius':'bracer','pugilist':'cestus','spartan':'bracer'}[cid]
    hip,neck,shp=j['hip'],j['neck'],j['sh']
    up=((neck[0]-hip[0])/15,(neck[1]-hip[1])/15); n=(-up[1],up[0])   # n: forward
    def T(d,s): return (hip[0]+up[0]*d+n[0]*s, hip[1]+up[1]*d+n[1]*s)
    # cape behind everything
    if cid in('spartan','norse_raider'):
        col=BLOOD if cid=='spartan' else ((48,40,34),(84,70,56),(120,104,84))
        sway=p['ff'][0]*.15+p['lean']*.25
        cv.part(poly([T(14,0),T(13,-5),(hip[0]-9-sway,hip[1]+6-sway*.4),(hip[0]-6-sway,hip[1]+13),(hip[0]-2,hip[1]+8),T(6,-2)]),col)
    # far arm + off weapon
    arm('o',far,fm,'bracer' if manica=='cestus' else None)
    if manica=='cestus': arm('o',far,fm,'cestus')
    if weapon=='twin-blades' and p['rot']<=45: blade(cv,j['ohand'],j['oa'],13,1.3,curve=.3)
    leg('b',far,fm,greaves[1])
    # torso
    torso=poly([T(-1,-3.6-b),T(5,-3.4-b*.6),T(11,-5.6-b),T(15,-3),T(15,2),T(11,5+b),T(6,3.5+b*.7),T(-1,3+b)])
    cv.part(torso,skin,rim=2)
    if armor in('none','mesh','hide','segment'):
        for d,s0,s1 in ((10,1,4),(6,1,2),(3,0,2)): cv.fill(line([T(d,s0),T(d,s1)])&torso,skin[0])
        cv.fill(line([T(12,1),T(12,3)])&torso,skin[2])
    if armor=='scale':
        m=torso&poly([T(0,-9),T(13,-9),T(13,9),T(0,9)]); cv.part(m,metal); cv.fill(m&((XX+2*(YY//2))%3==0)&(YY%2==0),metal[0])
    elif armor=='mail':
        m=torso&poly([T(-1,-9),T(14,-9),T(14,9),T(-1,9)]); cv.part(m,STEEL); cv.fill(m&((XX+YY)%2==0),STEEL[0])
    elif armor=='plate':
        m=torso&poly([T(5,-9),T(14,-9),T(14,9),T(5,9)]); cv.part(m,metal); cv.fill(line([T(12,2),T(7,3)])&m,metal[2])
    elif armor=='leather':
        m=torso&poly([T(1,-9),T(13,-1),T(13,9),T(1,9)]) if cid in('dimachaerus','laquearius') else torso&poly([T(1,-9),T(13,-9),T(13,9),T(1,9)])
        cv.part(m,cloth); cv.fill(line([T(13,-4),T(2,3)],2)&torso,LEATHER[1])
    elif armor=='lamellar':
        m=torso&poly([T(-1,-9),T(14,-9),T(14,9),T(-1,9)]); cv.part(m,cloth)
        for d in (3,6,9,12): cv.fill(line([T(d,-7),T(d,7)])&m,metal[1])
    elif armor=='hide':
        m=torso&poly([T(2,-9),T(16,-9),T(16,0),T(2,3)]); cv.part(m,LEATHER); cv.fill(m&((XX*3+YY*5)%11==0),(196,156,96))
    elif armor=='segment' or armor=='none' or armor=='mesh':
        cv.fill(line([T(13,-4),T(3,3)],2)&torso,LEATHER[1])
    # skirt + belt
    sw=(p['ff'][0]+p['bf'][0])*.12
    skirt=poly([T(2,-3.8-b),T(2,3.6+b),(hip[0]+6+b+sw,hip[1]+7),(hip[0]+1+sw,hip[1]+6),(hip[0]-6-b+sw,hip[1]+7.5)])
    cv.part(skirt,cloth)
    for s in (-3,0,3): cv.fill(line([T(1,s),(hip[0]+s*1.5+sw,hip[1]+6)])&skirt,cloth[0])
    if cid=='samurai':
        cv.fill(skirt&((YY%3)==0),metal[1])
    cv.part(capsule(T(2.5,-3.6-b),T(2.5,3.4+b),1.4,1.4),LEATHER if armor!='segment' else metal); cv.fill(ell(T(2.5,2),1.1,1.1),metal[2])
    leg('f',skin,metal,greaves[0])
    # net / shield carried by the far arm
    dead=p['rot']>45
    if dead and sh not in('none','net','lasso'):
        rx={'scutum':13,'parmula':7,'round':8,'hoplon':10}[sh]
        cv.part(ell((PX-24,PY-3),rx,3.2),metal); cv.part(ell((PX-24,PY-3.4),rx-2,1.8),cloth,outline=False); cv.part(ell((PX-24,PY-3.6),1.8,1.2),metal)
    elif sh=='net': net(cv,j['ohand'],p['draw'],metal)
    elif sh=='lasso': lasso(cv,j['ohand'],p['draw'])
    elif sh!='none':
        c=add(j['ohand'],(2,4 if sh=='scutum' else 1)); c=(c[0],min(c[1],PY-{'scutum':17,'parmula':9,'round':10,'hoplon':13}[sh])); shield(cv,sh,c,p['lean']*.4+p['rot'],cloth,metal)
    # head
    hdx,hdy=j['head']; a=math.radians(p['lean']*.4+p['hd']+p['rot'])
    def Hh(x,y): return (hdx+x*math.cos(a)-y*math.sin(a), hdy+x*math.sin(a)+y*math.cos(a))
    cv.part(capsule(neck,(hdx,hdy+2),2.0+b*.4,2.0),skin)
    face=ell(Hh(0,0),3.9,4.6)|poly([Hh(0,0),Hh(4.6,1),Hh(3.4,4.6),Hh(0,4.6)])
    cv.part(face,skin)
    cv.fill(line([Hh(2,-1),Hh(3,-1)]),OUT); cv.fill(line([Hh(2.5,3),Hh(3.5,3)]),skin[0])
    h=k['helmet']
    def HP(pts): return poly([Hh(*q) for q in pts])
    def HL(pts,w=1): return line([Hh(*q) for q in pts],w)
    def visor():
        for x,y in ((1,-1),(3,-1),(2,1),(1,2),(3,2)): cv.fill(ell(Hh(x,y),.6,.6),OUT)
    if h=='none':
        m=HP([(-4.6,3),(-5,-2),(-2,-5.5),(2,-5.5),(4.4,-3),(1,-2.5),(-1.5,0),(-2,3)])
        cv.part(m,hair)
        if cid=='retiarius': cv.fill(HL([(-4,-3),(4,-3)]),metal[2])
        if cid=='dimachaerus': cv.part(HP([(-4,-2),(-9,2),(-8,7),(-5,3),(-3,2)]),hair)
        if cid=='sagittarius': cv.part(HP([(-5,-2),(-3,-6),(3,-6),(5,-3),(-4,-1),(-7,4)]),cloth)
    elif h=='hood':
        cv.part(HP([(-5,5),(-6,-2),(-3,-6),(2,-6.5),(5,-3),(3,-2.5),(0,-3),(-1,3),(1,6)]),cloth)
    elif h=='crest':
        if cid=='spartan':
            cv.part(HP([(-5,6),(-5,-3),(-2,-6),(3,-5.5),(5,-2),(5,6),(3,6),(2.5,1),(1,1),(1,6)]),metal)
            cv.fill(HL([(1,-1),(4,-1)],2),OUT); cv.fill(HL([(4,-1),(4,5)]),OUT)
            cv.part(HP([(-8,4),(-8,-6),(-4,-10),(2,-11),(6,-8),(5,-6),(0,-7),(-4,-5),(-5,2)]),BLOOD)
        else:
            cv.part(HP([(-5,5),(-5,-3),(-2,-6),(2,-6),(5,-3),(5,4),(2,5),(-1,2)]),metal); visor()
            cv.part(HP([(-7,-2),(7,-3),(7,-1.5),(-7,0)]),metal)
            cv.part(HP([(-5,-6),(-3,-11),(2,-12),(5,-9),(4,-6),(1,-8),(-2,-8)]),cloth)
    elif h=='closed':
        cv.part(ell(Hh(.3,-.3),5,5.8)|HP([(-4,0),(4,0),(3.5,5.5),(-3,5.5)]),metal)
        if cid=='secutor': cv.part(HP([(-5,-2),(-2,-7.5),(2,-7),(1,-5.5),(-2,-5.5)]),metal); cv.fill(ell(Hh(1.8,-.5),.8,.8),OUT); cv.fill(ell(Hh(4,-.5),.8,.8),OUT)
        elif cid=='scissor': cv.part(HP([(-1,-6),(1,-10),(3,-6)]),STEEL); visor(); cv.fill(HL([(-4,-3),(5,-3)]),metal[2])
        else: visor(); cv.part(HP([(-6,1),(-3,0),(-3,6),(-7,4)]),metal); cv.part(HP([(-1,-6),(-3,-11),(0,-9)]),BLOOD)
    elif h=='high':
        cv.part(HP([(-5,4),(-5,-3),(-2,-6),(2,-6),(5,-3),(5,4),(1,4)]),metal); visor()
        cv.part(HP([(-7,-2),(7,-2),(7,-.6),(-7,-.4)]),metal)
        cv.part(HP([(-5,-5),(-2,-11),(4,-12),(8,-9),(6,-7),(4,-9),(1,-8),(1,-6)]),metal)
        cv.fill(ell(Hh(6,-8.5),.7,.7),OUT); cv.part(HP([(-5,-5),(-9,-3),(-8,0),(-6,-2)]),cloth)
    elif h=='attic':
        cv.part(HP([(-5,4),(-5,-3),(-2,-6.5),(3,-5.5),(5,-2.5),(2,-2.5),(0,0),(0,4)]),metal)
        cv.fill(HL([(-2,-4),(4,-3)]),metal[2])
        cv.part(HP([(-1,-7),(-4,-12),(-10,-9),(-11,-3),(-8,-6),(-4,-7)]),((150,140,120),(214,204,176),(244,236,210)))
    elif h=='open':
        cv.part(HP([(-5,2),(-5,-3),(-2,-6),(2,-6),(5,-2),(-1,-2),(-2,3)]),metal if cid=='bestiarius' else LEATHER)
        if cid=='bestiarius': cv.part(HP([(-4,-5),(-5,-8),(-2,-6)]),LEATHER); cv.part(HP([(1,-6),(2,-9),(3,-5)]),LEATHER)
        if cid=='pugilist': cv.part(HP([(0,2),(5,2),(3.5,6),(0,5)]),hair)
    elif h=='nasal':
        cv.part(HP([(-5,0),(-4,-4),(0,-8),(4,-5),(5,-1.5),(-5,0)]),STEEL); cv.part(HL([(3.6,-2),(4.2,2)],2),STEEL,shade=False)
        cv.part(HP([(-4,0),(-2,0),(0,3),(5,2.5),(4,7),(1,10),(-2,6)]) if cid=='norse_raider' else HP([(-5,0),(-2,0),(-2,4),(-5,4)]),((110,58,24),(164,92,36),(206,134,60)) if cid=='norse_raider' else LEATHER)
    elif h=='kabuto':
        cv.part(HP([(-7,3),(-5,-3),(-2,-6),(3,-6),(5,-2),(-1,-2),(-2,3)]),cloth)
        cv.fill(HL([(-6,1),(-3,-1)]),metal[1]); cv.fill(HL([(-6,3),(-2,1)]),metal[1])
        cv.part(HL([(1,-5),(-3,-11),(-6,-11)],2),metal,shade=False); cv.part(HL([(3,-5),(7,-10),(9,-10)],2),metal,shade=False)
        cv.part(HP([(1,2),(5,1.5),(3.5,5),(1,5)]),cloth)
    # shoulder guard of the trident fighter
    if cid=='retiarius': cv.part(poly([T(11,-4),T(20,-3),T(19,0),T(12,3)]),metal)
    # near arm + weapon
    wh,el,wa=j['whand'],j['wel'],j['wa']
    def weap():
        if weapon=='gladius': blade(cv,wh,wa,14,1.6)
        elif weapon=='sica': blade(cv,wh,wa,14,1.4,curve=1.0 if cid=='thraex' else .7)
        elif weapon=='twin-blades': blade(cv,wh,wa,13,1.3,curve=.3)
        elif weapon=='katana': blade(cv,wh,wa,20,1.0,curve=.25)
        elif weapon=='spear': pole(cv,wh,wa,'spear',metal)
        elif weapon=='trident': pole(cv,wh,wa,'trident',metal)
        elif weapon=='venabulum': pole(cv,wh,wa,'boar',metal)
        elif weapon=='axe': axe(cv,wh,wa)
    if dead:
        g=(PX+27,PY-2)
        if weapon in('spear','trident','venabulum'): pole(cv,(PX+2,PY-2),0,{'venabulum':'boar'}.get(weapon,weapon),metal)
        elif weapon=='axe': axe(cv,g,0)
        elif weapon not in('cestus','scissor','composite-bow','cranequin'): blade(cv,g,0,20 if weapon=='katana' else 14,1.2)
        elif weapon=='cranequin': crossbow(cv,g,0,0,metal)
    else: weap()
    if weapon=='composite-bow' and not dead: bow(cv,j['ohand'],wh,p['draw'])
    if weapon=='cranequin' and not dead: crossbow(cv,j['ohand'],j['oa'],p['draw'],metal)
    arm('w',skin,metal,manica)
    if weapon=='scissor': scissor(cv,el,wh,wa,metal)
    if manica in('bands',) : cv.part(ell(add(j['wsh'],(0,0)),3.2+b*.4,3.2),metal)
    return cv.img(), j
