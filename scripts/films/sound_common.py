"""Sound for the common opening: child narration (unchanged), HUMAN's jingle, the human theme and effects cut to the picture."""
import numpy as np, subprocess, sys
import human as H, ad as A
from archives import Arch
from where import ASSETS
FX2=.80
SR=48000; T=H.END; N=int(T*SR); fx=np.zeros((N,2)); R=np.random.default_rng(4); M=ASSETS
tt=lambda d:np.arange(int(d*SR))/SR
def pan2(p): a=(max(-1,min(1,p))+1)*np.pi/4; return np.array([np.cos(a),np.sin(a)])*2**.5
def put(t,x,g=1.,p=0.,bus=None):
    b=fx if bus is None else bus; i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,len(b)-i)]; b[i:i+len(x)]+=(x*g)[:,None]*pan2(p)
def note(t,hz,d,g,p=0.,gl=0.,ov=.25,b=None): q=tt(d); f=2*np.pi*(hz*q+gl*q*q/(2*d)); e=np.minimum(np.minimum(1,q/.003),(d-q)/.012)*np.exp(-3.8*q/d); put(t,e*(np.sin(f)+ov*np.sin(3*f)),g*.72,p,b)
def env(d,a=.003,k=8.): q=tt(d); return np.minimum(1,q/a)*np.exp(-k*q)*np.minimum(1,(d-q)/.01)
def band(d,lo,hi):
    n=int(d*SR); F=np.fft.rfft(R.normal(0,1,n)); f=np.fft.rfftfreq(n,1/SR); F*=np.exp(-((np.log(f+1)-np.log((lo*hi)**.5))/np.log((hi/lo)**.5))**2); x=np.fft.irfft(F,n); return x/np.abs(x).max()
def thud(t,f,d,g,p=0.): q=tt(d); put(t,np.sin(2*np.pi*(f*q+1.2*(1-np.exp(-30*q))))*env(d,.003,9),g,p)
def click(t,g=1.,p=0.): put(t,band(.05,1800,7000)*env(.05,.001,75),.26*g,p); put(t,band(.09,300,900)*env(.09,.001,38),.16*g,p)
def tick(t,f=1500,g=.05,p=0.): q=tt(.03); put(t,np.sign(np.sin(2*np.pi*f*q))*np.exp(-160*q),g,p)
def bell(t,f,g,p=0.,k=5.,d=1.1): q=tt(d); put(t,sum(a*np.sin(2*np.pi*f*m*q)*np.exp(-k*(1+.6*i)*q) for i,(m,a) in enumerate(((1,.7),(2,.28),(3,.12))))*np.minimum(1,q/.002)*np.minimum(1,(d-q)/.05),g,p)
def sq(t,f,d,g,p=0.): q=tt(d); put(t,np.tanh(3*np.sin(2*np.pi*f*q))*np.minimum(1,q/.003)*np.minimum(1,(d-q)/.02),g,p)
def whoosh(t,d,g,lo=300,hi=2600,p=0.,up=True): q=tt(d); e=np.sin(np.pi*np.minimum(1,(q/d)**(1.6 if up else .7)))**1.5; put(t,band(d,lo,hi)*e,g,p)
def pop(t,g=1.,p=0.): put(t,band(.07,500,3800)*env(.07,.001,55),.24*g,p); note(t,300,.09,.10*g,p,240)
def rustle(v,d,seed):
    q=np.random.default_rng(seed); n=int(d*SR); F=np.fft.rfft(q.normal(0,1,n)); f=np.fft.rfftfreq(n,1/SR); F*=1/(1+(3600/np.maximum(f,1))**6)*1/(1+(f/11500)**6); x=np.fft.irfft(F,n); x/=x.std()
    g=(q.random(n)<(150+260*v)/SR)*q.gamma(1.6,1,n); k=np.exp(-np.arange(int(.006*SR))/(.0016*SR)); g=np.convolve(g,k)[:n]; e=np.minimum(1,np.minimum(np.arange(n)/(.012*SR),(n-np.arange(n))/(.03*SR))); return x*(.22+.78*g/max(g.mean()*2.2,1e-6))*(.25+.75*v)*e*.05
