import pickle, random, json
from PIL import Image, ImageDraw
from anim import K
A=pickle.load(open('all.pkl','rb'))
W,H,PX,PY=112,96,48,88; SW,SH=300,130; SCALE=3; random.seed(7)
def bg():
    im=Image.new('RGB',(SW,SH),(48,40,36)); d=ImageDraw.Draw(im)
    for y in range(8,48,9):
        for x in range(0,SW,6): 
            c=random.choice([(92,70,58),(118,90,66),(76,58,52),(130,62,54)]); d.rectangle((x+random.randint(0,2),y,x+4,y+4),fill=c)
    d.rectangle((0,52,SW,62),fill=(98,80,64)); d.line((0,52,SW,52),fill=(146,118,86))
    d.rectangle((0,63,SW,SH),fill=(166,128,82))
    for _ in range(500): d.point((random.randint(0,SW),random.randint(64,SH)),fill=random.choice([(150,114,74),(184,148,98)]))
    return im
BG=bg(); stains=Image.new('RGBA',(SW,SH))
class F:
    def __init__(s,cid,x,face): s.cid,s.x,s.face=cid,x,face; s.play('guardia')
    def play(s,n): s.n=n; s.i=0; s.t=0
    def cur(s): return A[s.cid][s.n][0]
    def step(s,ms):
        s.t+=ms
        while s.t>=s.cur()[s.i][1]:
            s.t-=s.cur()[s.i][1]; s.i+=1
            if s.i>=len(s.cur()):
                if A[s.cid][s.n][2]: s.i=0
                elif s.n=='muerte': s.i=len(s.cur())-1; s.t=0; return
                else: s.play('guardia')
    def img(s):
        im=s.cur()[s.i][0]
        return (im,PX) if s.face>0 else (im.transpose(Image.FLIP_LEFT_RIGHT),W-PX)
parts=[]
def fight(c1,c2,path,script,seed=1):
    global stains,parts
    random.seed(seed); stains=Image.new('RGBA',(SW,SH)); parts=[]
    f=[F(c1,52,1),F(c2,248,-1)]; out=[]; FLOOR=112
    def frame(shake=0):
        im=BG.copy().convert('RGBA'); im.alpha_composite(stains); d=ImageDraw.Draw(im)
        for g in f: d.ellipse((g.x-13,FLOOR-3,g.x+13,FLOOR+3),fill=(118,90,60))
        for g in sorted(f,key=lambda g:g.n!='muerte',reverse=False):
            s,px=g.img(); im.alpha_composite(s,(int(g.x-px),FLOOR-PY))
        sd=ImageDraw.Draw(stains)
        for p in parts[:]:
            p[0]+=p[2]; p[1]+=p[3]; p[3]+=.55
            if p[1]>=p[4]: sd.rectangle((p[0],p[4],p[0]+2,p[4]),fill=(110,18,18,230)); parts.remove(p); continue
            ImageDraw.Draw(im).rectangle((p[0],p[1],p[0]+1,p[1]+1),fill=(190,30,28))
        if shake: im=im.transform(im.size,Image.AFFINE,(1,0,shake,0,1,0))
        out.append(im.convert('RGB').resize((SW*SCALE,SH*SCALE),Image.NEAREST))
    def run(ms,move=()):
        n=max(1,ms//40)
        for _ in range(n):
            for g,dx in move: g.x+=dx/n
            for g in f: g.step(40)
            frame()
    for ev in script:
        if ev[0]=='approach':
            for g in f: g.play('correr')
            run(ev[1],[(f[0],ev[2]),(f[1],-ev[2])])
            for g in f: g.play('guardia')
        elif ev[0]=='wait': run(ev[1])
        else:
            a,move,res=ev; att,de=f[a],f[1-a]
            att.play(move); frames,contact,_=A[att.cid][move]
            while att.i<contact: 
                if res in('block','dodge') and att.i==max(0,contact-2) and de.n=='guardia': de.play('bloqueo' if res=='block' else 'esquive')
                run(40)
            d=att.face
            if res=='hit' or res=='kill':
                de.play('muerte' if res=='kill' else 'herido'); de.step(60)
                for _ in range(40 if res=='kill' else 16):
                    parts.append([de.x-d*2,FLOOR-32+random.uniform(-6,6),d*random.uniform(.5,4.5),random.uniform(-4.5,1),FLOOR+random.randint(-3,9)])
                for k in (2,-2,1,-1,0): frame(k*(2 if res=='kill' else 1))
                push=10 if res=='hit' else 4
            elif res=='block':
                for k in range(3):
                    frame(); im=out[-1]; x=int((de.x-d*16)*SCALE); y=(FLOOR-28)*SCALE; q=ImageDraw.Draw(im)
                    for _ in range(12):
                        ex,ey=random.randint(-24,24),random.randint(-24,24); q.rectangle((x+ex,y+ey,x+ex+5,y+ey+2),fill=(255,226,150))
                push=6
            else: push=14 if res=='dodge' else 0
            run(240,[(de,d*push)])
            run(200)
    for g_ in range(1): run(1400)
    f_w=[g for g in f if g.n!='muerte']
    if len(f_w)==1: f_w[0].play('victoria'); run(2200)
    out[0].save(path,save_all=True,append_images=out[1:],duration=40,loop=0,optimize=True)
    return out
o=fight('murmillo','thraex','entrega/gifs/duelo_murmillo_vs_thraex.gif',[('wait',500),('approach',720,78),(1,'tajo','block'),(0,'estocada','hit'),(1,'estocada','dodge'),('approach',200,12),(1,'tajo','hit'),(0,'tajo','block'),(1,'tajo','hit'),(0,'estocada','hit'),('approach',160,6),(0,'tajo','kill')])
o2=fight('retiarius','secutor','entrega/gifs/duelo_retiarius_vs_secutor.gif',[('wait',400),('approach',640,70),(0,'estocada','block'),(1,'tajo','dodge'),(0,'barrido','hit'),('approach',160,8),(1,'estocada','hit'),(0,'estocada','hit'),(1,'tajo','block'),(0,'estocada','kill')],3)
o[len(o)//3].save('mid.png'); print(len(o),len(o2))
# per-school reel: every animation in sequence
for cid in K:
    fr=[];du=[]
    for n,(imgs,c,loop) in A[cid].items():
        seq=imgs*(2 if n in('correr','guardia') else 1)
        for im,ms in seq:
            b=Image.new('RGB',(W,H),(150,116,78)); b.paste(im,(0,0),im); ImageDraw.Draw(b).text((3,2),n,fill=(30,20,12))
            fr.append(b.resize((W*4,H*4),Image.NEAREST)); du.append(ms)
        du[-1]+=350
    fr[0].save(f'entrega/gifs/{cid}.gif',save_all=True,append_images=fr[1:],duration=du,loop=0)
