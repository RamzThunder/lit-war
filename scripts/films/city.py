from px import *
BC=OR+'common-propaganda-v3/bright-city.png'; SRC=cv2.imread(BC)
SKY=380                                                                     # extra sky above the picture for the opening tilt
EXT=np.vstack([SRC[8:8+SKY//2][::-1],SRC[8:8+SKY//2],SRC])
F0=(0,0,1672,941); F1=(366,330,940,529)                                      # x,y,w,h on the source picture: wide / close on the tower
def cam(box):
    """re-pixelise the picture for any framing, so a camera move never changes the pixel size"""
    x,y,w,h=box; return shot(EXT,(x,y+SKY,w,h))
def shot(src,box):
    x,y,w,h=box; a,b=w/PW/3,h/PH/3; M=np.float32([[a,0,x+a/2-.5],[0,b,y+b/2-.5]])      # three samples per pixel each way, averaged: a true box filter for any framing
    i=cv2.warpAffine(src,M,(PW*3,PH*3),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT); i=cv2.resize(i,(PW,PH),interpolation=cv2.INTER_AREA)
    return cv2.addWeighted(i,1.45,cv2.GaussianBlur(i,(0,0),.8),-.45,0)
def boxmix(a,b,t): 
    s=math.exp(lerp(math.log(a[2]),math.log(b[2]),t)); u=(s-a[2])/(b[2]-a[2]) if abs(b[2]-a[2])>1 else t
    return tuple(lerp(p,q,u) for p,q in zip(a,b))
RB=(172,226,296,14)                                                         # the LED sky-bridge, wide framing
def torb1(): 
    k=1672/640/(940/640); X=(RB[0]*1672/640-366)/(940/640); Y=(RB[1]*941/360-330)/(529/360); return int(X),int(Y),int(RB[2]*k),int(RB[3]*941/360/(529/360))
_r=torb1(); RB1=(_r[0],178,_r[2],29)
def ledbar(im,r,bg=H2(0x10303C),fr=H2(0xECE7DB)):
    x,y,w,h=r; rect(im,x-2,y-2,w+4,h+4,fr); rect(im,x-2,y+h+1,w+4,1,H2(0x8FA0AA)); rect(im,x-1,y-1,w+2,h+2,INK); rect(im,x,y,w,h,bg); q=im[y:y+h:2,x:x+w]; q[:]=(q*.80).astype(np.uint8)
def ledtext(im,r,s,col,p=1.,k=1,seed=0):
    """LED lettering: dots light up in random order (p 0..1), so nothing slides"""
    x,y,w,h=r; m=glyph(s,k); X=x+w//2-m.shape[1]//2; Y=y+(h-13*k)//2
    if p<1: m=m&(np.random.default_rng(seed).random(m.shape)<p)
    stamp(im,m,X,Y,col)
def ledmsgs(im,r,t,L,k=1):
    """L: (from, to, text, colour[, k])"""
    for j,q in enumerate(L):
        a,b,s,c=q[:4]; kk=q[4] if len(q)>4 else k
        if a<=t<b+.18: ledtext(im,r,s,c,min(1,(t-a)/.22)*(1-max(0,(t-b)/.18)),kk,j)
def ledidle(im,r,t,cols,k=1.):
    x,y,w,h=r; n=int(t*6)
    for i in range(w//10):
        c=cols[(i-n)%len(cols)]
        if c is not None: rect(im,x+4+i*10,y+h//2-2,5,4,tint(c,k))
class City:
    """window groups: 0 tower face, 1/2 tower wings, 3/4 big L/R, 5/6 small L/R, 7/8 mid L/R, 9 base"""
    ROOF={0:(320,150),3:(135,177),4:(505,177),5:(78,194),6:(562,194),7:(192,207),8:(447,207)}
    BX=((798,880,450,604),(745,778,450,604),(893,925,450,604),(250,430,495,634),(1243,1425,495,634),(165,240,520,600),(1435,1500,520,600),(480,540,550,615),(1135,1190,550,615),(640,1035,610,668))
    def __init__(s):
        s.i=cam(F0); i=s.i.astype(int); b,g,r=i[...,0],i[...,1],i[...,2]
        s.water=(b>190)&(b-r>70)&(yy>262)&(xx>170)&(xx<470); s.fall=s.water&(yy>263)&(yy<300)&(xx>276)&(xx<364)
        glass=(g>r+38)&(b>r+20)&(g>95)&(b<g+25)&(yy>170)&(yy<256)&~((yy>=RB[1]-2)&(yy<RB[1]+RB[3]+3)&(xx>=RB[0]-2)&(xx<RB[0]+RB[2]+2)); s.win=[]
        for x0,x1,y0,y1 in s.BX:
            S=(slice(sy(y0),sy(y1)),slice(sx(x0),sx(x1))); s.win.append((S,glass[S],((sx(x0)+sx(x1))//2,(sy(y0)+sy(y1))//2)))
        # the side towers: their glass faces traced by hand (left ones, mirrored for the right), so no hill or sky lights up
        P={3:[[(136,195),(163,199),(163,241),(136,238)],[(95,211),(114,210),(114,221),(104,236),(95,236)],[(119,196),(124,196),(124,210),(119,215)]],5:[[(80,203),(87,204),(87,230),(80,230)],[(66,205),(73,204),(73,216),(68,225),(66,225)]],7:[[(195,215),(206,216),(206,236),(195,236)],[(185,216),(187,216),(187,225),(185,225)]]}
        loose=(g>r+16)&(b>r+8)&(b<g+42)&~((yy>=RB[1]-2)&(yy<RB[1]+RB[3]+3)&(xx>=RB[0]-2)&(xx<RB[0]+RB[2]+2))
        for L_,R_ in ((3,4),(5,6),(7,8)):
            m=np.zeros((PH,PW),np.uint8)
            for q in P[L_]: cv2.fillPoly(m,[np.array(q,np.int32)],1)
            for j,k in ((L_,m),(R_,m[:,::-1])):
                k=np.roll(k,1,1) if j==R_ else k; k=(k>0)&loose; ys,xs=np.where(k); S=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1)); s.win[j]=(S,k[S],((xs.min()+xs.max())//2,(ys.min()+ys.max())//2))
        cell=((XI//4)*7+(YI//4)*13); r0=np.random.default_rng(2).random(9000); s.cell=r0[cell%9000]; s.cell2=np.random.default_rng(5).random(9000)[cell%9000]
        s.pet=np.random.default_rng(9).random((26,4)); s.lamps=[(sx(x),sy(y)) for x,y in ((310,890),(443,858),(270,806),(134,824),(1229,858),(1361,890),(1400,806),(1541,824))]
        m=np.asarray(Image.open(OR+'identity/human-mark.png').convert('RGBA')).astype(np.float32)[...,3]; s.mk=lambda h:cv2.resize(m,(int(h*m.shape[1]/m.shape[0]),h),interpolation=cv2.INTER_AREA)>95
        s.mark=s.mk(46); s.lum=cv2.cvtColor(s.i,cv2.COLOR_BGR2GRAY).astype(np.float32)/255; s.gc={}
        s.i1=cam(F1); j=s.i1.astype(int); s.water1=(j[...,0]>190)&(j[...,0]-j[...,2]>70)&(yy>246)
        s.gold=grade(np.repeat((s.lum**1.2*255).astype(np.uint8)[...,None],3,2),(.36,.80,1.0),(6,40,40))
    # ---- living water
    PHX=np.random.default_rng(8).integers(0,13,PW)[None].repeat(PH,0)
    def glints(s,im,t,w,fall=True,b=1.):
        k=int(t*5); g=w&(((XI*3+YI*11+k*2)%23)<2)&((YI+k)%3==0)
        if fall: g&=~s.fall
        im[g]=tint((255,250,226),b)
        if fall: q=int(t*16); f=s.fall&((s.PHX*3+YI-q)%13<3)&(s.PHX%3!=0); im[f]=tint((255,250,232),b)
    def petals(s,im,t,k=1.):
        for a,b,c,d in s.pet: x=(a+t*(.03+.03*c))%1*PW; y=150+((b+t*(.06+.05*d))%1)*205; im[int(y):int(y)+1,int(x):int(x)+2]=tint((206,190,255),k)
    # ---- windows
    def glasst(s,im,j,col,k=1.):
        S,m,_=s.win[j]; q=im[S]; l=np.clip(s.lum[S][m]*1.5,0,1.15)[:,None]; q[m]=np.clip(q[m]*(1-k)+np.array(col,np.float32)*l*k,0,255).astype(np.uint8)
    def warm(s,im,j,t,on=1.):
        S,m,_=s.win[j]; im[S][m&(s.cell[S]<(.46+.12*math.sin(j*3+int(t*1.5)))*on)]=(96,190,250)
    def cyan(s,im,j,t,o=1.):
        S,m,c=s.win[j]; q=im[S]; q[m]=(150,96,20); q[m&(((YI[S]+int(t*8))%4)<2)]=(250,232,96); halo(im,c[0],c[1],46,(70,58,8),.55*min(1,o))
    def red(s,im,j,t,o=1.):
        S,m,c=s.win[j]; q=im[S]; q[m]=(30,14,70); f=s.cell2[S]+.16*np.sin(s.cell[S]*40+int(t*6)*1.7); q[m&(f<.62)]=(58,48,226); q[m&(f<.24)]=(120,120,255); halo(im,c[0],c[1],48,(16,14,96),.62*min(1,o))
    def dark(s,im,j): S,m,_=s.win[j]; im[S][m]=(44,26,16)
    def night(s,n):
        """0 day .. 1 night in seven flat steps"""
        q=int(round(step(n,7)*7))
        if q not in s.gc:
            n=q/7; DAY,DUSK,NIGHT=((1,1,1),(0,0,0)),((.62,.66,.98),(14,2,26)),((.44,.30,.20),(26,8,6))
            a,b,u=(DAY,DUSK,n/.5) if n<.5 else (DUSK,NIGHT,(n-.5)/.5); s.gc[q]=grade(s.i,[lerp(p,r,u) for p,r in zip(a[0],b[0])],[lerp(p,r,u) for p,r in zip(a[1],b[1])])
        return s.gc[q].copy()
    def lampson(s,im): 
        for x,y in s.lamps: im[y-4:y+2,x-2:x+2]=(120,206,252); halo(im,x,y,20,(14,48,74),.7,4)
    @staticmethod
    def shift(im,d=56): c=im[-d:][::-1]; return np.vstack([im[d:],(c*np.linspace(1,.35,d)[:,None,None]).astype(np.uint8)])