def paper(t,d,g,p=0.,s=0): n=int(d*SR); v=np.sin(np.pi*np.linspace(0,1,n))**.7; put(t,np.tanh(rustle(v,d,s)*1.4/.12)*.12,g,p)
X=lambda x:(x-320)/420
# ------------------------------------------------ the broadcast
for i,f in enumerate((660,825,990)): note(1.55+.085*i,f,.32,.14)
for t,x in ((2.62,135),(2.62,505),(3.05,320),(47.15,135),(47.15,505),(47.3,320),(54.92,135),(54.92,505),(55.1,320)): pop(t,.55,X(x)); paper(t+.05,.5,.35,X(x),int(t*100)+x)
for i,x in enumerate((135,320,505)):
    note(7.25+.65*i,420+65*i,.17,.18,X(x),320); note(16.30+.05*i,620-70*i,.12,.09,X(x),-260)
    note((11.75,12.76,13.64)[i],880,.05,.05,X(x))
    note(29+.4*i,280+60*i,.15,.16,X(x),-95)
for k in range(9): tick(7.25+1.05+k*.13,1900,.012,X(135))
bell(9.5,1318,.07,X(135)); note(9.0,900,.22,.05,0,-420); bell(10.75,1568,.07,X(505)); bell(10.83,2093,.05,X(505))
whoosh(16.5,.62,.13); whoosh(28.55,.62,.12,300,2200,0,False); paper(17.05,.4,1.0,0,3)
for i in range(4): note(17.5+.65*i,860+70*i,.10,.19,-.15); paper(17.6+.65*i,.12,.5,-.1,40+i)
for k in range(3): note(20.04+k*.5,1100,.20,.13-.03*k,0,220); note(20.16+k*.5,830,.18,.09-.02*k)
last=0
for t in np.arange(20.5,23.1,.004):                                         # every question that flies past
    v=np.interp(t,[20.5,21.3,22.6,23.1],[0,9,35,41])
    if int(v)>last: last=int(v); tick(t,1100+last*22,.028,.05); 
bell(25.36,1046,.08); bell(25.44,1318,.08); bell(25.52,1568,.08)
for k in range(8): tick(34.45+k*.05,700+k*160,.03,-.5+.12*k)
note(34.82,420,.22,.13,0,380)
for k,f in enumerate((523,659,784,1046)): note(37.02+.045*k,f,.5-.05*k,.12)
for k,(b,_) in enumerate(A.SGN): x=A.C.ROOF[b][0]; note(40.2+.2*k,400+70*k,.18,.12,X(x))
for k in range(26): tick(42.3+k*.17,1700+300*((k*5)%4),.011,.6*np.sin(k))
order=[0,5,1,4,2,3]
for k,o in enumerate(order): x=A.C.ROOF[A.SGN[o][0]][0]; f=(523,587,659,698,784,880)[k]; note(44.0+.42*k,f,.26,.12,X(x)); note(44.0+.42*k,f*1.5,.2,.05,X(x))
for f,g in ((495,.12),(990,.15),(1485,.05)): note(47.0,f,.9,g)
for k in range(9): note(51.2+k*.17,330+k*38,.20,.045,-.6+.15*k,260)
for k in range(7): put(53.0+.135*k,band(.05,200,900)*env(.05,.001,50),.16,-.4+.13*k)
for a,f,g,p in ((54.04,1046,.25,-.35),(54.28,1175,.21,0),(54.55,1397,.19,.35)): note(a,f,.07,g,p,130,.42); note(a+.055,f*1.5,.28,g*.85,p,-30,.17)
q=np.random.default_rng(7); t=55.6
while t<66.9: note(t,q.choice([1046,1175,1397,1568]),.06,.030*(1 if t<62.5 else .7),q.uniform(-.8,.8),110,.42); t+=q.uniform(.11,.34)
note(67.0,240,.065,.55,.08,-130,.65); note(67.018,1750,.36,.30,.08,-1450,.14); put(67.0,band(.16,900,6000)*np.exp(-20*tt(.16)),.30); thud(67.0,62,.35,.30)
# ================================================ the second half
# The human theme is in C minor at 146.5 bpm. Everything from here on is percussion on its beats, tuned to its chords, or air and paper; no beeps.
fxA=fx.copy(); f2=np.zeros((N,2)); f2h=np.zeros((N,2))                       # f2: blended behind the music / f2h: the few big hits
bt=H.bt; HZ=lambda n:440*2**((n-69)/12)                                     # midi note -> Hz
C1,Eb1,F1,G1,Ab1,Bb1,C2,Eb2,F2,G2,Ab2,Bb2,C3=(HZ(n) for n in (24,27,29,31,32,34,36,39,41,43,44,46,48))
def p2(t,x,g,p=0.,b=None): put(t,x,g,p,f2 if b is None else b)
def drum(t,f,g,p=0.,d=.42,c=.22,b=None):
    q=tt(d); ph=2*np.pi*(f*q+f*1.5*(1-np.exp(-42*q))/42); x=np.sin(ph)*np.exp(-6.5*q/d*.8)*np.minimum(1,q/.0015)*np.minimum(1,(d-q)/.03); p2(t,x,g,p,b)
    if c: n=band(.03,500,3200)*np.exp(-150*tt(.03)); p2(t,n,g*c,p,b)
