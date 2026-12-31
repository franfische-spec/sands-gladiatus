import json, math, os
from PIL import Image, ImageDraw
from gen import *

K=json.load(open('kits.json'))['kits']
FAM={'gladius':'blade','sica':'blade','katana':'great','twin-blades':'twin','spear':'pole','trident':'pole','venabulum':'pole','axe':'great','scissor':'punch','cestus':'punch','composite-bow':'bow','cranequin':'xbow'}
# per-school stance: foot spread, hip height, lean
ST={'murmillo':(10,-22,12),'secutor':(9,-23,16),'thraex':(11,-20,18),'hoplomachus':(13,-21,8),'provocator':(10,-22,9),'retiarius':(12,-22,8),'dimachaerus':(11,-21,16),'bestiarius':(12,-21,14),'laquearius':(10,-22,12),'scissor':(9,-22,13),'samurai':(13,-21,4),'norse_raider':(10,-23,12),'sagittarius':(10,-23,2),'ballistarius':(10,-22,4),'pugilist':(10,-22,14),'spartan':(12,-21,9)}
HAIR=[((38,24,18),(70,44,28),(112,74,44)),((20,16,18),(40,32,34),(72,60,62)),((120,80,34),(176,128,58),(220,176,96)),((98,40,22),(150,66,32),(196,100,52))]

def school(cid):
    k=dict(K[cid]); k['id']=cid
    i=list(K).index(cid); k['skin']=(i*5+2)%6; k['hair']=HAIR[(i*3)%4]
    return k

