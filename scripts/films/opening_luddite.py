"""Somebody cuts into HUMAN's screen and hands over a job. The set in the reader's room is where the film starts, turns and ends."""
from human import *
from human import _lud
HB=.55555; B=.42445; T0=16*HB                                              # beats of HUMAN's tune, then of Square Wave Assault
n_=lambda n:T0+n*B
SC=dict(red=0,room=8,proc=40,move=72,copy=100,both=116,guard=129,orig=143,read=158,last=182)
SC={k:n_(v) for k,v in SC.items()}; Z=SC['last']; OFF=Z+9.6; END=OFF+2.6
SUB=[(6.5,8.55,'L016'),(n_(12),n_(17),'L021'),(n_(17),n_(23.5),'L022'),(n_(23.5),n_(32),'L023'),(n_(32),n_(38.5),'L024'),(n_(41),n_(47),'L026'),(n_(47),n_(54),'L027'),(n_(54),n_(70.5),'L028'),
     (n_(73),n_(81.5),'L034'),(n_(81.5),n_(87),'L035'),(n_(87),n_(93),'L036'),(n_(93),n_(100),'L037'),(n_(100.5),n_(106),'L041'),(n_(106),n_(113.5),'L042'),(n_(113.5),n_(120.5),'L043'),(n_(120.5),n_(128.5),'L044'),
     (n_(129.5),n_(136),'L050'),(n_(136),n_(143),'L051'),(n_(143),n_(149),'L052'),(n_(149),n_(157),'L053'),(n_(160),n_(166),'L056'),(n_(166),n_(172),'L057'),(n_(172),n_(180.5),'L058')]