def boom(t,f,g,b=None):
    q=tt(2.4); x=.50*np.sin(2*np.pi*(f*q+f*1.2*(1-np.exp(-30*q))/30))*np.exp(-2.2*q)+.50*np.sin(2*np.pi*(2*f*q+f*2.4*(1-np.exp(-34*q))/34))*np.exp(-3.4*q)+.26*np.sin(2*np.pi*(4*f*q+f*3*(1-np.exp(-40*q))/40))*np.exp(-5.5*q); x*=np.minimum(1,q/.002)*np.minimum(1,(2.4-q)/.3); b=f2h if b is None else b; p2(t,x,g,0,b)
    p2(t,band(.6,200,1500)*np.exp(-8*tt(.6)),g*.62,0,b); p2(t,band(1.6,2200,8000)*np.exp(-3.4*tt(1.6))*np.minimum(1,tt(1.6)/.002),g*.13,0,b)
def shk(t,g,p=0.): p2(t,band(.05,3800,9000)*np.exp(-75*tt(.05))*np.minimum(1,tt(.05)/.002),g,p)
def relay(t,g,p=0.): p2(t,band(.045,700,2800)*np.exp(-95*tt(.045)),g,p)
def crk(t,g,p=0.,d=.07):                                                     # a burst of broken signal, exactly a short note long
    n=int(d*SR); z=np.repeat(R.uniform(-1,1,n//34+2),34)[:n]*(np.repeat(R.random(n//380+2),380)[:n]>.3); F=np.fft.rfft(z); fr=np.fft.rfftfreq(n,1/SR); F*=1/(1+(fr/4200)**4)*1/(1+(260/np.maximum(fr,1))**4); p2(t,np.fft.irfft(F,n)*np.minimum(1,(d-tt(d)[:n])/.01),g,p)
def pap(t,d,g,p=0.,s_=0): n=int(d*SR); v=np.sin(np.pi*np.linspace(0,1,n))**.7; p2(t,np.tanh(rustle(v,d,s_)*1.4/.12)*.12,g,p)
def pluck(t,m,g,p=0.,k=4.6,d=1.1):
    f=HZ(m); q=tt(d); p2(t,(np.sin(2*np.pi*f*q)-.11*np.sin(2*np.pi*3*f*q)+.16*np.sin(2*np.pi*2*f*q)*np.exp(-7*q))*np.exp(-k*q)*np.minimum(1,q/.003)*np.minimum(1,(d-q)/.05),g,p)
def swell(t0,t1,g): d=t1-t0; q=tt(d); p2(t0,band(d,700,6500)*(q/d)**3.4*np.minimum(1,(d-q)/.012),g)
S16=.10238
# the room: only the lamp's hum, on the theme's own note, gone before the music is up
x=tt(4.4); put(67.3,(np.sin(2*np.pi*C3*x)+.5*np.sin(2*np.pi*C2*x)+.25*np.sin(2*np.pi*2*C3*x))*np.minimum(1,x/1.)*np.clip((4.4-x)/1.4,0,1),.0060,0.,fxA)
relay(H.TM-.1,.30,.35)
# HUMAN takes the buildings: one soft drum and a relay for each
for k,(t,x_) in enumerate(zip(H.OWN,(320,320,320,135,505,78,562,192,447))): drum(t,(Ab2 if t<85.47 else Eb2*2 if t<85.9 else Bb2),.12+.008*k,X(x_)*.7,.40,.30); relay(t,.13,X(x_)*.7)
q=tt(2.2); p2(bt(1,6),(np.sin(2*np.pi*Bb1*q)+.5*np.sin(2*np.pi*Bb2*q)+.22*np.sin(2*np.pi*F2*q))*np.minimum(1,q/.35)*np.exp(-1.3*q)*np.minimum(1,(2.2-q)/.4),.17)
# records leave: racks wake on the beat, then nothing but paper
T2=H.T2; S=H.A_
for n in (11,11.5,12): relay(bt(1,n),.26,-.45)
for i,j in enumerate(S.jobs[::2]): pap(T2+j[0],.17,.46,.42-.5*(i/len(S.jobs[::2])),900+i)
relay(bt(1,23.5),.20,-.4); boom(H.LOCK,C2,.40,f2); relay(H.LOCK,.34,-.4); drum(H.LOCK+.4095,C3,.14,-.3)
# red: a drum a building, louder each time, then the mark
for k,(t,j) in enumerate(H.RORD[:-1]): x_=[320,291,349,135,505,78,562,192,447,320][j]; drum(t,(Ab2 if t<100.2 else Bb2),.19+.024*k,X(x_)*.7,.42,.34); crk(t,.075+.004*k,X(x_)*.7,.09)
for k in range(4): crk(H.HT+k*S16,.085,-.3+.2*k,.075)
for k in range(6): crk(bt(2,10.5)+k*S16,.030+.006*k,0,.05)
swell(bt(2,8),H.HIT,.16); boom(H.HIT,Bb1,.62); boom(H.HIT,Bb1,.10,f2)
# data centre: failures fall on sixteenths, so they play like a broken hi-hat
for t in np.unique(np.round(H.UT,4)):
    n=int(round((t-bt(2,20))/S16)); w=[(u[0]+u[2]/2) for u,a in zip(H.UN,H.UT) if abs(a-t)<.01]; crk(t,.115 if n%4==0 else .070,X(np.mean(w))*.8,.06); 
    if n%4==0: drum(t,C3,.15,0,.30,.2)
drum(bt(2,25),C3,.26,0,.4,.5); relay(bt(2,25),.34)
# library
drum(bt(3,1),Ab2,.22); 
for m,p in ((68,-.25),(75,.25),(80,0)): pluck(bt(3,1),m,.060,p,2.6,1.8)
for k in range(14): shk(H.ROW0+k*S16,.20 if k%4==0 else .12,-.5); 
for t in H.COIN2: shk(t,.22,.5); relay(t,.28,.5)
drum(H.GT,Bb2,.32,0,.5,.4)
for k,t in enumerate(H.FIX): pluck(t,(60,62,67,72,74,79,84,86)[k],.060,-.4+.11*k,4.2); pap(t,.16,.42,(-1)**k*.5,700+k); drum(t,C3,.09,0,.3,.3)
# the originals come home
T7=H.T7
for n,g in ((25.5,.24),(26,.34)): relay(bt(3,n),g,.4)
for i,j in enumerate(S.jobs[::2]): pap(T7+1.0+(j[0]-1.55)*.40+.72,.16,.46,-.1+.5*(i/len(S.jobs[::2])),1300+i)
drum(bt(4,0),Ab2,.32,.35,.45,.6); relay(bt(4,0),.30,.45)
for k in range(17): crk(bt(4,3)+k*S16,.105 if k%4==0 else .062,-.6+.03*k,.06)
for n in (3,4,5,6,7): drum(bt(4,n),Bb2,.14,-.4,.32,.2)
# your move
drum(bt(4,13),Bb2,.28,-.5); drum(bt(4,15),F2,.28,.5)
for n,p in ((20,-.4),(21,.4)): relay(bt(4,n),.24,p)
for k in range(4): drum(bt(4,22+2*k),F2 if k<3 else Bb2,.24,(-.45,.45)[k%2],.4,.3); relay(bt(4,22+2*k),.14,(-.45,.45)[k%2])
swell(bt(4,28),H.T9,.21); boom(H.T9,C2,.62); boom(H.T9,C1*2,.10,f2)
# one room for all of it: the same tail and the same top end as the music
from scipy.signal import butter,sosfiltfilt,fftconvolve,firwin
q=tt(1.15); ir=np.stack([np.random.default_rng(s_).normal(0,1,len(q))*np.exp(-6.2*q/1.15) for s_ in (51,52)],1); ir[:int(.011*SR)]=0; ir=sosfiltfilt(butter(2,(240,4600),'bandpass',fs=SR,output='sos'),ir,axis=0); ir/=np.sqrt((ir**2).sum(0))
wet=lambda b,g:np.stack([fftconvolve(b[:,c],ir[:,c])[:N] for c in (0,1)],1)*g
lp=butter(2,7200,'lowpass',fs=SR,output='sos'); f2=sosfiltfilt(lp,f2,axis=0); fx2=f2+wet(f2,.34)+f2h+wet(f2h,.16)
fx=fxA
# ================================================ stems
def dec(args,n=N):
    b=subprocess.run(['ffmpeg','-v','error',*args,'-f','f32le','-ar',str(SR),'-ac','2','-'],check=True,capture_output=True).stdout; a=np.frombuffer(b,np.float32).reshape(-1,2).astype(np.float64); o=np.zeros((n,2)); o[:min(n,len(a))]=a[:n]; return o
voice=dec(['-i','voice.wav'])
adm=dec(['-i',M+'music/themes/human-main-future-loop.mp3','-af','atrim=duration=68,loudnorm=I=-18:TP=-2:LRA=8,aresample=48000,volume=-6.5dB,afade=t=in:d=0.25'])
cheer=dec(['-i',M+'audio/human-ad-cheer.mp3','-af','atrim=duration=2.6,asetpts=PTS-STARTPTS,highpass=f=160,lowpass=f=7200,loudnorm=I=-22:TP=-5:LRA=7,aresample=48000,volume=2dB,afade=t=in:d=0.05,afade=t=out:st=1.45:d=1.15,adelay=54900:all=1'])
bus=adm+cheer; bus[:int(67.0*SR)]+=fx[:int(67.0*SR)]; fx[:int(67.0*SR)]=0
from scipy.signal import butter,sosfilt
i0,i1=int(62.6*SR),int(67.0*SR); seg=bus[i0:i1]; tv=sosfilt(butter(2,(330,3600),'bandpass',fs=SR,output='sos'),seg,axis=0); mid=tv.mean(1,keepdims=True); tv=.82*mid+.18*tv      # from the hall to the little speaker of an old set
p=np.clip((np.arange(len(seg))/SR+62.6-63.0)/2.1,0,1)[:,None]; p=p*p*(3-2*p); bus[i0:i1]=seg*(1-p)+tv*p*.80
k=int(.018*SR); bus[i1-k:i1]*=np.linspace(1,0,k)[:,None]; bus[i1:]=0        # the switch
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',M+'music/themes/real-human-no-loop.m4a','-f','f32le','-ar',str(SR),'-ac','2','-'],check=True,capture_output=True).stdout,np.float32).reshape(-1,2).astype(np.float64); c=int(39.630*SR); b=c-int(13.106*SR); f=int(.024*SR); w=np.linspace(0,1,f)[:,None]
ext=np.concatenate([a[:c-f],a[c-f:c]*np.cos(w*np.pi/2)+a[b-f:b]*np.sin(w*np.pi/2),a[b:]]); print('human theme',len(a)/SR,'->',len(ext)/SR)
hm=np.zeros((N,2)); s=int(H.TM*SR); n=min(N-s,len(ext)); hm[s:s+n]=ext[:n]; tl=np.arange(N)/SR
g=np.interp(tl,[H.TM,H.TM+.8,140.6,143.6],[0,1,1,0]); g=np.where(tl>140.6,g**1.6,g); hm*=g[:,None]*.50
def fir(taps,x): return np.stack([fftconvolve(x[:,c],taps,'same') for c in (0,1)],1)
ph=lambda t0,t1:np.clip((tl-t0)/(t1-t0),0,1); sm=lambda u:u*u*(3-2*u)
room=fir(firwin(4097,(190,3300),pass_zero=False,fs=SR),hm); mid=room.mean(1,keepdims=True); room=(.8*mid+.2*room)*.95      # heard from the old set
mute=fir(firwin(4097,430,fs=SR),hm)*1.06                                      # behind a shut door
thin=fir(firwin(4097,430,pass_zero=False,fs=SR),hm)*.92                       # the floor taken away before the title
ka=1-sm(ph(75.1,H.PUSH[1])); kb=sm(ph(H.LOCK-.01,H.LOCK+.12))*(1-sm(ph(bt(2,0)-.05,bt(2,0)-.008))); kc=sm(ph(bt(4,28),bt(4,31)))*(1-sm(ph(H.T9-.04,H.T9-.006)))
hm=hm*(1-ka-kb-kc)[:,None]+room*ka[:,None]+mute*kb[:,None]+thin*kc[:,None]
voice*=.92
for nme,x in (('voice',voice),('bus',bus),('hm',hm),('fx',fx),('fx2',fx2)): print(nme,'peak',np.abs(x).max().round(2)); None
mixd=voice+bus+hm+fx*.80+fx2*FX2; e=int(.25*SR); mixd[-e:]*=np.linspace(1,0,e)[:,None]; mixd.astype(np.float32).tofile('common.f32'); print('mix peak',np.abs(mixd).max().round(2))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','common.f32','-af',f'alimiter=limit=0.89:level=0:attack=3:release=60,atrim=0:{T}','-c:a','aac','-b:a','256k','common.m4a'],check=True)
