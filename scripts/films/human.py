from ad import *
# ================= clock (seconds in the finished film)
DB=(70.73,83.836,96.940,110.042,123.148,136.252); bt=lambda s,n:DB[s]+n*.4095      # downbeat of each phrase of the human theme; beat n inside it
TOFF=67.0; TM=70.4                                                           # the set goes dark / the human theme begins
PUSH=(75.0,76.9); T2=87.7; LOCK=bt(1,24); T4=96.5; HIT=bt(2,12); T5=104.5; T6=109.6; T7=bt(3,24); T8=127.4; T9=DB[5]; END=143.7
OWN=[bt(1,n) for n in (0,1,2,3,3.5,4,4.5,5,5.5)]                            # everything that lights up, breaks or mends does so on a beat
L51=LN['C051']
HC=[(68.0,70.2,'C084'),(70.6,73.5,'C049'),(73.8,76.4,'C065'),(76.9,79.45,'C050'),(79.85,83.95,L51),(84.25,87.4,'C052'),(88.4,91.6,'C053'),(92.0,96.2,'C054'),(97.1,101.0,'C055'),(101.55,104.35,'C056'),(105.1,108.95,'C057'),(109.9,112.45,'C058'),(112.8,116.15,'C059'),(116.5,119.65,'C060'),(120.5,123.65,'C061'),(124.0,127.05,'C062'),(128.0,130.65,'C063'),(131.0,135.35,'C064'),(138.75,142.95,'C086')]
# ================= the room with the set
RM=cv2.imread(OR+'common-propaganda-v3/human-room.png'); SCR=(139,66,363,188); FULL=(0,0,640,360)
def roomshot(v): k=1672/640; j=941/360; return shot(RM,(v[0]*k,v[1]*j,v[2]*k,v[3]*j))
ROOM=roomshot(FULL)
def glassrect(v): kx,ky=PW/v[2],PH/v[3]; return (SCR[0]-v[0])*kx,(SCR[1]-v[1])*ky,SCR[2]*kx,SCR[3]*ky
def inset(im,pic,v,scan=1.):
    """put a 640x360 picture on the glass for any camera position"""
    x,y,w,h=glassrect(v); X0,Y0,X1,Y1=max(0,int(round(x))),max(0,int(round(y))),min(PW,int(round(x+w))),min(PH,int(round(y+h)))
    a,b=PW/w,PH/h; M=np.float32([[a,0,3*((X0-x)*a+a/6)-.5],[0,b,3*((Y0-y)*b+b/6)-.5]]); q=cv2.warpAffine(up(pic),M,((X1-X0)*3,(Y1-Y0)*3),flags=cv2.INTER_NEAREST|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    q=cv2.resize(q,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA)              # nine samples a pixel, taken from the picture's own hard-edged squares
    if scan>0: q[1::2]=(q[1::2]*(1-.09*scan)).astype(np.uint8)
    im[Y0:Y1,X0:X1]=q
_r=np.hypot((xx-320)/1.25,yy-160); GLOW=np.floor(np.clip(1-_r/300,0,1)*6+BAY*.9)/6
def lit(im,k,col=(74,60,40)): return np.clip(im+GLOW[...,None]*np.array(col,np.float32)*k,0,255).astype(np.uint8)
def lamps(im,t,v=FULL,k=1.):
    kx,ky=PW/v[2],PH/v[3]; fl=1 if int(t*7)%11 else .72
    for x,y,r,c,g in ((sx(240),sy(490),120,(8,34,60),.50*fl),(sx(1262),sy(68),80,(8,32,56),.42)): halo(im,(x-v[0])*kx,(y-v[1])*ky,r*kx,c,g*k)
    return im
def rocker(im): q=im[258:266,471:483]; q[:]=(q[:,::-1]*.36).astype(np.uint8)      # the lit half drops, the other half comes up
def terminal(im,t):
    x,y=SCR[0]+14,SCR[1]+12
    n=int((t-TM)*26); s=LN['C082'][:max(0,n)]
    if s: txt(im,s,x,y,tint(CORAL,.82),an='l')
    n=int((t-71.55)*22); s=LN['C048'][:max(0,n)]
    if s: txt(im,s,x,y+20,AMBER,an='l')
    if t>TM-.2 and int(t*2.4)%2==0: 
        yy0=y+(20 if t>71.5 else 0); w=glyph((LN['C048'] if t>71.5 else LN['C082'])[:max(1,n if t>71.5 else int((t-TM)*26))]).shape[1] if t>TM+.05 else -4; rect(im,x+w+4,yy0+2,6,11,AMBER if t>71.5 else tint(CORAL,.8))
def room(t):
    if t<65.3: p=ss(63.0,65.3,t); v=tuple(lerp(a,b,p) for a,b in zip(SCR,FULL))
    elif t<PUSH[0]: v=FULL
    else: p=ss(*PUSH,t); v=tuple(lerp(a,b,p) for a,b in zip(FULL,SCR))
    im=ROOM.copy() if v==FULL else roomshot(v); X,Y,Wd,Hg=glassrect(v); far=min(1,(v[2]-SCR[2])/(PW-SCR[2]))
    if t<TOFF:
        im=lit(im,.75*far); inset(im,ad(t),v,far)
        if t>66.96 and v==FULL: rocker(im)
        return im
    u=t-TOFF; im=grade(im,(.90,.92,.95))
    if v==FULL and t<70.3: rocker(im)
    if t<73.6:
        rect(im,*SCR,(0,0,0)); cx,cy=SCR[0]+SCR[2]//2,SCR[1]+SCR[3]//2
        if u<.17: h=max(3,int(SCR[3]*(1-u/.17)**1.3)); rect(im,SCR[0],cy-h//2,SCR[2],h,H2(0xF2FBFF)); lit(im,.4)
        elif u<.34: w=max(6,int(SCR[2]*(1-(u-.17)/.17)**1.4)); rect(im,cx-w//2,cy-1,w,3,WHITE)
        elif u<.62: k=1-(u-.34)/.28; rect(im,cx-2,cy-1,5,3,tint(WHITE,k)); 
        if u<.62: halo(im,cx,cy,60,(60,54,44),.6*(1-u/.62))
        terminal(im,t); return lamps(im,t)
    # the record opens on the same glass, and we go in
    pic=record(t); o=min(1,(t-73.6)/.45)
    if o<1: B=np.zeros_like(pic); pic=dith(B,pic,o)
    im=lamps(lit(im,.62*far*o,(60,56,44)),t,v); inset(im,pic,v,far); 
    x0,y0=X+14*PW/v[2],Y+12*PH/v[3]
    if t<PUSH[0]+1.55: txt(im,LN['C048'],x0,y0+(20 if t<73.75 else 0),H2(0xFFE9B8),an='l',out=(30,22,12))
    return im
# ================= the city, as people remember it
MK=C.mk(46)
def glitch(im,seed,n=9,amp=12,y0=0,y1=PH):
    r=np.random.default_rng(seed)
    for _ in range(n): y=int(r.integers(y0,y1-3)); h=int(r.integers(2,10)); im[y:y+h]=np.roll(im[y:y+h],int(r.integers(-amp,amp+1)),1)
def nbar(im,n):
    k=1-.62*n; ledbar(im,RB,tint(H2(0x10303C),1-.45*n),tint(H2(0xECE7DB),k))
def bridge(im,t,m,taken):
    if taken: ledidle(im,RB,t,(CYAN,None,None),.95)
    else: k=1-.25*m; ledidle(im,RB,t,(YELLOW,None,CORAL,None,MINT,None) if m<.5 else (AMBER,None,None),k)
ORD=[[0],[1,2],[9],[3],[4],[5],[6],[7],[8]]
def runlights(im,t,own):
    tw=(320,205)
    for k,j in enumerate((3,4,5,6,7,8)):
        c=C.win[j][2]; o=min(1,max(0,own*9-(k+3.6)))
        if o>0:
            X=np.linspace(c[0],tw[0],60)
            for z in range(60):
                if (z-int(t*22))%7<2 and z/60<=o: y=int(c[1]+(250-c[1])*min(1,z/8)) if z<8 else int(250-(250-tw[1])*max(0,(z-52)/8)); rect(im,X[z],y,2,2,(255,248,150))
def hmark(im,k,y=82):
    h,w=MK.shape; x0=320-w//2; halo(im,320,y+23,92,(86,72,8),.75*k); stamp(im,MK&(BAY[y:y+h,x0:x0+w]<k),x0,y,(255,255,236))
def owned(t):
    k=sum(t>=a-1e-3 for a in OWN)
    if k==0: return 0.
    if k==len(OWN): return 1.
    return (k-1+.02+.96*(t-OWN[k-1])/(OWN[k]-OWN[k-1]))/len(OWN)
def record(t):
    n=ss(79.5,82.9,t); own=owned(t); im=C.night(n); C.glints(im,t,C.water,True,1-.5*n)
    if n<.45: C.petals(im,t)
    m=step(n,7)
    if m>.35:
        for k,g in enumerate(ORD):
            o=own*len(ORD)-k
            for j in g: C.cyan(im,j,t,o) if o>0 else C.warm(im,j,t)
        C.lampson(im)
    if own>0: runlights(im,t,own)
    nbar(im,m); bridge(im,t,m,t>=OWN[2])
    g=ss(bt(1,6),bt(1,7),t)
    if g>0: hmark(im,g)
    return C.shift(im)
# ================= two archives
from archives import Arch
A_=Arch()
def arch1(t):
    im=A_.take(t-T2,LOCK-T2)
    return im
def arch2(t): return A_.back(t-T7)
# ================= the city answers in red
LL=np.asarray(Image.open(RP+'assets/concept/logos/luddite-logo.png').convert('RGBA')).astype(np.int32)
def _lud(h):
    m=((LL[...,0]>110)&(LL[...,1]<90)&(LL[...,3]>120)); ys=np.where(m.any(1))[0]; xs=np.where(m.any(0))[0]; m=m[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1].astype(np.float32); return cv2.resize(m,(int(h*m.shape[1]/m.shape[0]),h),interpolation=cv2.INTER_AREA)>.46
LUD=_lud(90); LUDs=_lud(66)
HT=bt(2,7)
RORD=[(bt(2,n),j) for n,j in ((4,5),(5,8),(6,3),(7,6),(8,7),(9,4),(10,1),(10.5,2),(11,9))]+[(HIT,0)]
EMB=np.random.default_rng(33).random((34,5))
def embers(im,t,k):
    for a,b,c,d,e in EMB:
        q=(b+t*(.10+.10*c))%1; x=(a*PW+math.sin(t*(1+d)+e*6)*9+t*6)%PW; y=250-q*235
        if e<k: rect(im,x,y,2 if c>.5 else 1,2 if q<.4 else 1,mix((90,90,255),(60,40,200),q))
REDG=np.floor(np.clip((yy-20)/250,0,1)*6+BAY*.9)/6
def ludmark(im,m,cx,cy,k=1.,glow=.8):
    h,w=m.shape; halo(im,cx,cy,int(h*1.15),(24,22,120),glow*k); x,y=int(cx-w/2),int(cy-h/2); q=np.pad(m,1); stamp(im,cv2.dilate(q.astype(np.uint8),np.ones((3,3),np.uint8))>0,x-1,y-1,(30,14,52)); stamp(im,m,x,y,H2(0xEE2B3B))
def cityred(t):
    im=C.night(1.); C.glints(im,t,C.water,True,.5); r=sum(ss(a,a+.5,t) for a,_ in RORD)/len(RORD)
    if r>0: im=np.clip(im.astype(np.float32)*np.array((1-.30*r,1-.12*r,1+.45*r),np.float32)+REDG[...,None]*np.array((0,2,34),np.float32)*r,0,255).astype(np.uint8)
    for a,j in RORD:
        u=t-a
        if u<0: C.cyan(im,j,t,1)
        elif u<.28 and int(u*22)%2: C.dark(im,j)
        else: C.red(im,j,t,1)
    C.lampson(im); nbar(im,1.); ht=HT
    if t<ht: bridge(im,t,1.,True)
    elif t<bt(2,8):                                                        # four sixteenths of trouble, then their words
        x,y,w,h=RB; r_=np.random.default_rng(int((t-ht)/.1024))
        for _ in range(14): rect(im,x+r_.integers(0,w-30),y+r_.integers(0,h-2),r_.integers(8,44),2,(CYAN,H2(0xE8313F),H2(0xE8313F))[int(r_.integers(0,3))])
    else: x,y,w,h=RB; rect(im,x,y,w,h,H2(0x3A0D14)); im[y:y+h:2,x:x+w]=(im[y:y+h:2,x:x+w]*.8).astype(np.uint8); ledtext(im,RB,LN['C069'],H2(0xFF6470),min(1,(t-bt(2,8))/.18))
    if t<HIT:
        g=1.
        if t>bt(2,10.5): g=(.3,.9,.15,.8,0,.5)[int((t-bt(2,10.5))/.1024)%6]
        if g>0: hmark(im,g)
        if t>bt(2,10.5): glitch(im,int((t-bt(2,10.5))/.1024)+40,6,10,60,140)
    im=C.shift(im)
    if t>=HIT:
        u=t-HIT; o=3 if u<.034 else -2 if u<.07 else 1 if u<.10 else 0; ludmark(im,LUD,320,48+o,1.,.9 if u<.2 else .62+.05*math.sin(t*5))
        if u<.07: im=np.clip(im.astype(np.float32)*.72+np.array((40,44,96),np.float32),0,255).astype(np.uint8)
        # the tower stands in front of its light
    embers(im,t,.15+.85*r)
    if RORD[0][0]<t<RORD[0][0]+.1: glitch(im,int(t*24),3,6)
    return im
# ================= the data centre
DCs=cv2.imread(OR+'luddite-pixel-v12/two-archives.png'); DC=shot(DCs,(0,235,836,470)); _d=DC.astype(int); LED=(_d[...,0]>185)&(_d[...,1]>165)&(_d[...,2]<150)&(yy>48)
UX=((106,226),(316,436),(522,637)); UY=[52,81,111,141,171,202,232,263,294,325]
UN=[(a,y,b-a,26) for a,b in UX for y in UY]; _u=np.random.default_rng(12); UT=np.array([bt(2,20)+.10238*int(q) for q in np.linspace(0,18.99,len(UN))])[_u.permutation(len(UN))]; UK=_u.integers(0,3,len(UN))
def datac(t):
    im=DC.copy(); al=.5+.5*math.sin((t-104.5)*2*math.pi*.8); bad=0
    k=int(t*9); off=LED&((XI//9*5+YI//9*3+k)%6==0); im[off]=(110,84,30)
    for (x,y,w,h),a,kind in zip(UN,UT,UK):
        u=t-a
        if u<0: continue
        bad+=1; q=im[y:y+h,x:x+w]; m=LED[y:y+h,x:x+w]; r=np.random.default_rng(int(a*1000)+int(t*(14 if u<.5 else 3)))
        if kind==0 and u>.4: q[:]=(q*.34).astype(np.uint8); q[m]=(40,34,150) if int(t*3+a*9)%2 else (18,14,46)
        else:
            q[:]=np.clip(q*np.array((.62,.60,1.15)),0,255).astype(np.uint8); q[m]=(74,66,250) if int(t*6+a*5)%3 else (30,24,110)
            for _ in range(4 if u<.6 else 2):
                j=int(r.integers(0,h-4)); g=int(r.integers(2,5)); q[j:j+g]=np.roll(q[j:j+g],int(r.integers(-14,15)),1); rect(im,x+r.integers(0,w-20),y+r.integers(2,h-3),r.integers(5,22),2,[(70,60,240),(250,220,90),(30,20,80)][int(r.integers(0,3))])
        if u<.22: 
            for _ in range(5): rect(im,x+w*r.random(),y+h*r.random(),3,2,(210,230,255))
    f=bad/len(UN); quiet=ss(107.1,107.7,t); im=grade(im,(1-.24*f,1-.24*f,1+.10*f)); halo(im,320,-10,330,(20,16,120),(.25+.55*al)*f*(1-.75*quiet))
    for x,w in ((120,92),(298,160)): rect(im,x,4,w,22,INK); rect(im,x+2,6,w-4,18,H2(0x0B1D27)); rect(im,x+2,6,w-4,1,H2(0x2C5566))
    txt(im,LN['C071'],166,8,tint(CYAN,1-.35*quiet))
    if t>=bt(2,20.5):
        if int((t-bt(2,20.5))/.2048)%2==0 or t>107: rect(im,300,6,156,18,H2(0x4A1018))
        txt(im,LN['C072'],378,8,H2(0xFF7A80))
    v=t-bt(2,25)+.06
    if v>0:                                                                # HUMAN answers with a poster in its own bright style
        im=dith(im,grade(im,(.42,.42,.42)),min(1,v/.3))
        def fn(T,x,y):
            w,hh=392,118; rect(T,x+3,y+3,w-6,34,INK); ctxt(T,LN['C073'],x+w//2,y+20,CREAM,2,'b'); T[y+39:y+hh-3,x+3:x+w-3]=H2(0xBFEFD9)
            g=GUAs[1]; spr(T,GUAs,x+26,y+77-g.shape[0]//2); ctxt(T,LN['C074'],x+236,y+77,INK,2,'r')
            for q in (56,97): rect(T,x+104,y+q,264,1,INK,.35)
        board(im,320,76,392,118,CREAM,v,-1,fn,(0,0))
    return im
# ================= the library that mends
LB=shot(cv2.imread(OR+'guardian-v1/guardian-library.png'),(0,0,1672,941)); _b=LB.astype(int)
def _gua(h):
    a=np.asarray(Image.open(RP+'assets/concept/logos/guardian-logo.png').convert('RGBA')).astype(np.uint8); rgb_=a[...,:3].astype(int); bg=(rgb_.min(2)>238).astype(np.uint8)*255 if a[...,3].min()>200 else (a[...,3]<60).astype(np.uint8)*255
    m=np.zeros((bg.shape[0]+2,bg.shape[1]+2),np.uint8); f=bg.copy(); cv2.floodFill(f,m,(2,2),128); on=(f!=128); lite=on&(rgb_[...,0]>150)
    ys=np.where(on.any(1))[0]; xs=np.where(on.any(0))[0]; S=(slice(ys[0],ys[-1]+1),slice(xs[0],xs[-1]+1)); w=int(h*(xs[-1]-xs[0]+1)/(ys[-1]-ys[0]+1)); A=cv2.resize(on[S].astype(np.float32),(w,h),interpolation=cv2.INTER_AREA)>.5; B=cv2.resize(lite[S].astype(np.float32),(w,h),interpolation=cv2.INTER_AREA)>.5
    g=np.zeros((h,w,3),np.uint8); g[A]=H2(0x20243C); g[A&B]=H2(0xF3D9C4); return g,A
GUA=_gua(48); GUAb=_gua(92); GUAs=_gua(66)
bookm=((_b[...,2]>165)&(_b[...,2]-_b[...,0]>62)&(_b[...,1]<205))|((_b[...,1]>138)&(_b[...,1]-_b[...,2]>22)&(_b[...,1]-_b[...,0]>12)&(_b[...,2]>70))
SHELF=[(0,24,29,15),(0,43,29,15),(0,62,29,14),(36,36,26,18),(36,58,26,18),(86,59,37,16),(86,78,37,15),(98,96,25,16),(130,64,30,18),(130,84,30,16),(130,103,30,22),(0,139,42,19),(0,162,43,20),(0,185,43,20),(0,208,43,20),(0,233,42,20)]
SHELF+=[(640-x-w,y,w,h) for x,y,w,h in SHELF]
SG=[]
for x,y,w,h in SHELF:
    m=np.zeros((PH,PW),bool); m[y:y+h,x:x+w]=bookm[y:y+h,x:x+w]; m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))>0; S=(slice(y,y+h),slice(x,x+w)); SG.append((S,m[S],math.hypot((x+w/2-320)/1.4,y+h/2-120)))
_o=np.argsort([g[2] for g in SG]); GRP=np.zeros(len(SG),int); GRP[_o]=np.arange(len(SG))*8//len(SG)
FIX=[bt(3,n) for n in (17,18,19,20,20.5,21,21.5,22)]
ROW0=bt(3,8); COIN2=(bt(3,11),bt(3,11.5)); GT=bt(3,12)
def costboard(im,cx,u,off,key,piles,col,when):
    w,h=186,128
    def fn(T,x,y):
        rect(T,x+3,y+3,w-6,h-6,INK); rect(T,x+3,y+h-35,w-6,32,H2(0x0F2A34)); ctxt(T,key,x+w//2,y+h-19,col,2,'r'); rect(T,x+20,y+h-39,w-40,1,tint(MINT,.5))
        n=len(piles)
        for i,p in enumerate(piles):
            X=x+w//2+int((i-(n-1)/2)*30)-11
            for k in range(p):
                q=when(k,i)
                if q>0: Y=y+h-45-k*5-(0 if q>.10 else int(18*(1-q/.10))); rect(T,X+1,Y,20,6,H2(0x7A4E18)); rect(T,X,Y+1,22,4,H2(0x7A4E18)); rect(T,X+1,Y+1,20,3,H2(0xF7C15A)); rect(T,X+3,Y+1,13,1,H2(0xFFEBA8)); 
    board(im,cx,50,w,h,CREAM,u,off,fn,(0,0))
def library(t):
    im=LB.copy(); lamp=0
    for i,(S,m,d) in enumerate(SG):                                        # broken shelves, then mended from the middle outwards
        u=t-FIX[GRP[i]]
        if u<0:
            q=im[S]; r=np.random.default_rng(i*31+int(t*(4+i%3))); c2=(q[m]*np.array((.42,.34,.30))).astype(np.uint8); q[m]=c2; X,Y=XI[S],YI[S]; g=m&(((X//4*7+Y//3*13+i*5+int(t*(3+i%2)))%9)<2); q[g]=(58,44,206); g=m&(((X//5*5+Y//2*11+i*3+int(t*2))%17)<1); q[g]=(214,196,90)
        elif u<.30: q=im[S]; q[m]=np.clip(q[m]*.5+np.array((150,240,250))*(.5 if u<.12 else .3),0,255).astype(np.uint8)
    E0=bt(3,1)-.04
    if E0<t<112.75:
        u=t-E0; p=min(1,u/.22)*(1-max(0,(t-112.5)/.25)); g,a=GUAb; h,w=a.shape; x,y=320-w//2,142-h//2; halo(im,320,142,130,(60,120,150),.55*p); mm=a&(BAY[y:y+h,x:x+w]<p); o=cv2.dilate(np.pad(mm,2).astype(np.uint8),np.ones((5,5),np.uint8))>0; stamp(im,o,x-2,y-2,H2(0xF7D98C)); im[y:y+h,x:x+w][mm]=g[mm]
        sh=(u-.35)/.5
        if 0<sh<1: X=int(lerp(-20,w+40,sh)); 
        if 0<sh<1:
            for j in range(h): 
                a0=max(0,X-j//2-4); a1=min(w,X-j//2+4)
                if a1>a0: q=im[y+j,x+a0:x+a1]; k=mm[j,a0:a1]; q[k]=np.clip(q[k].astype(int)+70,0,255)
    L0=bt(3,6.5)-.04
    if L0<t<116.6:
        u=t-L0; off=t-116.25; dk=min(1,u/.3)*(1-max(0,min(1,off/.25)))
        if dk>0: im=dith(im,grade(im,(.60,.60,.60)),dk)
        costboard(im,111,u,off,LN['C075'].split(' > ')[0],(12,14,13),H2(0xFF9A8C),lambda k,i:t-ROW0-(k+i/3)*.10238+.08); costboard(im,529,t-bt(3,9.5)+.04,off,LN['C075'].split(' > ')[1],(2,),MINT,lambda k,i:t-COIN2[k]+.08)
        if t>GT-.02 and off<.1: o=[6,-2,1,0][min(3,int((t-GT+.02)*22))]; ctxt(im,'>',320,108+o,YELLOW,6,'b',out=INK,r=3,drop=4)
    if t>bt(3,16)-.04:
        u=t-bt(3,16)+.04; o=[-60,-16,3,0][min(3,int(u*18))]; panel(im,176,6+o,288,58,CREAM); spr(im,GUA20,188,14+o); ctxt(im,LN['C076'],345,22+o,INK,2,'b')
        for k in range(8): on=t>=FIX[k]; X=236+k*27; rect(im,X,42+o,24,14,INK); rect(im,X+2,44+o,20,10,H2(0x46C79B) if on else H2(0xE86A62)); rect(im,X+2,44+o,20,1,WHITE,.5)
    return im
GUA20=_gua(42)
# ================= both sides, then the title
SE=40                                                                     # the last city sits lower: room for both marks and the title
HALFM=(BAY<np.clip((xx-300)/40,0,1))
def split(t):
    im=C.night(1.); C.glints(im,t,C.water,True,.5); R_=np.clip(im.astype(np.float32)*np.array((.62,.80,1.5),np.float32)+REDG[...,None]*np.array((0,2,36),np.float32),0,255).astype(np.uint8); im=np.where(HALFM[...,None],R_,im)
    return im
DT=bt(5,1)
DEC=[(5,78,178),(3,135,160),(7,192,191),(1,284,155),(2,356,155),(8,447,191),(4,505,160),(6,562,178)]
def lights(im,t,own):
    for j in range(10):
        o=own(j)
        if o=='c': C.cyan(im,j,t,1)
        elif o=='r': C.red(im,j,t,1)
        elif o=='w': C.warm(im,j,t,1.5)
        else: C.dark(im,j)
    C.lampson(im); nbar(im,1.)
SIDE={0:'w',1:'c',2:'r',3:'c',4:'r',5:'c',6:'r',7:'c',8:'r',9:'w'}
def PK(t):
    f=lambda k:(0,0) if not 0<=k<4 else ((0,1),(1,0))[k%2]
    k=math.floor((t-bt(4,22))/.819); u=min(1,((t-bt(4,22))/.819-k)*.819/.13); a,b=f(k-1),f(k); return tuple(step(lerp(p,q,u),4) if u<1 else q for p,q in zip(a,b))
def versus(t):
    im=split(t); lights(im,t,lambda j:SIDE[j])
    s=LN['C081']; a=bt(4,21.5)
    if t>a: ledtext(im,RB,s,AMBER,min(1,(t-a)/.3))
    else: ledidle(im,RB,t,(tint(CYAN,.7),None,None,tint(RED,.9),None,None))
    im=C.shift(im,SE)
    gone=max(0,(t-135.55)/.3)
    for k,(on,cx) in enumerate(((bt(4,13)-.03,86),(bt(4,15)-.03,554))):
        u=t-on
        if u<=0 or gone>=1: continue
        p=min(1,u/.2)*(1-gone); o=[8,-3,1,0][min(3,int(u*20))]
        if k==0: g,a_=GUAs; h,w=a_.shape; x,y=cx-w//2,56-h//2+o; halo(im,cx,56,86,(90,76,30),.62*p); mm=a_&(BAY[:h,:w]<p); e=cv2.dilate(np.pad(mm,1).astype(np.uint8),np.ones((3,3),np.uint8))>0; stamp(im,e,x-1,y-1,H2(0x9CDCF0)); im[y:y+h,x:x+w][mm]=g[mm]
        else: m=LUDs&(BAY[:LUDs.shape[0],:LUDs.shape[1]]<p); ludmark(im,m,cx,56+o,p,.8)
    for k,(on,x,c) in enumerate(((bt(4,20)-.03,173,H2(0xBFF2FF)),(bt(4,21)-.03,460,H2(0xFF8A90)))):
        if t>on and gone<=0: o=[6,-2,1,0][min(3,int((t-on)*22))]; ctxt(im,LN[('C080','C070')[k]],x,56+o,c,2,'b',out=(24,14,10),r=2,drop=2)
    A0,A1=PK(t)                                                               # which side is in the dark; the light crosses over in a few dithered steps
    if A0>0 or A1>0:
        d=grade(im,(.40,.40,.40)); im=np.where(np.where(HALFM,BAY<A1,BAY<A0)[...,None],d,im)
    return im
def view_(t): p=ss(63.0,65.3,t); return tuple(lerp(a,b,p) for a,b in zip(SCR,FULL)) if t<65.3 else FULL
def adcap_key(t): return next(k for a,b,k in CAPS if a<=t<b)
@functools.lru_cache(4)
def small(k,kx,ky,x0,y0):
    p,q,x,y=acap(LN.get(k,k)); w,h=int(q.shape[1]*kx),int(q.shape[0]*ky); q=cv2.resize(q[...,0],(w,h),interpolation=cv2.INTER_AREA)[...,None]; return np.array(INK,np.float32)*(1-q),q,x0+int(x*kx),y0+int(y*ky)
# ================= the whole film on the grid
def scene(t):
    if t<63.0: return ad(t)
    if t<PUSH[1]: return room(t)
    X=[(PUSH[1],record,T2),(T2,arch1,T4),(T4,cityred,T5),(T5,datac,T6),(T6,library,T7),(T7,arch2,T8),(T8,versus,T9)]
    for i,(a,f,b) in enumerate(X):
        if a<=t<b:
            if i and t<a+.6: return dith(X[i-1][1](t),f(t),(t-a)/.6)
            return f(t)
def frame(t):
    im=scene(t); k=ss(67.5,68.0,t)
    if k>0: under(im,k)
    g=min(1,t/.35) if t<.35 else 1-ss(142.95,143.55,t)
    if g<1: im=grade(im,(step(g,6),)*3)
    im=up(im)
    if t<63.0: 
        c=adcap(t)
        if c is not None: lay(im,c)
    elif t<TOFF:                                                            # the broadcast's own subtitle shrinks with the set
        v=view_(t); x,y,w,h=glassrect(v); lay(im,small(adcap_key(t),round(w/PW,4),round(h/PH,4),int(x*3),int(y*3)))
    else:
        for a,b,s in HC:
            if a<=t<b: lay(im,cap(LN.get(s,s)),min(1,(t-a)/.12,(b-t)/.12))
    return im
