"""Instruments and mixing for the two faction openings: percussion, plucks, paper and air, all on the beat and in the key of the music."""
import subprocess, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
from where import ASSETS
SR=48000; R=np.random.default_rng(4); HZ=lambda n:440*2**((n-69)/12); X=lambda x:(x-320)/420
tt=lambda d:np.arange(int(d*SR))/SR
class Kit:
    def __init__(s,end): s.T=end; s.N=int(end*SR); s.fx=np.zeros((s.N,2))
    def put(s,t,x,g=1.,p=0.):
        i=int(t*SR)
        if i<0: x=x[-i:]; i=0
        x=x[:max(0,s.N-i)]; a=(max(-1,min(1,p))+1)*np.pi/4; s.fx[i:i+len(x)]+=(x*g)[:,None]*np.array([np.cos(a),np.sin(a)])*2**.5
    def drum(s,t,m,g,p=0.,d=.42,c=.25):
        f=HZ(m); q=tt(d); s.put(t,np.sin(2*np.pi*(f*q+f*1.5*(1-np.exp(-42*q))/42))*np.exp(-5.2*q/d)*np.minimum(1,q/.0015)*np.minimum(1,(d-q)/.03),g,p); s.put(t,band(.03,500,3200)*np.exp(-150*tt(.03)),g*c,p)
    def boom(s,t,m,g):
        f=HZ(m); q=tt(2.4); x=.5*np.sin(2*np.pi*(f*q+f*1.2*(1-np.exp(-30*q))/30))*np.exp(-2.2*q)+.5*np.sin(2*np.pi*(2*f*q+f*2.4*(1-np.exp(-34*q))/34))*np.exp(-3.4*q)+.26*np.sin(2*np.pi*4*f*q)*np.exp(-5.5*q); s.put(t,x*np.minimum(1,q/.002)*np.minimum(1,(2.4-q)/.3),g)
        s.put(t,band(.6,200,1500)*np.exp(-8*tt(.6)),g*.6); s.put(t,band(1.6,2200,8000)*np.exp(-3.4*tt(1.6)),g*.13)
    def pluck(s,t,m,g,p=0.,k=4.6,d=1.1):
        f=HZ(m); q=tt(d); s.put(t,(np.sin(2*np.pi*f*q)-.11*np.sin(6*np.pi*f*q)+.16*np.sin(4*np.pi*f*q)*np.exp(-7*q))*np.exp(-k*q)*np.minimum(1,q/.003)*np.minimum(1,(d-q)/.05),g,p)
    def relay(s,t,g,p=0.): s.put(t,band(.045,700,2800)*np.exp(-95*tt(.045)),g,p)
    def shk(s,t,g,p=0.): s.put(t,band(.05,3800,9000)*np.exp(-75*tt(.05))*np.minimum(1,tt(.05)/.002),g,p)
    def crk(s,t,g,p=0.,d=.07):
        n=int(d*SR); z=np.repeat(R.uniform(-1,1,n//34+2),34)[:n]*(np.repeat(R.random(n//380+2),380)[:n]>.3); F=np.fft.rfft(z); fr=np.fft.rfftfreq(n,1/SR); F*=1/(1+(fr/4200)**4)/(1+(260/np.maximum(fr,1))**4); s.put(t,np.fft.irfft(F,n)*np.minimum(1,(d-tt(d)[:n])/.01),g,p)
    def paper(s,t,d,g,p=0.,seed=0):
        q=np.random.default_rng(seed); n=int(d*SR); v=np.sin(np.pi*np.linspace(0,1,n))**.7; F=np.fft.rfft(q.normal(0,1,n)); f=np.fft.rfftfreq(n,1/SR); F*=1/(1+(3600/np.maximum(f,1))**6)/(1+(f/11500)**6); x=np.fft.irfft(F,n); x/=x.std()
        h=(q.random(n)<(150+260*v)/SR)*q.gamma(1.6,1,n); h=np.convolve(h,np.exp(-np.arange(int(.006*SR))/(.0016*SR)))[:n]; e=np.minimum(1,np.minimum(np.arange(n)/(.012*SR),(n-np.arange(n))/(.03*SR))); s.put(t,np.tanh(x*(.22+.78*h/max(h.mean()*2.2,1e-6))*(.25+.75*v)*e*.58)*.12,g,p)
    def swell(s,a,b,g): d=b-a; q=tt(d); s.put(a,band(d,700,6500)*(q/d)**3.4*np.minimum(1,(d-q)/.012),g)
    def hum(s,a,b,m,g): q=tt(b-a); f=HZ(m); s.put(a,(np.sin(2*np.pi*f*q)+.5*np.sin(4*np.pi*f*q)+.2*np.sin(8*np.pi*f*q))*np.minimum(1,q/.6)*np.minimum(1,(b-a-q)/.5),g)
    def music(s,file,at,start,length,lufs):
        """a theme with its own beat laid on the film's grid"""
        x=subprocess.run(['ffmpeg','-v','error','-i',ASSETS+'music/themes/'+file,'-af',f'atrim=start={start}:duration={length},asetpts=PTS-STARTPTS,loudnorm=I={lufs}:TP=-2:LRA=9,aresample={SR}','-f','f32le','-ac','2','-'],check=True,capture_output=True).stdout
        a=np.frombuffer(x,np.float32).reshape(-1,2).astype(np.float64); o=np.zeros((s.N,2)); i=int(at*SR); n=min(len(a),s.N-i); o[i:i+n]=a[:n]; return o
    def curve(s,pts): return np.interp(np.arange(s.N)/SR,[p[0] for p in pts],[p[1] for p in pts])[:,None]
    def finish(s,name,music,g=.8):
        q=tt(1.15); ir=np.stack([np.random.default_rng(k).normal(0,1,len(q))*np.exp(-5.4*q) for k in (51,52)],1); ir[:int(.011*SR)]=0; ir=sosfiltfilt(butter(2,(240,4600),'bandpass',fs=SR,output='sos'),ir,axis=0); ir/=np.sqrt((ir**2).sum(0))
        f=sosfiltfilt(butter(2,7600,'lowpass',fs=SR,output='sos'),s.fx,axis=0); f=f+.32*np.stack([fftconvolve(f[:,c],ir[:,c])[:s.N] for c in (0,1)],1); m=music+f*g; print('music',np.abs(music).max().round(2),'effects',np.abs(f*g).max().round(2),'mix',np.abs(m).max().round(2))
        m.astype(np.float32).tofile(name+'.f32'); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i',name+'.f32','-af',f'alimiter=limit=0.89:level=0:attack=3:release=60,atrim=0:{s.T:.4f}','-c:a','aac','-b:a','192k',name+'.m4a'],check=True)
def band(d,lo,hi):
    n=int(d*SR); F=np.fft.rfft(R.normal(0,1,n)); f=np.fft.rfftfreq(n,1/SR); F*=np.exp(-((np.log(f+1)-np.log((lo*hi)**.5))/np.log((hi/lo)**.5))**2); x=np.fft.irfft(F,n); return x/np.abs(x).max()
def filt(x,kind,f): return sosfilt(butter(2,f,kind,fs=SR,output='sos'),x,axis=0)
