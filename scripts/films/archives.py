from px import *
def note(k=0):
    g=np.zeros((9,7,3),np.uint8); a=np.ones((9,7),bool); g[:]=(168,206,232)
    for y in (2,4,6): g[y,1:6 if y<6 else 4]=(92,122,150)
    g[0]=(196,228,246); return (g,a) if k==0 else (np.rot90(g).copy(),np.rot90(a).copy())
def book(c):
    g=np.zeros((10,5,3),np.uint8); g[:]=c[::-1]; g[2]=g[7]=(110,190,226); g[:,0]=(np.array(c[::-1])*.6).astype(np.uint8); return g,np.ones((10,5),bool)
class Arch:
    SH=[(890,256,1130,327),(1162,256,1262,327),(1262,290,1492,327),(1345,256,1492,300),(890,346,1130,418),(1162,362,1492,418),(890,436,1130,504),(1160,448,1372,511),(1376,452,1492,511),(890,522,1062,585),(1108,522,1130,585),(1240,548,1345,592),(1350,532,1492,594)]
    NT=[(1505,318,1560,400),(1576,272,1632,334),(1540,356,1610,456),(1615,306,1668,372),(1596,394,1650,488),(1540,470,1626,552)]
    def __init__(s):
        s.i=pix(OR+'luddite-pixel-v12/two-archives.png'); r=np.random.default_rng(3); s.jobs=[]; i=s.i; s.e=i.copy()
        for x0,y0,x1,y1 in s.NT: a,b,c,d=sx(x0),sy(y0),sx(x1),sy(y1); s.e[b:d,a:c]=np.where((i[b:d,a:c].astype(int).sum(2)>330)[...,None],np.array((30,44,70),np.uint8),i[b:d,a:c])
        t=1.55
        for k,q in [('n',q) for q in s.NT]+[('b',q) for q in s.SH]:
            a,b,c,d=(sx(q[0]),sy(q[1]),sx(q[2]),sy(q[3]))
            if k=='n': s.jobs.append((t,a,b,c,d,note(int(r.integers(0,2))),r.random(3),'n')); t+=.13
            else:
                n=max(1,(c-a)//11)
                for z in range(n): s.jobs.append((t+z*.055,a+(c-a)*z//n,b,a+(c-a)*(z+1)//n,d,book([(170,60,48),(60,110,112),(196,140,84),(120,44,44),(212,184,140)][int(r.integers(0,5))]) if r.random()<.7 else note(1),r.random(3),'b'))
                t+=.13
        s.led=[(sx(x),sy(y)) for x in (161,434,701,254,541,797) for y in range(322,725,40)]
        s.un=[(x,y,58,13) for x in (52,157,261) for y in [116+int(round(15.3*k)) for k in range(11)]]
        o=np.random.default_rng(6); s.ut=o.permutation(len(s.un))
        f=lambda b,d,a,c:(b,d,a,c)
        s.void={}
        for _,a,b,c,d,_,_,k in s.jobs:
            if k=='b' and (b,d) not in s.void: q=np.zeros((d-b,400,3),np.uint8); q[:]=(18,24,40); q[-2:]=(24,34,58); q[:,::9]=(14,18,30); s.void[(b,d)]=q
    def base(s,t,filled,on,warm,busy,gone):
        """filled(j): is record j on the human shelf"""
        im=s.i.copy()
        for j,(t0,a,b,c,d,_,_,k) in enumerate(s.jobs):
            if not filled(j): im[b:d,a:c]=s.e[b:d,a:c] if k=='n' else s.void[(b,d)][:,:c-a]
        q=lerp(.10,1.,on); im[:,:320]=grade(im[:,:320],(q,q,q)); fl=1 if int(t*6)%13 else .75
        im[:,320:]=grade(im[:,320:],[lerp(.30,1-.22*gone,warm),lerp(.22,1-.26*gone,warm),lerp(.16,1-.30*gone,warm)],(lerp(10,0,warm),lerp(4,0,warm),0))
        if warm>0:
            for x,y,rr in ((sx(1217),sy(190),96),(sx(1087),sy(583),80)): halo(im,x,y,rr,(8,34,58),.6*warm*fl)
        for j,(x,y) in enumerate(s.led):
            if on>.5 and (int(t*9)+j*7)%5<1+3*busy: im[y-2:y+1,x-2:x+3]=(255,250,150)
        if on>.4: halo(im,150,150,170,(48,34,6),.35*on+.35*busy)
        return im
    def plate(s,im,x,y,w,text,col,edge,bg=(30,12,20),f='r',h=22):
        rect(im,x-2,y-2,w+4,h+4,(10,6,8)); rect(im,x-1,y-1,w+2,h+2,edge); rect(im,x+1,y+1,w-2,h-2,bg); txt(im,text,x+w/2,y+h//2-7,col,1,f)
    def take(s,t,lock):
        """records leave the warm shelves for the racks, then the door shuts"""
        go=sum(t>=j[0] for j in s.jobs); gone=go/len(s.jobs); warm=1-step(ss(lock,lock+.5,t),4); on=step(ss(.5,1.3,t),4)
        im=s.base(t,lambda j:t<s.jobs[j][0],on,warm,min(1,max(0,(t-2.2)/3.5)),gone)
        for t0,a,b,c,d,sp,r,k in s.jobs:
            u=(t-t0)/(1.25+.35*r[0])
            if 0<=u<1:
                e=u*u*(3-2*u); x0,y0=(a+c)/2,(b+d)/2; x1=60+int(r[1]*3)*104; y1=140+r[2]*140; x=lerp(x0,x1,e); y=lerp(y0,y1,e)-math.sin(math.pi*u)*(26+34*r[1])
                if u<.80: spr(im,sp,x-3,y-4)
                else:
                    for z in range(7): px,py=int(x+((z*37+int(r[0]*99))%13)-6-(u-.8)*60*r[2]),int(y+((z*53)%11)-5); rect(im,px,py,2,2,(255,246,140))
        A,B=[q.strip() for q in LN['C068'].split(':')]
        if lock-1.228<t<lock:                                               # someone tries to open their own record
            v=t-lock+1.228
            if v>.12: s.plate(im,104,150,112,A,CYAN if v<1.02 else INK,CYAN,H2(0x0D2C3A) if v<1.02 else CYAN)
            else: rect(im,104,160,int(112*v/.12),2,WHITE)
        if t>=lock:
            u=t-lock
            if u>.42 or int(u*14)%2==0: im[:,:320]=grade(im[:,:320],(.62,.55,.62)); halo(im,160,161,86,(14,8,90),.7); s.plate(im,104,150,112,B,(120,112,255),(66,60,232))
        return im
    def back(s,t):
        """the originals come home, and only then does the other side break"""
        s0=1.0; T=[s0+(j[0]-1.55)*.40 for j in s.jobs]; lampon=(t>.614 and not .69<t<.819); warm=(.35 if t<.819 else 1.) if lampon else 0.
        arr=[T[i]+.90+.20*s.jobs[i][6][0] for i in range(len(s.jobs))]; cor=5.2
        got=sum(t>=a for a in arr)/len(arr); im=s.base(t,lambda j:t>=arr[j],1.,warm,.5 if s0<t<3.2 else 0,.8*(1-got))
        for i,(t0,a,b,c,d,sp,r,k) in enumerate(s.jobs):
            u=(t-T[i])/(arr[i]-T[i])
            if 0<=u<1:
                e=u*u*(3-2*u); x1,y1=(a+c)/2,(b+d)/2; x0=60+int(r[1]*3)*104; y0=140+r[2]*110; x=lerp(x0,x1,e); y=lerp(y0,y1,e)-math.sin(math.pi*u)*(22+30*r[1]); spr(im,sp,x-3,y-4)
            elif 0<=t-arr[i]<.10: rect(im,a,b,c-a,d-b,(150,220,255),.45)
        if t>1.02: s.plate(im,340,8,150,LN['C077'],AMBER,tint(AMBER,.7),(16,24,40))
        if t>3.25:
            u=t-3.25; o=[-6,2,-1,0][min(3,int(u*20))]; s.plate(im,506,8+o,78,LN['C078'],INK,H2(0x9BE8C4),H2(0x9BE8C4))
        if t>4.097: s.plate(im,84,8,152,LN['C079'],(130,122,255),(66,60,232))
        for z,(x,y,w,h) in enumerate(s.un):                                # corrupted racks, unit by unit
            u=t-4.507-(s.ut[z]//2)*.10238
            if u<0: continue
            q=im[y:y+h,x:x+w]; q[:]=np.clip(q*np.array((.60,.56,1.2)),0,255).astype(np.uint8); r=np.random.default_rng(z*17+int(t*(12 if u<.5 else 3)))
            for lx in (6,8,38,43): rect(im,x+lx,y+6,3,3,(74,66,250) if (int(t*5)+z+lx)%3 else (30,24,110))
            for _ in range(3 if u<.5 else 1): j=int(r.integers(0,h-3)); q[j:j+2]=np.roll(q[j:j+2],int(r.integers(-9,10)),1); rect(im,x+r.integers(0,w-14),y+r.integers(1,h-2),r.integers(4,15),2,[(70,60,240),(250,220,90),(40,26,90)][int(r.integers(0,3))])
        f=min(1,max(0,(t-4.507)/1.7))
        if f>0: halo(im,160,170,190,(16,10,90),.55*f)
        return im

