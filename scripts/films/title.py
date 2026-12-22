"""the last scene: the lights go out, the title burns in and cools to old gold, then the eight decades are taken by turns and keep changing hands (without effects of their own)"""
from human import *
def lightup(im,j,t,p,f):
    """windows fill from the ground up, edges dithered"""
    if p>=1: f(im,j,t); return
    if p<=0: return
    S,m,_=C.win[j]; h=S[0].stop-S[0].start; T=im.copy(); f(T,j,t); y=YI[S]-S[0].start; k=((h-y)/h+BAY[S]*.35)<p*1.35; q=im[S]; q[k&m]=T[S][k&m]
def lights_out(t):
    """every light goes out before the title, and the emblems fade with them"""
    im=split(t); out=ss(135.35,136.2,t)
    for j in range(10): C.dark(im,j)
    for j in range(10):
        if SIDE[j]=='c': f=lambda a,b,c:C.cyan(a,b,c,1-out)
        elif SIDE[j]=='r': f=lambda a,b,c:C.red(a,b,c,1-out)
        else: f=lambda a,b,c:C.warm(a,b,c,1.5)
        lightup(im,j,t,1-out,f)
    C.lampson(im); nbar(im,1.); im=C.shift(im,SE); im=grade(im,(1-step(.55*out,12),)*3); k=1-ss(135.35,135.8,t)
    if k>0: v=versus(t); im=dith(im,v,k) if k<1 else v
    under(im,1.); return up(im)
_l=np.asarray(Image.open(OR+'common-v4/title-logo.png')).astype(np.float32); LG=(_l[...,2::-1],_l[...,3]/255)      # one dot of this picture is one pixel of our grid
def calm(c):
    """old gold instead of arcade gold"""
    h=cv2.cvtColor(np.clip(c,0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); gold=(h[...,0]<40)&(h[...,1]>40); h[...,1]=np.where(gold,h[...,1]*.70,h[...,1]*.62); h[...,2]=np.where(gold,h[...,2]*.90,h[...,2]*.86); return cv2.cvtColor(np.clip(h,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
def put_logo(im,cx,y,hot,reach):
    c,a=LG; c=calm(c); h,w=a.shape; x=int(cx-w//2); a=a.copy()
    if hot>0: q=hot*np.clip((c.max(2)-70)/90,0,1)[...,None]; c=c*(1-q)+np.array((235,248,255),np.float32)*q      # the metal glows, its dark edge does not
    xx_,yy_=np.meshgrid(np.arange(w),np.arange(h)); a[LINES&(np.abs(xx_-w/2)>reach)]=0
    r=im[y:y+h,x:x+w].astype(np.float32); im[y:y+h,x:x+w]=(r*(1-a[...,None])+c*a[...,None]).clip(0,255).astype(np.uint8)
def _lines():                                                              # the circuit frame, apart from the letters
    c,a=LG; h=cv2.cvtColor(c.astype(np.uint8),cv2.COLOR_BGR2HSV); n=(h[...,0]>75)&(h[...,0]<110)&(a>.1); H,W=a.shape; n[:int(H*.34),int(W*.415):int(W*.585)]=False; return n
LINES=_lines()
D1=bt(5,4); SW=D1+(138.75-DT); CAPT=bt(5,8.5)                               # bar 1 the logo, bar 2 the eight decades at half a beat each (as before), then the line and the changing of hands
FL2=np.random.default_rng(97707).random((8,40))                              # same way of changing hands, but never more than 5 to 3, and 4 to 4 at the end: nobody is winning yet
def sides(t):
    st={}
    for k,(j,x,y) in enumerate(DEC):
        a=D1+.20475*k; st[j]=None if t<a else 'cr'[k%2] if (t<SW or FL2[k,int((t-a)/.55)%40]<.72) else 'rc'[k%2]
    return st
def taken(t):
    im=split(t); u=t-T9; st=sides(t)
    for j in range(10): C.dark(im,j)
    C.lampson(im); nbar(im,1.); d=.55-.20*ss(D1,D1+1.6,t); im=grade(im,(1-step(d,12),)*3)      # the city stays in the dark; what is lit is lit in full
    x,y,w,h=RB; B=(slice(y-3,y+h+4),slice(x-3,x+w+4)); bar=im[B].copy(); base=im.copy()
    for j in (0,9): lightup(im,j,t,(u-.10)/.85,lambda a,b,c:C.warm(a,b,c,1.5))
    for j in range(1,9):
        if st[j]=='c': C.cyan(im,j,t,1)
        elif st[j]=='r': C.red(im,j,t,1)
    im[B]=bar; im=cv2.addWeighted(im,WK,base,1-WK,0) if WK<1 else im
    if u>.35: ledtext(im,RB,LN['C081'],tint(AMBER,.8),min(1,(u-.35)/.5))
    for k,(j,x,y) in enumerate(DEC):
        v=t-(D1+.20475*k)
        if v>=0: o=[5,-2,1,0][min(3,int(v*24))]; txt(im,str(1910+10*k),x,y-12+o,H2(0xA8F2FF) if st[j]=='c' else H2(0xFF8A90),1,NF,out=(22,12,8))
    im=C.shift(im,SE); hot=math.exp(-u/.40); halo(im,320,58,240,(70,120,150),.85*hot,6,2.2); put_logo(im,320,14,hot,28+eo((u-.25)/1.3)*170); return im
NF='b'; WK=.88
def last(t):
    if t<T9: return lights_out(t)
    im=taken(t); under(im,1.); g=1-ss(142.95,143.55,t); im=up(im)
    if g<1: im=cv2.convertScaleAbs(im,alpha=step(g,12))
    if CAPT<=t<142.95: lay(im,cap(LN['C086']),min(1,(t-CAPT)/.25,(142.95-t)/.15))
    return im
def picture(t): return frame(t) if t<135.35 else last(t)                   # the whole film
CUT=[0,17.0,29.0,40.0,51.0,63.0,T2,T4,T5,T6,T7,T8,END]
