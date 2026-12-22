"""HUMAN invites the guardians. One place, its own library: whatever is said is shown in the room itself, on its shelves and in its books."""
from human import *
from human import _lud
BT=.5556; b=lambda n:n*BT                                                  # beats of Future Loop, which starts on one
S=[b(n) for n in (0,16,32,52,68,92,112,124)]                               # congratulation, three books, the damage, the title, restoring, purifying, eight decades, (cut off)
X1=S[7]+.8; X2=X1+3.3; X3=X2+.95; b2=lambda n:X3+b(n); X4=b2(5); END=b2(20)
SRCG=cv2.imread(OR+'guardian-v1/guardian-library.png'); WIDE=(0,0,1672,941)
SUB=[(1.5,S[1],'G017'),(S[1],b(24),'G022'),(b(24),S[2],'G023'),(S[2],b(37),'G027'),(b(37),b(42),'G028'),(b(42),S[3],'G029'),(S[3],S[4],'G034'),(S[4],b(78),'G046'),(b(78),S[5],'G047'),(S[5],b(97),0),(b(97),b(101),1),(b(101),S[6],'G053'),(S[6],S[7],'G056'),(X3,X4,'G012'),(X4,END+1,'G059')]
_c=LN['G052'].index(',')+1; G52=(LN['G052'][:_c],LN['G052'][_c:].strip())
subline=lambda k:G52[k] if isinstance(k,int) else LN[k]
half=lambda k:[q.strip() for q in LN[k].split('/')]
def subtitle(t):
    for x,y,k in SUB:
        if x<=t<y: return acap(subline(k))
LED=(196,285,248,14)
def sign(im,t,s,p=1.,col=AMBER):
    x,y,w,h=LED
    for lx in (x+18,x+w-22): rect(im,lx,y+h+2,4,9,INK)
    ledbar(im,LED); 
    if s: ledtext(im,LED,s,col,p,1,len(s))
def signs(im,t,L):
    """[(from, text)]"""
    for i,(a,s) in enumerate(L):
        if t>=a and (i+1==len(L) or t<L[i+1][0]): sign(im,t,s,min(1,(t-a)/.2)); return
    sign(im,t,'')
def headline(im,s,u,off=-1.,y=30,col=WHITE):
    if u<0 or off>.36: return
    o=[-9,-3,1,0][min(3,int(u*20))]+gone(off); txt(im,s,320,y+o,col,2,'b',out=INK,r=2,drop=2)
def big_(im,s,cx,cy,k,u,col,off=-1.,**q):
    if u<0 or off>.36: return
    o=[12,-5,2,0][min(3,int(u*20))]+gone(off); ctxt(im,s,cx,cy+o,col,k,'b',out=INK,r=3,drop=k-1,**q)
def tophead(im,t,k=1.):
    txt(im,LN['G013'],14,4,INK,an='l',out=H2(0xF3E3C4)); txt(im,LN['G002'],626,4,INK,an='r',out=H2(0xF3E3C4)); rect(im,14,20,612,1,INK,.35); rect(im,14,20,612*min(1,t/END),1,CORAL)
MOTE=np.random.default_rng(5).random((46,5))
def motes(im,t,k=1.):
    """dust in the light of the dome"""
    for p,q,c,d,e in MOTE:
        x=190+p*260+math.sin(t*(.4+d)+e*6)*10; y=(60+q*200+t*(3+5*c))%200+58
        if (math.sin(t*(1+2*d)+e*9)>.1): rect(im,x,y,1 if c<.7 else 2,1 if c<.7 else 2,H2(0xFFF6CF),.75*k)
def lampglow(im,t,k=1.):
    for x,y,r,g in ((40,258,58,.22),(600,258,58,.22),(237,200,26,.25),(403,200,26,.25)): halo(im,x,y,r,(70,120,150),g*k*(1 if int(t*3+x)%9 else .8))
