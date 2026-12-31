import sys, shutil
from anim import *

def trail(img,prev,j,pj,fam):
    """motion smear behind a fast moving weapon tip"""
    L={'blade':13,'great':17,'twin':12,'pole':26,'punch':3,'bow':0,'xbow':0}[fam]
    if not L: return img
    def tip(q): return add(q['whand'],vec(q['wa'],L))
    a,b=tip(pj),tip(j)
    if math.dist(a,b)<9: return img
    under=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(under)
    mids=[]
    for i in range(9):
        t=i/8; h=lerp(pj['whand'],j['whand'],t); an=lerp(pj['wa'],j['wa'],t)
        mids.append((add(h,vec(an,L)),add(h,vec(an,L*.68))))
    for i in range(8):
        d.polygon([mids[i][0],mids[i+1][0],mids[i+1][1],mids[i][1]],fill=(238,226,190,60+i*18))
    under.alpha_composite(img); return under

def render(cid):
    k=school(cid); fam=FAM[k['weapon']]; res={}
    for name,a in anims(cid).items():
        frames,contact=sample(a); imgs=[]; prev=None
        for q,ms in frames:
            im,j=draw_fighter(k,q)
            if prev is not None and contact is not None and name not in('bloqueo','disparo'): im=trail(im,None,j,prev,fam)
            prev=j; imgs.append((im,ms))
        res[name]=(imgs,contact,a['loop'])
    return res

if __name__=='__main__':
    out='entrega'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out+'/hojas'); os.makedirs(out+'/gifs')
    meta=dict(cell=[W,H],pivot=[PX,PY],facing='right',schools={})
    ALL={}
    for cid in K:
        r=render(cid); ALL[cid]=r
        cols=max(len(v[0]) for v in r.values())
        sheet=Image.new('RGBA',(W*cols,H*len(r)))
        m={}
        for row,(name,(imgs,contact,loop)) in enumerate(r.items()):
            for c,(im,ms) in enumerate(imgs): sheet.paste(im,(c*W,row*H))
            m[name]=dict(row=row,frames=len(imgs),durations_ms=[ms for _,ms in imgs],contact_frame=contact,loop=loop)
        sheet.save(f'{out}/hojas/{cid}.png'); meta['schools'][cid]=m
    json.dump(meta,open(out+'/animaciones.json','w'),indent=1)
    import pickle
    pickle.dump(ALL,open('all.pkl','wb'))
    print(sum(len(v[0]) for r in ALL.values() for v in r.values()),'frames')
    # lineup
    SAND=(150,116,78)
    line_=Image.new('RGB',(W*4,H*4),SAND); d=ImageDraw.Draw(line_)
    for i,cid in enumerate(K):
        x,y=(i%4)*W,(i//4)*H; im=ALL[cid]['guardia'][0][0][0]; line_.paste(im,(x,y),im); d.text((x+4,y+3),cid,fill=(30,20,12))
    line_.resize((line_.width*4,line_.height*4),Image.NEAREST).save(out+'/las_16_escuelas.png')
