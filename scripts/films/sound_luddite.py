"""effects drawn in numpy, laid under the ending's music; writes <ending>.m4a into the current folder"""
import numpy as np,subprocess
import guardian as film, luddite as FL
SR=48000; T=sum(x.dur for x in FL.ALL); N=int(T*SR); m=np.zeros(N); r=np.random.default_rng(2)
st=np.cumsum([0]+[s.dur for s in FL.ALL]); print(st)
def put(t,x,g=1): i=int(t*SR); x=x[:N-i]; m[i:i+len(x)]+=x*g
def tt(d): return np.arange(int(d*SR))/SR
def env(d,a=.004,k=8): t=tt(d); return np.minimum(1,t/a)*np.exp(-k*t)*np.minimum(1,(d-t)/.01)
def band(d,lo,hi):
    n=int(d*SR); F=np.fft.rfft(r.normal(0,1,n)); f=np.fft.rfftfreq(n,1/SR); F*=np.exp(-((np.log(f+1)-np.log((lo*hi)**.5))/np.log((hi/lo)**.5))**2); x=np.fft.irfft(F,n); return x/np.abs(x).max()
def thud(f=70,d=.5): t=tt(d); return np.sin(2*np.pi*(f*t+12*(1-np.exp(-30*t))/30*3))*env(d,.003,9)
def beep(f,d): t=tt(d); return np.sign(np.sin(2*np.pi*f*t))*.5*np.minimum(1,np.minimum(t/.004,(d-t)/.01))
def click(lo=1500,hi=6000,d=.05,k=60): return band(d,lo,hi)*env(d,.001,k)
put(.45,thud(48,1.2),.7)
for t in (.5,.62,.78,.95,1.12): put(t,band(.07,600,5000)*(r.random(int(.07*SR))>.4),.2)
x=st[2]
for t in np.arange(.17,1.7,1/3): put(x+t,beep(1500,.02),.05)
put(x+1.7,beep(1320,.12),.12)
put(x+2.0,band(.25,200,1600)*env(.25,.03,12),.2); put(x+2.75,click(700,4000,.09,40),.55); put(x+2.8,band(.6,900,5000)*env(.6,.05,6),.10)
for t in 1.5+4.2*r.random(26)**.8: put(x+t,band(.04,800,6000)*(r.random(int(.04*SR))>.5),.11)
x=st[3]; t=tt(4.3); put(x,(np.sin(2*np.pi*(118+3*np.sin(3*t))*t)+.5*np.sin(2*np.pi*241*t))*np.sin(np.pi*np.minimum(1,t/4.3)),.035)
put(x+2.12,thud(95,.25),.35); put(x+2.12,click(900,4000,.07,45),.35)
for t0 in (.12,1.75):
    y=x+4.3+t0; put(y+.26,thud(62,.7),.6); put(y+.26,click(500,3500,.12,28),.4)
    for j in range(8): put(y+.525+j*.075,click(2200,6500,.025,130),.16)
    put(y+1.1,click(700,3000,.08,40),.5); put(y+1.12,beep(880,.07),.08)
x=st[5]
for k in range(4): 
    c=(np.pi/2+2*np.pi*k)/2.6
    if c<7.7: put(x+c,thud(52,.5),.38+.1*k); put(x+c+.2,thud(46,.4),.2+.06*k)
put(x+3.3,band(.5,300,1800)*env(.5,.12,8),.10)
put(x+7.75,thud(44,1.0),.75); put(x+7.75,click(700,3500,.08,40),.4)
a=np.stack([m,m],1).astype(np.float32); a.tofile('luddite_sfx.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','luddite_sfx.f32','-i',film.R+'music/endings/luddite-recovered-data.m4a','-filter_complex',f'[1:a]aresample=48000,volume=0.62,afade=in:d=0.8,afade=out:st={st[5]+5.4}:d=2.4,atrim=0:{st[6]},apad=whole_dur={T}[b];[0:a]volume=0.8[s];[b][s]amix=inputs=2:normalize=0,alimiter=limit=0.9:level=0,atrim=0:{T}[o]','-map','[o]','-c:a','aac','-b:a','192k','luddite.m4a'],check=True)
