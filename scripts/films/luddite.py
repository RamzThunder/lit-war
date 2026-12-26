import guardian; from guardian import *
D_=board('luddite'); row=lambda n:D_[f'{n:02d}']
LC=R+'endings/cuts/luddite/'; LV=LC+'v2/'; RED=(255,97,92)                 # v2: the paintings without pixel edges
A=lambda n:cv2.GaussianBlur(cv2.imread(LAYERS+f'luddite-mask{n}.png',0),(3,3),0).astype(np.float32)/255
def comp(im,fg,m): return (im*(1-m[...,None])+fg*m[...,None]).astype(np.uint8)
class L0:
    dur=3.6
    def __init__(s):
        a=cv2.imread(R+'concept/logos/luddite-logo.png',cv2.IMREAD_UNCHANGED).astype(np.float32); al=a[...,3]/255 if a.shape[2]==4 and a[...,3].min()<20 else np.clip((255-a[...,1])/235,0,1); ys,xs=np.where(al>.3); al=al[ys.min():ys.max()+1,xs.min():xs.max()+1]; h=300; al=cv2.resize(al,(int(h*al.shape[1]/al.shape[0]),h),interpolation=cv2.INTER_AREA)
        s.l=(np.full(al.shape+(3,),RED[::-1],np.float32),al); s.t=layer(lambda d,im:d.text((W/2,664),D_['승리'][0],font=F('d',122),fill=RED,anchor='mm'))
    def f(s,t):
        bg=np.array((11,9,26),np.float32); g=np.array(RED[::-1],np.float32); im=np.full((H,W,3),bg,np.float32).astype(np.uint8)
        for ins,al,w,dl in ((62,.62,3,0),(76,.28,2,.1)):       # frame slams in from the corners
            p=ss(dl,.55+dl,t); c=tuple(float(v) for v in bg+(g-bg)*al)
            for sx in (0,1):
                for sy in (0,1):
                    x=ins if sx==0 else W-ins; y=ins if sy==0 else H-ins; dx=(1-2*sx)*(W/2-ins)*p; dy=(1-2*sy)*(H/2-ins)*p
                    cv2.line(im,(x,y),(int(x+dx),y),c,w); cv2.line(im,(x,y),(x,int(y+dy)),c,w)
        h,w=s.l[1].shape
        if t>.45: k=1+.35*(1-ss(.45,.7,t)); al=cv2.warpAffine(s.l[1],cv2.getRotationMatrix2D((w/2,h/2),0,k),(w,h)); over(im,(s.l[0],al),ss(.45,.6,t),W//2-w//2,300-h//2)
        q=ss(.7,1.1,t)
        for sx in (-1,1):
            cx=W//2+sx*380
            for j in range(3): x=cx+(j-1)*46; cv2.line(im,(int(x-14),int(300+22*q)),(int(x+14),int(300-22*q)),tuple(float(v) for v in bg+(g-bg)*.65*q),5,cv2.LINE_AA)
        if t>.95: over(im,s.t,1 if t>1.5 else (.35 if int(t*30)%5==1 else 1))
        # signal tearing while it breaks through
        e=max(0,1-(t-.45)/.9) if t>.45 else 0; r=np.random.default_rng(int(t*15))
        if e>0 or 2.3<t<2.42:
            for _ in range(int(12*max(e,.5))): y=int(r.integers(120,900)); hh=int(r.integers(6,46)); im[y:y+hh]=np.roll(im[y:y+hh],int(r.normal(0,60*max(e,.4))),1)
        return fade(im,min(1,t/.15)*(1-ss(3.2,3.6,t)))
class L1:
    dur=7.2
    def __init__(s):
        s.i=ld(LV+'l1-sprout.png'); s.p=ld(LV+'l1-sprout-empty.png'); s.m=cv2.GaussianBlur(cv2.imread(LAYERS+'luddite-v2-mask1.png',0),(0,0),.8).astype(np.float32)/255
        d=np.full((941,1672),.45,np.float32); cv2.fillPoly(d,[np.array([(455,0),(1672,0),(1672,430),(455,370)])],0.); d[600:]=.75; cv2.fillPoly(d,[np.array([(0,720),(220,770),(220,941),(0,941)])],1.); cv2.fillPoly(d,[np.array([(0,0),(390,0),(330,140),(140,310),(0,330)])],.9); s.d=cv2.GaussianBlur(d,(0,0),16)
        s.sun=np.exp(-(((XX-1175)/330)**2+((YY-215)/190)**2)); s.ref=poly([(1130,460),(1200,460),(1175,630),(1110,630)],14)
        s.dust=Dust(60,(450,350,1650,1000),(255,190,150))
        n=row(1); s.t=[layer(lambda d,im,r=r,k=k:d.text((W/2,206+k*104+(26 if k==len(n)-1 else 0)),r,font=F('m',74 if k<len(n)-1 else 48),fill=(250,244,236) if k<len(n)-1 else (255,170,160),anchor='mm')) for k,r in enumerate(n)]
    def f(s,t):
        dusk=ss(1.2,7,t); im=shade(s.p,np.maximum(lerp(1,.74,dusk)+0*XX,.1)); pl=shade(s.i,lerp(1.02,.92,dusk))
        g=lerp(.42,1.,1-(1-ss(.2,5.6,t))**1.5); yb=612.; h=np.clip((yb-YY)/(150*g),0,1.2)       # the shoot grows from the soil and sways
        sw=(math.sin(t*1.3)*7+math.sin(t*2.9)*2.5)*h*h; mx=(859+(XX-859-sw)/g).astype(np.float32); my=(yb+(YY-yb)/g).astype(np.float32)
        im=comp(im,cv2.remap(pl,mx,my,cv2.INTER_LINEAR),cv2.remap(s.m,mx,my,cv2.INTER_LINEAR))
        im=addglow(im,s.sun,(255,110,70),.20*(1-.7*dusk)); im=addglow(im,s.ref,(255,120,80),.16*(1-dusk)+.03*math.sin(t*3))
        im=view(im,lerp(870,850,t/7.2),lerp(478,470,t/7.2),lerp(1.05,1.17,ss(0,7.2,t)),s.d,lerp(-13,13,t/7.2),0); s.dust.draw(im,t,.8*(1-.5*dusk))
        k=ss(1.3,2,t); veil=np.clip(1-np.abs(OY[:,:1]-350)/560,0,1); im=(im*(1-k*(.30+.42*veil))[...,None]).astype(np.uint8)
        for j,l in enumerate(s.t): over(im,l,ss([1.6,2.7,3.8][j],[2.3,3.4,4.4][j],t))
        return fade(im,ss(0,.5,t)*(1-ss(6.8,7.2,t)))
class L2:
    dur=8.0
    def __init__(s):
        s.i=ld(LV+'l2-pulling-drive.png'); s.p=ld(LV+'l2-pulling-drive-empty.png'); m=cv2.imread(LAYERS+'luddite-v2-mask2.png',0)
        # the part of the drive that is still in the dock: its body goes on below the slot and ends in a row of contacts
        a=s.i.copy(); yy,xx=np.mgrid[0:320,0:920].astype(np.float32); yy=680+(yy+.5)/4-.5; xx=740+(xx+.5)/4-.5; l=766+(yy-691)*.215; q=931+(yy-691)*.24; u=(xx-l)/(q-l); v=yy-.02*(xx-770)       # drawn four times finer, then taken down
        side,face,rim,gold=[np.array(c,np.float32) for c in ((20,16,17),(56,47,48),(112,98,108),(96,150,186))]; c=np.where(u[...,None]<.17,side,face); c=np.where((abs(u-.178)<.007)[...,None]|(abs(u-.988)<.006)[...,None],rim,c); c=np.where((v>726)[...,None],c*.55,c); c=np.where(((u>.24)&(u<.93)&(v>733)&(v<746)&(((xx-l)%9)<5))[...,None],gold,c)
        dn=lambda i:cv2.resize(np.float32(i),(230,80),interpolation=cv2.INTER_AREA); box=np.s_[680:760,740:970]; new=np.zeros((941,1672,3),np.float32); new[box]=dn(c); body=np.zeros((941,1672),np.float32); body[box]=dn((u>=0)&(u<=1)&(yy>684)&(v<750)); c=new
        k=body[...,None]*np.clip((YY-690)/5,0,1)[...,None]; s.a=(a*(1-k)+c*k).astype(np.uint8); m=np.maximum(m,np.where(YY>688,body*255,0).astype(np.uint8)); s.m=np.clip((cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),1.4)-.5)*2.4+.55,0,1)
        Q=np.float32([(920.4,81.9),(1648.2,-49.1),(1609.1,412.3),(864.1,451.5)]); s.P=cv2.getPerspectiveTransform(np.float32([(0,0),(960,0),(960,540),(0,540)]),Q); s.scr=np.clip(poly([(920,81),(1649,-50),(1610,413),(863,452)],.8),0,1)
        a=cv2.warpPerspective(s.i,np.linalg.inv(s.P),(960,540),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); s.bad=a; b=a.astype(np.float32); lum=b.max(2)
        # the intact copy: calm rows of records in the same screen
        ok=np.full((540,960,3),(38,26,20),np.uint8); r=np.random.default_rng(4)
        for y in range(26,520,30):
            x=28
            while x<900:
                w=int(r.integers(40,190)); 
                if x+w>935: break
                c=(150,120,86) if r.random()>.25 else (190,165,120); cv2.rectangle(ok,(x,y),(x+w,y+12),tuple(int(v*r.uniform(.6,1)) for v in c),-1); x+=w+16
        s.ok=ok; g=r.random((27,48)).astype(np.float32); gx,gy=np.meshgrid(np.linspace(0,1,48),np.linspace(1,0,27)); o=.62*(.6*gx+.4*gy)+.38*g; s.o=cv2.resize(((o-o.min())/(o.max()-o.min())).astype(np.float32),(960,540),interpolation=cv2.INTER_NEAREST)
        s.redl=np.clip(1.1-np.hypot((XX-1180)/900,(YY-430)/560),0,1); s.led=poly([(872,722),(956,724),(956,739),(872,737)],4); s.front=poly([(560,690),(681,691.5),(919,697.5),(967,681),(1105,684),(1105,812),(560,812)],.7)
        # the same dock with its lamp out: the green goes, in the lamp, on the slot and in the desk
        def unlit(i,near): q=i.astype(np.float32); top=np.maximum(q[...,0],q[...,2])*1.02; o=q.copy(); o[...,1]=np.minimum(q[...,1],top); o*=(1-.62*np.clip(s.led*1.2,0,1))[...,None]; return (q*(1-near[...,None])+o*near[...,None]).astype(np.uint8)
        near=np.clip(poly([(800,655),(1040,655),(1040,941),(800,941)],8),0,1); s.p0=unlit(s.p,near); s.a0=unlit(s.a,near*(YY>560))
        q=s.p.astype(np.float32); near=np.clip(poly([(960,800),(1300,800),(1300,941),(960,941)],14),0,1)[...,None]; g=q.copy(); g[...,2]=np.minimum(q[...,2],np.maximum(q[...,0],q[...,1])*1.05); s.calm=q*(1-near)+g*near; s.calm-=q       # before the screen turns, nothing red lies on the desk
        s.c=Caps([(.6,3.9,row(2)[0],None),(4.1,7.8,row(2)[1],None)])
    def f(s,t):
        # screen
        p=ss(1.2,6.0,t); rot=np.clip((p*1.08-s.o)/.02,0,1)[...,None]; sc=s.ok*(1-rot)+s.bad*rot; edge=((p*1.08-s.o>0)&(p*1.08-s.o<.05))[...,None]; sc=np.where(edge&(p<.99),np.array([120,130,255]),sc).astype(np.uint8)
        r=np.random.default_rng(int(t*12))
        if p>.05:
            for _ in range(int(2+7*p)): y=int(r.integers(0,520)); h=int(r.integers(4,22)); sc[y:y+h]=np.roll(sc[y:y+h],int(r.normal(0,26*p)),1)
        sw=cv2.warpPerspective(sc,s.P,(1672,941),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        def lit(im): 
            return addglow(im,s.redl*(1-s.scr*(1-hm)),(255,24,30),(.15+.02*math.sin(t*5))*p)
        on=(1 if int(t*6)%2 else .35) if t<1.7 else 1-ss(3.0,3.15,t)*.96       # the dock's lamp: blinking, steady, then out as the drive comes free
        mixl=lambda a,b: cv2.addWeighted(a,on,b,1-on,0)
        dock=mixl(s.p,s.p0); q=np.s_[780:]; dock[q]=np.clip(dock[q]+s.calm[q]*(1-p),0,255).astype(np.uint8); base=comp(dock,sw,s.scr)
        # hand: a short pull turned about the shoulder, starting with a tug
        a=1.1*ss(1.9,2.2,t)*(1-ss(2.2,2.5,t))+7.4*ss(2.7,3.75,t)+.25*math.sin(t*1.6)*ss(3.75,4.4,t)
        M=cv2.getRotationMatrix2D((-200,520),a,1); hh=cv2.warpAffine(mixl(s.a,s.a0),M,(1672,941),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); hm=cv2.warpAffine(s.m,M,(1672,941),borderMode=cv2.BORDER_CONSTANT)
        im=comp(comp(base,hh,hm),dock,s.front); im=lit(im)
        u=ss(.2,3.4,t); w=ss(4.0,6.4,t); jit=0 if t<4 else math.sin(t*37)*.8*p
        im=view(im,lerp(lerp(800,800,u),960,w)+jit,lerp(lerp(490,540,u),420,w),lerp(lerp(1.08,1.42,u),1.2,w)); s.c.draw(im,t); return fade(im,ss(0,.35,t)*(1-ss(7.75,8,t)))
class L3:
    dur=9.4; CUT=4.3
    def __init__(s):
        s.i=ld(LC+'03.png'); s.p=ld(LAYERS+'luddite-plate3.png'); s.m=A(3); s.dr=A('d')
        d=np.full((941,1672),.5,np.float32); d[:215]=0.; d[600:]=.85; s.d=cv2.GaussianBlur(d,(0,0),20)
        s.eye=np.exp(-(((XX-776)/60)**2+((YY-62)/40)**2)); s.beam=poly([(776,66),(600,330),(860,330)],10)
        s.lamp=poly([(1430,70),(1615,200),(1672,600),(1250,700),(1200,400)],80)
        s.lock={'r':((1063,697),(1142,698),(60,60,255)),'b':((452,694),(528,696),(255,150,40))}
        # shut lids: the front rim of the open lid, brought down over the box
        s.lid={}
        for k,(x0,x1,dx0,dx1) in {'r':(836,1396,806,1392),'b':(276,800,222,792)}.items():
            q=s.i[158:232,x0:x1]; w=dx1-dx0; q=cv2.resize(q,(w,74),interpolation=cv2.INTER_CUBIC); a=np.ones((74,w),np.float32); a[62:]=0
            for c0,c1 in ((.19,.31),(.71,.83)): a[62:70,int(c0*w):int(c1*w)]=1; keep=np.zeros((74,w),bool); keep[:57]=True
            for c0,c1 in ((.19,.31),(.71,.83)): keep[56:,int(c0*w):int(c1*w)]=True
            q=np.where(keep[...,None],q,np.uint8([22,17,18]))
            top=np.zeros((330,w,3),np.uint8); top[:]=np.median(q[14:22].reshape(-1,3),0); gr=np.linspace(.55,.95,330)[:,None,None]; top=(top*gr).astype(np.uint8)
            for y in (60,130,200,270): top[y:y+2]=(top[y:y+2]*.7).astype(np.uint8)
            s.lid[k]=(dx0,np.vstack([top,q]),np.vstack([np.ones((330,w),np.float32),a]))
        s.c=Caps([(.5,4.9,row(3)[0],None),(5.1,9.2,row(3)[1],None)])
    def f(s,t):
        if t<s.CUT:
            im=s.p.copy(); x=lerp(-150,170,t/4.3); y=8*math.sin(t*1.7)          # HUMAN's drone crosses outside
            D=np.float32([[1,0,x],[0,1,y]]); dm=cv2.warpAffine(s.dr,D,(1672,941)); win=np.zeros((941,1672),np.float32); win[:150,442:1355]=1; dm=dm*win
            bm=cv2.warpAffine(s.beam,np.float32([[1,0,x+math.sin(t*2)*18],[0,1,y]]),(1672,941))*win; im=addglow(im,bm,(255,60,60),.16); im=comp(im,cv2.warpAffine(s.i,D,(1672,941)),dm)
            im=addglow(im,cv2.warpAffine(s.eye,D,(1672,941)),(255,20,20),.5*(math.sin(t*6)>0))
            e=ss(1.2,2.15,t); dy=58*e+(2*math.sin(t*2) if t<1.2 else 0)*(1-e)+3*math.exp(-max(0,t-2.15)*14)*(t>2.15)*math.sin((t-2.15)*60)
            M=np.float32([[1,0,-3*e],[0,1,dy]]); hh=cv2.warpAffine(s.i,M,(1672,941),borderMode=cv2.BORDER_REPLICATE); hm=cv2.warpAffine(s.m,M,(1672,941)); im=comp(im,hh,hm)
            im=addglow(im,s.lamp,(255,170,90),.04+.01*math.sin(t*2)); u=ss(0,4.3,t); im=view(im,lerp(836,985,u),lerp(470,430,u),lerp(1.04,1.36,u),s.d,lerp(-14,10,t/4.3),0)
        else:
            x=t-s.CUT; D=np.float32([[1,0,-3],[0,1,58]]); im=comp(s.p,cv2.warpAffine(s.i,D,(1672,941)),cv2.warpAffine(s.m*poly([(1205,440),(1262,440),(1272,550),(1220,550)]),D,(1672,941))); sh=0
            for k,t0 in (('r',.12),('b',1.75)):
                e=min(1,max(0,(x-t0)/.26))**2; (ix,iy),(dx,dy),col=s.lock[k]; x0,q,a=s.lid[k]; hh=q.shape[0]; yb=int(lerp(330,635,e)); y0=yb-hh; c=max(0,-y0)
                if x>t0: r=im[y0+c:yb,x0:x0+q.shape[1]]; al=a[c:,:,None]; r[:]=(r*(1-al)+q[c:]*al).astype(np.uint8)
                if x>t0+.26: sh+=5*math.exp(-(x-t0-.26)*11)*math.sin((x-t0)*70)
                # the dial turns, then the lock lights
                rot=360*min(1,max(0,math.floor((x-t0-.45)/.075)/8)); 
                ring=np.hypot(XX-dx,YY-dy); an=(np.degrees(np.arctan2(YY-dy,XX-dx))+90)%360; band=((ring>21.5)&(ring<30)); im[band&(an>=rot)]=(im[band&(an>=rot)]*.28).astype(np.uint8)
                on=x>t0+1.1; ic=poly([(ix-26,iy-26),(ix+26,iy-26),(ix+26,iy+26),(ix-26,iy+26)],3); 
                if not on: im=shade(im,1-.8*ic)
                else: g=np.exp(-((XX-ix)**2+(YY-iy)**2)/(2*55**2)); im=addglow(im,g,col[::-1],.30+.6*math.exp(-(x-t0-1.1)*5))
            u=ss(1.35,1.85,x); v=ss(3.2,5.1,x); im=shade(im,1-.55*v*(1-np.exp(-((XX-490)**2+(YY-695)**2)/(2*95**2)))) if v>0 else im
            im=view(im,lerp(1098,506,u)+lerp(-6,6,x/5),728+sh,3.0+.18*v)
        s.c.draw(im,t); return fade(im,ss(0,.4,t)*(1-ss(9.0,9.4,t)))
class L4:
    dur=8.4
    TOP=[(711,441),(750,459),(800,476),(850,489),(900,503),(950,514),(1000,522),(1059,528)]; LOW=[(660,499),(700,535),(738,572),(775,595),(822,612),(870,622),(925,629),(990,636)]       # the long edges of the bent sheet
    def __init__(s):
        s.i=ld(LV+'l4-two-hands.png'); s.m=cut('luddite-v2-mask4.png',1.0); b=1-cv2.dilate(s.m,np.ones((11,11))); s.bg=[]; src=s.i.astype(np.float32)
        for sg in (3,6,11): k=cv2.GaussianBlur(b,(0,0),sg)+1e-3; far=cv2.GaussianBlur(b,(0,0),60)+1e-4; q=cv2.GaussianBlur(src*b[...,None],(0,0),sg)/k[...,None]; q2=cv2.GaussianBlur(src*b[...,None],(0,0),60)/far[...,None]; z=np.clip(k*6,0,1)[...,None]; s.bg.append(q*z+q2*(1-z))
        z=np.clip(b,0,1)[...,None]; s.bg.insert(0,src*z+s.bg[0]*(1-z)); s.sig=[0,3,6,11]
        s.pap=poly(s.TOP+s.LOW[::-1],9)
        s.lamp=poly([(545,103),(770,68),(1150,760),(420,760)],80)
        s.c=Caps([(.7,4.0,row(4)[0],None),(4.2,8.2,row(4)[1],None)])
    def f(s,t):
        r=ss(2.6,4.4,t); sb=lerp(0,11,r); sf=lerp(9,0,r)          # focus travels from the padlock to the paper
        j=max(0,min(2,int(np.searchsorted(s.sig,sb,'right')-1))); k=(sb-s.sig[j])/(s.sig[j+1]-s.sig[j]); bg=s.bg[j]*(1-k)+s.bg[j+1]*k
        # train of lights on the bridge, breathing arm, bending sheet
        fg=s.i.copy(); m=s.m
        fg=addglow(fg,s.pap,(255,205,150),.13*ss(4.2,5.6,t))
        if sf>.4: fg=cv2.GaussianBlur((fg*m[...,None]).astype(np.float32),(0,0),sf); m=cv2.GaussianBlur(m,(0,0),sf); im=np.clip(bg*(1-m[...,None])+fg,0,255).astype(np.uint8)
        else: im=np.clip(bg*(1-m[...,None])+fg*m[...,None],0,255).astype(np.uint8)
        im=addglow(im,s.lamp,(255,180,110),.05+.02*r+.008*math.sin(t*2.1)); u=ss(2.4,5.2,t)
        im=view(im,lerp(1165,868,u),lerp(395,545,u)-6*t/8,lerp(1.95,1.62,u)+.02*t); s.c.draw(im,t); return fade(im,ss(0,.5,t)*(1-ss(7.9,8.4,t)))
class L5:
    dur=9.4
    def __init__(s):
        s.i=ld(LV+'l5-locked-door.png'); s.p=ld(LV+'l5-locked-door-empty.png'); s.m=cut('luddite-v2-mask5.png'); rr=lambda x,y,q:np.exp(-((XX-x)**2+(YY-y)**2)/(2*q*q))
        s.red=np.maximum(rr(1366,570,150),.8*rr(1370,480,120)); s.srv=rr(1169,358,45); s.cam=rr(467,90,40); s.lamp=poly([(445,285),(545,280),(600,560),(390,560)],40)
        s.keep=np.clip(poly([(1340,535),(1393,535),(1393,602),(1340,602)],9)+poly([(1326,474),(1416,471),(1416,484),(1326,488)],4)+rr(1169,358,9)+.6*rr(1138,361,14),0,1)
        n=row(5); s.b=n[1]; s.c=Caps([(.5,3.9,n[0],None),(4.1,7.7,s.b,None)])
        s.but=layer(lambda d,im:d.text((W/2,H/2),n[2],font=F('d',92),fill=(250,247,240),anchor='mm'))
        d=np.full((941,1672),.35,np.float32); d[:,:315]=0.; d[:,1470:]=.6; s.d=cv2.GaussianBlur(d,(0,0),14)
    def f(s,t):
        dk=ss(5.6,7.0,t); amb=lerp(1,.05,dk); pulse=.5+.5*math.sin(t*2.6)
        # reaches, stops short of the lock, lets go
        a=ss(.3,2.0,t); b=ss(3.3,5.2,t); hold=ss(1.9,2.3,t)*(1-ss(3.1,3.5,t))
        dx=lerp(-46,14,a)-360*b*b+hold*1.3*math.sin(t*23); dy=lerp(40,-10,a)+440*b*b+hold*1.1*math.sin(t*19+1)
        ang=lerp(-3,1.5,a)-10*b; M=cv2.getRotationMatrix2D((200,900),ang,1); M[0,2]+=dx; M[1,2]+=dy
        im=s.p.copy()
        if b<.99:
            hm=cv2.warpAffine(s.m,M,(1672,941)); hh=cv2.warpAffine(s.i,M,(1672,941),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
            im=shade(im,1-.4*cv2.GaussianBlur(cv2.warpAffine(hm,np.float32([[1,0,16],[0,1,20]]),(1672,941)),(0,0),9)); im=comp(im,hh,hm)
        im=shade(im,np.maximum(amb,s.keep*(.75+.25*pulse)))
        im=addglow(im,s.red,(255,20,30),(.10+.14*pulse)*(1+.5*dk)*(1-ss(7.75,7.85,t))); im=addglow(im,s.srv,(255,10,20),.5*(math.sin(t*5)>.2)*(1-.8*dk)*(t<7.8)); im=addglow(im,s.cam,(255,0,0),.55*(math.sin(t*3.4)>.0)*(1-dk)); im=addglow(im,s.lamp,(255,190,120),.05*(1-dk))
        u=ss(4.6,7.6,t); im=view(im,lerp(lerp(800,850,t/9),1240,u),lerp(480,545,u),lerp(1.05,1.72,u) ,s.d,lerp(-12,8,t/9),0)
        k=1-ss(7.75,7.85,t); im=fade(im,k); s.c.draw(im,t,k); over(im,s.but,ss(8.0,8.3,t)*(1-ss(9.15,9.4,t))); return fade(im,ss(0,.5,t))
class Last:
    dur=6.2
    def __new__(c): import closing; return closing.Luddite()
class L8:
    dur=3.4
    def __init__(s):
        a,b=D_['엔딩명'][0].split('「'); s.t=layer(lambda d,im:(d.text((W/2,500),a.strip(),font=F('d',54),fill=RED,anchor='mm'),d.text((W/2,600),'「'+b,font=F('d',110),fill=(250,244,236),anchor='mm')))
    def f(s,t): return over(np.zeros((H,W,3),np.uint8),s.t,ss(.1,.8,t)*(1-ss(2.8,3.4,t)))
ALL=[L0,L1,L2,L3,L4,L5,guardian.S6,Last,L8]