LIT=shot(SRCG,WIDE)
# ---- shelves: one of eight decades each, damaged and mended by group
ORDS=np.argsort([S_[0][1].start+S_[0][0].start*.01 for S_ in SG]); DECG=np.zeros(len(SG),int)
_xs=sorted(range(len(SG)),key=lambda i:SG[i][0][1].start)
for r_,i in enumerate(_xs): DECG[i]=r_*8//len(SG)
HURT=[b(32+q) for q in (0,1,1.5,2,3,3.5,4,5)]; _h=np.random.default_rng(8).permutation(len(SG)); LAND=[b(113+k) for k in range(8)]
def shelves(im,t,calm=0.):
    for i,(Q,m,d) in enumerate(SG):
        h=HURT[_h[i]%8]; f=LAND[DECG[i]]
        if t<h: continue
        q=im[Q]; u=t-f
        if u<0:
            v=t-h; sl=max(.5,3-2.4*calm)
            if v<.12: q[m]=np.clip(q[m]*.5+np.array((90,90,255))*.5,0,255).astype(np.uint8); continue
            q[m]=(q[m]*np.array((.42,.34,.30))).astype(np.uint8); X,Y=XI[Q],YI[Q]
            g=m&(((X//4*7+Y//3*13+i*5+int(t*(sl+i%2)))%9)<(1 if calm>.5 else 2)); q[g]=(58,44,206); g=m&(((X//5*5+Y//2*11+i*3+int(t*sl))%17)<1); q[g]=(214,196,90)
        elif u<.34: q[m]=np.clip(q[m]*.5+np.array((150,240,250))*(.55 if u<.14 else .3),0,255).astype(np.uint8)
# ---- books that open in the air
def obook(w,h,cov,op,page=CREAM):
    """an open book seen from the front; op 0 shut .. 1 open"""
    w2=max(3,int(w/2*op)); g=np.zeros((h+6,w+4,3),np.uint8); a=np.zeros((h+6,w+4),bool); c=w//2+2
    def R(x,y,ww,hh,col): g[y:y+hh,max(0,x):x+ww]=col; a[y:y+hh,max(0,x):x+ww]=True
    R(c-w2-2,2,2*w2+4,h+2,INK); R(c-w2-1,3,2*w2+2,h,cov); 
    if op>.25:
        for s in (-1,1):
            x=c-w2+1 if s<0 else c+1; R(x,1,w2-2,h-2,INK); R(x+(1 if s<0 else 0),2,w2-3,h-4,page); R(x+(1 if s<0 else 0),h-4,w2-3,1,tint(page,.78)); R(x+(1 if s<0 else 0),h-6,w2-3,1,tint(page,.88))
        R(c-1,1,2,h,tint(page,.66))
    return g,a
HEART=sprite(['..OOO...OOO..','.ORRRO.ORRRO.','ORSSRRORRRRRO','ORSRRRRRRRRRO','ORRRRRRRRRRRO','.ORRRRRRRRRO.','..ORRRRRRRO..','...ORRRRRO...','....ORRRO....','.....ORO.....','......O......'],P)
def bubble(im,x,y,w,h,col,tail):
    panel(im,x,y,w,h,col,sh=0); tx=x+8 if tail<0 else x+w-13; rect(im,tx,y+h-2,5,2,col); rect(im,tx,y+h,5,1,INK); rect(im,tx+(0 if tail<0 else 2),y+h+1,3,2,INK)
BOOKS=[(112,H2(0x2F9C86),'G019',(47,68)),(320,H2(0xE0685F),'G020',(320,150)),(528,H2(0xE0A93C),'G021',(593,68))]
def bookpic(im,i,x,y,t,u):
    if i==0:
        for k in range(5):
            n=int(30*min(1,max(0,u*2.2-k*.55))); 
            if n: rect(im,x-46,y-22+k*9,n if k<4 else n*2//3,2,H2(0x5B7C88))
        if u>1.2: z=1 if int((t/BT)*1)%2 else 0; spr(im,scale(HEART,2),x+11,y-16-z)
    elif i==1:
        if u>.25: bubble(im,x-47,y-22,34,17,MINT,-1); [rect(im,x-40+k*8,y-15-(int(t*6)%4==k),4,4,INK) for k in range(3)]
        if u>.9: bubble(im,x+9,y-8,36,17,YELLOW,1); [rect(im,x+17+k*8,y-1-(int(t*6+2)%4==k),4,4,INK) for k in range(3)]
        if u>1.6: bubble(im,x-45,y+7,34,15,BLUE,-1); rect(im,x-38,y+13,20,2,INK)
    else:
        if u>.3: spr(im,scale(FLOWER,2),x-43,y-17)
        for k in range(4):
            n=int(32*min(1,max(0,u*1.6-.6-k*.45)))
            if n: rect(im,x+10,y-18+k*9,n,2,H2(0x5B7C88))
def flow(im,t,a,z,src,dst,n,col,seed,bow=40):
    r=np.random.default_rng(seed).random((n,4))
    for p,q,c,d in r:
        u=(t-a-p*max(.1,(z-a-.9)))/(.75+.3*c)
        if 0<u<1:
            e=u*u*(3-2*u); x=lerp(src[0]+(q-.5)*40,dst[0]+(d-.5)*24,e); y=lerp(src[1]+(c-.5)*16,dst[1],e)-math.sin(math.pi*u)*bow*(q+.4); rect(im,x,y,3 if c>.6 else 2,3 if c>.6 else 2,col); rect(im,x-(dst[0]-src[0])*.012,y,1,1,WHITE)
def s1(im,t):
    lampglow(im,t); motes(im,t); off=t-(S[1]-.42)
    for k,(T,x,y) in enumerate(((b(4),100,296),(b(4),540,296),(b(8),100,296),(b(8),540,296),(b(12),320,250))): confetti(im,t,T,x,y,46,20+k,90+(-16 if x<300 else 16 if x>340 else 0),26,215,4.6)
    if t>b(4): burst(im,320,118,t-b(4),WHITE,16,150)
    big_(im,LN['G014'],320,116,5,t-b(4),YELLOW,off); big_(im,LN['G015'],320,176,2,t-b(7),WHITE,off-.04); 
    if t>b(9): txt(im,LN['G016'],320,196+gone(off-.08)+(3 if t<b(9)+.06 else 0),CREAM,1,'b',out=INK)
    signs(im,t,[(b(2),half('G060')[0]),(b(9),half('G060')[1])])
def s2(im,t):
    lampglow(im,t); motes(im,t); off=t-(S[2]-.35); headline(im,LN['G018'],t-S[1]-.1,off)
    for i,(x,c,key,frm) in enumerate(BOOKS):
        T=S[1]+b(1+2*i); u=(t-T)/.62
        if u<0: continue
        e=eo(u); X=lerp(frm[0],x,e); Y=lerp(frm[1],150,e)-math.sin(math.pi*min(1,u))*18+(2*math.sin(t*2.2+i*2) if u>1 else 0)+gone(off-.03*i); op=ss(.45,1.05,u); z=.45+.55*e
        g=obook(int(104*z)//2*2,int(66*z),c,max(.10,op)); spr(im,g,X-g[1].shape[1]//2,Y-g[1].shape[0]//2)
        v=t-T-.68
        if v>0:
            bookpic(im,i,int(X),int(Y),t,v); w=glyph(LN[key],1,'b').shape[1]+18
            if v>.15: panel(im,int(X)-w//2,int(Y)+40,w,19,CREAM); ctxt(im,LN[key],int(X),int(Y)+49,INK)
        if t>b(24)+i*b(1)/2: flow(im,t,b(24)+i*.28,S[2]-.2,(x,140),(320,200),26,(H2(0xBDF7E0),H2(0xFFB9AE),H2(0xFFE59A))[i],30+i)
    k=ss(b(25),b(28),t)*(1-ss(S[2]-.4,S[2],t)); halo(im,320,196,86,(70,130,150),.6*k)
    signs(im,t,[(0,half('G060')[1]),(b(24),half('G060')[0])])
BAN=[(227,118),(394,118)]
def banners(im,p):
    """the two banners at the gate turn red while HUMAN names its enemy"""
    for x,y in BAN:
        h=int(66*p)
        if h<4: continue
        for j in range(h):
            w0=0 if j<44 else j-44
            if j<48: rect(im,x,y+j,20,1,H2(0xA91D2C))
            else: d=min(10,(j-48)); rect(im,x,y+j,10-d//2 if d<16 else 2,1,H2(0xA91D2C)); rect(im,x+10+d//2,y+j,10-d//2,1,H2(0xA91D2C))
        rect(im,x,y,1,min(h,50),H2(0xF0C35A)); rect(im,x+19,y,1,min(h,50),H2(0xF0C35A))
        if p>.6: m=LUDt; stamp(im,m,x+10-m.shape[1]//2,y+14,H2(0xFFE3DC))
LUDt=_lud(17)
QM=[(47,66),(110,86),(22,168),(145,92),(593,66),(530,86),(618,168),(495,92),(22,216),(618,216)]
def qmarks(im,t,T,calm):
    for k,(x,y) in enumerate(QM):
        u=t-T-k*BT/2
        if u<0: continue
        o=[6,-3,1,0][min(3,int(u*20))]+(int(1.5*math.sin(t*3+k)) if calm else 0); panel(im,x-8,y-9+o,16,18,YELLOW if calm else CORAL,b=1,sh=1); ctxt(im,LN['G025'],x,y+o,INK if calm else WHITE)
def s3(im,t):
    calm=ss(b(42),b(43),t); red=1-calm; off=t-(S[3]-.35)
    if red>0:
        q=step(red*min(1,(t-S[2])/.3),6); im[:]=grade(im,(1-.24*q,1-.22*q,1-.06*q)); halo(im,320,0,360,(16,14,100),.55*q*(.7+.3*math.sin(t*math.pi/BT/2)))
    banners(im,step(ss(b(33),b(34.5),t)*red,12)); lampglow(im,t,1-.5*red); motes(im,t,calm)
    headline(im,LN['G024'],t-S[2]-.1,off); qmarks(im,t,b(34),calm>.5)
    A,B_=half('G026')
    def fn(T,x,y):
        g=paper(34,40,5,CREAM); spr(T,g,x+18,y+13); hh=int(t*3)%3
        for k in range(3): rect(T,x+22+((k*7+hh*5)%12),y+24+k*8,14,3,CORAL)
        ctxt(T,A,x+166,y+22,INK,2,'b'); ctxt(T,B_,x+166,y+47,H2(0x3E6470),1,'b')
    board(im,320,204,284,66,CREAM,t-b(36),off,fn,(0,0))
    signs(im,t,[(0,half('G060')[2])])
def rays(im,t,k,cx=320,cy=112):
    an=np.arctan2(yy-cy,(xx-cx)); r=np.hypot(xx-cx,yy-cy); m=((np.floor((an+t*.16)/(math.pi/9))%2)==0)&(r<250); q=np.floor(np.clip(1-r/250,0,1)*5*k+BAY*.9)/5*m
    im[:]=np.clip(im+q[...,None]*np.array((46,92,110),np.float32),0,255).astype(np.uint8)
def emblem(im,g,cx,cy,p=1.,out=H2(0xF7D98C)):
    c,a=g; h,w=a.shape; x,y=cx-w//2,cy-h//2; mm=a&(np.tile(BAY,(1,1))[max(0,y):max(0,y)+h,x:x+w]<p); o=cv2.dilate(np.pad(mm,2).astype(np.uint8),np.ones((5,5),np.uint8))>0; stamp(im,o,x-2,y-2,out); im[y:y+h,x:x+w][mm]=c[mm]
def titlecard(im,t,T,off,main,small,below):
    u=t-T; dk=min(1,u/.35)*(1-max(0,min(1,off/.3)))
    if dk>0: im[:]=dith(im,grade(im,(.46,.42,.40)),dk); rays(im,t,dk)
    if off<.3: emblem(im,GUA,320,92,min(1,u/.25)*(1-max(0,off/.3)))
    big_(im,main,320,150,4,u-b(1),YELLOW,off)
    if u>b(2.5): 
        if small: txt(im,small,320,180+gone(off-.03),MINT,1,'b',out=INK)
        s=below; w=glyph(s,1,'b').shape[1]+22; y=204+gone(off-.06)+[6,-2,0][min(2,int((u-b(2.5))*20))]; panel(im,320-w//2,y,w,22,CREAM); ctxt(im,s,320,y+11,INK)
def s4(im,t):
    off=t-(S[4]-.35); titlecard(im,t,S[3],off,LN['G031'],LN['G032'],LN['G033']); headline(im,LN['G030'],t-S[3]-.1,off)
    for k,(T,x) in enumerate(((b(53),100),(b(53),540),(b(60),100),(b(60),540))): confetti(im,t,T,x,296,40,60+k,90+(-16 if x<300 else 16),26,215,4.8)
    signs(im,t,[(0,half('G060')[1]),(b(60),half('G060')[2])])
# ---- the restorer's desk: one big book, the record on the left page and the source on the right
DESK=(20,610,470,264.5); BX,BY,BW,BH=62,65,516,226
DB_=grade(shot(SRCG,DESK),(.62,.60,.58))
def spread(im,op=1.):
    w2=int(BW/2*op); c=320; rect(im,c-w2-7,BY-3,2*w2+14,BH+10,INK); rect(im,c-w2-5,BY-1,2*w2+10,BH+6,H2(0x2F9C86)); rect(im,c-w2-5,BY-1,2*w2+10,1,H2(0x7FD9C2))
    for s in (-1,1):
        x=c-w2 if s<0 else c; rect(im,x,BY-6,w2,BH+6,H2(0xE3D3AC)); rect(im,x+(0 if s<0 else 0),BY-6,w2-(3 if s>0 else 0),BH+2,H2(0xF1E4C2)); rect(im,x+(3 if s<0 else 0),BY-6,w2-3-(3 if s>0 else 0),BH,CREAM)
        for k in range(4): rect(im,c-(k+1)*3 if s<0 else c+k*3,BY-6,3,BH,tint(CREAM,(.74,.86,.93,.97)[k]))
    rect(im,c-1,BY-6,2,BH+4,H2(0xB9A47A))
LX,RX=BX+18,344; YA,YB=168,206
ANS=[LN['G038'].split('  ')[-1].strip(),LN['G040'].split('  ')[-1].strip()]; LAB=[LN['G039'].split('  ')[0].strip(),LN['G041'].split('  ')[0].strip()]
def source(im,t,marks):
    """the right page; marks: how much of each clue has been highlighted"""
    ctxt(im,LN['G042'],449,74,H2(0x3E6470),1,'b'); rect(im,RX,86,212,1,INK,.4)
    s=LN['G043']; i=s.index('「'); a_,b_=s[:i].strip(),s[i:]; y=[112,138,184]
    for k,(line,yy_,word) in enumerate(((a_,y[0],ANS[0]),(b_,y[1],None),(LN['G044'],y[2],ANS[1]))):
        x0=RX+6
        if word:
            m=marks[0 if k==0 else 1]; p=line.index(word); x1=x0+(glyph(line[:p].rstrip(),2,'r').shape[1]+(14 if line[:p].endswith(' ') else 4) if p else 0); w=glyph(word,2,'r').shape[1]
            if m>0: rect(im,x1-3,yy_-13,int((w+6)*m),27,YELLOW)
            WORD[k]=(x1,yy_)
        ctxt(im,line,x0,yy_,INK,2,'r',an='l')
WORD={}
def stampmark(im,s,x,y,u,col=MINT):
    if u<0: return
    k=3 if u<.05 else 2; w=glyph(s,2,'b').shape[1]+26; 
    if u<.05: w=int(w*1.3)
    h=34 if k==2 else 44; panel(im,x-w//2,y-h//2,w,h,col); rect(im,x-w//2+4,y-h//2+4,w-8,1,INK,.5); rect(im,x-w//2+4,y+h//2-5,w-8,1,INK,.5); ctxt(im,s,x,y,INK,2,'b')
    burst(im,x,y,u,YELLOW,14,w*.7)
def flower(im,x,y,k): spr(im,scale(FLOWER,k),x-13*k//2,y-6*k)
FA,FB=b(80),b(84); STP=b(87); FIXT=b(102); STP2=b(106)
_dm=LIT.copy(); shelves(_dm,S[4],1.); _dk=(np.abs(_dm.astype(int)-LIT).sum(2)>0).astype(np.uint8); SRCD=SRCG.copy(); _dk=cv2.resize(_dk,(1672,941),interpolation=cv2.INTER_NEAREST)>0; SRCD[_dk]=cv2.resize(_dm,(1672,941),interpolation=cv2.INTER_NEAREST)[_dk]      # the shelves are still damaged while the camera goes to the desk
def desk(t):
    p=ss(S[4]-.05,S[4]+1.0,t); q=ss(S[6]-.55,S[6]+.35,t)
    if p<1: im=shot(SRCD,boxmix(WIDE,DESK,p)); im=grade(im,(1-.38*p,1-.40*p,1-.42*p))
    else: im=DB_.copy()
    o=min(1,max(0,(t-S[4]-.55)/.35)); 
    if o<=0: return im
    spread(im,eo(o)*.96+.04 if o<1 else 1.)
    if o<1: return im
    second=t>=S[5]; flip_=(t-S[5])/.5
    if not second or flip_<.5:
        ctxt(im,LN['G036'],190,74,H2(0x3E6470),1,'b'); rect(im,LX,86,220,1,INK,.4); ctxt(im,LN['G037'],190,116,INK,3,'b')
        for k,yy_ in enumerate((YA,YB)):
            ctxt(im,LAB[k],LX+8,yy_,H2(0x3E6470),2,'r',an='l'); T=(FA,FB)[k]
            wt=int(t*3)%2==0 and t<T; rect(im,LX+72,yy_-14,132,28,H2(0xFFE9A8) if wt else H2(0xF1E4C2)); rect(im,LX+72,yy_+13,132,2,INK)
            if t>=T+.6: ctxt(im,ANS[k],LX+138,yy_,H2(0xC24A3C) if t<T+.75 else INK,2,'b')
        source(im,t,(ss(b(74),b(76),t),ss(b(76.5),b(78),t)) if not second else (0,0))
        for k,T in enumerate((FA,FB)):                                     # the clue leaves the source and settles in its blank
            u=(t-T)/.6
            if 0<=u<1: e=ss(0,1,u); w=glyph(ANS[k],2,'b').shape[1]; x0,y0=WORD[0 if k==0 else 2]; ctxt(im,ANS[k],lerp(x0+w/2,LX+138,e),lerp(y0,(YA,YB)[k],e)-26*math.sin(math.pi*u),H2(0xC24A3C),2,'b',out=WHITE)
        if t>STP: stampmark(im,LN['G045'],190,254,t-STP); 
        if t>STP+.15: flower(im,296,112,2 if t>STP+.25 else 1); [rect(im,296+math.cos(k)*(20+(t-STP)*14),112+math.sin(k*1.7)*14+(t-STP)*9*(1+k%3),2,2,CORAL) for k in range(8) if t<STP+2.4]
    else:
        ctxt(im,LN['G037'],190,92,INK,3,'b'); A,B_=half('G049'); fx=t>=FIXT
        sw=min(1,max(0,(t-b(101))/(FIXT-b(101))))
        if not fx:
            rect(im,LX+4,120,212,24,H2(0xE85A55)); ctxt(im,A,LX+110,132,WHITE,2,'b'); ctxt(im,B_,LX+110,156,H2(0xB23A3A),1,'b')
        r=np.random.default_rng(int(t*7)); lim=int(sw*92)
        for k in range(5):
            y=174+k*14
            if y-170<lim: rect(im,LX+10,y,200-(k==4)*70,3,H2(0x7FA3A8))
            else:
                x=LX+10+int(r.integers(-9,10)); 
                for z in range(4): rect(im,x+z*50+int(r.integers(0,8)),y+int(r.integers(-2,3)),int(r.integers(18,46)),3 if z%2 else 5,(CORAL,H2(0xB23A3A),INK)[int(r.integers(0,3))])
        if 0<sw<1: rect(im,LX-6,170+lim,232,3,WHITE); rect(im,LX-6,173+lim,232,3,H2(0x6FE3C0)); 
        if fx: ctxt(im,LN['G050'],190,140,H2(0x1F6E5C) if t<FIXT+.15 else INK,2,'b')
        if t>STP2: stampmark(im,LN['G051'],190,254,t-STP2,H2(0x8FF0CB))
        if t>STP2+.15: flower(im,296,112,2)
        source(im,t,(1,1) if t>b(98) else (0,0))
    if second and 0<=flip_<1:                                              # the left page turns
        w=int(BW/2*abs(math.cos(math.pi*flip_))); 
        if flip_<.5: rect(im,320,BY-10,w,BH+2,tint(CREAM,.90)); rect(im,320+w-2,BY-10,2,BH+2,INK,.6)
        else: rect(im,320-w,BY-10,w,BH+2,tint(CREAM,.94)); rect(im,320-w,BY-10,2,BH+2,INK,.6)
    if q>0: im=dith(im,hall(t),q)
    headline(im,LN['G035'] if not second else LN['G048'],t-(S[4]+.7 if not second else S[5]+.1),t-(S[5]-.2) if not second else t-(S[6]-.5),y=22)
    return im
# ---- eight decades come back to the shelves
COV=[H2(c) for c in (0x2F9C86,0xE0685F,0xE0A93C,0x4F8FC2,0x7C6BB5,0x5BAE6A,0xD9793F,0x3C7F8E)]
def hall(t):
    im=LIT.copy(); shelves(im,t,1.); lampglow(im,t); motes(im,t)
    for k in range(8):
        u=t-LAND[k]+.22
        if u<0: continue
        x=96+k*64; y=246; f=min(1,u/.22); Y=lerp(150,y,f*f)+([4,-2,1,0][min(3,int((u-.22)*24))] if u>=.22 else 0); w,h=46,70
        if u>=.22: rect(im,x-w//2-3,y+1,w+8,3,INK,.35)
        X=int(x-w//2); Y=int(Y-h); rect(im,X-1,Y-1,w+2,h+2,INK); rect(im,X,Y,w,h,COV[k]); rect(im,X,Y,6,h,tint(COV[k],.72)); rect(im,X+w-3,Y+2,3,h-4,CREAM); rect(im,X+10,Y+6,w-17,1,YELLOW); rect(im,X+10,Y+h-8,w-17,1,YELLOW); panel(im,X+7,Y+25,w-11,19,CREAM,sh=0,b=1); ctxt(im,str(1910+10*k),X+8+(w-12)//2,Y+34,INK)
        if u>.22: burst(im,x,y-30,u-.22,YELLOW,10,40); flow(im,t,LAND[k],LAND[k]+1.0,(x,190),(35+k*24 if k<4 else 510+(k-4)*32,90),9,H2(0xFFF3B8),70+k,20)
    headline(im,LN['G054'],t-S[6]-.3); signs(im,t,[(0,''),(S[6]+.4,LN['G055'])])
    return im
# ---- somebody else's signal
def noise(im,t,k,seed=0):
    r=np.random.default_rng(int(t*24)+seed); q=cv2.resize(r.random((90,107)).astype(np.float32),(PW,PH),interpolation=cv2.INTER_NEAREST); m=q>1-k*.45; im[m]=(im[m]*.35+q[m][:,None]*np.array((120,120,130))*.6).astype(np.uint8)
    for _ in range(int(14*k)):
        y=int(r.integers(0,PH-20)); h=int(r.integers(3,20)); im[y:y+h]=np.roll(im[y:y+h],int(r.normal(0,60*k)),1)
    im[::3]=(im[::3]*.72).astype(np.uint8)
NIGHT_=grade(LIT,(.30,.20,.16)); HMK=C.mk(64)>110
def stranger(t):
    """the same library with its lights out: every record on the shelves rises to one owner"""
    im=NIGHT_.copy(); u=t-X1
    for i,(Q,m,d) in enumerate(SG): q=im[Q]; q[m]=np.clip(q[m]*(1.5-.9*min(1,u/2.8)),0,255).astype(np.uint8)
    r=np.random.default_rng(3).random((130,4))
    for i,(p,q_,c,d) in enumerate(r):
        Q=SG[i%len(SG)][0]; x0=Q[1].start+p*(Q[1].stop-Q[1].start); y0=Q[0].start+q_*(Q[0].stop-Q[0].start); v=(u*.55+c)%1
        x=lerp(x0,320,v*v*(3-2*v)); y=lerp(y0,64,v**1.5); rect(im,x,y,2,2 if d>.4 else 1,mix(H2(0xFFD48A),CYAN,v))
    halo(im,320,64,120,(110,92,20),.75); h,w=HMK.shape; stamp(im,HMK,320-w//2,64-h//2,H2(0xA9F6FF)); rect(im,0,116,640,120,(14,8,10),.62); rect(im,0,116,640,1,CORAL); rect(im,0,235,640,1,CORAL)
    ctxt(im,LN['G005'],320,146,CREAM,3,'r',out=(14,8,10)); 
    if u>.75: ctxt(im,LN['G006'],320,198,H2(0xFF6A6A),4,'b',out=(14,8,10),r=2)
    txt(im,LN['G004'],320,250,H2(0xFF8A8A),1,'r',out=(10,6,8)); txt(im,LN['G007'],626,334,H2(0xC9D6DC),1,'m','r',out=(10,6,8))
    k=max(0,1-u/.25)+max(0,(u-3.05)/.25); 
    e=np.random.default_rng(int(t*20)); 
    for _ in range(26): y=int(e.choice([e.integers(0,40),e.integers(300,358)])); rect(im,e.integers(0,600),y,e.integers(6,60),2,(tint(CYAN,.5),tint(CORAL,.7),(70,60,60))[int(e.integers(0,3))])
    if k>0: noise(im,t,min(1,k),5)
    else: im[::3]=(im[::3]*.84).astype(np.uint8)
    return im
def bars(t):
    im=np.zeros((PH,PW,3),np.uint8); c=[H2(q) for q in (0xF2EFE2,0xF2CF5B,0x86C5EA,0x8FE0C0,0xEE7E78,0x9B8AD6,0x244B57)]
    for k in range(7): im[:260,k*640//7:(k+1)*640//7]=c[k]
    for k in range(16): im[260:,k*40:(k+1)*40]=INK if k%2 else CREAM
    panel(im,190,96,260,108,CREAM); ctxt(im,LN['G008'],320,117,INK,2,'b'); ctxt(im,LN['G009'],320,150,INK,3,'b'); ctxt(im,LN['G010'],320,183,H2(0x3E6470),1,'b'); return im
def back(t):
    u=t-X3; im=LIT.copy(); lampglow(im,t); motes(im,t)
    if t<X4: 
        off=t-(X4-.3); big_(im,LN['G011'],320,128,3,u-.15,YELLOW,off); headline(im,'',-1); signs(im,t,[(0,LN['G001'])])
    else:
        z=ss(END-3.0,END+.2,t); 
        if z>0: im=shot(SRCG,boxmix(WIDE,(690,360,290,163),z)); 
        off=t-(END-2.7); titlecard(im,t,X4,off,LN['G031'],None,LN['G058']); headline(im,LN['G057'],t-X4-.1,off)
        for k,(T,x) in enumerate(((X4+b(1),100),(X4+b(1),540),(b2(9),100),(b2(9),540),(b2(13),320))): confetti(im,t,T,x,296,46,90+k,90+(-16 if x<300 else 16 if x>340 else 0),26,215,4.8)
        if z<=0: signs(im,t,[(0,half('G060')[2])])
    return im
def scene_(t):
    if t<S[4]:
        z=eo((t-.1)/2.1)
        im=shot(SRCG,boxmix((506,0,660,371.4),WIDE,ss(.1,2.2,t))) if t<2.2 else LIT.copy()
        if t>=2.2: shelves(im,t,ss(b(42),b(43),t))
        if t<2.2: return im
        (s1 if t<S[1] else s2 if t<S[2] else s3 if t<S[3] else s4)(im,t); return im
    if t<S[6]+.35: return desk(t)
    if t<X1:
        im=hall(t)
        if t>S[7]: 
            tophead(im,t); cpanel(im,t); k=min(1,(t-S[7])/.45); noise(im,t,.35+.65*k)
            if t>S[7]+.12: rect(im,170,158,300,38,INK); rect(im,172,160,296,1,CORAL); ctxt(im,LN['G003'],320,177,CREAM,2,'b')
        return im
    if t<X2: return stranger(t)
    if t<X3: return bars(t)
    return back(t)
quiet=lambda t:S[7]<t<X3
def picture(t):
    im=scene_(t)
    if not quiet(t):
        if t>1.5: tophead(im,t)
        cpanel(im,t)
    g=ss(END-.9,END-.1,t)
    if g>0: im=dith(im,np.full_like(im,CREAM),g)
    if t<.3: im=dith(np.full_like(im,CREAM),im,t/.3)
    im=up(im); c=None if quiet(t) or g>.5 else subtitle(t)
    if c is not None: lay(im,c)
    return im
CUT=[0,S[1],S[2],S[3],S[4],b(80),S[5],b(102),S[6],S[7],X2,X4,END]
if __name__=='__main__':
    import sys
    ts=[float(q) for q in sys.argv[2:]]; O=[cv2.resize(picture(t),(960,540),interpolation=cv2.INTER_AREA) for t in ts]
    while len(O)%2: O.append(O[0]*0)
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(O[i:i+2]) for i in range(0,len(O),2)]))
