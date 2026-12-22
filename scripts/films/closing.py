"""the last two lines, the same words in all three endings: letters and a little light, nothing else"""
from guardian import *
A1,A2=board('last')
def mask(t,z,y,stroke=0):
    im=Image.new('L',(W,H),0); ImageDraw.Draw(im).text((W/2,y),t,font=F('d',z),fill=255,anchor='mm',stroke_width=stroke); return np.asarray(im).astype(np.float32)/255
def gl(m,s): q=cv2.GaussianBlur(cv2.resize(m,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),s/4); return cv2.resize(q,(W,H))
INK=np.array([236,244,250],np.float32)
ON=(((.35,.43,.45),(.66,.72,.28),(.95,99,1.)),((2.45,2.53,.45),(2.80,99,1.)))
DI=[np.random.default_rng(i).triangular(-1.1,0,1.1,(H,W,1)).astype(np.float32) for i in range(6)]      # dither, so dark gradients do not band on a TV
def out(im,t): return np.clip(im+DI[int(t*30)%6]*(im.max()>2),0,255).astype(np.uint8)
X=(OX-W/2)/W; Y=OY/H
class Guardian:
    """Letters and the light around them come on together."""
    dur=6.2; ON=ON
    def __init__(s):
        s.m=[mask(A1,86,440),mask(A2,116,590)]; s.g=[gl(m,9) for m in s.m]
        s.l=[np.exp(-((X/.27)**2+((Y-.40)/.17)**2)).astype(np.float32),(np.exp(-((X/.50)**2+((Y-.36)/.55)**2))).astype(np.float32)]
    def f(s,t):
        im=np.zeros((H,W,3),np.float32); w=ss(2.85,4.3,t)
        for j,(m,g,ev) in enumerate(zip(s.m,s.g,s.ON)):
            v=0.; on=0.
            for a,b,l in ev:
                if a<=t<b: v=l if l<1 else .62+.38*ss(a,a+.7,t)-.16*math.exp(-(t-a)*4)*(math.sin((t-a)*26)>.2); on=v if l<1 else v*(.55+.45*ss(a,a+1.4,t))
            if v==0 and t>=ev[0][0]: v=.055
            cold=np.array([1,.66,.50],np.float32); warm=np.array([1,.58,.34],np.float32); c=cold*(1-w)+warm*w
            im+=s.l[j][...,None]*c*on*(20 if j==0 else 30)
            if v>0: s_=np.array([1,.94,.86],np.float32)*(1-w)+w; im=im*(1-m[...,None])+m[...,None]*np.maximum(INK*s_*v,im)+g[...,None]*INK*c*(.16*v*(1-m[...,None]))
        return out(im*(1-ss(5.6,6.2,t)),t)
class Luddite:
    """noise=True: the signal is broken exactly once, and what follows does not shake. noise=False: red light alone."""
    dur=6.2; T1=.40; HIT=2.45
    def __init__(s,noise=True):
        s.n=noise; s.m=[mask(A1,86,440),mask(A2,116,590)]; r=np.random.default_rng(12)
        # red light rising from below the frame, uneven like fire far off
        x=np.linspace(-.5,.5,W,dtype=np.float32); s.h=lambda t:(.50+.045*np.sin(x*9+t*.55)+.03*np.sin(x*17-t*.8)+.02*np.sin(x*5+t*1.3)).astype(np.float32)
        s.k=np.exp(-(X/.62)**2).astype(np.float32); s.tears=[(int(r.integers(385,665)),int(r.integers(8,40)),float(r.normal(0,1))) for _ in range(40)]
    def fire(s,t,a):
        d=np.clip((1.06-Y)/s.h(t)[None],0,None); g=np.exp(-(d*1.45)**2)*s.k*(1+.05*math.sin(t*2.1)+.03*math.sin(t*5.3)); return g[...,None]*np.array([10,1,88],np.float32)*a
    def f(s,t):
        k=int(t*30); r=np.random.default_rng(40+k); u=t-s.HIT
        rise=.13*ss(.2,1.6,t)+(.87*(1-math.exp(-max(0,u)*2.6)) if u>0 else 0); im=s.fire(t,rise)
        v1=(.62 if t>=s.T1 else 0)+(.38*ss(0,.25,u) if u>0 else 0); v2=1. if u>=0 else 0.
        a,b=s.m; e=0.
        if s.n: e=ss(-.22,-.02,u)*(1-ss(.10,.42,u))
        elif 0<=u<.12: b=cv2.warpAffine(b,cv2.getRotationMatrix2D((W/2,590),0,1+.10*(1-u/.12)**2),(W,H))
        q=np.maximum(a*v1,b*v2); gh=None
        if e>0:                         # wide, few tears; one red after-image, no rainbow
            q=q.copy(); o=int(r.integers(0,30))
            for y,h,z in s.tears[o:o+3+int(8*e)]:
                y+=int(r.integers(-14,14)); q[y:y+h]=np.roll(q[y:y+h],int(z*95*e),1)
            gr=cv2.resize(r.random((H//4,W//4)).astype(np.float32),(W,H),interpolation=cv2.INTER_NEAREST); q*=1-.55*e*(gr>.62); gh=np.roll(q,int(16*e),1)
        if gh is not None: im=np.maximum(im,gh[...,None]*np.array([22,4,196],np.float32))
        im=im*(1-q[...,None])+q[...,None]*np.array([232,240,252],np.float32)
        return out(im*(1-ss(5.75,6.2,t)),t)