def anims(cid):
    sp,hy,ln=ST[cid]; fam=FAM[K[cid]['weapon']]; sh=K[cid]['shield']
    base=dict(hx_=0,hy=hy,lean=ln,ff=(sp,0),bf=(-sp,0))
    wh,wa={'blade':((-2,11),-12),'great':((2,10),-42),'twin':((-1,10),-6),'pole':((-3,9),-7),'punch':((7,3),-10),'bow':((2,4),0),'xbow':((3,8),10)}[fam]
    oh,oa={'twin':((11,6),-45),'punch':((11,0),0),'bow':((13,2),0),'xbow':((11,6),5)}.get(fam,((11,5),-30))
    if fam=='great' and sh=='none': oh=(10,9)
    def G(**o):
        d=dict(base,wh=wh,wa=wa,oh=oh,oa=oa); d.update(o); return P(**d)
    A={}
    g=G()
    A['guardia']=dict(loop=True,keys=[(160,g),(160,G(hy=hy+1,lean=ln+1.5,wh=(wh[0]+1,wh[1]+.5),wa=wa+5,oh=(oh[0],oh[1]+1))),(160,G(hx_=1,hy=hy+.5,wa=wa-3)),(160,g)])
    def run(t):
        c=math.cos(t); s=math.sin(t)
        return G(hy=hy-1-abs(math.sin(t))*2.5,lean=ln+8,ff=(c*13,-max(0,-s)*9),bf=(-c*13,-max(0,s)*9),
                 wh=(wh[0]-c*4,wh[1]-1),oh=(oh[0]+c*1.5-1,oh[1]+abs(s)),wa=wa-c*10)
    A['correr']=dict(loop=True,keys=[(80,run(i*math.pi/4)) for i in range(8)]+[(0,run(0))])
    # attacks: (anticipation, fast strike, contact, follow through, recover)
    def atk(a,b,c,d,dur=(170,60,80,120,150)):
        return dict(loop=False,contact=2,keys=[(dur[0],g),(dur[1],a),(dur[2],b),(dur[3],c),(dur[4],d),(0,g)])
    fwd=dict(ff=(sp+7,0),bf=(-sp,0))
    if fam in('blade','great','twin'):
        big=fam=='great'
        A['tajo']=atk(G(hx_=-4,lean=ln-12,wh=(-6,-9),wa=-140,oh=(oh[0],oh[1]-1),oa=-90),
                      G(hx_=6,hy=hy+2,lean=ln+14,wh=(13,-1),wa=2,oa=-20,**fwd),
                      G(hx_=7,hy=hy+3,lean=ln+20,wh=(11,9),wa=55,oa=10,**fwd),
                      G(hx_=3,lean=ln+10,wh=(7,11),wa=35,ff=(sp+4,0)),
                      dur=(230,110,90,140,190) if big else (170,60,80,110,150))
        A['estocada']=atk(G(hx_=-5,hy=hy+1,lean=ln-6,wh=(-7,4),wa=-4,oh=(12,3)),
                          G(hx_=9,hy=hy+3,lean=ln+16,wh=(16,1),wa=-2,oh=(6,7),ff=(sp+11,0),bf=(-sp,0)),
                          G(hx_=9,hy=hy+3,lean=ln+15,wh=(16,2),wa=2,oh=(6,7),ff=(sp+11,0),bf=(-sp,0)),
                          G(hx_=3,lean=ln+6,wh=(7,8),wa=-10,ff=(sp+4,0)))
    elif fam=='pole':
        A['estocada']=atk(G(hx_=-6,hy=hy+1,lean=ln-8,wh=(-10,3),wa=-4),
                          G(hx_=8,hy=hy+3,lean=ln+15,wh=(13,3),wa=0,ff=(sp+10,0)),
                          G(hx_=9,hy=hy+3,lean=ln+16,wh=(14,3),wa=2,ff=(sp+10,0)),
                          G(hx_=2,lean=ln+5,wh=(3,8),wa=-6,ff=(sp+3,0)))
        A['barrido']=atk(G(hx_=-3,lean=ln-14,wh=(-7,-9),wa=-118),
                         G(hx_=5,hy=hy+2,lean=ln+10,wh=(9,-4),wa=-25,**fwd),
                         G(hx_=6,hy=hy+3,lean=ln+18,wh=(10,8),wa=32,**fwd),
                         G(hx_=2,lean=ln+6,wh=(6,10),wa=18),dur=(220,90,90,140,190))
    elif fam=='punch':
        rear=dict(wh=(-5,1),wa=-10)
        A['directo']=atk(G(hx_=-3,lean=ln-6,**rear),G(hx_=7,hy=hy+2,lean=ln+16,wh=(17,-3),wa=-4,oh=(5,4),**fwd),
                         G(hx_=7,hy=hy+2,lean=ln+16,wh=(16,-2),wa=0,oh=(5,4),**fwd),G(hx_=2,wh=(8,2)),dur=(120,50,60,80,110))
        A['gancho']=atk(G(hx_=-2,hy=hy+4,lean=ln+10,wh=(-3,12),wa=60),G(hx_=6,hy=hy,lean=ln+4,wh=(13,0),wa=-35,**fwd),
                        G(hx_=6,hy=hy-2,lean=ln-4,wh=(10,-11),wa=-70,**fwd),G(hx_=2,wh=(8,-4),wa=-30),dur=(160,60,70,110,130))
    elif fam=='bow':
        nock=G(lean=ln-2,oh=(15,-1),wh=(9,0),draw=.1); full=G(hx_=-2,lean=ln-6,oh=(16,-2),wh=(-4,-2),draw=1)
        A['disparo']=dict(loop=False,contact=3,keys=[(160,g),(260,nock),(200,full),(50,full),(130,G(lean=ln-8,oh=(16,-3),wh=(-8,0),draw=0)),(160,G(oh=(14,3),wh=(-2,6),draw=0)),(0,g)])
        A['golpe_de_arco']=atk(G(hx_=-4,lean=ln-10,oh=(2,-2)),G(hx_=6,lean=ln+15,oh=(16,2),**fwd),G(hx_=6,lean=ln+17,oh=(15,5),**fwd),G(oh=(13,4)))
    else:
        aim=G(hy=hy+2,lean=ln+4,oh=(12,0),oa=-2,wh=(5,3),draw=1)
        A['disparo']=dict(loop=False,contact=3,keys=[(170,g),(240,aim),(180,aim),(50,aim),(100,G(hx_=-3,lean=ln-9,oh=(9,-4),oa=-22,wh=(2,0),draw=0)),(180,G(oh=(11,3),oa=0,draw=0)),(0,g)])
        load=G(hy=hy+4,lean=ln+24,oh=(8,11),oa=75,wh=(10,4),draw=0)
        A['recarga']=dict(loop=False,keys=[(200,g),(260,load),(260,G(hy=hy+2,lean=ln+10,oh=(8,11),oa=75,wh=(9,6),draw=1)),(220,G(draw=1)),(0,g)])
    blk=G(hx_=-4,hy=hy+4,lean=ln-4,oh=(13,-1),wh=(wh[0]-4,wh[1]),wa=wa-25,hd=8,draw=.0)
    if sh in('none','net','lasso'): blk=G(hx_=-4,hy=hy+3,lean=ln-6,wh=(11,-4),wa=-100,oh=(9,-2),oa=-75,hd=8)
    A['bloqueo']=dict(loop=False,contact=1,keys=[(60,g),(90,blk),(120,dict(blk,hip=(blk['hip'][0]-3,blk['hip'][1]+1),lean=blk['lean']-6)),(130,blk),(0,g)])
    A['esquive']=dict(loop=False,keys=[(60,g),(90,G(hy=hy+5,lean=ln-10,hx_=-3)),(110,G(hx_=-12,hy=hy-3,lean=ln-24,hd=-8,ff=(-2,-4),bf=(-sp-11,-2))),(130,G(hx_=-10,hy=hy+4,lean=ln+6,ff=(sp-10,0),bf=(-sp-9,0))),(120,G(hx_=-4)),(0,g)])
    A['herido']=dict(loop=False,keys=[(50,g),(90,G(hx_=-5,hy=hy+1,lean=ln-30,hd=-22,wh=(-3,8),wa=40,oh=(5,10),ff=(sp-2,-3))),(130,G(hx_=-7,hy=hy+3,lean=ln-20,hd=-8,wh=(0,11),wa=55,oh=(6,9),bf=(-sp-7,0))),(150,G(hx_=-4,hy=hy+4,lean=ln+10,hd=12)),(0,g)])
    A['muerte']=dict(loop=False,hold=True,keys=[(80,g),(130,G(hx_=-4,lean=ln-26,hd=-25,wh=(-4,6),wa=50,oh=(2,9))),
        (160,G(hx_=-2,hy=-13,lean=ln+4,hd=14,ff=(sp,0),bf=(-sp-4,0),wh=(3,13),wa=75,oh=(6,11))),
        (170,G(hx_=-1,hy=-11,lean=ln+20,hd=26,ff=(sp,0),bf=(-sp-6,0),wh=(5,13),wa=60,oh=(7,11),rot=14)),
        (110,G(hx_=0,hy=-13,lean=14,hd=15,ff=(8,0),bf=(-12,0),wh=(10,8),wa=30,oh=(11,6),rot=58,dy=1)),
        (90,G(hx_=0,hy=-17,lean=6,ff=(7,0),bf=(-9,0),wh=(12,4),wa=10,oh=(9,7),rot=90,dy=-1)),
        (100,G(hx_=0,hy=-18,lean=4,hd=-6,ff=(8,0),bf=(-8,0),wh=(11,3),wa=4,oh=(9,7),rot=85,dy=-2)),
        (500,G(hx_=0,hy=-18,lean=4,ff=(8,0),bf=(-8,0),wh=(11,6),wa=12,oh=(9,7),rot=90,dy=0))])
    hail=dict(wh=(3,-15),wa=-78)
    A['victoria']=dict(loop=True,keys=[(220,G(lean=ln-10,hy=hy-1,ff=(sp-2,0),bf=(-sp+2,0),**hail)),(160,G(lean=ln-6,hy=hy+2,wh=(1,-5),wa=-110)),(120,G(lean=ln-14,hy=hy-2,hd=-10,wh=(5,-16),wa=-70,oh=(9,-3))),(260,G(lean=ln-14,hy=hy-2,hd=-10,wh=(5,-16),wa=-70,oh=(9,-3))),(0,G(lean=ln-10,hy=hy-1,ff=(sp-2,0),bf=(-sp+2,0),**hail))])
    if fam in('bow',):
        for n in('victoria',): pass
    return A

STEP=40
def ease(t): return t*t*(3-2*t)
def sample(a):
    """turn keyframes into evenly timed frames; returns list of (pose, ms) and contact frame index"""
    out=[]; contact=None; keys=a['keys']
    for i in range(len(keys)-1):
        dur,p0=keys[i]; p1=keys[i+1][1]; n=max(1,round(dur/STEP))
        if a.get('contact')==i: contact=len(out)
        fast=a.get('contact') is not None and i==a['contact']-1
        for f in range(n):
            t=f/n; t=t*t if fast else ease(t)
            q={k:lerp(p0[k],p1[k],t) for k in p0}
            out.append((q,round(dur/n)))
    if a.get('hold'): out.append((keys[-1][1],keys[-1][0]))
    return out,contact
