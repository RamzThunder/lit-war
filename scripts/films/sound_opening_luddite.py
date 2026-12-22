"""HUMAN's tune is cut off by Square Wave Assault (D minor); the machine, the paper and the mark are played on its beats."""
from soundkit import *
import opening_luddite as L
n,B,HB,Z=L.n_,L.B,L.HB,L.Z; k=Kit(L.END)
for i in range(27): k.shk(1.0+i*.1,.035,0)
k.pluck(1.0,76,.05); k.drum(8*HB,40,.22)
t=L.WINS[0][5]; k.relay(t,.34); k.drum(t,43,.24); k.crk(t,.07)
for i,(x,y,w,h,_,t) in enumerate(L.WINS[1:]): e=i/(len(L.WINS)-2); k.relay(t,.13+.07*e,X(x+84)*.9); k.shk(t,.05,X(x+84)*.9)
for q in range(20,30): k.drum(q*HB/2,36 if q%2==0 else 43,.10+.018*(q-20))
for i in range(6): k.crk(L.T0-.55+i*.092,.07+.02*i,(-1)**i*.4,.085)
k.boom(L.T0,38,.62); k.drum(n(2),38,.30); k.drum(n(4),41,.16)
k.relay(n(10.5),.30); [k.crk(n(10.5)+i*B/4,.05,0,.05) for i in range(3)]
k.swell(n(38),n(40),.10); k.drum(n(40),38,.34,0,.6)
for i in range(22): t=L.SCAN[0]+B*.5*(i+1); k.shk(t,.09,-.5); k.pluck(t+1.05,(62,65,69,74)[i%4],.026,.25,9,.5); k.relay(t+1.05,.10,.3)
for i in range(17): k.relay(L.GO[0]+i*B/2,.17,-.4+.05*i)
for i in range(13): t=L.CUTT[0]+(L.CUTT[1]-L.CUTT[0])*i/13; t=n(round((t-L.T0)/B*4)/4); k.paper(t,.16,1.3,.6,200+i); k.crk(t,.05,.6,.06)
for q in range(61,68,2): k.drum(n(q),38,.22,.6)
for i,a in enumerate(L.MA[::2]): k.paper(a-.3,.17,.55,.15+.6*(i/len(L.MA[::2])),300+i)
k.relay(n(74),.24,-.4); k.drum(L.MVL+.35,45,.24,.4); k.pluck(L.MVL+.35,69,.06,.4); k.pluck(L.MVL+.35,74,.05,.4)
k.drum(n(100),38,.24); k.relay(n(102),.24); k.drum(n(107),38,.42,0,.6); [k.crk(n(107)+i*B/4,.12-.015*i,0,.07) for i in range(6)]; k.relay(n(110),.30)
for t in np.unique(np.round(L.CT,4)): k.crk(t,.085,X(float(np.mean([a+c/2 for (a,_,c,_),z in zip(L.UN,L.CT) if abs(z-t)<.01])))*.8,.06)
k.drum(n(116),38,.26); k.relay(n(117),.22,-.4); k.relay(n(119),.22,.4); k.pluck(n(119),69,.05,.4); k.pluck(n(119),74,.04,.4)
for i,t in enumerate(L.GFIX): t=n(round((t-L.T0)/B*2)/2); k.pluck(t,(62,65,69,72,74,77,81,86)[i],.055,(-1)**i*.4,4.2); k.paper(t,.16,.4,(-1)**i*.5,400+i)
k.paper(n(143),.5,.9,.3,500); k.relay(n(144),.22,-.4); k.relay(n(149.5),.22,-.4); k.drum(n(143),38,.24)
k.paper(n(158),.6,1.,0,501); k.drum(n(158),38,.26); [k.relay(n(q),.2,p) for q,p in ((158.5,-.5),(166,-.5),(172,.5))]
k.hum(Z-.3,L.OFF,38,.030)                                                    # what is left when the music stops
for (t,_),ns in zip(L.LAST,((62,69),(65,69),(62,65,74))): k.drum(t,38,.20,0,.7); [k.pluck(t,m,.075,0,1.9,2.6) for m in ns]
k.relay(L.OFF,.6,.4); k.drum(L.OFF,33,.24,0,.4)
u=np.arange(k.N)/SR
a=k.music('human-main-future-loop.mp3',0,.5267,L.T0+1,-19.5); w=np.clip((u-(L.T0-.6))/.55,0,1)[:,None]; a=(a*(1-w)+filt(a,'bandpass',(420,2600))*w*(.35+.65*(np.sin(2*np.pi*11*u)>-.2)[:,None]))*k.curve([(0,0),(.2,1),(L.T0-.02,1),(L.T0,0)])
m=k.music('luddite-main-square-wave-assault.mp3',L.T0,.2547,Z-L.T0+2,-18)
soft=filt(m,'lowpass',900); w=np.clip((u-n(155))/(4*B),0,1)[:,None]*(1-np.clip((u-n(157.5))/(.5*B),0,1)[:,None]); m=(m*(1-w*.7)+soft*w*.7)*k.curve([(L.T0,1),(n(180),1),(Z,.35),(Z+.5,0)])
k.finish('opening_luddite',a+m)
