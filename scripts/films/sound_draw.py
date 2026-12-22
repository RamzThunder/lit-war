"""effects drawn in numpy, laid under the ending's music; writes <ending>.m4a into the current folder"""
import numpy as np,subprocess
import guardian as film, draw as FD
SR=48000; T=float(sum((c() if not hasattr(c,'dur') else c).dur for c in FD.ALL)); N=int(T*SR); m=np.zeros(N); r=np.random.default_rng(2)
OBJ=[c() if not hasattr(c,'dur') else c for c in FD.ALL]; st=np.cumsum([0]+[s.dur for s in OBJ]); print(st)
def put(t,x,g=1): i=int(t*SR); x=x[:N-i]; m[i:i+len(x)]+=x*g
def tt(d): return np.arange(int(d*SR))/SR
def env(d,a=.004,k=8): t=tt(d); return np.minimum(1,t/a)*np.exp(-k*t)*np.minimum(1,(d-t)/.01)
def band(d,lo,hi):
    n=int(d*SR); F=np.fft.rfft(r.normal(0,1,n)); f=np.fft.rfftfreq(n,1/SR); F*=np.exp(-((np.log(f+1)-np.log((lo*hi)**.5))/np.log((hi/lo)**.5))**2); x=np.fft.irfft(F,n); return x/np.abs(x).max()
def thud(f=70,d=.5): t=tt(d); return np.sin(2*np.pi*(f*t+12*(1-np.exp(-30*t))/30*3))*env(d,.003,9)
def beep(f,d): t=tt(d); return np.sign(np.sin(2*np.pi*f*t))*.5*np.minimum(1,np.minimum(t/.004,(d-t)/.01))
def rustle(v,d,seed):
    """dry nib on paper: airy highs broken into tiny grains that follow the pen speed"""
    q=np.random.default_rng(seed); n=int(d*SR); w=q.normal(0,1,n); F=np.fft.rfft(w); f=np.fft.rfftfreq(n,1/SR)
    F*=1/(1+(3600/np.maximum(f,1))**6)*1/(1+(f/11500)**6)*(1+.8*np.exp(-((f-6200)/1500)**2)); x=np.fft.irfft(F,n); x/=x.std()
    g=(q.random(n)<(150+260*v)/SR)*q.gamma(1.6,1,n); k=np.exp(-np.arange(int(.006*SR))/(.0016*SR)); g=np.convolve(g,k)[:n]      # paper fibres
    slow=np.convolve(q.normal(0,1,n),np.hanning(int(.018*SR)),'same'); slow=1+.35*slow/slow.std()
    e=np.minimum(1,np.minimum(np.arange(n)/(.012*SR),(n-np.arange(n))/(.03*SR)))
    return x*(.22+.78*g/max(g.mean()*2.2,1e-6))*np.clip(slow,.2,2)*(.25+.75*v)*e*.05

put(.95,thud(50,1.4),.5)
def write(t0,d,seed,g=1.):          # a few quick strokes with lifts
    q=np.random.default_rng(seed); t=0
    while t<d-.08:
        l=min(d-t,q.uniform(.10,.30)); n=int(l*SR); v=np.sin(np.pi*np.linspace(0,1,n))**.6*q.uniform(.6,1); y=rustle(v,l,seed+int(t*100)); put(t0+t,.12*np.tanh(y*1.4/.12),g); t+=l+q.uniform(.04,.13)
x=st[2]                              # cells flipping on both screens
for t in 1.0+6.0*r.random(34): put(x+t,band(.03,1800,6500)*env(.03,.001,90),.07)
x=st[3]
for t in (.35,1.56,2.77): put(x+t,beep(880,.16)*.6+beep(660,.16)*.6,.085)
n=int(.66*SR); put(x+1.15,band(.66,60,420)*np.linspace(.3,1,n)*np.minimum(1,(n-np.arange(n))/(.04*SR)),.34)
put(x+1.77,thud(46,1.0),.85); put(x+1.77,band(.16,300,2600)*env(.16,.001,24),.5); put(x+2.05,band(.07,900,4000)*env(.07,.001,45),.28)
put(x+1.98,beep(440,.10)*.7+beep(220,.10)*.7,.12)
for k in range(34): put(x+2.24+k/18,beep(1500,.012),.034)
x=st[5]
t0s=[q[0] for q in OBJ[5].s]
for t in (.15,.42): put(x+t0s[1]+t,beep(196,.15)+beep(207,.15),.24)
put(x+t0s[2]+.18,thud(52,.8),.75); put(x+t0s[2]+.18,band(.22,120,1500)*env(.22,.001,18),.5); put(x+t0s[2]+.24,band(.3,500,2600)*env(.3,.004,14),.12)
x=st[6]; write(x+3.3,2.6,31,.7); write(x+8.5,2.4,32,.6)
put(x+11.5,thud(68,.5),.55); put(x+11.5,band(.12,150,1200)*env(.12,.001,26),.34)
write(x+13.9,2.2,33,.5); write(x+OBJ[6].t1+.2,1.3,40,.6); write(x+OBJ[6].t1+2.5,2.0,41,.6)
x=st[7]
put(x+2.6,thud(58,.7),.40); put(x+3.6,thud(54,.7),.36); put(x+4.6,thud(50,.8),.36); put(x+5.6,thud(44,1.0),.55); put(x+5.6,band(.07,700,3500)*env(.07,.001,45),.28)
a=np.stack([m,m],1).astype(np.float32); a.tofile('draw_sfx.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','draw_sfx.f32','-i',film.R+'music/endings/draw-the-last-archive.m4a','-filter_complex',f'[1:a]aresample=48000,volume=0.62,afade=in:d=1.2,adelay=4300|4300,afade=out:st={min(st[7]+3.2,81.2)}:d=3.0,atrim=0:{st[8]},apad=whole_dur={T}[b];[0:a]volume=0.8[s];[b][s]amix=inputs=2:normalize=0,alimiter=limit=0.9:level=0,atrim=0:{T}[o]','-map','[o]','-c:a','aac','-b:a','192k','draw.m4a'],check=True)
