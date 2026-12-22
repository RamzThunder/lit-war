"""Future Loop is in C: every bell, drum and stamp below is a note of it, on its beats."""
from soundkit import *
import opening_guardian as G
b,S=G.b,G.S; k=Kit(G.END); X3=G.X3
def chord(t,g,ns=(72,76,79),gap=.0,kk=3.4): [k.pluck(t+i*gap,m,g,(-.3,.3,0,.15)[i%4],kk,1.4) for i,m in enumerate(ns)]
k.swell(b(4)-.9,b(4),.10); k.drum(b(4),36,.34); chord(b(4),.075,(72,76,79,84)); k.drum(b(7),43,.16); chord(b(7),.045,(76,79))
for t,p in ((4,-.6),(4,.6),(8,-.6),(8,.6),(12,0)): k.paper(b(t),.7,.55,p,int(t*3+p*5)+9)
for i in range(3):
    t=S[1]+b(1+2*i); p=(-.6,0,.6)[i]; k.paper(t,.55,.8,p,20+i); k.paper(t+b(1),.3,.7,p,30+i); k.pluck(t+b(1),(72,76,79)[i],.075,p); k.pluck(t+b(2),(79,84,88)[i],.045,p)
for i in range(14): k.shk(b(24)+i*b(.5),.07,(-.5,0,.5)[i%3])
k.drum(b(32),36,.36,0,.6); k.drum(b(33),43,.20)
for i,h in enumerate(sorted(G.HURT)): k.crk(h,.085,(-.6,.6)[i%2]); k.drum(h,36+(i%3)*3 if i%3 else 36,.10,(-.6,.6)[i%2])
for i in range(10): k.relay(b(34)+i*b(.5),.14,X(G.QM[i][0]))
k.drum(b(36),40,.22); k.paper(b(36),.4,.7,0,44); chord(b(42),.05,(72,76,79),b(.25)); 
k.swell(S[3]-.8,S[3]+b(1),.13); k.boom(S[3]+b(1),36,.36); chord(S[3]+b(1),.075,(72,76,79,84)); k.pluck(S[3]+b(2.5),88,.05)
for t in (53,60): k.paper(b(t),.7,.55,-.6,t); k.paper(b(t),.7,.55,.6,t+1)
k.paper(S[4]+.5,.8,1.,0,60); [k.relay(t,.12,.4) for t in (b(74),b(76.5))]
for i,(t,n) in enumerate(((G.FA,76),(G.FB,79))): k.paper(t,.5,.6,0,70+i); k.pluck(t+.6,n,.085,-.3); k.drum(t+.6,43,.12,-.3)
for t,ns in ((G.STP,(72,79,84)),(G.STP2,(72,76,79,84))): k.drum(t,36,.34); k.relay(t,.36,-.3); chord(t,.075,ns)
k.paper(S[5],.55,1.1,0,80); [k.crk(S[5]+b(q),.075,-.4) for q in (1,1.5,2,3,3.5)]
for i in range(4): k.shk(b(101)+i*b(.25),.10,-.3)
k.pluck(G.FIXT,79,.075,-.3); k.drum(G.FIXT,43,.16,-.3)
for i,t in enumerate(G.LAND): k.drum(t,36 if i%2==0 else 43,.24,X(96+i*64)*.8); k.pluck(t,(60,64,67,72,74,76,79,84)[i],.075,X(96+i*64)*.8); k.paper(t,.18,.4,X(96+i*64)*.8,90+i)
# the signal goes, a question comes in a room without music, the test card, and HUMAN is back as if nothing had happened
for i in range(7): k.crk(S[7]+i*.105,.10+.02*i,(-1)**i*.5,.09)
k.boom(G.X1,33,.30); k.hum(G.X1,G.X2+.1,33,.045); k.crk(G.X1+.75,.10,0,.10); k.drum(G.X1+.75,33,.34,0,.7); [k.crk(G.X2-.25+i*.08,.10,0,.06) for i in range(3)]
q=tt(X3-G.X2-.04); k.put(G.X2,np.sin(2*np.pi*HZ(84)*q)*np.minimum(1,q/.005),.045)
chord(X3,.08,(72,76,79,84),.05); k.drum(X3,36,.3); k.boom(G.X4+b(1),36,.34); chord(G.X4+b(1),.075,(72,76,79,84))
for t in (1,): k.paper(G.X4+b(1),.7,.55,0,111)
k.paper(G.b2(9),.7,.55,0,112); k.paper(G.b2(13),.7,.55,0,113); k.pluck(G.b2(16),84,.07); k.pluck(G.b2(16),79,.06); k.drum(G.b2(16),36,.3)
F='human-main-future-loop.mp3'; P0=.5267
m=k.music(F,0,P0,S[7]+2,-18.5); u=np.arange(k.N)/SR; mm=filt(m,'bandpass',(420,2600))*1.1; w=np.clip((u-S[7])/.5,0,1)[:,None]; wob=(np.sin(2*np.pi*9*u)>-.2)[:,None]*1.; m=(m*(1-w)+mm*w*(.35+.65*wob))*k.curve([(0,.0),(.12,1),(G.X1-.02,1),(G.X1,0)])
m2=k.music(F,X3,P0+b(128),G.END-X3+1,-18.5)*k.curve([(X3,0),(X3+.02,1),(G.END-1.6,1),(G.END-.05,0)])
k.finish('opening_guardian',m+m2)