SHADE=[(6.3,8.7),(n_(11),n_(39.5)),(n_(40.5),n_(181))]                       # the shade stays for as long as somebody is speaking
RED,RED2,DK=H2(0xEE2B3B),H2(0xFF7680),H2(0x1B0A12)
half=lambda k:[q.strip() for q in LN[k].split('/')]
def tag(im,s,x,y,w,col,edge,bg=DK,h=20,f='r'):
    rect(im,x-2,y-2,w+4,h+4,(10,6,8)); rect(im,x-1,y-1,w+2,h+2,edge); rect(im,x+1,y+1,w-2,h-2,bg); ctxt(im,s,x+w//2,y+h//2,col,1,f)
def on(t,a,n=3): u=t-a; return u>0 and (u>.24 or int(u*22)%2==0)
def channel(im): txt(im,LN['L001'],14,5,RED2,1,'r','l',out=(8,6,10)); txt(im,LN['L063'],626,5,H2(0xB9A7AE),1,'r','r',out=(8,6,10))
def bar(im,x,y,w,h,p,col,bg): rect(im,x-1,y-1,w+2,h+2,INK); rect(im,x,y,w,h,bg); rect(im,x,y,int(w*p),h,col); rect(im,x,y,int(w*p),1,mix(col,WHITE,.5))
# ---- 1. HUMAN assigns a room
LBS=grade(cv2.GaussianBlur(LB,(0,0),1.6),(.86,.88,.88))
def _wins():
    """(x, y, w, h, line, moment): one warning alone for two beats, then the rest anywhere, faster and faster, until nothing is left uncovered"""
    r=np.random.default_rng(12); L=[(-14+c*128+int(r.integers(-16,17)),-6+k*44+int(r.integers(-5,6))) for c in range(5) for k in range(8)]; o=[(320,130)]; q=[]
    while L:                                                               # the next one always lands away from the last few
        best=max(L,key=lambda a:min(math.hypot((a[0]+84-b[0])*.6,a[1]+29-b[1]) for b in o[-4:])*(.6+.4*r.random())); L.remove(best); q.append(best); o.append((best[0]+84,best[1]+29))
    n=len(q); W_=[(220,96,200,66,'L012',8*HB)]
    for i,(x,y) in enumerate(q): u=10*HB+(8.12-10*HB)*(i/(n-1))**.62; u=round(u/(HB/8))*HB/8; W_.append((x,y,170,62,('L013','L012')[int(r.integers(0,2))],u))
    return W_
WINS=_wins()
def flood(im,t):
    for i,(X_,Y_,ww,hh,k,a) in enumerate(WINS):
        u=t-a
        if u<0: continue
        Y_+=[8,-3,1,0][min(3,int(u*22))]; panel(im,X_,Y_,ww,hh,H2(0x3A1118),sh=4); rect(im,X_+3,Y_+3,ww-6,17,H2(0xC8323C)); ctxt(im,LN['L010'],X_+10,Y_+12,WHITE,1,'b',an='l'); ctxt(im,LN['L011'],X_+ww-13,Y_+12,WHITE,1,'b'); ctxt(im,LN[k],X_+ww//2,Y_+20+(hh-20)//2,H2(0xFFC9C4) if u>.5 or int(u*8)%2 else WHITE)
    k=(t-(T0-.55))/.55
    if k>0: im[::3]=(im[::3]*(1-.4*k)).astype(np.uint8); glitch(im,int(t*20),int(6+22*k),int(8+50*k))
    return im
def assign(t):
    im=LBS.copy(); x,y,w,h=140,52,360,212; panel(im,x,y,w,h,CREAM); rect(im,x+3,y+3,w-6,25,INK); ctxt(im,LN['L007'],x+14,y+15,CREAM,1,'b',an='l'); txt(im,LN['L006'],x+w-14,y+8,MINT,1,'r','r')
    A,B_=half('L009'); ctxt(im,B_,320,y+58,INK,2,'b'); ctxt(im,A,320,y+88,H2(0x2F8F78),2,'r')
    p=.87*min(1,(math.floor(max(0,t-1.0)*10)/10)/2.7)**.8 if t>1.0 else 0; stop=t>8*HB-.05
    bar(im,x+40,y+124,280,14,p,CORAL if stop else H2(0x46C79B),H2(0xDCCFA8)); ctxt(im,f'{int(round(p*100))}%',320,y+154,CORAL if stop else INK,2,'b')
    s=LN['L015']; s=s if int(t*3)%2 else s.rstrip('_'); txt(im,s,x+40,y+180,INK,1,'r','l'); s=LN['L014']; txt(im,s if int(t*2.4)%2 else s[:-1],x+w-40,y+180,H2(0x3E6470),1,'r','r')
    if t<.3: im=dith(np.full_like(im,CREAM),im,t/.3)
    return im
# ---- 2. the mark takes the screen
LDB=_lud(150); LDS=_lud(104); REDLB=np.clip(cv2.cvtColor(cv2.cvtColor(LB,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR)*np.array((.16,.10,.34)),0,255).astype(np.uint8)
def red(t):
    u=t-T0; im=REDLB.copy(); im=np.clip(im+REDG[...,None]*np.array((4,2,40),np.float32),0,255).astype(np.uint8); o=3 if u<.034 else -2 if u<.07 else 1 if u<.10 else 0
    halo(im,320,136,250,(26,20,110),.7+.06*math.sin(t*2*math.pi/B/2)); ludmark(im,LDB,320,126+o,1,.6)
    if u<.07: im=np.clip(im.astype(np.float32)*.7+np.array((40,44,96),np.float32),0,255).astype(np.uint8)
    if u>B*2: ctxt(im,LN['L017'],320,234,H2(0xFFE9E4),3,'b',out=(18,8,22),r=2)
    if u>B*4: s=LN['L018']; txt(im,s[:int((u-B*4)*18)],320-glyph(s).shape[1]//2,264,RED2,1,'r','l')
    embers(im,t,.7)
    if 0<u<.22: glitch(im,int(t*24),4,30)
    return im
# ---- 3. a voice on the set
VO=np.random.default_rng(14).random((400,48))
def talking(t): return any(a+.05<t<b-.35 for a,b,_ in SUB)
def contact(t):
    im=np.zeros((PH,PW,3),np.uint8); im[:]=(20,10,22); im=np.clip(im+REDG[...,None]*np.array((6,3,34),np.float32),0,255).astype(np.uint8); im[::4]=(im[::4]*.7).astype(np.uint8); embers(im,t,.45)
    ludmark(im,LDS,176,150,1,.8); rect(im,300,66,2,180,H2(0x6B1822)); 
    q=half('L020'); ctxt(im,q[0],330,84,RED,3,'b',an='l'); ctxt(im,q[1],330,120,H2(0xFFD9D4),2,'r',an='l')
    q=half('L025'); rect(im,330,140,250,1,H2(0x6B1822)); ctxt(im,q[1],330,164,WHITE,2,'b',an='l')
    a=1. if talking(t) else .12; r=VO[int(t*12)%400]
    for k in range(30): h=int(2+34*a*r[k]*(.35+.65*math.sin(math.pi*(k+.5)/30))); rect(im,330+k*8,216-h//2,5,h,RED if h>5 else H2(0x8C2430))
    ctxt(im,LN['L019'],60,300,H2(0xC97F86),2,'r',an='l'); bar(im,60,318,520,8,.87,H2(0xB4303B),H2(0x35131B)); return im
def roomred(im,k): 
    r=np.hypot((xx-320)/1.25,yy-160); return np.clip(im+(np.floor(np.clip(1-r/330,0,1)*6+BAY*.9)/6)[...,None]*np.array((22,16,86),np.float32)*k,0,255).astype(np.uint8)
def theroom(t):
    if t<n_(12): p=ss(SC['room'],n_(11.5),t); v=tuple(lerp(a,b,p) for a,b in zip(SCR,FULL))
    else: p=ss(n_(37.5),n_(40),t); v=tuple(lerp(a,b,p) for a,b in zip(FULL,SCR))
    pic=red(t) if t<n_(10.5) else contact(t); w=(t-n_(10.5))/.3
    if 0<w<1: pic=dith(red(t),pic,w)
    im=grade(ROOM.copy() if v==FULL else roomshot(v),(.86,.84,.90)); far=min(1,(v[2]-SCR[2])/(PW-SCR[2])); im=roomred(im,.55*far); inset(im,pic,v,far); return lamps(im,t,v,.8)
# ---- 4. read, copied, destroyed
PR=shot(cv2.imread(OR+'luddite-pixel-v12/record-processing-room.png'),(0,0,1672,941))
_q=PR[230:260,118:200].astype(int); _m=((_q[...,2]>150)&(_q[...,1]>120)).astype(np.uint8); _m=cv2.morphologyEx(_m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); _n,_l,_s,_c=cv2.connectedComponentsWithStats(_m); _k=1+int(np.argmax(_s[1:,4])); PM=cv2.dilate((_l==_k).astype(np.uint8),np.ones((3,3),np.uint8))>0; PM[:, :2]=False
PSPR=(PR[230:260,118:200].copy(),PM); PX0=118; SHEET=PSPR[0].copy()
g_=PR[236:240,133:138].astype(int)
SLAB=(300,25); PRC=PR.copy()
for x in range(89,467): PRC[239:258,x]=PR[239:258,SLAB[0]+(x-SLAB[0])%SLAB[1]] if x<206 else PR[239:258,x]
PRC[228:239,112:206]=PR[228:239,200:201]; PRC[196:239,132:140]=PRC[196:239,141:142]      # belt without the sheet, scanner without its beam
for x in range(152,178): PRC[200:234,x]=PR[200:234,x]
PRC[222:300,484:582]=PR[222:300,484:582]
LEDS=[(X_,int(42+16.25*k)) for k in range(8) for X_ in (340,403,465)]
for X_,Y_ in LEDS: PRC[Y_-3:Y_+4,X_-3:X_+4][PRC[Y_-3:Y_+4,X_-3:X_+4,1].astype(int)-PRC[Y_-3:Y_+4,X_-3:X_+4,2]>40]=(50,40,34)
PIPE=[(136,134),(136,120),(144,106),(160,101),(222,101),(240,92),(246,64),(256,50),(278,46)]
_pl=np.cumsum([0]+[math.dist(a,b) for a,b in zip(PIPE,PIPE[1:])]); pipe=lambda u:(np.interp(u*_pl[-1],_pl,[p[0] for p in PIPE]),np.interp(u*_pl[-1],_pl,[p[1] for p in PIPE]))
SCAN=(n_(42),n_(53)); GO=(n_(55),n_(63.5)); CUTT=(n_(61.2),n_(67.5)); GEARS=((512,245),(553,245))
def gear(im,cx,cy,a,col):
    d=np.hypot(xx[222:270,482:586]-cx,yy[222:270,482:586]-cy); an=(np.arctan2(yy[222:270,482:586]-cy,xx[222:270,482:586]-cx)-a)%(2*math.pi); R_=np.where((an/(2*math.pi/14))%1<.5,20.5,16); m=d<R_; q=im[222:270,482:586]; q[(d<R_+1.2)]=(24,14,16); q[m]=col; h=m&(((an/(math.pi/2))%1)<.5)&(d<15); q[h]=tint(col,.72); q[d<5.5]=H2(0x5A5470); q[d<3.5]=H2(0xC0705E)
STR=np.random.default_rng(21).random((90,5))
def process(t):
    im=PRC.copy(); go=ss(*GO,t); dx=int(round(go*402)); sp=t if GO[0]<t<CUTT[1]+.6 else GO[0] if t<=GO[0] else CUTT[1]+.6
    if dx: 
        X_=np.arange(89,467); im[241:256,89:467]=PRC[241:256][:,SLAB[0]+(X_-SLAB[0]-dx)%SLAB[1]]; im[190:258,466:476]=PRC[190:258,466:476]
    rect(im,484,224,96,44,H2(0x100D1C)); im[222:230,484:582]=PRC[222:230,484:582]
    a=(sp-GO[0])*2.6; gear(im,*GEARS[1],-a+.22,H2(0x8E8C96)); gear(im,*GEARS[0],a,H2(0x9C9AA3))
    s,m=SHEET,PM; X0=PX0+dx; vis=m.copy(); XX=X0+np.arange(m.shape[1]); vis[:,XX>526]=False; vis[:,(XX>=466)&(XX<474)]=False
    if vis.any(): spr(im,(s,vis),X0,230)
    if dx>300: im[190:272,466:474]=PRC[190:272,466:474]
    if SCAN[0]-.2<t<SCAN[1]:                                               # the beam reads the sheet from side to side
        k=((t-SCAN[0])/(B*2))%2; k=k if k<1 else 2-k; x=int(130+56*k); rect(im,x,200,2,48,H2(0x7CF5C0)); rect(im,x-1,200,4,48,H2(0x3FB38C),.35); halo(im,x,244,26,(120,190,90),.6); halo(im,140,196,24,(110,170,80),.5)
    for k in range(22):                                                    # what was read runs up the pipes and is stored
        T=SCAN[0]+B*.5*(k+1); u=(t-T)/1.05
        if 0<u<1: x,y=pipe(u); rect(im,x-2,y-2,5,5,H2(0x2E9A78)); rect(im,x-1,y-1,3,3,H2(0xC9FFE6)); halo(im,x,y,13,(110,160,70),.5)
    for k,(x,y) in enumerate(LEDS):
        T=SCAN[0]+B*.5*(min(21,k)+1)+1.05; 
        if t>T: rect(im,x-2,y-2,5,5,H2(0x67F0A0) if int(t*5+k*3)%7 else H2(0x2E8F60)); halo(im,x,y,9,(70,130,40),.5)
        if 0<t-T<.14: rect(im,x-40,y-5,44,11,H2(0x67F0A0),.35)
    for p,q,c,d,e in STR:                                                  # ribbons under the blades
        T=CUTT[0]+p*(CUTT[1]-CUTT[0]); u=t-T
        if u<0: continue
        y=264+190*u*u; fl=280-int(e*14); x=508+q*48+math.sin(u*9+e*6)*2; h=5+int(4*d)
        if y<fl: rect(im,x,y,2,h,H2(0xF1E0BE) if c>.3 else H2(0xCDB694))
        else: rect(im,x,fl-3,2,8,H2(0xF1E0BE) if c>.3 else H2(0xB9A07E))
    im[282:300,480:580]=PRC[282:300,480:580]
    if t>CUTT[0]-.3: 
        k=.5+.5*math.sin((t-CUTT[0])*2*math.pi/(B*2)); f=1-ss(CUTT[1],CUTT[1]+.6,t); halo(im,586,148,60,(20,20,150),(.25+.6*k)*f); rect(im,579,141,14,10,mix(H2(0x7A3038),H2(0xFF5A58),k*f))
    halo(im,82,50,70,(20,70,90),.45*(1 if int(t*6)%13 else .7)); return im
# ---- 5. the originals are carried out
MV=n_(76); MVL=n_(92)
_J=A_.jobs; _t0=[j[0] for j in _J]; MT=[MV+(a-min(_t0))/(max(_t0)-min(_t0))*(MVL-MV-1.5) for a in _t0]; MA=[a+1.15+.3*j[6][0] for a,j in zip(MT,_J)]
def move(t):
    got=sum(t>=a for a in MA)/len(MA); im=A_.base(t,lambda j:t>=MA[j],1.,1.,.8 if MV<t<MVL else 0,.45*(1-got))
    for i,(t0,a,b,c,d,sp,r,k) in enumerate(_J):
        u=(t-MT[i])/(MA[i]-MT[i])
        if 0<=u<1: e=u*u*(3-2*u); x0=60+int(r[1]*3)*104; y0=130+r[2]*110; x=lerp(x0,(a+c)/2,e); y=lerp(y0,(b+d)/2,e)-math.sin(math.pi*u)*(22+30*r[1]); spr(im,sp,x-3,y-4)
        elif 0<=t-MA[i]<.10: rect(im,a,b,c-a,d-b,(150,220,255),.45)
    if on(t,n_(74)): tag(im,LN['L031'],72,30,176,AMBER,tint(AMBER,.7),(16,24,40))
    if t>MV and t<MVL+.3: tag(im,LN['L032'],72,58,64,H2(0xFFE9C8),tint(AMBER,.5),(16,24,40)); bar(im,146,63,100,10,got,AMBER,(26,30,44))
    if on(t,MVL+.35): tag(im,LN['L033'],398,30,164,INK,H2(0x9BE8C4),H2(0x9BE8C4),f='b')
    return im
# ---- 6. HUMAN's copy is spoiled
_uu=(UT-UT.min())/(UT.max()-UT.min()); CT=np.round((106.5+_uu*8)*2)/2; CT=np.array([n_(q) for q in CT])
COPY=dict(x=196,y=62,w=248,h=152)
def scram(im,x,y,w,h,k,seed):
    r=np.random.default_rng(seed)
    for _ in range(int(k*16)):
        j=int(r.integers(0,h-6)); g=int(r.integers(2,7)); q=im[y+j:y+j+g,x:x+w]; q[:]=np.roll(q,int(r.normal(0,26*k)),1)
        if r.random()<.6: rect(im,x+r.integers(0,w-30),y+j,r.integers(6,30),g,[(70,60,240),(230,210,90),(30,20,80)][int(r.integers(0,3))])
def copy(t):
    im=DC.copy(); off=LED&((XI//9*5+YI//9*3+int(t*9))%6==0); im[off]=(110,84,30); bad=0
    for (x,y,w,h),a in zip(UN,CT):
        u=t-a
        if u<0: continue
        bad+=1; q=im[y:y+h,x:x+w]; m=LED[y:y+h,x:x+w]; r=np.random.default_rng(int(a*1000)+int(t*(14 if u<.5 else 3))); q[:]=np.clip(q*np.array((.62,.60,1.15)),0,255).astype(np.uint8); q[m]=(74,66,250) if int(t*6+a*5)%3 else (30,24,110)
        for _ in range(4 if u<.6 else 1): j=int(r.integers(0,h-4)); g=int(r.integers(2,5)); q[j:j+g]=np.roll(q[j:j+g],int(r.integers(-14,15)),1); rect(im,x+r.integers(0,w-20),y+r.integers(2,h-3),r.integers(5,22),2,[(70,60,240),(250,220,90),(30,20,80)][int(r.integers(0,3))])
    f=bad/len(UN); im=grade(im,(1-.24*f,1-.24*f,1+.10*f)); halo(im,320,-10,330,(20,16,120),.6*f); c=COPY; x,y,w,h=c['x'],c['y'],c['w'],c['h']; hit=n_(107); sp=t>hit
    rect(im,x-6,y-6,w+12,h+12,(12,8,8)); rect(im,x-4,y-4,w+8,h+8,H2(0x3A5A68) if not sp else H2(0x7A2430)); rect(im,x,y,w,h,H2(0x0B2430) if not sp else H2(0x240C16)); rect(im,x,y,w,18,H2(0x14495A) if not sp else H2(0x5A1420)); ctxt(im,LN['L006'],x+10,y+9,CYAN if not sp else H2(0xFF9AA0),1,'b',an='l')
    K=im[y:y+h,x:x+w].copy(); ctxt(im,LN['L002'],320,y+52,CREAM,4,'b'); A,B_=half('L003'); ctxt(im,A,320-46,y+100,CYAN,2,'r'); ctxt(im,B_,320+50,y+100,CYAN,2,'r')
    if sp:
        k=min(1,.35+.65*(t-hit)/1.2); q=int(t*(14 if t<hit+1.3 else 4)); scram(im,x+2,y+20,w-4,h-22,k,q)
        if on(t,n_(110)): rect(im,x+14,y+h-26,w-28,20,H2(0x8E1C28)); ctxt(im,LN['L005'],320,y+h-16,WHITE,1,'b')
    if on(t,n_(102)): tag(im,LN['L038'],232,30,176,RED2,RED)
    return im
def both(t):
    u=t-SC['both']; im=A_.base(t,lambda j:True,1.,1.,0,0)
    for z,(x,y,w,h) in enumerate(A_.un):
        q=im[y:y+h,x:x+w]; q[:]=np.clip(q*np.array((.60,.56,1.2)),0,255).astype(np.uint8); r=np.random.default_rng(z*17+int(t*3))
        for lx in (6,8,38,43): rect(im,x+lx,y+6,3,3,(74,66,250) if (int(t*5)+z+lx)%3 else (30,24,110))
        j=int(r.integers(0,h-3)); q[j:j+2]=np.roll(q[j:j+2],int(r.integers(-9,10)),1)
    halo(im,160,170,190,(16,10,90),.55); halo(im,480,150,200,(20,60,90),.35*ss(n_(120),n_(123),t))
    if on(t,n_(117)): tag(im,LN['L039'],108,30,104,RED2,RED)
    if on(t,n_(119)): tag(im,LN['L040'],398,30,164,INK,H2(0x9BE8C4),H2(0x9BE8C4),f='b')
    return im
# ---- 7. the guardians put it right again
DUSK=grade(LB,(.66,.58,.56)); GFIX=[n_(131.5+1.1*k) for k in range(8)]
def guard(t):
    im=DUSK.copy()
    for i,(S_,m,d) in enumerate(SG):
        u=t-GFIX[GRP[i]]; q=im[S_]
        if u<0:
            q[m]=(q[m]*np.array((.42,.34,.40))).astype(np.uint8); X_,Y_=XI[S_],YI[S_]; g=m&(((X_//4*7+Y_//3*13+i*5+int(t*(3+i%2)))%9)<2); q[g]=(58,44,190)
        elif u<.34: q[m]=np.clip(q[m]*.6+np.array((190,240,170))*(.5 if u<.14 else .28),0,255).astype(np.uint8)
        else: q[m]=np.clip(q[m]*1.35,0,255).astype(np.uint8)
    f=sum(t>=g for g in GFIX)/8; halo(im,320,140,240,(110,130,60),.35+.35*f); g,a=GUAb; h,w=a.shape; x,y=320-w//2,140-h//2; o=cv2.dilate(np.pad(a,2).astype(np.uint8),np.ones((5,5),np.uint8))>0; stamp(im,o,x-2,y-2,H2(0x9BE8C4)); im[y:y+h,x:x+w][a]=g[a]
    for x,y in ((40,258),(600,258),(237,200),(403,200)): halo(im,x,y,52,(60,120,160),.5)
    tag(im,LN['L045'],244,30,152,H2(0x9BE8C4),H2(0x4FA98A),H2(0x0D2A2A))
    if f<1: tag(im,LN['L047'],250,212,140,H2(0xC9FFE6),H2(0x4FA98A),H2(0x0D2A2A)); 
    elif on(t,GFIX[-1]): tag(im,LN['L048'],236,212,168,INK,H2(0x9BE8C4),H2(0x9BE8C4),f='b')
    bar(im,250,242,140,8,f,H2(0x9BE8C4),H2(0x0D2A2A)); return im
# ---- 8. the original stays with people
WASRC=cv2.imread(OR+'luddite-pixel-v12/two-archives.png'); WV=((836,235,836,470),(880,250,700,394))
def leaf(im,x,y,w,h,k,lines,rd=1.,lo=.55):
    """a manuscript page on a line, held by a peg; rd: how far it has been read"""
    r=np.random.default_rng(9); e=lambda n,s:np.repeat(r.integers(0,s,n//5+2),5)[:n]
    L,R_=e(h,3),e(h,3); T_,B_=e(w,2),e(w,4); m=np.ones((h,w),bool); c=np.arange(w)[None]; q=np.arange(h)[:,None]; m&=(c>=L[:,None])&(c<w-R_[:,None])&(q>=T_[None])&(q<h-B_[None])
    o=cv2.dilate(np.pad(m,2).astype(np.uint8),np.ones((3,3),np.uint8))>0; stamp(im,o,x+2,y+3,(10,12,22),.5); stamp(im,o,x-2,y-2,H2(0x2A1710)); stamp(im,m,x,y,H2(0xF0DDB4)); inn=cv2.erode(m.astype(np.uint8),np.ones((5,5),np.uint8))>0; stamp(im,inn,x,y,H2(0xF8EACB))
    ctxt(im,LN['L002'],x+w//2,y+int(min(w,h)*.24),H2(0x3A2218),k+1,'b'); A,B2=half('L003'); s=A+'  '+B2; ctxt(im,s,x+w//2,y+int(h*.24)+15*k,H2(0x7A4A30),max(1,k-1),'r')
    y0=y+int(h*.24)+15*k+9*k; gap=5*k; n=min(lines,(y+h-y0-8)//gap); wr=np.random.default_rng(4)
    for i in range(n):
        x1=x+int(w*.12); W_=int(w*.76*(1 if i%4<3 else .55)); X_=x1
        while X_<x1+W_-3: g=int(wr.integers(3,9))*k//2; g=min(g,x1+W_-X_); lit_=(i+(X_-x1)/(w*.76))/n<rd; rect(im,X_,y0+i*gap,g,max(1,k-1),H2(0x5A3524) if lit_ else H2(0xC9B28C)); X_+=g+max(2,k)
    px=x+w//2; rect(im,px-3*k//2-1,y-6*k,3*k+2,11*k,H2(0x2A1710)); rect(im,px-3*k//2,y-6*k+1,3*k,11*k-2,H2(0xB97A48)); rect(im,px-3*k//2,y-6*k+1,1,11*k-2,H2(0xE0A86C))
def rope(im,y): 
    for x in range(0,PW): yy_=int(y+10*math.sin(math.pi*x/PW)); rect(im,x,yy_,1,3,H2(0x2A1710)); rect(im,x,yy_,1,2,H2(0xC58A4E) if x%6<4 else H2(0x8E5C30))
WA=[grade(shot(WASRC,v),g) for v,g in ((WV[0],(.60,.62,.66)),(WV[1],(.34,.36,.40)))]
def orig(t):
    p=ss(SC['orig'],n_(148),t); im=grade(shot(WASRC,boxmix(WV[0],(850,240,770,433),p)),(.60,.62,.66)) if t<n_(148) else OR2.copy(); fl=1 if int(t*7)%11 else .8
    lx=(836+190*836/640-(850-14*(1-p)))/ (lerp(836,770,p)/640); halo(im,lx,262,130,(18,70,110),.75*fl)
    rope(im,34); leaf(im,318,60,196,186,2,12); halo(im,416,130,150,(20,50,66),.42*ss(SC['orig'],n_(146),t))
    tag(im,LN['L004'],298,50,46,H2(0xFFE9C8),RED,H2(0x8E1C28),f='b')
    if on(t,n_(144)): tag(im,LN['L046'],64,60,176,H2(0xFFC9C4),RED)
    if on(t,n_(149.5)): tag(im,LN['L049'],64,90,176,INK,H2(0x9BE8C4),H2(0x9BE8C4),f='b')
    return im
OR2=grade(shot(WASRC,(850,240,770,433)),(.60,.62,.66))
def read(t):
    im=WA[1].copy(); fl=1 if int(t*7)%11 else .82; halo(im,120,250,230,(16,64,104),.75*fl); rope(im,16); rd=min(1,max(0,(t-n_(160))/(n_(178)-n_(160)))); leaf(im,170,34,300,238,3,20,rd); halo(im,320,150,230,(22,48,62),.35)
    ln=[(q,k) for q,k in ((n_(158.5),'L055'),(n_(172),'L054'))]
    if on(t,ln[0][0]): A,B_=half('L055'); tag(im,A,40,60,92,H2(0xFFE9C8),AMBER,(16,24,40),f='b'); 
    if on(t,n_(166)): tag(im,half('L055')[1],40,90,92,INK,AMBER,AMBER,f='b')
    if on(t,n_(172)): tag(im,LN['L054'],478,60,154,H2(0xFFC9C4),RED)
    return im
# ---- 9. three lines on the set, then nothing
LAST=[(Z+.7,'L059'),(Z+3.0,'L060'),(Z+5.5,'L061')]
def final(t):
    v=FULL; im=ROOM.copy(); k=1. if t<OFF else 0; im=grade(im,(.82,.80,.84)); im=roomred(im,.32*k)
    if t<OFF:
        pic=np.zeros((PH,PW,3),np.uint8); pic[:]=(16,9,18); pic=np.clip(pic+REDG[...,None]*np.array((4,2,24),np.float32),0,255).astype(np.uint8); inset(im,pic,v)
        for j,(a,s) in enumerate(LAST): 
            if t>a: ctxt(im,LN[s],320,106+j*42,H2(0xFFF0E6) if j<2 else H2(0xFF6B72),2,'r' if j<2 else 'b')
    else:
        u=t-OFF; rect(im,*SCR,(0,0,0)); cx,cy=SCR[0]+SCR[2]//2,SCR[1]+SCR[3]//2
        if u<.17: h=max(3,int(SCR[3]*(1-u/.17)**1.3)); rect(im,SCR[0],cy-h//2,SCR[2],h,H2(0xF2DAD8))
        elif u<.34: w=max(6,int(SCR[2]*(1-(u-.17)/.17)**1.4)); rect(im,cx-w//2,cy-1,w,3,WHITE)
        elif u<.6: rect(im,cx-2,cy-1,5,3,tint(WHITE,1-(u-.34)/.26))
        if u>.75: txt(im,LN['L062'],SCR[0]+14,SCR[1]+12,H2(0xC0646C),1,'r','l'); (int(t*2.4)%2==0) and rect(im,SCR[0]+20+glyph(LN['L062']).shape[1],SCR[1]+14,6,11,H2(0xC0646C))
    im=lamps(im,t,v,.8); w=(t-Z)/.5
    if w<1: im=dith(read(t),im,max(0,w))
    g=ss(END-.8,END-.1,t); return dith(im,np.zeros_like(im),g) if g>0 else im
TBL=[(0,assign),(SC['red'],red),(SC['room'],theroom),(SC['proc'],process),(SC['move'],move),(SC['copy'],copy),(SC['both'],both),(SC['guard'],guard),(SC['orig'],orig),(SC['read'],read),(Z,final)]
def scene_(t):
    f=[k for k in TBL if t>=k[0]-1e-6][-1]; im=f[1](t); i=TBL.index(f); w=(t-f[0])/.35
    if i in (3,4,6,7,8,9) and w<1: im=dith(TBL[i-1][1](f[0]-.001),im,w)
    return im
def picture(t):
    im=scene_(t)
    if SC['proc']+.35<t<Z: channel(im)
    if t<8.4 and t>1.0: 
        pw=1-ss(5.35,5.55,t)
        if pw>0:
            im0=im; o=int(round(52*(1-eo((t-1.0)/.3)))) if t<1.3 else int(52*(1-pw)); panel(im,10,CPY+o,620,42,CREAM)
    if t<T0: flood(im,t)
    for a,b in SHADE:
        if a<t<b:
            for _ in range(2 if t<T0 else 1): under(im,min(1,(t-a)/.25,(b-t)/.25))      # twice over the pile of warnings, which is full of lettering
    im=up(im)
    if 1.35<t<5.35: lay(im,acap(LN['L008']))
    for a,b,k in SUB:
        if a<=t<b: lay(im,cap(LN[k]),min(1,(t-a)/.12+.34,(b-t)/.10+.2))
    return im
CUT=[0]+[k[0] for k in TBL[1:]]+[END]
if __name__=='__main__':
    import sys
    ts=[float(q[1:])*B+T0 if q[0]=='n' else float(q) for q in sys.argv[2:]]; O=[cv2.resize(picture(t),(960,540),interpolation=cv2.INTER_AREA) for t in ts]
    while len(O)%2: O.append(O[0]*0)
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(O[i:i+2]) for i in range(0,len(O),2)]))
