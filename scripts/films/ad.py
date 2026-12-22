from city import *
# ---- small pictures, one pixel = one pixel of the grid
P=dict(O=INK,W=CREAM,w=H2(0xD9CFAE),M=MINT,m=H2(0x6FC3A4),Y=YELLOW,y=H2(0xD79A35),R=CORAL,r=H2(0xB43F42),B=BLUE,b=H2(0x5F9CC8),K=H2(0x0E2630),G=H2(0x3FB37F),L=H2(0x8A5A3C),l=H2(0xB98052),V=H2(0xF7C15A),S=WHITE)
CASE=sprite(['.......OOOOOOOO.......','......OllllllllO......','......OlOOOOOOlO......','.OOOOOOOOOOOOOOOOOOOO.','OllllllllllllllllllllO','OlLLLLLLLLLLLLLLLLLLlO','OLLLLLLLLLLLLLLLLLLLLO','OLLLLLLLLOOOOLLLLLLLLO','OOOOOOOOOOVVOOOOOOOOOO','OLLLLLLLLOVVOLLLLLLLLO','OLLLLLLLLOOOOLLLLLLLLO','OLLLLLLLLLLLLLLLLLLLLO','OLLLLLLLLLLLLLLLLLLLLO','OLLLLLLLLLLLLLLLLLLLLO','.OOOOOOOOOOOOOOOOOOOO.'],P)
COIN=[sprite(r,P) for r in (['...OOOOO...','.OOVVVVVOO.','.OVSSVVVVyO','OVSVVOVVVyO','OVSVOOVVVyO','OVVVVOVVVyO','OVVVVOVVVyO','OVVVOOOVVyO','.OVVVVVVyyO','.OOyyyyyOO.','...OOOOO...'],['...OOOO...','..OVVVVO..','.OVSVVVyO.','.OVSVVVyO.','.OVSVOVyO.','.OVVVOVyO.','.OVVVOVyO.','.OVVVVVyO.','.OVVVVVyO.','..OyyyyO..','...OOOO...'],['....OO....','...OVyO...','...OSyO...','...OSyO...','...OVyO...','...OVyO...','...OVyO...','...OVyO...','...OVyO...','...OVyO...','....OO....'])]
COIN.append(COIN[1])
def flip(s): return s[0][:,::-1].copy(),s[1][:,::-1].copy()
def scale(s,k): return s[0].repeat(k,0).repeat(k,1),s[1].repeat(k,0).repeat(k,1)
def draw_ico(w,h,fn):
    i=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(i); d.fontmode='1'; fn(d,i); a=np.asarray(i); return a[...,2::-1].copy(),a[...,3]>127
