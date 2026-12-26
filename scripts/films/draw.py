import guardian; from guardian import *
from luddite import comp
from talk import Talk
from closing import out,gl,mask,A1,A2,INK,X as NX,Y as NY
B=board('draw'); DC=R+'endings/cuts/draw/'
def say(t):
    """(speaker, words); no speaker: narration"""
    for n,k in (('보존관:','g'),('러다이트:','l')):
        if t.startswith(n): return k,t[len(n):].strip()
    return None,t
def wrap(t,f,mx=1690):
    o=[]
    for r in t.split('|'):
        if f.getlength(r)<=mx: o.append(r); continue
        w=r.split(' '); L=lambda a:f.getlength(' '.join(a)); b=min((i for i in range(1,len(w)) if max(L(w[:i]),L(w[i:]))<=mx),key=lambda i:abs(L(w[:i])-L(w[i:]))-(420 if w[i-1][-1]==',' else 0)); o+=[' '.join(w[:b]),' '.join(w[b:])]
    return o
def txt(t):
    f=F('r',70); rs=wrap(t,f,1620)
    def d(q,im):
        y=H-62-len(rs)*88
        for s_,fl in ((5,(8,9,14)),(0,(255,252,245))):
            for i,r in enumerate(rs):
                q.text((W/2,y+i*88+44),r,font=f,fill=fl,anchor='mm',stroke_width=s_,stroke_fill=(8,9,14))
    a=layer(d); return a[0][650:],a[1][650:]
SHADE=.7                                    # under the scenes in which the two talk
def cap_on(im,l,o,g=1.): 
    over(im,GR,.92*g,0,650)
    if o>0: over(im,l,o,0,650)
def redglow(im):
    a=im.astype(np.int16); m=((a[...,2]>150)&(a[...,2]>1.7*np.maximum(a[...,0],a[...,1]))).astype(np.float32); return gl_(m)
def gl_(m): q=cv2.resize(m,(418,235),interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(q,(0,0),3)*.8+cv2.GaussianBlur(q,(0,0),12)*1.4,(1672,941)).clip(0,1)
class Fall:
    """petals or leaves drifting through the shot"""
    def __init__(s,n,cols,size,seed): r=np.random.default_rng(seed); s.p=r.random((n,6)); s.c=cols; s.z=size
    def draw(s,im,t,k=1.):
        for i,(a,b,c,d,e,f) in enumerate(s.p):
            if i/len(s.p)>k: break
            v=.05+.06*c; y=((b+t*v)%1.1-.05)*H; x=((a+t*(.02+.03*d)+.018*math.sin(t*(1+e)+f*6))%1.1-.05)*W; z=s.z*(.6+.8*c); an=math.degrees(t*(1+2*d)+e*6); sq=.25+.6*abs(math.sin(t*(1.2+e)+f*6))
            col=tuple(int(q*(.7+.3*c)) for q in s.c[i%len(s.c)][::-1]); cv2.ellipse(im,((x,y),(z*2,z*2*sq),an),col,-1,cv2.LINE_AA)
