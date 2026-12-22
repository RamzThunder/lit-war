"""effects drawn in numpy, laid under the ending's music; writes <ending>.m4a into the current folder"""
import numpy as np,subprocess
import guardian as film
SR=48000; T=sum(x.dur for x in film.ALL); N=int(T*SR); m=np.zeros(N); r=np.random.default_rng(2)
st=np.cumsum([0]+[s.dur for s in film.ALL]); print(st)
def put(t,x,g=1): i=int(t*SR); x=x[:N-i]; m[i:i+len(x)]+=x*g
def tt(d): return np.arange(int(d*SR))/SR
def env(d,a=.004,k=8): t=tt(d); return np.minimum(1,t/a)*np.exp(-k*t)*np.minimum(1,(d-t)/.01)
def band(d,lo,hi):
    n=int(d*SR); F=np.fft.rfft(r.normal(0,1,n)); f=np.fft.rfftfreq(n,1/SR); F*=np.exp(-((np.log(f+1)-np.log((lo*hi)**.5))/np.log((hi/lo)**.5))**2); x=np.fft.irfft(F,n); return x/np.abs(x).max()
def thud(f=70,d=.5): t=tt(d); return np.sin(2*np.pi*(f*t+12*(1-np.exp(-30*t))/30*3))*env(d,.003,9)
def beep(f,d): t=tt(d); return np.sign(np.sin(2*np.pi*f*t))*.5*np.minimum(1,np.minimum(t/.004,(d-t)/.01))
put(1.0,thud(55,1.4),.5)
for t in (.75,.9,1.05): put(st[1]+t,band(.05,1800,6000)*env(.05,.001,60),.25)
for t in (2.0,2.3,2.65,3.0): put(st[2]+t,band(.05,1500,5000)*env(.05,.001,70),.28); put(st[2]+t,beep(1250,.03),.05)
put(st[3]+1.15,beep(1320,.09),.16)
for t in (1.75,2.0): put(st[3]+t,beep(196,.17)+beep(207,.17),.26)
put(st[3]+1.75,thud(48,.8),.4)
na=film.NA(); t0=st[4]+2.75+.55
def rustle(v,d,seed):
    """dry nib on paper: airy highs broken into tiny grains that follow the pen speed"""
    q=np.random.default_rng(seed); n=int(d*SR); w=q.normal(0,1,n); F=np.fft.rfft(w); f=np.fft.rfftfreq(n,1/SR)
    F*=1/(1+(3600/np.maximum(f,1))**6)*1/(1+(f/11500)**6)*(1+.8*np.exp(-((f-6200)/1500)**2)); x=np.fft.irfft(F,n); x/=x.std()
    g=(q.random(n)<(150+260*v)/SR)*q.gamma(1.6,1,n); k=np.exp(-np.arange(int(.006*SR))/(.0016*SR)); g=np.convolve(g,k)[:n]      # paper fibres
    slow=np.convolve(q.normal(0,1,n),np.hanning(int(.018*SR)),'same'); slow=1+.35*slow/slow.std()
    e=np.minimum(1,np.minimum(np.arange(n)/(.012*SR),(n-np.arange(n))/(.03*SR)))
    return x*(.22+.78*g/max(g.mean()*2.2,1e-6))*np.clip(slow,.2,2)*(.25+.75*v)*e*.05
for j,k in enumerate(q for q in na.key if q[0]=='ink'):
    v=np.r_[0,np.hypot(*np.diff(k[3],axis=0).T)]/np.maximum(np.r_[1,np.diff(k[4])],1e-5); d=k[2]-k[1]; n=int(d*SR); v=np.interp(np.linspace(0,d,n),k[4],np.clip(v/np.percentile(v,95),0,1)); v=np.convolve(v,np.ones(900)/900,'same')
    y=rustle(v,d,10+j); put(t0+k[1],.13*np.tanh(y*1.5/.13),1)
for on in film.S5.OFF: put(st[5]+on,thud(60,.7),.55); put(st[5]+on,band(.06,900,4000)*env(.06,.001,50),.3)
for j in range(5): g=.34*.68**j; put(st[5]+5.0+j*.53,band(.09,250,1400)*env(.09,.002,45),g); put(st[5]+5.0+j*.53,thud(90,.15),g*.5)
for q in (6.05,6.2,6.36): put(st[5]+q,band(.05,1800,6000)*env(.05,.001,60),.12)
t=tt(.6); put(st[5]+6.36,np.sign(np.sin(2*np.pi*120*t))*np.minimum(1,(.6-t)/.05),.012)
a=np.stack([m,m],1).astype(np.float32); a.tofile('guardian_sfx.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','guardian_sfx.f32','-i',film.R+'music/endings/guardian-final-system-message.m4a','-filter_complex',f'[1:a]aresample=48000,volume=0.62,afade=in:d=0.8,afade=out:st={st[5]+5.2}:d=2.4,atrim=0:{st[6]},apad=whole_dur={T}[b];[0:a]volume=0.8[s];[b][s]amix=inputs=2:normalize=0,alimiter=limit=0.9:level=0,atrim=0:{T}[o]','-map','[o]','-c:a','aac','-b:a','192k','guardian.m4a'],check=True)