rgb=lambda c:tuple(int(v) for v in c[::-1])
def chip(col,label='AI',s=34):
    def f(d,i):
        o,c=rgb(INK),rgb(col)
        for k in range(5):
            q=7+k*((s-14)//4)
            for a in ((q-1,0,q+1,s-1),(0,q-1,s-1,q+1)): d.rectangle(a,fill=o)
        d.rectangle((4,4,s-5,s-5),fill=o); d.rectangle((6,6,s-7,s-7),fill=c); d.rectangle((6,6,s-7,6),fill=rgb(mix(col,WHITE,.6))); d.rectangle((6,s-7,s-7,s-7),fill=rgb(tint(col,.8))); d.rectangle((8,8,9,9),fill=o)
    g,a=draw_ico(s,s,f); m=glyph(label,1,'b'); y=(s-11)//2-1; x=(s-m.shape[1])//2; q=g[y:y+m.shape[0],x:x+m.shape[1]]; q[m]=INK; return g,a
def paper(w=34,h=40,lines=0.,col=CREAM):
    def f(d,i):
        o=rgb(INK); d.polygon([(0,0),(w-10,0),(w-1,9),(w-1,h-1),(0,h-1)],fill=o); d.polygon([(2,2),(w-11,2),(w-3,10),(w-3,h-3),(2,h-3)],fill=rgb(col)); d.polygon([(w-11,2),(w-11,10),(w-3,10)],fill=rgb(tint(col,.8))); d.line([(w-11,2),(w-11,10),(w-3,10)],fill=o)
        for k in range(5):
            p=min(1,max(0,lines-k)); n=int((w-13-(k==4)*9-(k==0)*8)*p)
            if n>0: d.rectangle((6,8+k*6,6+n,9+k*6),fill=rgb(H2(0x5B7C88)))
    return draw_ico(w,h,f)
PENCIL=sprite(['.........OO.','........ORRO','.......OwRRO','......OYYwO.','.....OYYyO..','....OYYyO...','...OYYyO....','..OYYyO.....','.OWYyO......','.OWWO.......','OKOO........','OO..........'],P)
def puzzle(u):
    """three pieces in place, the fourth drops in"""
    g=np.zeros((46,46,3),np.uint8); a=np.zeros((46,46),bool); cols=[BLUE,YELLOW,CORAL,MINT]
    def pc(x,y,c,tabs):
        def bl(X,Y,w,h,cc): 
            X,Y=int(X),int(Y); g[max(0,Y):Y+h,max(0,X):X+w]=cc; a[max(0,Y):Y+h,max(0,X):X+w]=True
        for dx,dy in tabs: bl(x+7+dx*10-1,y+7+dy*10-1,8,8,INK)
        bl(x,y,20,20,INK); bl(x+2,y+2,16,16,c); bl(x+2,y+2,16,1,mix(c,WHITE,.6)); bl(x+2,y+17,16,1,tint(c,.82))
        for dx,dy in tabs: bl(x+7+dx*10+(1 if dx==0 else -2 if dx>0 else 1),y+7+dy*10+(1 if dy==0 else -2 if dy>0 else 1),4 if dx==0 else 7,4 if dy==0 else 7,c)
    o=int(round(12*(1-eo(u)))); pc(3,22,cols[2],[]); pc(3,3,cols[0],[(1,0)]) ; pc(22,22,cols[3],[(-1,0)])
    if u>0: pc(22+o,3-o,cols[1],[(0,1)])
    return g,a
FLOWER=sprite(['.....RRR.....','....RRRRR....','.RRRRRRRRRRR.','RRRRRSSSRRRRR','RRRRSSSSSRRRR','RRRSSSRSSSRRR','.RRSSRRRSSRR.','.RRRSSRSSRRR.','RRRRRSSSRRRRR','RRRRRRSRRRRRR','RRRR.RRR.RRRR','.RR..RRR..RR.'],P)
CHECK=sprite(['.........GG','........GGG','.......GGG.','GG....GGG..','GGG..GGG...','.GGGGGG....','..GGGG.....','...GG......'],P)
BOOK5=sprite(['OOOOOOO','ORRRRWO','ORRRRWO','ORYYRWO','ORRRRWO','ORRRRWO','OOOOOOO'],P)
CURSOR=sprite(['O..........','OO.........','OSO........','OSSO.......','OSSSO......','OSSSSO.....','OSSSSSO....','OSSSSSSO...','OSSSSSSSO..','OSSSSSOOOO.','OSSOSSO....','OSO.OSSO...','OO..OSSO...','O....OSSO..','.....OSSO..','......OO...'],P)
C=City()
_lk=np.asarray(Image.open(OR+'identity/human-lockup.png').convert('RGBA')).astype(np.float32)[...,3]
def _part(y0,y1,h):
    q=_lk[y0:y1]; xs=np.where((q>90).any(0))[0]; ys=np.where((q>90).any(1))[0]; q=q[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; return cv2.resize(q,(int(h*q.shape[1]/q.shape[0]),h),interpolation=cv2.INTER_AREA)>100
LMARK,LWORD=_part(60,700,74),_part(700,880,19)
def white(im,m,x,y,r=2,drop=3,out=DEEP):
    o=cv2.dilate(np.pad(m,r).astype(np.uint8),np.ones((2*r+1,)*2,np.uint8))>0
    for d in range(drop,-1,-1): stamp(im,o,x-r,y-r+d,out)
    stamp(im,m,x,y,WHITE)
def lockup(im,y,a=3):
    """the HUMAN lock-up in the sky; a: how many of its parts are there (left arc, right arc, needle and name)"""
    m=LMARK; h,w=m.shape; x=320-w//2; k=np.zeros_like(m)
    if a>=1: k[:,:int(w*.42)]=m[:,:int(w*.42)]
    if a>=2: k[:,int(w*.58):]=m[:,int(w*.58):]
    if a>=3: k=m
    if a>=1: white(im,k,x,y)
    if a>=3: white(im,LWORD,320-LWORD.shape[1]//2,y+h+8); txt(im,'Artificial General Intelligence',320,y+h+33,WHITE,1,'7',out=DEEP)
def gone(off): return -int(520*off*off+60*off) if off>0 else 0               # things leave upwards, quickly
def head(im,yr,s,u,off=-1.):
    """year plate and headline; u = seconds since it came in, off = since it was told to go"""
    if u<0 or off>.36: return
    m=glyph(s,2,'b').shape[1]; n=glyph(yr,2,'b').shape[1]+20; x=320-(m+n+12)//2; G=gone(off); o=[-7,-3,1,0][min(3,int(u*20))]+G
    panel(im,x,26+o,n,31,YELLOW); txt(im,yr,x+n/2,28+o,INK,2,'b')
    if u>.12: o=[5,1,-1,0][min(3,int((u-.12)*20))]+G; txt(im,s,x+n+12,28+o,WHITE,2,'b','l',out=INK,r=2,drop=2)
def board(im,cx,y,w,h,col,u,off,fn,legs):
    """a roof-top screen: a bright line opens into a picture, and closes the same way"""
    if u<=0: return
    q=min(1,u/.10),min(1,max(0,(u-.10)/.16)); 
    if off>0: q=1-min(1,max(0,(off-.14)/.10)),1-min(1,off/.14)
    if q[0]<=0: return
    x=int(cx-w//2)
    for lx in (-legs[1],legs[1]): rect(im,cx+lx-2,y+h,4,legs[0],INK); rect(im,cx+lx-1,y+h,2,legs[0],H2(0xC9D3D6))
    k=int(h/2*q[1])
    if k<2: ww=int(w*q[0]); rect(im,cx-ww//2,y+h//2-1,ww,3,WHITE); return
    T=im.copy(); panel(T,x,y,w,h,col,sh=0); fn(T,x,y); a,b=y+h//2-k,y+h//2+k+(h&1); im[a:b,x:x+w]=T[a:b,x:x+w]
    if q[1]<1: rect(im,x,a,w,1,WHITE); rect(im,x,b-1,w,1,WHITE)
    else: rect(im,x+3,y+h,w-3,2,INK,.35)
def confetti(im,t,T0,x0,y0,n,seed,ang=90,spr_=34,v=190,life=6.):
    n=int(n*1.9); v*=1.45
    u=t-T0
    if not 0<u<life: return
    r=np.random.default_rng(seed); a=np.radians(ang+r.uniform(-spr_,spr_,n)); V=v*r.uniform(.45,1.1,n); k=2.6; e=(1-np.exp(-k*u))/k; vt=r.uniform(20,40,n)
    X=x0+np.cos(a)*V*e+np.sin(u*r.uniform(2,5,n)+r.random(n)*6)*4*min(1,u); Y=y0-np.sin(a)*V*e+vt*u*min(1,u*.9); c=r.integers(0,5,n); f=(u*r.uniform(5,11,n)+r.random(n)*4).astype(int)%4
    for i in range(n):
        if Y[i]<306: w,h=((4,3),(3,4),(4,1),(2,4))[f[i]] if i%3 else ((3,2),(2,3),(3,1),(1,3))[f[i]]; rect(im,X[i],Y[i],w,h,(CORAL,YELLOW,MINT,WHITE,H2(0xB99CF0))[c[i]])
def burst(im,x,y,u,col,n=10,r=26):
    if 0<=u<.45:
        for k in range(n): a=2*math.pi*k/n+.3; d=r*eo(u/.45); q=2 if u<.25 else 1; rect(im,x+math.cos(a)*d-1,y+math.sin(a)*d-1,q,q,col)
def header(im,t): txt(im,LN['C001'],14,4,INK,an='l'); txt(im,LN['C002'],626,4,INK,an='r'); rect(im,14,20,612,1,INK,.28); rect(im,14,20,612*min(1,t/63),1,CORAL)
HALF=lambda k:[q.strip() for q in LN[k].split('/')]
S16,S25,S34,S41,S47=map(HALF,('C016','C025','C034','C041','C047'))
YL=H2(0xFFDF80); CL=H2(0x9BF0F0); RL=H2(0xFF6A6A)
# ---- subtitle plate: always there while the broadcast runs
CPY=309
def cpanel(im,t): 
    o=int(round(52*(1-eo((t-1.2)/.3)))) if t<1.5 else 0
    if o<52: panel(im,10,CPY+o,620,42,CREAM)
CAPS=[(1.5,3.95,'C004'),(4.05,7.15,'C005'),(7.25,11.62,'C014'),(11.72,16.9,'C015'),(17.05,19.15,'AI를 이용한 부정행위에,'),(19.2,22.95,'수능은 물론! 각종 시험이 뚫렸어요.'),(23.1,28.9,'C024'),(29.2,33.95,'C032'),(34.05,36.92,'여러 분야를 배우고 해결하는 AI를'),(36.97,40.0,'우린 AGI라고 불러요!'),(40.15,45.0,'C039'),(45.1,50.85,'C040'),(50.98,54.55,LN['C043']+' '+LN['C044']),(54.7,57.35,'C045'),(57.48,67.2,'C046')]
CAPS=[(a,(CAPS+[(67.2,0,0)])[i+1][0],k) for i,(a,b,k) in enumerate(CAPS)]        # one line hands over straight to the next: the plate is never blank
assert '|'.join(q[2] for q in CAPS[4:6]).replace('|',' ')==LN['C023'] and ' '.join(q[2] for q in CAPS[8:10])==LN['C033']
@functools.lru_cache(None)
def acap(s):
    w=int(CF.getlength(s))+16; i=Image.new('L',(w,100),0); ImageDraw.Draw(i).text((w/2,50),s,font=CF,fill=255,anchor='mm'); a=np.asarray(i).astype(np.float32)[...,None]/255; return np.array(INK,np.float32)*a,1-a,(W-w)//2,(CPY+21)*3-50
def adcap(t):
    for a,b,k in CAPS:
        if a<=t<b: return acap(LN.get(k,k))
# ================= the broadcast
BL=[(135,86,156,78,(13,13)),(320,62,156,80,(26,9)),(505,86,156,78,(13,13))]
def ch1(im,t):
    if t>1.55: lockup(im,24+gone(t-6.86),1+(t>1.635)+(t>1.72))
    if t>1.72: burst(im,320,62,t-1.72,WHITE,14,70)
    for T0,x,y,s in ((2.62,135,174,1),(2.62,505,174,2),(3.05,320,150,3),(3.02,78,192,4),(3.02,562,192,5)): confetti(im,t,T0,x,y,44,s,90,30,200,4.4)
def ans(i,im,x,y,w,u):
    """what comes back: homework gets written, a long text gets short, a bug gets fixed"""
    if u<=0: return
    X,Y=x+10,y+44
    if i==0:
        for k in range(3): rect(im,X,Y+7+k*9,w-20,1,INK,.22)
        for k in range(3):
            n=int((w-54-k*14)*min(1,max(0,u*2.4-k))); 
            if n>0: rect(im,X+3,Y+2+k*9,n,3,INK,.62)
        if u<1.25: j=min(2,int(u*2.4)); spr(im,PENCIL,X+4+(w-54-j*14)*min(1,u*2.4-j),Y-8+j*9)
        else: q=scale(FLOWER,2) if u<1.32 else FLOWER; spr(im,q,x+w-20-q[1].shape[1]/2,Y+10-q[1].shape[0]/2)
    elif i==1:
        p=eo((u-.55)/.35)
        for k in range(5):
            keep=k in (0,3); Y0=Y+k*6; Y1=Y+3+(k//3)*14
            if keep: yk=lerp(Y0,Y1,p); hh=3 if p<.5 else 5; ww=lerp(w-24-(k%2)*18,w-52-(k//3)*22,p); rect(im,X+(10 if p>.5 else 0),yk,ww,hh,INK,.62); 
            elif p<.9: rect(im,X,lerp(Y0,Y1 if k<3 else Y+17,p),(w-24-(k%3)*14)*(1-.3*p),3,INK,.34)
            if keep and p>.5: rect(im,X,yk,5,5,CORAL)
    else:
        rect(im,X,Y-2,w-20,34,H2(0x1B3E4B)); L=[(0,((30,CORAL),(44,WHITE))),(10,((22,MINT),(36,YELLOW),(18,WHITE))),(10,((40,BLUE),(26,WHITE))),(0,((16,CORAL),))]
        for k,(ind,tok) in enumerate(L):
            xk=X+4+ind; yk=Y+1+k*8
            for j,(ww,c) in enumerate(tok):
                if u*9>k*2+j:
                    bug=k==1 and j==1; fix=u>1.15
                    if bug: c=H2(0xFF5A5A) if not fix else H2(0x7CF0A8)
                    rect(im,xk,yk,ww,3,c)
                    if bug and not fix and int(u*8)%2: rect(im,xk,yk+4,ww,1,H2(0xFF5A5A))
                xk+=ww+4
        if u>1.2: spr(im,CHECK,x+w-24,Y+9)
def ch2(im,t):
    u=t-7.25; head(im,LN['C006'],LN['C007'],u-.02,t-16.25); say=(11.75,12.76,13.64)
    ledmsgs(im,RB,t,[(7.9,11.6,S16[0],YL),(11.75,16.35,S16[1],YL)])
    for i in range(3):
        cx,y,w,h,lg=BL[i]; v=u-.65*i; hot=0<=t-say[i]<.8; col=[MINT,BLUE,YELLOW][i]; dy=-2 if 0<=t-say[i]<.10 else 0
        if v>.2: C.glasst(im,(3,0,4)[i],col,.85 if hot and int(t*12)%2 else .45)
        def fn(T,x,Y,i=i,v=v,w=w,hot=hot):
            rect(T,x+3,Y+3,w-6,17,CORAL if hot else INK); txt(T,LN[('C008','C009','C010')[i]],x+w/2,Y+5,CREAM); q=LN[('C011','C012','C013')[i]]; n=int((v-.30)*22); X=x+w/2-glyph(q).shape[1]/2
            if n>0: txt(T,q[:n],X,Y+25,INK,an='l')
            ans(i,T,x,Y,w,v-1.0)
        board(im,cx,y+dy,w,h,col,v,t-16.24-.04*i,fn,lg)
SH=(256,70,128,104)                                                          # the exam sheet wraps the tower (close framing)
KEY=[3,1,4,2,5,1,2,3,5,4,1,3,2,2,4,5,1,3,4,2,3,5,1,4,2,1,5,3,2,4,4,1,3,5,2,1,4,2,3,5,1,2,4,3,5]
CHIPA=chip(MINT)
@functools.lru_cache(64)
def ring(r,n):
    i=Image.new('L',(2*r+3,2*r+3),0); ImageDraw.Draw(i).arc((1,1,2*r+1,2*r+1),-100,-100+n*30,fill=255,width=2); return np.asarray(i)>127
def exam(im,t):
    x,y,w,h=SH; p=eo((t-17.05)/.35)*(1-ss(28.26,28.56,t)); hh=int(h*p)
    if hh<8: return
    T=im.copy(); panel(T,x,y,w,h,CREAM,sh=0); rect(T,x+2,y+2,w-4,17,H2(0xF7A6A0)); txt(T,LN['C019'],x+w/2,y+4,INK,1,'b'); v=np.interp(t,[20.5,21.3,22.6,23.1],[0,9,35,41]) if t>20.5 else 0
    for k in range(int(v),int(v)+6):
        q=k%45; yk=y+22+(k-v)*20
        if yk>y+h-4: break
        L=T.copy(); done=t>17.5+.65*k if k<4 else True; tk=t-(17.5+.65*k) if k<4 else 9; Y=int(round(yk))
        txt(L,str(q+1),x+15,Y+3,INK)
        for z in range(5):
            X=x+28+z*12; rect(L,X+1,Y+4,7,10,H2(0xE88E8A)); rect(L,X,Y+5,9,8,H2(0xE88E8A)); rect(L,X+1,Y+5,7,8,CREAM)
            if done and z==KEY[q]-1: rect(L,X+1,Y+4,7,10,INK); rect(L,X,Y+5,9,8,INK)
        if done and tk>.10: m=ring(9,min(12,int((tk-.10)*70))); stamp(L,m,x+15-10,Y+9-10,H2(0xE8313F))
        if done and tk>.22: o=[-3,-1,1,0][min(3,int((tk-.22)*24))] if tk<1 else (-2 if t>23.2 and int((t-23.2)*5-(k-int(v)))%6==0 else 0); txt(L,LN['C020'],x+91,Y+3+o,H2(0x1F9A6C),an='l')
        a,b=max(y+20,Y-2),min(y+h-3,Y+18); 
        if b>a: T[a:b]=L[a:b]
        if k>=int(v) and Y+19<y+h-3 and Y+18>y+20: rect(T,x+6,Y+18,w-12,1,INK,.16)
    im[y:y+hh,x:x+w]=T[y:y+hh,x:x+w]
    if p<1: rect(im,x-2,y+hh,w+4,4,INK); rect(im,x-1,y+hh+1,w+2,2,H2(0xC9D3D6))
    rect(im,x+w,y+3,3,hh-3,INK,.30)
def ch3(im,t):
    ledbar(im,RB1); ledmsgs(im,RB1,t,[(17.25,18.55,S25[0].split(', ')[0]+',',YL,2),(18.62,19.92,S25[0].split(', ')[1],YL,2),(20.04,22.9,'▲ '+LN['C022']+' ▲',RL,2),(23.15,28.35,S25[1],YL,2)])
    if 20.04<t<22.9 and int((t-20.04)*4)%2==0: x,y,w,h=RB1; rect(im,x,y,w,h,H2(0x7A1F2A)); ledmsgs(im,RB1,t,[(19,22.9,'▲ '+LN['C022']+' ▲',WHITE,2)])
    exam(im,t); head(im,LN['C017'],LN['C018'],t-17.15,t-28.24)
    for sgn in (-1,1):                                                     # an AI chip on either side feeds the answers
        u=t-17.25; o=[-10,-4,1,0][min(3,max(0,int(u*18)))]; cx=320+sgn*150; cy=112+o+(int(t*3)%2 if t>18 else 0)+gone(t-28.24)
        if u>0: 
            spr(im,CHIPA,cx-17,cy-17)
            for k in range(9 if t<28.24 else 0):
                q=((t*2.2+k/9)%1); X=lerp(cx-sgn*20,320+sgn*66,q); rect(im,X-1,cy-1+round(math.sin(q*3.1)*-6),3,3,MINT); rect(im,X-1,cy+2+round(math.sin(q*3.1)*-6),3,1,INK,.5)
    if t>25.3: burst(im,256,90,t-25.36,YELLOW,12,40); burst(im,384,90,t-25.36,YELLOW,12,40)
BIGCASE=scale(CASE,2)
def icon(im,i,cx,cy,t,on=True):
    if i==0: u=(t*1.6)%6.2; s=paper(34,40,u); spr(im,s,cx-17,cy-20); k=min(4,int(u)); spr(im,PENCIL,cx-17+7+(21-(k==4)*9-(k==0)*8)*min(1,u-k) if u<5 else cx+4,cy-20+8+k*6-11)
    elif i==1: u=(t*.75)%1.6; s=puzzle(min(1,u/.35)); spr(im,s,cx-23,cy-25); 
    else: 
        o=-abs(math.sin(t*4))*3; spr(im,BIGCASE,cx-22,cy-14+o)
        for k in range(4): q=(t*1.3+k/4)%1; a=[-2.4,-1.9,-1.2,-.7][k]; rect(im,cx+math.cos(a)*(12+20*q)-1,cy-12+math.sin(a)*(8+16*q),3 if q<.6 else 1,3 if q<.6 else 1,CORAL if k%2 else INK)
    if i==1 and .35<(t*.75)%1.6<.75: burst(im,cx+10,cy-14,((t*.75)%1.6-.35),CORAL,8,18)
def ch4(im,t):
    u=t-29; head(im,LN['C026'],LN['C027'],u-.05,t-39.72); full=t>34.1
    ledmsgs(im,RB,t,[(29.7,31.8,S34[0],YL),(32.0,37.6,LN['C031'],CL),(37.8,39.8,S34[1],YL)])
    COL=[BLUE,MINT,YELLOW]; NM=('C028','C029','C030')
    for i in range(3):
        cx,y,w,h,lg=BL[i]; v=u-.4*i; act=t<30.4 or full or int((t-30.4)/.62)%3==i
        if v>.2: C.glasst(im,(3,0,4)[i],COL[i],.8 if act else .3)
        if i==1: continue
        def fn(T,x,Y,i=i,w=w,act=act):
            icon(T,i,x+w//2,Y+33,t if act else 0); txt(T,LN[NM[i]],x+w/2,Y+60,INK,1,'b')
            if not act: rect(T,x+2,Y+2,w-4,h-4,INK,.30)
        board(im,cx,y,w,h,COL[i],v,t-34.75,fn,lg)
    # one screen learns everything: the middle one widens, then becomes AGI
    cx,y,w,h,lg=BL[1]; W_=int(lerp(w,232,eo((t-34.8)/.35))); W_-=W_%2; act=t<30.4 or full or int((t-30.4)/.62)%3==1
    if t>34.8:
        for j in (1,2,0,3,4): C.glasst(im,j,MINT,.7)
    def fc(T,x,Y):
        if t<34.8:
            icon(T,1,x+W_//2,Y+33,t if act else 0); txt(T,LN['C029'],x+W_/2,Y+61,INK,1,'b')
            if not act: rect(T,x+2,Y+2,W_-4,h-4,INK,.30)
        elif t<37.0:
            for i in range(3):
                X=x+W_//2+(i-1)*72; v=t-34.95-.12*i
                if v>0: k=int(max(0,t-35.4)/.16)%3==i and t>35.4; 
                if v>0 and k: rect(T,X-33,Y+5,66,h-10,mix(COL[i],WHITE,.35))
                if v>0: icon(T,i,X,Y+33,t*1.6); txt(T,LN[NM[i]],X,Y+61,INK,1,'b')
        else:
            v=t-37.0; k=6 if v<.07 else 5; rect(T,x+3,Y+3,W_-6,h-6,H2(0x173D4A)); ctxt(T,'AGI',x+W_//2,Y+h/2-1,MINT if v>.12 else WHITE,k,'b',sh=H2(0x3E8C82),drop=3)
            for z in range(12): q=(z*37+int(t*3)*11)%(W_-16),(z*53+int(t*3)*7)%(h-14); rect(T,x+8+q[0],Y+7+q[1],2,2,(MINT,YELLOW,CORAL)[z%3])
    board(im,cx,y,W_,h,MINT,u-.4,t-39.75,fc,lg)
    if 34.45<t<35.0:
        for i in (0,2):
            for z in range(7): q=min(1,max(0,(t-34.45-z*.03)/.32)); X=lerp(BL[i][0],320,q); Y=lerp(BL[i][1]+36,BL[1][1]+40,q)-math.sin(q*3.14)*20; rect(im,X-2,Y-2,4,4,COL[i]); rect(im,X-2,Y+2,4,1,INK)
    if t>37: burst(im,204,102,t-37.05,YELLOW,12,44); burst(im,436,102,t-37.05,YELLOW,12,44)
SGN=[(5,H2(0xFFB37A)),(3,MINT),(7,YELLOW),(8,CORAL),(4,BLUE),(6,H2(0xC9B2FF))]     # roof, company colour
def ch5(im,t):
    u=t-40; one=t>47.0
    if not one: head(im,LN['C035'],LN['C036'],u-.05,t-46.72)
    join=[44.0+.42*k for k in range(6)]; order=[0,5,1,4,2,3]; J={o:join[k] for k,o in enumerate(order)}
    for k,(b,c) in enumerate(SGN):
        x,y=C.ROOF[b]; on=40.2+.2*k; jn=t>J[k]
        if t>on: C.glasst(im,b,CYAN if jn else c,.9)
    if t>44: 
        for j in (0,1,2): C.glasst(im,j,CYAN,min(.9,.25+.65*(t-44)/2.6))
    top=(320,150)
    for k,(b,c) in enumerate(SGN):                                         # knowledge and records run over the sky into one tower
        x,y=C.ROOF[b]; y0=y-31; 
        if t<42.25+.08*k or t>47.25: continue
        q0=min(1,(t-42.25-.08*k)/.5); L=[(lerp(x,320,q),lerp(y0,top[1],q)-math.sin(q*math.pi)*(26+abs(x-320)*.16)) for q in np.linspace(0,1,64)]; col=CYAN if t>J[k] else c
        for i,(X,Y) in enumerate(L):
            if i/63<=q0 and (i-int(t*20))%4<2: rect(im,X-1,Y,3,3,INK,.8); rect(im,X-1,Y-1,2,2,col)
        for z in range(2):
            q=((t-42.4)*.62+z*.5+k*.13)%1
            if q<q0-.02: X,Y=L[int(q*63)]; spr(im,BOOK5,X-3,Y-5)
    for k,(b,c) in enumerate(SGN):
        x,y=C.ROOF[b]; v=t-40.2-.2*k; jn=t>J[k]
        if v>0 and t<47.05: o=[-6,-2,1,0][min(3,int(v*20))]; rect(im,x-1,y-15,3,14,INK); panel(im,x-21,y-33+o,43,19,CYAN if jn else c,sh=2); txt(im,LN['C037'],x+1,y-30+o,INK,1,'b')
    if t>42.25 and t<47.3: k=3+int(t*10)%3; rect(im,320-k,150-k,2*k,2*k,WHITE); rect(im,320-k+1,150-k+1,2*k-2,2*k-2,CYAN)
    if one:
        v=t-47.0
        for a in np.linspace(math.pi*.10,math.pi*.90,9):                 # beams from the roofs
            for d in range(0,150,3):
                if (d//3+int(t*12))%3 and v<.9: rect(im,320-math.cos(a)*d*1.5,150-math.sin(a)*d,2,2,mix(WHITE,CYAN,.4))
        for j in range(10): C.glasst(im,j,WHITE if v<.12 else CYAN,.9)
        lockup(im,24+gone(t-50.66),3)
        if v<.10: rect(im,0,0,PW,CPY,WHITE,.35)
        for T0,x,y,sd in ((47.15,135,174,11),(47.15,505,174,12),(47.3,320,150,13)): confetti(im,t,T0,x,y,40,sd,90,34,200,3.6)
    ledmsgs(im,RB,t,[(40.4,46.9,LN['C038'],CL),(47.2,48.7,S41[0],YL),(48.9,50.8,S41[1],YL)])
NB=np.random.default_rng(21); CASES=[(x+NB.uniform(-8,8),NB.uniform(0,1.5),NB.uniform(.8,1.15),NB.random()) for x in (60,110,150,196,255,300,345,392,448,492,535,585)]
RAIN=np.random.default_rng(22).random((46,5))
def big(im,s,y,t,T0,k=4,dt=.135):
    """each syllable jumps up as it is spoken"""
    w=glyph(s,k,'b').shape[1]; x=320-w//2; X=x; 
    for i,c in enumerate(s):
        adv=int(round((ImageFont.truetype(GF+'Galmuri11-Bold.ttf',12).getlength(s[:i+1])-ImageFont.truetype(GF+'Galmuri11-Bold.ttf',12).getlength(s[:i]))*k))
        if c!=' ':
            u=t-T0-dt*len(s[:i].replace(' ',''))
            if u>0: o=[22,8,-6,-3,0][min(4,int(u*24))]; o+=(-3 if u>1.2 and int(t*4-i*.8)%9==0 else 0); txt(im,c,X,y+o,YELLOW,k,'b','l',out=INK,r=3,drop=4)
        X+=adv
def ch6(im,t):
    u=t-51
    if t>54.0: g=min(1,(t-54.0)/1.0); m=C.water&(BAY<g); im[m]=C.gold[m]; C.glints(im,t,C.water)
    for x,dl,v,ph in CASES:                                                # the briefcases leave
        q=u-.15-dl*.55
        if q>0: y=250-(q**1.7)*70*v; 
        if q>0 and y>-20: spr(im,CASE if int(q*3+ph*4)%2 else flip(CASE),x-11+math.sin(q*3+ph*6)*4,y)
    for k,(x,y) in enumerate(((135,170),(320,148),(505,170))):             # coins spring from the roofs, then rain
        for z in range(9):
            q=t-(54.04+(.0,.24,.51)[(0,1,2)[k]]+z*.035)
            if 0<q<1.3: a=math.radians(90+(z-4)*11); X=x+math.cos(a)*150*q; Y=y-math.sin(a)*190*q+190*q*q; spr(im,COIN[int(q*12+z)%4],X-5,Y-5)
    if t>54.7:
        for a,b,c,d,e in RAIN:
            T0=54.7+a*2.2; q=t-T0
            if q>0: sp=52+34*b; per=360/sp; n=q%per; X=(c*660+int(q//per)*137)%650-5; Y=n*sp-14; 
            if q>0 and Y<306: spr(im,COIN[int(q*(6+5*d)+e*4)%4],X,Y)
    m=glyph(LN['C042'],2,'b').shape[1]+20; o=[-7,-3,1,0][min(3,max(0,int((u-.03)*20)))]
    if u>.03: panel(im,320-m//2,26+o,m,31,CORAL); txt(im,LN['C042'],320,28+o,CREAM,2,'b')
    if t>53.0: big(im,LN['C044'],68,t,53.0)
    if t<54.8: ledidle(im,RB,t,(YELLOW,None,CORAL,None,MINT,None))
    ledmsgs(im,RB,t,[(54.8,59.3,S47[0],YL),(59.6,99,S47[1],YL)])
    for T0,x,y,sd in ((54.92,135,174,31),(54.92,505,174,32),(55.1,320,150,33)): confetti(im,t,T0,x,y,40,sd,90,34,200,4.2)
def ad(t):
    if t<1.75: e=ss(.0,1.55,t); im=cam((0,-330*(1-e),1672,941)) if e<1 else C.i.copy(); 
    elif 16.58<t<17.05: im=cam(boxmix(F0,F1,ss(16.58,17.05,t)))
    elif 17.05<=t<28.62: im=C.i1.copy()
    elif 28.62<=t<29.08: im=cam(boxmix(F1,F0,ss(28.62,29.08,t)))
    else: im=C.i.copy()
    IDLE=(YELLOW,None,CORAL,None,MINT,None)
    if t>=1.55 and not 16.58<t<29.08:
        C.glints(im,t,C.water); C.petals(im,t); ledbar(im,RB)
        if t<7.75: ledidle(im,RB,t,IDLE)
    elif 17.05<=t<28.62: C.glints(im,t,C.water1,False)
    else:
        if t<2: e=ss(.0,1.55,t); r=(RB[0],int(RB[1]+330*(1-e)*360/941),RB[2],RB[3])
        else: q=ss(16.58,17.05,t) if t<20 else 1-ss(28.62,29.08,t); b=boxmix(F0,F1,q); r=(int((RB[0]*1672/640-b[0])/b[2]*640),int((RB[1]*941/360-b[1])/b[3]*360),int(RB[2]*1672/b[2]),int(RB[3]*941/b[3]))
        if r[1]<360:
            ledbar(im,r)
            ledidle(im,r,t,IDLE)
    (ch1 if t<7.25 else ch2 if t<16.6 else (lambda i,t:0) if t<17.05 else ch3 if t<28.62 else (lambda i,t:0) if t<29 else ch4 if t<40 else ch5 if t<51 else ch6)(im,t)
    if t>1.5: header(im,t)
    cpanel(im,t); return im
