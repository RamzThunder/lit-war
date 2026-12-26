"""Pixel toolkit for the lit-war common opening: everything lives on one 640x360 grid, shown at exactly 3x."""
import cv2,numpy as np,math,re,functools
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
from where import ROOT,ASSETS,GALMURI,opening_lines
RP=ROOT+'/'; OR=ASSETS+'openings/'; GF=GALMURI
LN=opening_lines()                                                         # every line comes from docs/영상-3편-콘티와-대사.md
PW,PH=640,360; W,H,FPS=1920,1080,30
sx=lambda x:int(round(x*PW/1672)); sy=lambda y:int(round(y*PH/941))
H2=lambda h:(h&255,h>>8&255,h>>16&255)                                  # 0xRRGGBB -> BGR
INK,CREAM,MINT,CORAL,YELLOW,BLUE,NIGHT,PAPER=map(H2,(0x173D4A,0xFFF8DC,0xA8E9CF,0xF26C68,0xFFD66E,0x9ECFEF,0x111D2B,0xF4DFB1))
WHITE=(255,255,255); CYAN=H2(0x60E8FA); RED=H2(0xE8313F); AMBER=H2(0xFABE60); DEEP=H2(0x1E74B8)
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],np.float32)/16; BAY=np.tile(BAY,(PH//4,PW//4))
yy,xx=np.mgrid[0:PH,0:PW].astype(np.float32); YI,XI=yy.astype(int),xx.astype(int)
def ss(a,b,x): t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
def lerp(a,b,t): return a+(b-a)*t
def eo(x): x=min(1,max(0,x)); return 1-(1-x)**3
def step(v,n): return math.floor(v*n+1e-6)/n
def pix(n,k=176,box=None):
    i=cv2.imread(n) if isinstance(n,str) else n
    if box: i=i[box[1]:box[3],box[0]:box[2]]
    i=cv2.resize(i,(PW,PH),interpolation=cv2.INTER_AREA if i.shape[1]>PW else cv2.INTER_NEAREST); b=cv2.GaussianBlur(i,(0,0),.8); i=np.clip(i.astype(np.float32)*1.45-b.astype(np.float32)*.45,0,255).astype(np.uint8)
    return np.asarray(Image.fromarray(i[...,::-1]).quantize(k,method=Image.MEDIANCUT,dither=Image.NONE).convert('RGB'))[...,::-1].copy()
def grade(im,mul,add=(0,0,0)):
    l=np.clip(np.arange(256,dtype=np.float32)[:,None]*np.array(mul,np.float32)+np.array(add,np.float32),0,255).astype(np.uint8)
    return cv2.LUT(im,l[:,None,:] if l.ndim==2 else l)
def dith(a,b,p): return np.where((BAY<p)[...,None],b,a)
def halo(im,cx,cy,r,col,k,lv=5,sy_=1.):
    x0,x1=max(0,int(cx-r)),min(PW,int(cx+r)+1); y0,y1=max(0,int(cy-r/sy_)),min(PH,int(cy+r/sy_)+1)
    if x1<=x0 or y1<=y0 or k<=0: return im
    d=np.clip(1-np.hypot(xx[y0:y1,x0:x1]-cx,(yy[y0:y1,x0:x1]-cy)*sy_)/r,0,1)*k; d=np.floor(d*lv+BAY[y0:y1,x0:x1]*.9)/lv
    im[y0:y1,x0:x1]=np.clip(im[y0:y1,x0:x1]+d[...,None]*np.array(col,np.float32),0,255).astype(np.uint8); return im
def up(im): return cv2.resize(im,(W,H),interpolation=cv2.INTER_NEAREST)
# ---- pixel lettering
FN={'r':('Galmuri11.ttf',12),'b':('Galmuri11-Bold.ttf',12),'m':('GalmuriMono11.ttf',12),'9':('Galmuri9.ttf',10),'7':('Galmuri7.ttf',8)}
@functools.lru_cache(None)
def glyph(s,k=1,f='r'):
    n,z=FN[f]; F=ImageFont.truetype(GF+n,z); w=max(1,int(F.getlength(s))+1); i=Image.new('L',(w,z+4),0); d=ImageDraw.Draw(i); d.fontmode='1'; d.text((0,1),s,font=F,fill=255)
    m=np.asarray(i)>127; xs=np.where(m.any(0))[0]; m=m[:,xs[0]:xs[-1]+1] if len(xs) else m
    return m.repeat(k,0).repeat(k,1)
def stamp(im,m,x,y,col,a=1.):
    h,w=m.shape[:2]; x0,y0=int(round(x)),int(round(y)); X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(PW,x0+w),min(PH,y0+h)
    if X1<=X0 or Y1<=Y0: return
    q=m[Y0-y0:Y1-y0,X0-x0:X1-x0]; r=im[Y0:Y1,X0:X1]
    if a<1: r[q]=(r[q]*(1-a)+np.array(col,np.float32)*a).astype(np.uint8)
    else: r[q]=col
@functools.lru_cache(None)
def fat(s,k,f,r):
    m=np.pad(glyph(s,k,f),r); return cv2.dilate(m.astype(np.uint8),np.ones((2*r+1,2*r+1),np.uint8))>0
def txt(im,s,x,y,col,k=1,f='r',an='m',sh=None,out=None,r=1,drop=0,only=None):
    """an: m centre / l left / r right.  out: outline colour, r its width.  sh: drop-shadow colour, drop its depth.  only: show the first n columns"""
    m=glyph(s,k,f); w=m.shape[1]; x=int(round(x-(w/2 if an=='m' else w if an=='r' else 0)))
    if only is not None: m=m[:,:max(0,only)]
    if out is not None:
        o=fat(s,k,f,r)
        if only is not None: o=o[:,:max(0,only+2*r)]
        for d in range(drop,-1,-1): stamp(im,o,x-r,y-r+d,out)
    if sh is not None:
        for d in range(max(1,drop),0,-1): stamp(im,m,x+(d if out is None else 0),y+d,sh)
    stamp(im,m,x,y,col); return x,w
def ctxt(im,s,cx,cy,col,k=1,f='b',**q):
    m=glyph(s,k,f); ys=np.where(m.any(1))[0]; return txt(im,s,cx,int(round(cy-(ys[0]+ys[-1]+1)/2)),col,k,f,**q)
def rect(im,x,y,w,h,col,a=1.):
    x0,y0,x1,y1=max(0,int(x)),max(0,int(y)),min(PW,int(x+w)),min(PH,int(y+h))
    if x1>x0 and y1>y0:
        if a>=1: im[y0:y1,x0:x1]=col
        else: im[y0:y1,x0:x1]=(im[y0:y1,x0:x1]*(1-a)+np.array(col,np.float32)*a).astype(np.uint8)
def tint(c,k): return tuple(int(min(255,max(0,v*k))) for v in c)
def mix(a,b,t): return tuple(int(u+(v-u)*t) for u,v in zip(a,b))
def panel(im,x,y,w,h,fill,edge=INK,sh=3,cut=2,b=2):
    x,y,w,h=map(int,(x,y,w,h))
    if h<2*b+1 or w<2*b+1: rect(im,x,y,w,max(1,h),edge); return
    if sh: rect(im,x+cut+1,y+cut+sh,w-1,h-cut,edge,.38)
    rect(im,x+cut,y,w-2*cut,h,edge); rect(im,x,y+cut,w,h-2*cut,edge); rect(im,x+1,y+1,w-2,h-2,edge)
    rect(im,x+b,y+b,w-2*b,h-2*b,fill); rect(im,x+b,y+b,w-2*b,1,mix(fill,WHITE,.55)); rect(im,x+b,y+b,1,h-2*b,mix(fill,WHITE,.35)); rect(im,x+b,y+h-b-1,w-2*b,1,tint(fill,.86)); rect(im,x+w-b-1,y+b,1,h-2*b,tint(fill,.9))
def sprite(rows,pal):
    """ascii picture -> (bgr, mask)"""
    h,w=len(rows),max(map(len,rows)); g=np.zeros((h,w,3),np.uint8); a=np.zeros((h,w),bool)
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c in pal: g[j,i]=pal[c]; a[j,i]=True
    return g,a
def spr(im,s,x,y,k=1.):
    c,a=s; h,w=a.shape; x0,y0=int(round(x)),int(round(y)); X0,Y0=max(0,x0),max(0,y0); X1,Y1=min(PW,x0+w),min(PH,y0+h)
    if X1>X0 and Y1>Y0: m=a[Y0-y0:Y1-y0,X0-x0:X1-x0]; r=im[Y0:Y1,X0:X1]; q=c[Y0-y0:Y1-y0,X0-x0:X1-x0]; r[m]=q[m] if k==1 else np.clip(q[m]*k,0,255)
# ---- subtitles: full-resolution Galmuri11 at 65; the endings, which are not pixel art, use Paperlogy
CF=ImageFont.truetype(GF+'Galmuri11.ttf',65)
def wrap(t,mx=1700):
    out=[]
    for row in t.split('|'):
        if CF.getlength(row)<=mx: out.append(row); continue
        w=row.split(' '); b=min(range(1,len(w)),key=lambda i:abs(CF.getlength(' '.join(w[:i]))-CF.getlength(' '.join(w[i:])))); out+=[' '.join(w[:b]),' '.join(w[b:])]
    return out
@functools.lru_cache(None)
def cap(t,ad=False):
    rows=wrap(t); w=int(max(CF.getlength(r) for r in rows))+40; h=len(rows)*88+20; i=Image.new('RGBA',(w,h),(0,0,0,0)); q=ImageDraw.Draw(i); Y=[54+88*j for j in range(len(rows))]
    st,fi,ln=((8,9,14),(255,252,245),5) if not ad else (INK[::-1],CREAM[::-1],9)
    for y,r in zip(Y,rows): q.text((w/2,y),r,font=CF,fill=st,anchor='mm',stroke_width=ln,stroke_fill=st)
    if ad:
        j=Image.new('RGBA',(w,h),(0,0,0,0)); j.paste(i,(0,6)); j.alpha_composite(i); i=j; q=ImageDraw.Draw(i)
    for y,r in zip(Y,rows): q.text((w/2,y),r,font=CF,fill=fi,anchor='mm')
    a=np.asarray(i); return a[...,2::-1].astype(np.float32)*(a[...,3:]/255.),1-a[...,3:].astype(np.float32)/255,(W-w)//2,H-62-len(rows)*88-10
def lay(im,c,o=1.):
    p,q,x,y=c; h,w=q.shape[:2]; r=im[y:y+h,x:x+w]
    r[:]=(r*(1-(1-q)*o)+p*o).astype(np.uint8)
GR=np.clip((yy-216)/144,0,1)**1.15*.93                                      # shade under the quiet subtitles, dithered in steps so it belongs to the pixels
GRQ=1-np.floor(GR*20+BAY*.95)/20; GRQ=np.minimum(GRQ,1)[...,None].astype(np.float32)
def under(im,k=1.): 
    q=GRQ if k>=1 else 1-(1-GRQ)*k; im[210:]=(im[210:]*q[210:]).astype(np.uint8); return im
