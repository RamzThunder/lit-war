import cv2,numpy as np,subprocess,sys,math
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
from where import *
R=ASSETS; C=R+'endings/cuts/guardian/'; V2=C+'v2/'                          # v2: the paintings without pixel edges
W,H,FPS=1920,1080,30
GOLD=(232,204,173); NAVY=(15,23,41)
F=lambda n,s:ImageFont.truetype(font({'g':'Galmuri11-Bold','r':'Paperlogy-5Medium','R':'Paperlogy-7Bold','d':'Diphylleia-Regular','p':'GriunMyoeunHeullim','n':'NanumPenScript-Regular','m':'GowunBatang-Bold'}[n]),s)
B=board('guardian')                                                        # every subtitle comes from docs/엔딩-콘티.md
def ld(n):
    i=cv2.imread(n); return cv2.resize(i,(1672,941),interpolation=cv2.INTER_CUBIC) if i.shape[:2]!=(941,1672) else i
def ss(a,b,x): t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
def lerp(a,b,t): return a+(b-a)*t
YY,XX=np.mgrid[0:941,0:1672].astype(np.float32)
OX=np.arange(W,dtype=np.float32)[None].repeat(H,0); OY=np.arange(H,dtype=np.float32)[:,None].repeat(W,1)
def view(img,cx,cy,z,depth=None,dx=0,dy=0,k=1):                            # k: how many times finer than the painting the layer is
    s=1672/W/z
    if depth is None:
        return cv2.warpAffine(img,np.float32([[s,0,cx-s*W/2],[0,s,cy-s*H/2]]),(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    M=np.float32([[s,0,cx-s*W/2],[0,s,cy-s*H/2]])
    d=cv2.warpAffine(depth,M,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    return cv2.remap(img,((OX*s+M[0,2]+d*dx)*k+(k-1)/2).astype(np.float32),((OY*s+M[1,2]+d*dy)*k+(k-1)/2).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def poly(ps,blur=0,val=1.):
    m=np.zeros((941,1672),np.float32); cv2.fillPoly(m,[np.array(ps,np.int32)],val); return cv2.GaussianBlur(m,(0,0),blur) if blur else m
def cut(n,q=1.7):
    """a cut-out mask with its outline smoothed"""
    m=cv2.imread(LAYERS+n,0).astype(np.float32)/255; return np.clip((cv2.GaussianBlur(m,(0,0),q)-.5)*2.4+.55,0,1) if q else m
def pen_on(im,ink,M,cx,cy,z,hide,col=(70,38,34)):
    """writing laid on the finished frame, so that a close-up keeps clean edges"""
    s=1672/W/z; V=np.array([[s,0,cx-s*W/2],[0,s,cy-s*H/2],[0,0,1.]]); Q=np.linalg.inv(V)@M; c=np.hypot(Q[0,0],Q[1,0])/Q[2,2]
    a=cv2.warpPerspective(cv2.GaussianBlur(ink.astype(np.float32),(0,0),max(.6,.42/c)),Q,(W,H),flags=cv2.INTER_LINEAR)*(1-hide)*.92; return (im*(1-a[...,None])+np.array(col,np.float32)*a[...,None]).astype(np.uint8)
def page(rows,quad,size,face='m',left=.14,top=.075,lead=1.22,title=0,w=1600,fine=2):
    """text set on a sheet that lies in the picture; corners in reading order. '' leaves a gap between stanzas. Returns the ink, `fine` times finer than the painting, and one region per row"""
    size*=w/1000
    h=round(w*(math.dist(quad[0],quad[3])+math.dist(quad[1],quad[2]))/(math.dist(quad[0],quad[1])+math.dist(quad[3],quad[2]))); M=cv2.getPerspectiveTransform(np.float32([(0,0),(w,0),(w,h),(0,h)]),np.float32(quad))
    im=Image.new('L',(w,h),0); d=ImageDraw.Draw(im); y=h*top; at=[]
    for k,q in enumerate(rows):
        f=F(face,size*(1.25 if k<title else 1)); d.text((w*left,y),q,font=f,fill=255); x=w*left+f.getlength(q); at.append([(w*left-14,y-size*.06),(x+14,y-size*.06),(x+14,y+size*1.22),(w*left-14,y+size*1.22)] if q else None); y+=size*(lead*(1.45 if k<title else 1) if q else .62)
    ink=cv2.warpPerspective(cv2.GaussianBlur(np.asarray(im),(0,0),w/1500),np.diag([fine,fine,1.])@M,(1672*fine,941*fine),flags=cv2.INTER_LINEAR).astype(np.float32)/255
    return ink,[cv2.perspectiveTransform(np.float32([a]),M)[0] if a else None for a in at]
def shade(img,k): return cv2.convertScaleAbs(img,alpha=k) if np.isscalar(k) else np.clip(img*k[...,None],0,255).astype(np.uint8)
def addglow(img,mask,color,k):
    if k<=0: return img
    lay=(mask[...,None]*np.array(color[::-1],np.float32)*k).clip(0,255).astype(np.uint8); return cv2.add(img,lay)
# ---- text
def over(img,la,op=1,x=0,y=0):
    rgb,a=la; h,w=a.shape; r=img[y:y+h,x:x+w]; k=(a*op)[...,None]; r[:]=(r*(1-k)+rgb*k).astype(np.uint8); return img
def layer(draw,h=H):
    im=Image.new('RGBA',(W,h),(0,0,0,0)); draw(ImageDraw.Draw(im),im); a=np.asarray(im); return a[...,2::-1].astype(np.float32),a[...,3].astype(np.float32)/255
def wrap(t,f,mx=1690):
    out=[]
    for row in t.split('|'):
        if f.getlength(row)<=mx: out.append(row); continue
        w=row.split(' '); best=min(range(1,len(w)),key=lambda i:abs(f.getlength(' '.join(w[:i]))-f.getlength(' '.join(w[i:])))+(0 if w[i-1][-1] in '은는이가을를에서로며고도면,.' else 420))       # a line ends where a phrase ends
        out+=[' '.join(w[:best]),' '.join(w[best:])]
    return out
grad=(np.linspace(0,1,430)**1.15*.93)[:,None].repeat(W,1).astype(np.float32); GR=(np.zeros((430,W,3),np.float32),grad)
def cap(t,head=None):
    f=F('r',70); rows=wrap(t,f)
    def d(q,im):
        y=H-62-len(rows)*88
        for i,r in enumerate(rows): q.text((W/2,y+i*88+44),r,font=f,fill=(8,9,14),anchor='mm',stroke_width=5,stroke_fill=(8,9,14))
        for i,r in enumerate(rows): q.text((W/2,y+i*88+44),r,font=f,fill=(255,252,245),anchor='mm')
    a=layer(d); return a[0][650:],a[1][650:]
class Caps:
    def __init__(s,items): s.it=[(a,b,cap(t,h)) for a,b,t,h in items]
    def draw(s,img,t,g=1):
        over(img,GR,ss(s.it[0][0]-.4,s.it[0][0]+.1,t)*g,0,650)
        for a,b,l in s.it:
            o=min(ss(a,a+.2,t),1-ss(b-.15,b,t))
            if o>0: over(img,l,o,0,650)
# ---- handwriting: ink pixels ordered per syllable, per connected stroke
def hand(text,size,color=None):
    f=F('p',size); w=int(f.getlength(text))+40; h=int(size*1.3)
    im=Image.new('L',(w,h),0); d=ImageDraw.Draw(im); order=np.zeros((h,w),np.float32); ink=np.zeros((h,w),np.float32); tips=[]; x=20.; n=0
    for ch in text:
        adv=f.getlength(ch)
        if ch!=' ':
            g=Image.new('L',(w,h),0); ImageDraw.Draw(g).text((x,size*.12),ch,font=f,fill=255); g=np.asarray(g)
            k,l,s,c=cv2.connectedComponentsWithStats((g>60).astype(np.uint8),connectivity=8)
            for j in sorted([j for j in range(1,k) if s[j,4]>3],key=lambda j:c[j][0]*.8+c[j][1]):
                ys,xs=np.where(cv2.dilate((l==j).astype(np.uint8),np.ones((3,3)))*(g>0))
                key=xs+ys*.9; o=np.argsort(key,kind='stable'); L=max(6,len(o)//max(3,int(size*.075)))
                order[ys[o],xs[o]]=n+np.linspace(0,L,len(o))
                for q in range(L):
                    z=o[q*len(o)//L:(q+1)*len(o)//L+1]; tips.append((xs[z].mean(),ys[z].mean()))
                n+=L; 
                for q in range(3): tips.append(tips[-1])
                n+=3
            ink=np.maximum(ink,g/255.)
        else:
            for q in range(8): tips.append(tips[-1]); 
            n+=8
        x+=adv
    tp=np.array(tips); tp=np.stack([np.convolve(np.pad(tp[:,i],3,'edge'),np.ones(7)/7,'valid') for i in (0,1)],1)
    return ink.astype(np.float32),order,tp,n
def written(hw,p):
    ink,o,t,n=hw; return ink*np.clip(p*n-o+1,0,1)
def tip(hw,p): t=hw[2]; return t[min(len(t)-1,max(0,int(p*hw[3])))]
rng=np.random.default_rng(5)
class Dust:
    def __init__(s,n,box,col): s.p=rng.random((n,5)); s.b=box; s.c=np.array(col[::-1],np.float32)
    def draw(s,img,t,k=1):
        x0,y0,x1,y1=s.b
        for a,b,c,d,e in s.p:
            x=x0+((a+t*(.008+.012*c)+.01*math.sin(t*(1+d)+e*6))%1)*(x1-x0); y=y0+((b-t*(.006+.012*d))%1)*(y1-y0)
            r=2+int(3*c); v=k*(.35+.65*abs(math.sin(t*(.5+d)+e*9)))*min(1,(x-x0)/80,(x1-x)/80,(y-y0)/80,(y1-y)/80)
            if v>.02:
                u=img[int(y):int(y)+r,int(x):int(x)+r]; u[:]=np.clip(u+s.c*v*.55,0,255)
def fade(img,k): return img if k>=.999 else cv2.convertScaleAbs(img,alpha=max(0,k))
# ================= scenes
class S0:
    dur=3.6
    def __init__(s):
        im=Image.open(R+'concept/logos/guardian-logo.png').convert('RGBA'); a=np.asarray(im).astype(int)
        if a[...,3].min()>200: # white background -> alpha
            fl=np.uint8(a[...,:3].min(2)>238)*255; m=np.zeros((fl.shape[0]+2,fl.shape[1]+2),np.uint8); f2=fl.copy(); cv2.floodFill(f2,m,(2,2),128); al=np.uint8(f2!=128)*255
            a=a.copy(); a[...,3]=al
        im=Image.fromarray(np.uint8(a),'RGBA'); im=im.crop(im.getchannel('A').point(lambda v:255*(v>40)).getbbox()); s.logo=im.resize((int(280*im.width/im.height),280),Image.LANCZOS)
        def t(d,im_): d.text((W/2,664),B['승리'][0],font=F('d',122),fill=GOLD,anchor='mm')
        s.t=layer(t); L=np.asarray(s.logo).astype(np.float32); s.l=(L[...,2::-1],L[...,3]/255)
    def f(s,t):
        im=np.full((H,W,3),NAVY[::-1],np.uint8); g=np.array(GOLD[::-1],np.float32); bg=np.array(NAVY[::-1],np.float32)
        for ins,al,w,dl in ((62,.62,3,0),(76,.28,2,.12)):
            p=ss(dl,1.0+dl,t); col=tuple(float(v) for v in bg+(g-bg)*al); hx=(W/2-ins)*p
            hy=(H-2*ins)*ss(.55+dl,1.2+dl,t)/2
            for y in (ins,H-ins): cv2.line(im,(int(W/2-hx),y),(int(W/2+hx),y),col,w)
            if hy>1:
                for x in (ins,W-ins):
                    cv2.line(im,(x,ins),(x,int(ins+hy)),col,w); cv2.line(im,(x,H-ins),(x,int(H-ins-hy)),col,w)
        p=ss(.5,1.1,t); h,w=s.l[1].shape; x=W//2-w//2; y=300-h//2+int(20*(1-p)); wipe=np.clip((p*1.3*h-np.abs(np.arange(h)-h/2)*2+20)/20,0,1)[:,None]
        over(im,(s.l[0],s.l[1]*wipe),p,x,y)
        q=ss(.8,1.4,t)
        for sx in (-1,1):
            cx=W//2+sx*360; cv2.line(im,(int(cx-123*q),300),(int(cx+123*q),300),tuple(float(v) for v in bg+(g-bg)*.65),2)
            r=9*q; pts=np.array([(cx,300-r),(cx+r,300),(cx,300+r),(cx-r,300)],np.int32)
            if r>1: cv2.fillPoly(im,[pts],tuple(map(float,bg+(g-bg)*.8)),cv2.LINE_AA)
        r=ss(1.0,2.1,t); wx=np.clip((r*1.2*W/2-np.abs(OX[0]-W/2))/160+0,0,1)[None]
        over(im,(s.t[0],s.t[1]*wx),1)
        sh=(t-1.7)/.9
        if 0<sh<1: im[590:740]=cv2.add(im[590:740],np.uint8(np.clip(s.t[1][590:740]*np.exp(-((OX[590:740]-(300+1400*sh)+(OY[590:740]-664)*.5)/70)**2)*70,0,70))[...,None].repeat(3,2))
        return fade(im,min(1,t/.2)*(1-ss(3.2,3.6,t)))
class S1:
    dur=6.8
    def __init__(s):
        s.i=ld(V2+'g1-office.png')
        d=np.full((941,1672),.25,np.float32); cv2.fillPoly(d,[np.array([(1040,165),(1672,122),(1672,478),(1040,478)])],0.); cv2.fillPoly(d,[np.array([(985,325),(1195,325),(1200,430),(1255,460),(1240,640),(1290,650),(1260,700),(890,700),(795,650),(915,630),(950,450)])],.5)
        d=np.maximum(d,np.clip((YY-690)/250,0,1)*.6+.4*(YY>690)); cv2.fillPoly(d,[np.array([(150,232),(718,300),(747,645),(628,738),(460,770),(290,748),(200,705)])],.7); cv2.fillPoly(d,[np.array([(0,755),(378,792),(380,880),(512,892),(512,941),(0,941)])],1.)
        s.d=cv2.GaussianBlur(d,(0,0),16)
        s.lampcore=poly([(280,152),(330,132),(508,163),(460,181)],2); s.lamp=poly([(285,150),(505,170),(760,700),(60,700)],60)
        s.win=np.clip(poly([(1040,165),(1672,122),(1672,475),(1040,475)],40),0,1); s.patch=poly([(840,852),(950,858),(1340,710),(1190,706)],10)
        s.dust=Dust(70,(500,300,1650,1000),(255,190,150))
        rows=B['01']
        s.t=[layer(lambda d,im,r=r,k=k:d.text((W/2,410+k*104+(26 if k==2 else 0)),r,font=F('m',74 if k<2 else 48),fill=(250,244,236) if k<2 else GOLD,anchor='mm')) for k,r in enumerate(rows)]
    def f(s,t):
        # lamp flickers and dies, dusk deepens
        lamp=1.
        for a,b,v in ((.75,.82,.3),(.9,.95,.5),(1.05,99,0)): 
            if a<=t<b: lamp=v
        dusk=ss(1,6.8,t); k=np.ones((941,1672),np.float32)*lerp(1,.7,dusk)
        k-=s.lampcore*(1-lamp)*.62; k-=s.lamp*(1-lamp)*.16; im=shade(s.i,np.maximum(k,.1))
        im=addglow(im,s.patch,(255,150,90),.22*(1-dusk)+.05*math.sin(t*2)*(1-dusk)); im=addglow(im,s.win,(255,90,60),.10*(1-dusk))
        im=view(im,836+lerp(-18,18,t/6.8),470,lerp(1.06,1.14,ss(0,6.8,t)),s.d,lerp(-14,14,t/6.8),0)
        s.dust.draw(im,t,.9*(1-.5*dusk))
        im=fade(im,1-.52*ss(1.2,1.9,t))
        for j,l in enumerate(s.t): over(im,l,ss([1.5,2.6,3.7][j],[2.2,3.3,4.3][j],t))
        return fade(im,ss(0,.5,t)*(1-ss(6.4,6.8,t)))
class S2:
    dur=8.2
    # the page he has just restored: 윤동주, 1942
    POEM=('참회록','','파란 녹이 낀 구리거울 속에','내 얼굴이 남아 있는 것은','어느 왕조의 유물이기에','이다지도 욕될까.','','나는 나의 참회의 글을 한 줄에 줄이자.','―만 이십사 년 일 개월을','무슨 기쁨을 바라 살아왔던가.','','내일이나 모레나 그 어느 즐거운 날에','나는 또 한 줄의 참회록을 써야 한다.','―그때 그 젊은 나이에','왜 그런 부끄런 고백을 했던가.','','밤이면 밤마다 나의 거울을','손바닥으로 발바닥으로 닦아 보자.','','그러면 어느 운석 밑으로 홀로 걸어가는','슬픈 사람의 뒷모양이','거울 속에 나타나 온다.')
    def __init__(s):
        s.i=ld(V2+'g2-records-desk.png'); s.i[588:614,1303:1313]=s.i[589:615,1315:1325]          # the painted cursor; ours blinks
        s.Q=[(576,272),(931,229),(1013,706),(638,764)]; ink,at=page(s.POEM,s.Q,46.5,left=.15,top=.05,lead=1.2,title=1)
        s.ink=ink; dry=1-cv2.resize(ink,(1672,941),interpolation=cv2.INTER_AREA)
        d=np.full((941,1672),.35,np.float32); cv2.fillPoly(d,[np.array(s.Q)],.8); cv2.fillPoly(d,[np.array([(480,440),(640,440),(640,690),(590,941),(330,941)])],.85); d[:230]=.1
        s.d=cv2.GaussianBlur(d,(0,0),18)
        s.lines=[poly(a,3)*dry for q,a in zip(s.POEM,at) if a is not None][1:]; s.kept=[q for q in s.POEM if q][1:].index(B['01'][1])       # the row that stays with him
        s.field=poly([(1296,587),(1400,595),(1398,622),(1294,612)],8); s.cell=poly([(1229,322),(1307,337),(1299,389),(1221,375)],5)
        s.led=[poly([(661,221),(711,216),(711,226),(661,230)],4),poly([(272,820),(333,832),(333,839),(272,828)],5)]
        s.num=[]; s.at=[int(1307+.25*F('R',104).getlength('1942'[:k])) for k in range(5)]
        for k in range(5):
            im=Image.new('L',(90*4,34*4),0); q=ImageDraw.Draw(im); q.text((8,68),'1942'[:k],font=F('R',104),fill=255,anchor='lm')
            a=np.asarray(im).astype(np.float32)/255; M=np.float32([[.25,-.02,1303],[.022,.25,583]]); s.num.append(cv2.warpAffine(a,M,(1672,941),flags=cv2.INTER_AREA))
        s.c=Caps([(.5,4.7,B['02'][0],None),(4.8,8.1,B['02'][1],None)])
    def f(s,t):
        im=s.i.copy()
        k=sum(t>=x for x in (2.0,2.3,2.65,3.0)); n=s.num[k]; im=(im*(1-n[...,None])+np.array([92,40,24],np.float32)*n[...,None]).astype(np.uint8)
        if t%.9<.5 and t<4: x=s.at[k]; cv2.line(im,(x,592),(x-1,610),(90,45,30),2)
        im=addglow(im,s.field,(90,160,255),.30*ss(1.2,2,t)*(1-ss(4.4,5,t))); im=addglow(im,s.cell,(120,220,255),.55*ss(3.2,3.5,t)*(1-ss(4.6,5.2,t)))
        for j,l in enumerate(s.led): im=addglow(im,l,(80,230,255),.35*(.5+.5*math.sin(t*4+j*2)))
        for j,l in enumerate(s.lines):
            q=t-4.3-j*.17; v=max(0,min(ss(0,.22,q),1-ss(.3,.9,q)))
            if j==s.kept: v=max(v,ss(0,.3,q))
            im=addglow(im,l,(255,170,70),(.30 if j!=s.kept else .46)*v)
        u=ss(3.6,5.4,t); a=ss(0,2.2,t)
        cx=lerp(lerp(880,1100,a),800,u); cy=lerp(lerp(480,560,a),540,u); z=lerp(lerp(1.05,1.55,a),1.55,u)
        g=lerp(-16,16,t/8.2); im=view(im,cx,cy,z,s.d,g,0); a=view(s.ink,cx,cy,z,s.d,g,0,2)[...,None]*.84; im=(im*(1-a)+np.array([34,44,66],np.float32)*a).astype(np.uint8)
        s.c.draw(im,t); return fade(im,ss(0,.35,t)*(1-ss(7.95,8.2,t)))
class S3:
    dur=9.0
    def __init__(s):
        s.p=ld(LAYERS+'guardian-v2-p3.png'); s.h=ld(V2+'g3-card-gate.png'); s.m=cut('guardian-v2-m3.png')
        d=np.full((941,1672),.55,np.float32); d[:,590:]=.1; d=np.where((XX>590)&(YY>600),.1+.6*(YY-600)/341,d).astype(np.float32); cv2.fillPoly(d,[np.array([(600,525),(925,570),(1275,720),(1275,941),(560,941)])],.7); cv2.fillPoly(d,[np.array([(0,670),(400,765),(430,941),(0,941)])],.9)
        s.d=cv2.GaussianBlur(d,(0,0),18)
        s.scr=poly([(290,232),(470,240),(478,588),(290,580)],3); s.red=poly([(180,130),(530,150),(530,690),(180,690)],110); s.red2=np.clip(1.15-np.hypot(XX-382,YY-350)/900,0,1)
        s.led=poly([(866,618),(908,615),(909,627),(866,630)],6); q=s.p.astype(int); s.lit=cv2.GaussianBlur((((q[...,0]>130)&(q[...,0]>1.4*q[...,2])&(XX>855)&(XX<922)&(YY>605)&(YY<640)).astype(np.float32)),(0,0),1.1)
        def pt(items):
            im=Image.new('RGBA',(720,1440),(0,0,0,0)); q=ImageDraw.Draw(im); items(q); a=np.asarray(im).astype(np.float32)
            src=np.float32([(-31,0),(751,0),(751,1440),(-31,1440)]); dst=np.float32([(279,218.5),(481,229.5),(481,592.5),(279,601)]); M=cv2.getPerspectiveTransform(src,dst)
            a=cv2.warpPerspective(cv2.GaussianBlur(a,(0,0),1.6),M,(1672,941),flags=cv2.INTER_AREA); return a[...,2::-1],a[...,3]/255
        def ready(q): 
            q.text((360,560),'출입증',font=F('R',128),fill=(120,220,240),anchor='mm'); q.text((360,720),'확인',font=F('R',128),fill=(120,220,240),anchor='mm'); q.rectangle((190,860,530,868),fill=(120,220,240))
        def no(q):
            q.line((210,190,510,530),fill=(255,60,66),width=44); q.line((510,190,210,530),fill=(255,60,66),width=44)
            q.text((360,690),'출입 거절',font=F('R',140),fill=(255,84,84),anchor='mm')
        def done(q):
            q.text((360,890),'복원 완료',font=F('R',116),fill=(255,190,180),anchor='mm'); q.text((360,1050),'계약 종료',font=F('R',116),fill=(255,190,180),anchor='mm')
        s.ready,s.no,s.done=pt(ready),pt(no),pt(done)
        s.c=Caps([(2.2,4.3,B['03'][0],None),(4.4,6.5,B['03'][1],None),(6.6,8.9,B['03'][2],None)])
    def f(s,t):
        im=s.p.copy(); rej=t>=1.75
        if not rej: over(im,s.ready,.85 if t<1.2 else (.4+.6*(int(t*14)%2)))
        else:
            fl=1. if t>2.5 else (1. if int((t-1.75)*8)%2==0 else .25); over(im,s.no,fl)
            over(im,s.done,ss(3.0,3.2,t))
            z=np.s_[600:645,850:925]; l=s.lit[z][...,None]; c=im[z].astype(np.float32); im[z]=np.clip(c*(1-l)+np.stack([c[...,2],c[...,2],c[...,0]*1.05],-1)*l,0,255)       # the gate's own light turns from cyan to red
            g=fl*(.8+.2*math.sin(t*3)); im=addglow(im,s.red,(255,20,30),.30*g); im=addglow(im,s.red2,(200,10,24),.16*g); im=addglow(im,s.led,(255,0,0),.6)
        # hand enters, taps, waits, withdraws
        e=ss(0,.95,t); o=ss(5.0,6.8,t); tap=math.sin(max(0,min(1,(t-1.0)/.35))*math.pi)*9; j=(math.sin(t*70)*5*max(0,1-(t-1.75)*3) if rej else 0)
        dx=lerp(330,0,e)+o*330-tap+j; dy=lerp(520,0,e)+o*560-tap*.6+(ss(2.6,4.6,t)*26)
        M=np.float32([[1,0,dx],[0,1,dy]]); hh=cv2.warpAffine(s.h,M,(1672,941),borderMode=cv2.BORDER_REPLICATE); mm=cv2.warpAffine(s.m,M,(1672,941))
        if e>.02 and o<.995:
            if rej: hh=addglow(hh,s.red2,(255,30,40),.22)
            shd=cv2.GaussianBlur(cv2.warpAffine(mm,np.float32([[1,0,-14],[0,1,16]]),(1672,941)),(0,0),7)*.35*(1-.5*o); im=shade(im,1-shd)
            im=(im*(1-mm[...,None])+hh*mm[...,None]).astype(np.uint8)
        u=ss(.6,3.2,t); v=ss(5.2,8.8,t); sh=math.sin(t*55)*3*max(0,1-(t-1.75)*2.5) if rej else 0
        im=view(im,lerp(lerp(760,560,u),800,v)+sh,lerp(lerp(470,440,u),470,v),lerp(lerp(1.1,1.5,u),1.06,v),s.d,lerp(-12,12,t/9),0)
        s.c.draw(im,t); return fade(im,ss(0,.3,t)*(1-ss(8.4,9,t)))
def cr(ps,n=400):
    p=np.array(ps,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; P=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); out=[]
    for i in range(len(p)-1):
        k=max(2,int(n*(d[i+1]-d[i])/d[-1])); t=np.linspace(0,1,k,endpoint=False)[:,None]; a,b,c,e=P[i:i+4]
        out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t**3))
    return np.vstack(out+[p[-1:]])
class NA:
    """The syllable written in real stroke order: ink revealed along the centre line, with pen lifts."""
    # strokes on a 500px glyph; (path, write seconds, lift seconds before it)
    ST=[([(98,104),(95,180),(100,250),(110,303),(121,284),(147,270),(182,267),(232,275),(290,288)],1.05,0),([(310,50),(302,110),(298,200),(298,290),(300,380),(302,448)],.62,.34),([(316,208),(345,206),(376,207)],.24,.26)]
    def __init__(s):
        g=Image.new('L',(480,520),0); ImageDraw.Draw(g).text((60,0),'나',font=F('p',500),fill=255); s.g=np.asarray(g).astype(np.float32)/255
        yy,xx=np.mgrid[0:520,0:480].astype(np.float32); best=np.full((520,480),1e9,np.float32); s.o=np.zeros((520,480),np.float32); s.key=[]; T=0; prev=None
        for ps,w,l in s.ST:
            c=cr(ps); v=np.r_[0,np.hypot(*np.diff(c,axis=0).T)]
            tn=np.gradient(np.unwrap(np.arctan2(*np.gradient(c,axis=0).T[::-1]))); cur=np.convolve(np.abs(tn),np.ones(25)/25,'same')
            u=np.linspace(0,1,len(c)); cost=v*(1+9*cur/(cur.max()+1e-6)*(cur.max()>.02))*(1+1.6*np.exp(-u/.10)+1.2*np.exp(-(1-u)/.10)); tt=np.cumsum(cost); tt=tt/tt[-1]*w
            if prev is not None: s.key.append(('lift',T,T+l,prev,c[0]))
            T+=l; s.key.append(('ink',T,T+w,c,tt))
            for i in range(0,len(c),2):
                q=(xx-c[i,0])**2+(yy-c[i,1])**2; m=q<best; best[m]=q[m]; s.o[m]=T+tt[i]
            T+=w; prev=c[-1]
        s.T=T
    def pen(s,t):
        """tip x,y and lift height 0..1"""
        if t<=0: k=s.key[0]; return k[3][0],0
        for k in s.key:
            if t<=k[2]:
                if k[0]=='ink': i=min(len(k[4])-1,np.searchsorted(k[4],t-k[1])); return k[3][i],0
                u=(t-k[1])/(k[2]-k[1]); return k[3]+(k[4]-k[3])*(u*u*(3-2*u)),math.sin(math.pi*u)
        return s.key[-1][3][-1],0
    def ink(s,t): return s.g*np.clip((t-s.o)/.035,0,1)
class S4:
    dur=9.4; A=2.75; B=6.35; W0=.55; T0=np.array([986.,650.])     # cut to close-up, dissolve to finished page, pen touches down
    def __init__(s):
        s.p=ld(V2+'g4-night-desk-empty.png'); s.h=ld(V2+'g4-night-desk.png'); s.m=cut('guardian-v2-m4.png',0)
        q=np.float32([(850,509),(1302,595),(1197,905),(675,795)]); s.P=cv2.getPerspectiveTransform(np.float32([(0,0),(1000,0),(1000,740),(0,740)]),q)
        s.lamp=poly([(1255,180),(1460,235),(1500,900),(650,900),(900,500)],90)
        lum=lambda i:cv2.GaussianBlur(i.astype(np.float32).mean(2)+4,(0,0),1.); hid=(cv2.dilate(s.m,np.ones((5,5)))>.02).astype(np.uint8); near=poly([(970,640),(1040,650),(1330,740),(1330,941),(1080,941),(1000,720)],8)
        r=np.clip(1-lum(s.h)/lum(s.p),0,.6); r=cv2.inpaint(np.uint8(r*400*(near>.01)),hid,4,cv2.INPAINT_TELEA).astype(np.float32)/400; s.sh=cv2.GaussianBlur(r*near,(0,0),1.5); w=(s.sh>.2)&(hid<.01); q=1-s.h[w].mean(0)/s.p[w].mean(0); s.tone=(q/q.mean()).astype(np.float32)       # the hand's shadow as it was painted: the scene with the hand against the empty one
        g=s.p.astype(int); n,l,st,_=cv2.connectedComponentsWithStats(((g[...,2]>170)&(g[...,2]>1.35*g[...,0])&(XX>172)&(XX<570)&(YY>100)&(YY<245)).astype(np.uint8)); pick=[j for j in range(1,n) if st[j,4]>9][::5]; s.home=[cv2.GaussianBlur(cv2.dilate((l==j).astype(np.float32),np.ones((3,3))),(0,0),.8) for j in pick[:9]]       # a few windows of the city go dark, one after another
        d=np.full((941,1672),.5,np.float32); cv2.fillPoly(d,[np.array([(0,0),(640,0),(640,265),(0,400)])],0.); cv2.fillPoly(d,[np.array([(0,520),(60,410),(190,345),(270,350),(430,435),(560,540),(615,941),(0,941)])],.95); d[:260,700:]=.25
        s.d=cv2.GaussianBlur(d,(0,0),20); s.dust=Dust(36,(700,200,1700,900),(255,200,130))
        s.na=NA(); k=.30; s.K=s.P@np.float32([[k,0,185],[0,k,190],[0,0,1]])      # close-up syllable on the page
        # smooth wrist: 1 on hand and pen, 0 on the sleeve
        a=np.array([1255.,735.]); n=np.array([-.62,-.78]); s.wr=np.clip(((XX-a[0])*n[0]+(YY-a[1])*n[1])/90+.5,0,1).astype(np.float32); s.wr=s.wr*s.wr*(3-2*s.wr); s.pv=np.array([1275.,775.])
        # finished page
        t=B['01'][1]; fo=F('p',150); w=int(fo.getlength(t))+20; g=Image.new('L',(w,210),0); ImageDraw.Draw(g).text((10,10),t,font=fo,fill=255); z=840/w
        s.line=np.asarray(g).astype(np.float32)/255; s.L=s.P.astype(np.float64)@np.array([[z,0,75],[0,z,185],[0,0,1.]]); pg=s.p
        o=ld(V2+'g1-office.png'); gc=np.full((941,1672),cv2.GC_BGD,np.uint8)       # his navy pen, laid down on the finished page
        cv2.fillPoly(gc,[np.array([(1040,795),(1062,781),(1092,766),(1180,754),(1266,747),(1284,753),(1284,767),(1205,785),(1100,799),(1044,800)])],cv2.GC_PR_FGD); cv2.fillPoly(gc,[np.array([(1066,789),(1095,775),(1185,763),(1268,754),(1278,760),(1200,776),(1100,791)])],cv2.GC_FGD)
        cv2.grabCut(o,gc,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK); pm=((gc==1)|(gc==3)).astype(np.float32)
        M=cv2.getRotationMatrix2D((1160,775),17,1.22); M[0,2]+=-150; M[1,2]+=5
        pi=cv2.warpAffine(o,M,(1672,941),flags=cv2.INTER_LANCZOS4); pm=np.clip((cv2.GaussianBlur(cv2.warpAffine(pm,M,(1672,941),flags=cv2.INTER_LINEAR),(0,0),1.8)-.5)*2.4+.5,0,1); sd=cv2.GaussianBlur(cv2.warpAffine(pm,np.float32([[1,0,-5],[0,1,9]]),(1672,941)),(0,0),3)
        pg=shade(pg,1-.45*sd); pi=np.clip(pi.astype(np.float32)*np.array([.92,1.03,1.16]),0,255); s.page=(pg*(1-pm[...,None])+pi*pm[...,None]).astype(np.uint8); s.pm=pm
        s.c=Caps([(.6,3.7,B['04'][0],None),(3.9,9.2,B['04'][1],None)])
    def withhand(s,im,tipx,tipy,lift):
        """arm follows a little and late, the wrist turns, fingers take up the rest"""
        T0=s.T0; base=np.array(s.base); D=np.array([tipx,tipy-lift*9])-T0-base
        r=T0-s.pv; L=np.hypot(*r); a0=math.atan2(r[1],r[0]); q=r+D; th=math.atan2(q[1],q[0])-a0; ex=(np.hypot(*q)-L)
        c,sn=math.cos(th),math.sin(th); e=np.array([math.cos(a0+th),math.sin(a0+th)])*ex
        w=s.wr; X=XX-base[0]; Y=YY-base[1]       # inverse map, weight read at the approximate source point
        ix=c*(X-e[0]-s.pv[0])+sn*(Y-e[1]-s.pv[1])+s.pv[0]; iy=-sn*(X-e[0]-s.pv[0])+c*(Y-e[1]-s.pv[1])+s.pv[1]
        mx=(X+(ix-X)*w).astype(np.float32); my=(Y+(iy-Y)*w).astype(np.float32)
        hm=cv2.remap(s.m,mx,my,cv2.INTER_LINEAR); hh=cv2.remap(s.h,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        sd=cv2.remap(s.sh,(mx-lift*9).astype(np.float32),(my-lift*13).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); im=np.clip(im*(1-(sd*(1-.25*min(1,lift)))[...,None]*s.tone),0,255).astype(np.uint8)
        s.hm=hm; return (im*(1-hm[...,None])+hh*hm[...,None]).astype(np.uint8)
    def close(s,t):
        def pt(u):
            x,l=s.na.pen(u); v=s.K@np.array([x[0],x[1],1.]); return v[:2]/v[2],l
        u=t-s.W0; tp,l=pt(u)
        if u<0: q=ss(-.55,0,u); tp=tp+(1-q)*np.array([16,-10]); l=(1-q)*1.6
        e=u-s.na.T
        if e>0: q=ss(.12,.9,e); tp=tp+q*np.array([26,8]); l=q*1.3
        m=np.mean([pt(max(0,u-j*.09))[0] for j in range(8)],0); s.base=(m-s.T0)*.62
        s.wet=s.na.ink(u); return s.withhand(s.p.copy(),tp[0],tp[1],l)
    def f(s,t):
        gl=.05+.012*math.sin(t*2.3)+.006*math.sin(t*9)
        def wide():
            bg=s.p.copy(); z=np.s_[90:255,160:580]; off=1-.72*sum(h[z]*ss(.5+j*.25,.9+j*.25,t) for j,h in enumerate(s.home)); bg[z]=(bg[z]*np.clip(off,0,1)[...,None]).astype(np.uint8)
            s.base=(26,-16+1.2*math.sin(t*1.5)); im=s.withhand(bg,1016+1.5*math.sin(t*1.1),628+2*math.sin(t*1.5),1.4)
            u=ss(0,3.4,t); return view(addglow(im,s.lamp,(255,170,80),gl),lerp(800,860,u),lerp(455,500,u),lerp(1.05,1.22,u),s.d,lerp(-14,2,t/3),0)
        def near(): x=(t-s.A); c=(lerp(965,952,x/3.6),lerp(640,646,x/3.6),lerp(2.55,2.75,x/3.6)); im=view(addglow(s.close(x),s.lamp,(255,170,80),gl),*c); return pen_on(im,s.wet,s.K.astype(np.float64),*c,view(s.hm,*c))
        def page(): x=(t-s.B)/3.05; c=(lerp(925,905,x),lerp(672,662,x),lerp(1.98,1.86,x)); return pen_on(view(addglow(s.page,s.lamp,(255,170,80),gl),*c),s.line,s.L,*c,view(s.pm,*c))
        if t<s.A: im=wide()
        elif t<s.B: im=near()
        elif t<s.B+.5: im=cv2.addWeighted(near(),1-ss(0,.5,t-s.B),page(),ss(0,.5,t-s.B),0)
        else: im=page()
        s.dust.draw(im,t,.5); s.c.draw(im,t); return fade(im,ss(0,.7,t)*(1-ss(8.9,9.4,t)))
class S5:
    dur=9.0; OFF=(2.5,3.05,3.6,4.15,4.7)
    def __init__(s):
        s.i=ld(C+'05.png'); s.e=ld(LAYERS+'guardian-p5.png'); s.m=cv2.GaussianBlur(cv2.imread(LAYERS+'guardian-m5.png',0),(3,3),0).astype(np.float32)/255
        hsv=cv2.cvtColor(s.i,cv2.COLOR_BGR2HSV); led=((hsv[...,2]>150)&(hsv[...,1]>120)).astype(np.uint8); led[:,945:]=0; led[430:]=0; led[:,:236]=0
        n,l,st,c=cv2.connectedComponentsWithStats(led); ok=(st[:,4]<110)&(st[:,4]>5)&(st[:,2]<24)&(st[:,3]<16); ok[0]=False; s.lab=l; s.ok=ok; s.ph=rng.random(n)*20; s.sp=rng.uniform(1.5,6,n)
        s.led=cv2.GaussianBlur(cv2.dilate(ok[l].astype(np.float32),np.ones((3,3))),(0,0),1); s.ledg=cv2.GaussianBlur(ok[l].astype(np.float32),(0,0),9)*2.2
        X,Y=XX-1130.,YY-290.; e=1e-3
        z=np.minimum.reduce([np.where(Y>e,600/np.maximum(Y,e),99),np.where(X<-e,1640/np.maximum(-X,e),99),np.where(X>e,1500/np.maximum(X,e),99),np.where(Y<-e,1100/np.maximum(-Y,e),99),np.full_like(X,9.)]); s.z=cv2.GaussianBlur(np.log(z).astype(np.float32),(0,0),5)
        s.zf=np.exp(s.z)
        inn=cv2.erode(s.m,np.ones((5,5))); s.rim=cv2.GaussianBlur(np.clip(s.m-inn,0,1),(0,0),1.2)*(YY<700)
        s.exit=poly([(1025,205),(1102,205),(1102,350),(1025,350)],14)
        s.c=Caps([(.5,3.9,B['05'][0],None),(4.1,7.4,B['05'][1],None)])
        s.but=layer(lambda d,im:(d.text((W/2,H/2),B['05'][2],font=F('d',92),fill=(250,247,240),anchor='mm')))
    def f(s,t):
        gone=t>5.75
        st=(np.sin(t*s.sp+s.ph)>-.35)*.5+.5; st[~s.ok]=1; k=cv2.GaussianBlur(st[s.lab].astype(np.float32),(0,0),1)
        edges=np.log(np.array([0.5,1.75,2.7,4.1,6.4,30])); lum=np.zeros((941,1672),np.float32); base=.055
        for j,on in enumerate(s.OFF):
            q=1. if t<on else (.5 if on+.07<t<on+.13 else base)
            if gone and j>=3:          # one tube far away stutters back on: nobody is there
                for a,b,v in ((6.05,6.11,.34),(6.2,6.26,.18),(6.36,6.95,.32)):
                    if a<=t<b: q=v
            w=np.clip((s.z-edges[j])/.42+.5,0,1)*np.clip((edges[j+1]-s.z)/.42+.5,0,1); lum+=w*q
        fl=lum.copy(); lum=np.maximum(lum,s.led*.95)*k
        src=s.e if gone else s.i
        im=shade(src,lum); im=addglow(im,s.ledg,(40,120,150),.10*ss(2.5,4.5,t))
        if not gone:                  # she stands still; light falls off her with the nearest section, a cold rim stays
            own=max(.10,float(np.interp(t,[2.5,2.55,4.7,4.75],[1,.30,.22,.055]))); a=s.m[...,None]; im=(im*(1-a)+s.i*own*a).astype(np.uint8)
            rim=.42*ss(2.5,2.6,t)*(1 if t<4.7 else .38); im=addglow(im,s.rim,(120,190,255),rim)
        if t>4.7: im=addglow(im,s.exit,(70,190,170),.16)
        u=ss(0,6.6,t); im=view(im,lerp(1105,846,u),lerp(330,466,u),lerp(1.62,1.03,u))
        b=ss(7.0,7.5,t); im=fade(im,1-b); s.c.draw(im,t,1-b)
        over(im,s.but,ss(7.6,7.9,t)*(1-ss(8.75,9,t))); return fade(im,ss(0,.5,t))
class S6:
    dur=1.0
    def f(s,t): return np.zeros((H,W,3),np.uint8)
class S7:
    """the shared last words; how they arrive is in closing.py"""
    dur=6.2
    def __new__(c): import closing; return closing.Guardian()
class S8:
    dur=3.4
    def __init__(s): s.t=layer(lambda d,im:(d.text((W/2,500),B['엔딩명'][0].split('「')[0].strip(),font=F('d',54),fill=GOLD,anchor='mm'),d.text((W/2,600),'「'+B['엔딩명'][0].split('「')[1],font=F('d',120),fill=(250,244,236),anchor='mm')))
    def f(s,t): return over(np.zeros((H,W,3),np.uint8),s.t,ss(.1,.8,t)*(1-ss(2.8,3.4,t)))
ALL=[S0,S1,S2,S3,S4,S5,S6,S7,S8]