class D0:
    dur=3.6
    def __init__(s):
        a=cv2.imread(R+'concept/logos/human-logo-white-glow.png',cv2.IMREAD_UNCHANGED); ys,xs=np.where(a[...,3]>30); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.float32); h=300; a=cv2.resize(a,(int(h*a.shape[1]/a.shape[0]),h),interpolation=cv2.INTER_AREA); s.l=(a[...,:3],a[...,3]/255); s.t=layer(lambda d,im:d.text((W/2,690),B['무승부'][0],font=F('d',112),fill=(232,238,246),anchor='mm'))
    def f(s,t):
        bg=np.array((22,16,14),np.float32); im=np.full((H,W,3),bg,np.float32).astype(np.uint8); g=np.array((246,238,232),np.float32)
        for ins,al,w in ((62,.5,3),(76,.22,2)):        # two halves close in from either side and meet
            p=ss(0,1.0,t); c=tuple(float(v) for v in bg+(g-bg)*al)
            for sx in (0,1):
                x=ins if sx==0 else W-ins; e=int(x+(1-2*sx)*(W/2-ins)*p); cv2.line(im,(x,ins),(x,H-ins),c,w)
                for y in (ins,H-ins): cv2.line(im,(x,y),(e,y),c,w)
        h,w=s.l[1].shape; over(im,s.l,ss(.5,1.3,t),W//2-w//2,330-h//2); over(im,s.t,ss(1.1,1.9,t)); return fade(im,min(1,t/.3)*(1-ss(3.2,3.6,t)))
class D1:
    dur=6.2
    def __init__(s):
        s.i=ld(DC+'v5/d1-rooftop.png'); reg=np.zeros((941,1672),np.uint8); cv2.fillPoly(reg,[np.array([(1136,640),(1160,634),(1186,650),(1178,620),(1160,588),(1172,586),(1192,612),(1198,632),(1206,592),(1226,554),(1240,534),(1240,514),(1262,496),(1300,482),(1340,476),(1384,484),(1384,496),(1340,512),(1296,524),(1258,542),(1240,550),(1222,580),(1214,604),(1240,588),(1262,582),(1290,594),(1288,602),(1256,596),(1226,618),(1212,644),(1232,640),(1250,654),(1246,662),(1226,656),(1206,676),(1202,694),(1186,694),(1182,672),(1162,650),(1138,652)])],255)
        s.p=cv2.inpaint(s.i,reg,4,cv2.INPAINT_TELEA)
        for x in range(1236,1352):                  # the joint between the slabs runs on behind the ear
            y=round(500+(x-1120)*11/280); k=(x-1236)/116; m=reg[y-7:y+8,x]>0; s.p[y-7:y+8,x][m]=(s.i[496:511,1200]*(1-k)+s.i[500:515,1372]*k).astype(np.uint8)[m]
        s.m=cv2.GaussianBlur(np.clip((np.abs(s.i.astype(np.float32)-s.p).max(2)-5)/16,0,1)*(reg>0),(3,3),0)
        d=np.clip((YY-330)/600,0,1).astype(np.float32); d[:330]=0; cv2.fillPoly(d,[np.array([(0,700),(420,680),(730,840),(730,941),(0,941)])],1.); s.d=cv2.GaussianBlur(d,(0,0),18); s.dust=Dust(50,(300,450,1850,1000),(255,214,180)); s.sun=np.exp(-(((XX-1560)/420)**2+((YY-240)/170)**2)).astype(np.float32)
        n=B['01']; s.t=[layer(lambda d,im,r=r,k=k:d.text((W/2,330+k*110),r,font=F('m',74 if k<len(n)-1 else 48),fill=(250,244,236) if k<len(n)-1 else (206,216,236),anchor='mm')) for k,r in enumerate(n)]
    def f(s,t):
        h=np.clip((690-YY)/200,0,1.05); sw=(math.sin(t*1.25)*8+math.sin(t*2.7+1)*3+4)*h**1.7; mx=(XX-sw).astype(np.float32); my=(YY-.14*np.abs(sw)*h).astype(np.float32)
        im=comp(s.p,cv2.remap(s.i,mx,my,cv2.INTER_LINEAR),cv2.remap(s.m,mx,my,cv2.INTER_LINEAR)); k=ss(1.2,6,t); im=shade(im,lerp(1.,.84,k)*np.ones((941,1672),np.float32)); im=addglow(im,s.sun,(255,140,100),.12*(1-.5*k))
        u=ss(0,6.2,t); im=view(im,lerp(880,990,u),lerp(470,500,u),lerp(1.05,1.24,u),s.d,lerp(-12,12,u),0); s.dust.draw(im,t,.7)
        v=ss(1.2,1.9,t)*np.clip(1-np.abs(OY[:,:1]-385)/430,0,1); im=(im*(1-.60*v[...,None])).astype(np.uint8)
        for j,l in enumerate(s.t): over(im,l,ss([1.4,2.6,3.6][j],[2.1,3.2,4.2][j],t))
        return fade(im,ss(0,.5,t)*(1-ss(5.8,6.2,t)))
class D2:
    dur=7.4
    def __init__(s):
        i=ld(DC+'v5/d2-two-monitors.png'); s.i=i; s.q=[]
        for k,Q in enumerate(([(232,381),(597,374),(568,596),(199,583)],[(1103,375),(1512,381),(1543,588),(1129,600)])):
            Q=np.float32(Q); P=cv2.getPerspectiveTransform(np.float32([(0,0),(640,0),(640,360),(0,360)]),Q); a=cv2.warpPerspective(i,np.linalg.inv(P),(640,360),flags=cv2.INTER_LINEAR).astype(np.float32)
            r=np.random.default_rng(5+k); lum=a.mean(2); bad=np.stack([lum*.10+34,lum*.08+30,lum*.30+150],2); o=r.random((9,16)).astype(np.float32)*.55+.45*np.linspace(0,1,16,dtype=np.float32)[None][:,::(1 if k else -1)]; o=(o-o.min())/(o.max()-o.min())
            cell=np.kron(o,np.ones((40,40),np.float32)); m=np.zeros((941,1672),np.float32); cv2.fillPoly(m,[Q.astype(np.int32)],1.); s.q.append((P,a,bad,cell,cv2.GaussianBlur(m,(3,3),0)))
        s.rl=[np.exp(-(((XX-x)/330)**2+((YY-640)/230)**2)).astype(np.float32) for x in (400,1320)]
        d=np.full((941,1672),.3,np.float32); d[620:]=.8; d[370:620,200:620]=.6; d[370:620,1080:1560]=.6; s.d=cv2.GaussianBlur(d,(0,0),20); a,b=B['02']; s.c=[(.4,3.6,txt(a)),(3.75,7.2,txt(b))]
    @staticmethod
    def lv(t,k):
        K=((0,.04),(1.0,.04),(2.0,.62),(2.5,.62),(3.3,.05),(4.0,.05),(4.7,.55),(5.1,.12),(5.8,.70),(6.4,.30),(7.4,.42)) if k==0 else ((0,.58),(.7,.62),(1.7,.10),(2.3,.10),(3.2,.66),(3.8,.66),(4.5,.16),(5.0,.60),(5.6,.10),(6.3,.58),(7.4,.42))
        return float(np.interp(t,[a for a,_ in K],[b for _,b in K]))
    def f(s,t):
        im=s.i.copy(); sh=[]
        for k,(P,a,bad,cell,m) in enumerate(s.q):
            v=s.lv(t,k)*1.04; dv=s.lv(t,k)-s.lv(max(0,t-.12),k); on=(cell<v)[...,None]; sc=np.where(on,bad,a); near=(np.abs(cell-v)<.035)[...,None]
            if abs(dv)>.01: sc=np.where(near,np.array([170,160,255] if dv>0 else [255,250,240],np.float32),sc)
            im=comp(im,cv2.warpPerspective(np.clip(sc,0,255).astype(np.uint8),P,(1672,941),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),m); im=addglow(im,s.rl[k],(255,40,44),.13*v); im=addglow(im,s.rl[k],(120,160,255),.07*(1-v))
        u=ss(0,7.4,t); im=view(im,836,lerp(500,520,u),lerp(1.04,1.20,u),s.d,lerp(-10,10,u),0)
        for a,b,l in s.c: 
            if a-.25<t<b: cap_on(im,l,ss(a,a+.2,t)*(1-ss(b-.15,b,t)),1)
        return fade(im,ss(0,.4,t)*(1-ss(7.1,7.4,t)))
class D3:
    dur=7.0; SHUT=1.15
    def __init__(s):
        s.i=ld(DC+'v5/d3-closing-door.png'); w=Image.new('L',(163*6,24*6),0); ImageDraw.Draw(w).text((163*3,24*3),'WARNING',font=F('R',124),fill=255,anchor='mm'); w=cv2.resize(np.asarray(w),(163,24),interpolation=cv2.INTER_AREA).astype(np.float32)/255; s.w=np.zeros((941,1672),np.float32); s.w[90:114,783:946]=w
        s.l,s.r=s.slab(s.i[150:779,577:812]),s.slab(s.i[150:779,907:1140][:,::-1])[:,::-1]
        s.red=np.clip(np.exp(-(((XX-864)/360)**2+((YY-110)/330)**2)),0,1).astype(np.float32); s.wide=np.clip(1.1-np.hypot((XX-864)/1000,(YY-200)/800),0,1).astype(np.float32); s.flr=poly([(798,787),(920,787),(920,941),(798,941)],5); q=np.clip((XX-786)/150,0,1)[...,None]; s.dry=(s.i[:,740:772].mean(1,keepdims=True)*(1-q)+s.i[:,936:968].mean(1,keepdims=True)*q).astype(np.uint8)       # the floor without the light from the gap
        s.hd,*s.rs=B['03']; mono=font('GalmuriMono11'); s.f1=ImageFont.truetype(mono,72); s.f0=ImageFont.truetype(mono,48); s.x0=int(W/2-max(s.f1.getlength(q) for q in s.rs)/2)
    @staticmethod
    def slab(d):
        """one half of the door with the 48 columns that come out of the wall when it closes"""
        b=d[:,75-48:75].astype(np.float32); b*=(d[:,:6].mean(1,keepdims=True)+1)/(d[:,75:81].mean(1,keepdims=True)+1); b[530:]=d[530:,24:25]        # the stripes repeat every 75
        return np.concatenate([np.clip(b,0,255).astype(np.uint8),d],1)
    def f(s,t):
        im=s.i.copy(); e=min(1,max(0,(t-s.SHUT)/.62)); e=e*e; k=int(round(48*e))
        if k>0: n=im[150:779]; n[:,577:812+k]=s.l[:,48-k:]; n[:,907-k:1140]=s.r[:,:233+k]
        im=comp(im,s.dry,s.flr*e); al=.5+.5*math.sin((t-.2)*5.2); on=t>.35
        if on: im=comp(im,np.full_like(im,(28,10,22)),s.w*(.55+.45*al)); im=addglow(im,s.red,(255,30,34),.10+.20*al); im=addglow(im,s.wide,(255,20,26),.03+.06*al)
        u=ss(.2,6.6,t); hit=t-s.SHUT-.62; sh=5*math.exp(-hit*10)*math.sin(hit*75) if hit>0 else 0
        im=view(im,864,lerp(470,400,u)+sh,lerp(1.04,1.34,u))
        o=ss(1.95,2.15,t)
        if o>0:
            hh=int(188*o); y0,y1=540-hh,540+hh; im[y0:y1]=(im[y0:y1]*.16+np.array([14,5,20])*.84).astype(np.uint8)
            for y in (y0,y1): cv2.line(im,(0,y),(W,y),(72,66,235),3)
            if o>=1:
                c=int((t-2.2)*18); p=Image.fromarray(im[352:728,:,::-1]); q=ImageDraw.Draw(p); q.fontmode='1'; q.text((s.x0,62),s.hd,font=s.f0,fill=(255,120,112) if int(t*2.2)%2==0 or t<2.3 else (150,60,58),anchor='lm'); n=c
                for i,r in enumerate(s.rs):
                    k=max(0,min(len(r),n)); q.text((s.x0,168+i*108),r[:k],font=s.f1,fill=(255,86,82),anchor='lm'); last=(0<=n<=len(r)) or (i==len(s.rs)-1 and n>len(r))
                    if last and (n<len(r) or int(t*2.5)%2): x=s.x0+int(s.f1.getlength(r[:k]))+10; q.rectangle((x,168+i*108-32,x+34,168+i*108+32),fill=(255,86,82))
                    n-=len(r)+5
                im[352:728]=np.asarray(p)[...,::-1]
        return fade(im,ss(0,.3,t)*(1-ss(6.65,7,t)))
class Shots:
    """hard cuts between key drawings; each shot: image, seconds, camera from/to, caption, fall density"""
    def setup(s,shots,fall):
        s.im={}; s.s=[]; said=[]; t=0
        for sh in shots:
            for n in sh['img'] if isinstance(sh['img'],tuple) else (sh['img'],):
                if n not in s.im: a=ld(DC+n); s.im[n]=(a,redglow(a))
            w,x=say(sh['cap']) if sh.get('cap') else (None,None); s.s.append((t,sh,txt(x) if x and not w else None)); t+=sh['d']
            if w: said.append((t-sh['d']+sh.get('lag',.10),t,w,x))
        s.dur=t; s.fall=fall; s.talk=Talk(said)
    def f(s,t):
        i=max(j for j,x in enumerate(s.s) if x[0]<=t+1e-6); t0,sh,l=s.s[i]; u=t-t0; q=u/sh['d']; pulse=.5+.5*math.sin(t*3.1)
        if isinstance(sh['img'],tuple):
            (a,ga),(b,gb)=(s.im[n] for n in sh['img']); k=ss(sh['d']*.10,sh['d']*.80,u); im=cv2.addWeighted(a,1-k,b,k,0); g=ga*(1-k)+gb*k; dens=(1-ss(sh['d']*.1,sh['d']*.55,u),ss(sh['d']*.45,sh['d']*.8,u))      # one slow change of season
        else: im,g=s.im[sh['img']]; im=im.copy(); dens=sh.get('fall',(0,1))
        im=addglow(im,g,(255,40,46),.05+.13*pulse+sum(.55*math.exp(-(u-b)*9) for b in sh.get('blip',()) if u>=b))
        c0,c1=sh['cam']; e=q; cx,cy,z=(lerp(c0[j],c1[j],e) for j in range(3)); z+=sh.get('snap',0)*math.exp(-u*13); hx=1672/z/2; hy=941/z/2; cx=min(max(cx,hx),1672-hx); cy=min(max(cy,hy),941-hy); us=u-sh.get('sd',0); sk=sh.get('shake',0)*math.exp(-us*11)*math.sin(us*80) if us>0 else 0
        im=view(im,cx,cy+sk,z)
        for F_,k in zip(s.fall,dens):
            if k>0: F_.draw(im,t,k)
        over(im,GR,SHADE,0,650)              # the shade stays through silent shots too
        if l is not None: a=sh.get('lag',.10); over(im,l,ss(a,a+.08,u),0,650)
        s.talk.draw(im,t)
        return fade(im,(ss(0,.35,t) if s.fin else 1)*((1-ss(s.dur-.65,s.dur,t)) if s.fout else 1))
PET=lambda:(Fall(30,((255,200,214),(244,170,190),(255,222,230)),7,3),Fall(9,((150,96,58),(118,78,52),(168,116,70)),8,4))
# The people as they are in the game (docs/archive/art-orders/ART-ORDER-DRAW-ENDING.md); -logo: the real emblem laid over a wrong one.
STILL,GP,LP,AUTUMN='v5/a1-door-still-logo.png','v5/a2-guardian-points-logo.png','v5/a3-luddite-points-logo.png','v5/a4-door-autumn-logo.png'
WRITE,STANDS,SITS='v5/b1-bench-both-write-logo.png','v5/b2-bench-luddite-stands.png','v5/b3-bench-luddite-sits-logo.png'
class D4(Shots):
    fin,fout=True,False
    def __init__(s):
        a=[B['04'+k][0] for k in 'abcd']; p=(1,0)
        s.setup([dict(img=STILL,d=2.9,cam=((836,470,1.02),(836,450,1.07)),cap=a[0],lag=.7,fall=p),dict(img=GP,d=2.5,cam=((800,330,1.42),(830,330,1.46)),cap=a[1],snap=.10,fall=p),dict(img=GP,d=1.35,cam=((1250,362,1.75),(1250,358,1.78)),cap=a[2],snap=.05,lag=.2,fall=p),dict(img=LP,d=3.1,cam=((900,350,1.38),(860,350,1.44)),cap=a[3],snap=.10,fall=p)],PET())
class D5(Shots):
    fin,fout=False,True
    def __init__(s):
        c=lambda k:B['이음'+k][0]; p,q=(1,0),(0,1)
        s.setup([dict(img=STILL,d=1.5,cam=((836,470,1.0),(836,470,1.014)),fall=p),
            dict(img=STILL,d=1.25,cam=((1104,377,4.3),(1104,377,4.4)),blip=(.15,.42),fall=(.3,0)),dict(img=STILL,d=1.45,cam=((836,297,2.7),(836,297,2.76)),blip=(.18,),shake=16,sd=.18,fall=(.5,0)),
            dict(img=STILL,d=2.5,cam=((836,470,1.0),(836,470,1.02)),cap=c('4'),lag=.35,fall=p),
            dict(img=(STILL,AUTUMN),d=5.2,cam=((836,470,1.02),(836,470,1.06)),cap=c('5'),lag=2.5),
            dict(img=AUTUMN,d=2.5,cam=((1330,310,1.80),(1330,306,1.85)),cap=c('6'),lag=1.1,fall=q),dict(img=AUTUMN,d=2.1,cam=((430,310,1.80),(430,306,1.84)),cap=c('7'),lag=.45,fall=q),
            dict(img=AUTUMN,d=1.8,cam=((836,470,1.0),(836,470,1.012)),fall=q)],PET())
def written(im,sheet,rows,face,size,tip,ink):
    """a poem on a sheet that lies in the picture: corners in the order the writer sees them, the last row ends at the nib"""
    w=1000; h=round(w*(math.dist(sheet[0],sheet[3])+math.dist(sheet[1],sheet[2]))/(math.dist(sheet[0],sheet[1])+math.dist(sheet[3],sheet[2])))
    M=cv2.getPerspectiveTransform(np.float32([(0,0),(w,0),(w,h),(0,h)]),np.float32(sheet)); u,v=cv2.perspectiveTransform(np.float32([[tip]]),np.linalg.inv(M).astype(np.float32))[0,0]
    f=F(face,size); g=Image.new('L',(w,h),0); d=ImageDraw.Draw(g); full=rows[-1]; end=min(range(1,len(full)+1),key=lambda n:abs(f.getlength(full[:n].rstrip())-(u-90)) if full[n-1]!=' ' else 9e9)
    for k,r in enumerate(rows): last=k==len(rows)-1; r=full[:end] if last else r; d.text((u-14-f.getlength(r) if last else 90,v-(len(rows)-1-k)*size*1.32),r,font=f,fill=255,anchor='ls')
    a=cv2.warpPerspective(cv2.GaussianBlur(np.asarray(g),(0,0),1.6),M,(1672,941),flags=cv2.INTER_AREA).astype(np.float32)/255
    paper=((im.min(2)>112)&(im.max(2).astype(int)-im.min(2)<34)).astype(np.uint8); paper=cv2.GaussianBlur(cv2.erode(paper,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.8)*poly(sheet,.8); a=np.clip(a*1.25,0,1)*paper*.86
    return (im*(1-a[...,None])+np.array(ink[::-1],np.float32)*a[...,None]).astype(np.uint8)
class D6:
    """one held view of the bench; the drawings melt into each other in place, then two close cuts and the two pages"""
    TA=19.0
    def __init__(s):
        c=lambda k:B['05'+k][0]; ref=ld(DC+WRITE); s.k=[]; bg=(slice(20,560),slice(500,1180)); side=np.clip((XX-746)/180,0,1)[...,None]; side=side*side*(3-2*side)
        def even(n): i=ld(DC+n).astype(np.float32); A,R_=i[bg].reshape(-1,3),ref[bg].reshape(-1,3).astype(np.float32); return np.clip((i-A.mean(0))*(R_.std(0)/A.std(0))+R_.mean(0),0,255)
        for t,d,l,r in ((0,0,STANDS,STANDS),(2.9,1.0,WRITE,STANDS),(11.2,.75,WRITE,SITS),(13.1,1.1,WRITE,WRITE)):       # who is on the left, who on the right
            i=(even(l)*(1-side)+even(r)*side).astype(np.uint8); s.k.append((t,d,i,redglow(i)))
        s.c=[(1.4,3.0,c('a')),(3.7,6.2,c('b')),(6.45,8.2,c('c')),(8.45,10.1,c('d')),(14.2,16.4,c('f')),(16.65,18.95,c('g'))]; s.fall=PET()[1]
        s.a=type('X',(Shots,),dict(fin=False,fout=False))(); s.a.setup([dict(img=WRITE,d=2.2,cam=((500,592,1.62),(500,596,1.66)),fall=(0,1)),dict(img=WRITE,d=2.3,cam=((1190,592,1.62),(1190,596,1.66)),fall=(0,1))],PET())
        s.t1=s.TA+s.a.dur; s.dur=s.t1+5.0; s.talk=Talk([(a,b,*say(x)) for a,b,x in s.c+[(s.TA+.35,s.TA+2.2,c('h')),(s.TA+2.55,s.t1,c('i'))]]); s.pen=ld(DC+'v5/c1-pens-logo.png'); POEM=('지금 눈 내리고','매화 향기 홀로 아득하니','내 여기 가난한 노래의 씨를 뿌려라')
        s.pen=written(s.pen,[(400,753),(86,679),(244,351),(526,393)],POEM,'p',84,(382,551),(44,54,112)); s.pen=written(s.pen,[(1007,367),(1188,325),(1351,536),(1164,609)],POEM,'n',104,(1196,445),(52,48,58)); s.cp=txt(c('j'))
    def f(s,t):
        if t>=s.t1: u=t-s.t1; im=view(s.pen,836,470,lerp(1.0,1.05,u/5.0)); cap_on(im,s.cp,ss(.5,.7,u),1); return fade(im,1-ss(4.6,5.0,u))
        if t>=s.TA: return s.talk.draw(s.a.f(t-s.TA),t)
        im=s.k[0][2]; g=s.k[0][3]
        for t0,d,i,gi in s.k[1:]:
            if t<=t0: break
            k=ss(t0,t0+d,t); im=cv2.addWeighted(im,1-k,i,k,0) if k<1 else i; g=g*(1-k)+gi*k
        im=addglow(im,g,(255,40,46),.05+.13*(.5+.5*math.sin((t+18)*3.1))); u=ss(0,s.TA,t); im=view(im,836,lerp(470,500,u),lerp(1.012,1.075,u)); s.fall.draw(im,t+20,1)
        over(im,GR,SHADE,0,650); s.talk.draw(im,t)      # one unbroken shade for the whole conversation
        return fade(im,ss(0,.75,t))
def ss_(v,a,b): q=np.clip((v-a)/(b-a),0,1); return (q*q*(3-2*q)).astype(np.float32)
def ss_1(a,b,t): return min(1,max(0,(t-a)/(b-a)))
class D7:
    dur=9.0
    def __init__(s):
        s.i=ld(DC+'v5/c2-leaving-logo.png'); s.g=redglow(s.i); a=s.i.astype(int); s.r=cv2.GaussianBlur(((a[...,2]>130)&(a[...,2]>1.6*np.maximum(a[...,0],a[...,1]))&(YY<480)&(XX>450)&(XX<1200)).astype(np.float32),(0,0),1.2)
        s.p=np.maximum(poly([(246,560),(248,569),(253,576),(259,581),(262,577),(271,573),(279,580),(253,626),(225,600)],.8),poly([(1464,556),(1482,600),(1454,625),(1431,574),(1439,567),(1445,571),(1450,572),(1451,576),(1458,569),(1463,560)],.8)); s.pg=gl_(s.p); n=B['06']; t=n[0]+'|'+n[1]; s.c=txt(t); s.but=layer(lambda d,im:d.text((W/2,H/2),n[2],font=F('d',92),fill=(250,247,240),anchor='mm')); s.fall=PET()[1]
    def f(s,t):
        d=ss(2.6,5.2,t); rd=1-ss(5.5,6.1,t); pp=1-ss(6.7,7.2,t); lum=np.full((941,1672),lerp(1,.035,d),np.float32); lum=np.maximum(lum,s.r*rd*lerp(1,.9,d)); lum=np.maximum(lum,s.p*lerp(1,.82,d))*(pp if t>6.7 else 1)
        im=shade(s.i,lum); im=addglow(im,s.g,(255,36,42),(.06+.10*(.5+.5*math.sin(t*2.6)))*rd); im=addglow(im,s.pg,(214,224,255),.16*d*pp)       # the two pages are the last things lit
        u=ss(0,6.8,t); im=view(im,836,lerp(500,474,u),lerp(1.22,1.03,u)); s.fall.draw(im,t,max(0,1-d*1.3)); 
        if t<6.6: o=ss(.8,1.0,t)*(1-ss(6.3,6.55,t)); cap_on(im,s.c,o,1-ss(6.2,6.6,t))
        if t>7.2: im[:]=0
        over(im,s.but,ss(7.6,7.9,t)*(1-ss(8.75,9,t))); return fade(im,ss(0,.35,t))
class D9:
    """blue from one side, red from the other"""
    dur=6.2
    def __init__(s): s.m=[mask(A1,86,440),mask(A2,116,590)]; s.g=gl(s.m[0],9); s.b=np.exp(-(((NX+.42)/.42)**2+((NY-.42)/.62)**2)).astype(np.float32); s.r=np.exp(-(((NX-.42)/.42)**2+((NY-.62)/.62)**2)).astype(np.float32)
    def f(s,t):
        v=0.
        for a,b,l in ((.35,.43,.45),(.66,.72,.28),(.95,99,1.)):
            if a<=t<b: v=l if l<1 else .62+.38*ss(a,a+.7,t)
        if v==0 and t>=.35: v=.055
        u=t-2.6; w=1-math.exp(-max(0,u)*2.4); im=s.b[...,None]*np.array([46,25,13],np.float32)*(v if v<1 else 1)*(.6+.4*ss(1,2.4,t))+s.r[...,None]*np.array([7,1,58],np.float32)*w
        a=s.m[0][...,None]; im=im*(1-a)+a*np.maximum(INK*v,im)
        if u>=0: b=s.m[1][...,None]; im=im*(1-b)+b*INK*(.35+.65*ss(0,.28,u))
        return out(im*(1-ss(5.6,6.2,t)),t)
class D10:
    dur=3.4
    def __init__(s): a,b=B['엔딩명'][0].split('「'); s.t=layer(lambda d,im:(d.text((W/2,500),a.strip(),font=F('d',54),fill=(198,206,222),anchor='mm'),d.text((W/2,600),'「'+b,font=F('d',120),fill=(250,244,236),anchor='mm')))
    def f(s,t): return over(np.zeros((H,W,3),np.uint8),s.t,ss(.1,.8,t)*(1-ss(2.8,3.4,t)))
ALL=[D0,D1,D2,D3,D4,D5,D6,D7,guardian.S6,D9,D10]
