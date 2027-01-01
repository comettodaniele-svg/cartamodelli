from gesso import *
W=lambda a,y:halfw(a.i_front(),y)
def B(g,**k):
    a=base(g,**k);a.g=g;f=a.info['front'];a.f=f;a.T=f.bounds[3];a.H=f.bounds[1];a.zw=D[g]['z']['waist'];a.zn=D[g]['z']['nape'];a.w=lambda y:halfw(f,y);return a
def pocket(a,cx,top,w,h,c='t',flap=0,pt=0,two=True):
    for m in((1,-1) if two else (1,)):
        q=[(cx-w/2,top),(cx+w/2,top),(cx+w/2,top-h+pt),*([(cx,top-h)] if pt else []),(cx-w/2,top-h+pt)];a.poly(Polygon([(m*x,y) for x,y in q]),c,0);a.line([(m*(cx-w/2+.8),top-1.8),(m*(cx+w/2-.8),top-1.8)],'d')
        if flap:a.poly(Polygon([(m*x,y) for x,y in[(cx-w/2-.4,top+1),(cx+w/2+.4,top+1),(cx+w/2+.4,top-flap+1),(cx,top-flap-.4),(cx-w/2-.4,top-flap+1)]]),c,0)
def flapk(a,cx,y,w=14,h=4.5,sl=0,c='t',two=True):
    for m in((1,-1) if two else (1,)):a.poly(Polygon([(m*(cx-w/2),y),(m*(cx+w/2),y+sl),(m*(cx+w/2),y+sl-h),(m*(cx-w/2),y-h)]),c,0)
def belt(a,y,h=4,c='o',tie=True,wd=None):
    k=(wd or a.w(y))+.5;a.poly(Polygon([(-k,y+h/2),(k,y+h/2),(k,y-h/2),(-k,y-h/2)]),c,0)
    if tie:
        a.poly(Polygon([(-1,y-1),(2.6,y-1),(7.5,y-25),(3.6,y-26)]),c,0);a.poly(Polygon([(1,y-1),(-2.6,y-1),(-6.5,y-20),(-2.6,y-21)]),c,0);a.poly(Polygon([(-3,y+2.6),(3,y+2.6),(3.4,y-2.6),(-3.4,y-2.6)]),c,.6)
def lapel(a,brk,notch=True,c='o',w=10.5,db=False,collar=True,peak=False):
    zn=a.zn;k=w/10.5;r=lambda y:6.4*(y-brk)/(zn-brk)
    a.poly(Polygon([(-6.6,zn+.4),(6.6,zn+.4),(0,brk)]),'i',0);a.poly(Polygon([(-5.8,zn+3),(5.8,zn+3),(6.8,zn-.3),(-6.8,zn-.3)]),c,.5)
    for m in(-1,1):
        e=(-1.6 if not db else -7.5) if m==1 else (0 if not db else 3)
        a.poly(Polygon([(m*r(zn-7.5),zn-7.5),(m*11.8*k,zn-11.2),(m*17.2*k,zn-11.4+(3.4 if peak else 0)),(m*15.2*k,zn-19),(m*10.2*k,brk+.42*(zn-brk)),(m*4.6*k,brk+7),(e,brk)]).buffer(0),c,0)
        a.poly(Polygon([(m*5.8,zn+3),(m*9.4,zn-.8),(m*12.6*k,zn-4.4),(m*14.6*k,zn-7.6),(m*11.8*k,zn-11.2),(m*r(zn-7.5),zn-7.5),(m*6.5,zn-.3)]).buffer(0),c,0)
def shawl(a,brk,c='o',w=9.5):
    zn=a.zn;k=w/9.5;h=zn-brk;a.poly(Polygon([(-6.4,zn+.4),(6.4,zn+.4),(0,brk)]),'i',0);a.poly(Polygon([(-5.8,zn+3),(5.8,zn+3),(6.8,zn-.3),(-6.8,zn-.3)]),c,.5)
    for m in(-1,1):
        q=[(5.8,zn+3),(9.8,zn-1.4),(12.4*k,zn-.2*h),(13*k,zn-.38*h),(11.2*k,zn-.58*h),(7*k,zn-.8*h),(1.5,brk+1.5)];a.poly(Polygon([(m*x,y) for x,y in q]+[(-m*1.4,brk),(m*3.2,zn-.5*h),(m*6.4,zn)]).buffer(0),c,0)
def front(a,brk,rows=3,db=False,step=10,x=0):
    for k in range(rows):
        y=brk-1.5-k*step
        if db:a.dot(6,y,1);a.dot(-6,y,1)
        else:a.dot(x,y,1)
    e=-7.5 if db else -1.8;a.line([(e if db else -1.8,brk),(e if db else -1.8,a.H+.8)],'s')
def fit(a,k=.13,at=None):
    """stringe la vita del busto"""
    at=at or a.zw
    def sq(x,y):return x*(1-k*math.exp(-((y-at)/13)**2))
    for q,(kd,c,R) in enumerate(a.L):
        if kd=='b':continue
        if max(abs(p[0]) for p in R[0])<a.w(a.zw)+3.5:a.L[q]=(kd,c,[[(sq(*p),p[1]) for p in r_] for r_ in R])
    a.f=Polygon([(sq(*p),p[1]) for p in max(polys(a.f),key=lambda z:z.area).exterior.coords]).buffer(0);a.w=lambda y:halfw(a.f,y)
def cutaway(a):
    f=a.f
def crop(a,y0,y1,x=40):
    o=[]
    bx=box(-x,y0,x,y1)
    for kd,c,R in a.L:
        if kd=='b':
            if y0<R[0][0][1]<y1:o.append((kd,c,R))
        elif kd=='p':
            for g in polys(Polygon(R[0],R[1:]).buffer(0).intersection(bx)):o.append(('p',c,[list(g.exterior.coords)[:-1]]+[list(h.coords)[:-1] for h in g.interiors]))
        else:
            g=LineString(R[0]).intersection(bx)
            for l in (g.geoms if hasattr(g,'geoms') else [g]):
                if l.length>1:o.append((kd,c,[list(l.coords)]))
    a.L=o;return a
def move(a,dx,dy):
    a.L=[(k,c,([[(R[0][0][0]+dx,R[0][0][1]+dy)],R[1]] if k=='b' else [[(x+dx,y+dy) for x,y in r_] for r_ in R])) for k,c,R in a.L];return a
K=dict(collar=False,zipc=False,btn=False,det=True)
def noplk(g,**k):a=B(g,**{**K,**k});return a
O={};LZ={}
def reg(n):
    def d(f):LZ[n]=f;return f
    return d
# ---- blocchi
def vneck(a,d=17):
    zn=a.zn;a.poly(Polygon([(-8,zn-.5),(8,zn-.5),(0,zn-d-5)]),'i',0);a.both([(8,zn-.5),(0,zn-d-5)],'o');a.both([(10,zn-1.3),(0,zn-d-8.5)],'d')
def kim(g,**k):
    a=noplk(g,merge=True,seams=False,**k);a.L=[l for l in a.L if not(l[0]=='l' and max(abs(p[0]) for p in l[2][0])<3.6)];return a
@reg('kimono')
def _():
    a=kim('slow');vneck(a);a.line([(0,a.zn-23),(0,a.H+.5)],'s');hemst(a,a.f,2.6);s=a.info['sl'];x=s.bounds[2];return a
@reg('sckim')
def _():
    a=kim('sback');vneck(a);a.line([(0,a.zn-23),(0,a.H+.5)],'s');a.both([(18,a.zn-5),(23,a.zn-11),(33,a.zn-32)],'m');return a
@reg('sgus')
def _():
    a=kim('slow');vneck(a);a.line([(0,a.zn-23),(0,a.H+.5)],'s');sl=a.info['sl'];P_=[p for p in sl.exterior.coords if p[0]<a.w(a.H+12)+5 and p[1]<a.zn-15];y=min(p[1] for p in P_)+1;w=a.w(y)+1.5
    for m in(1,-1):a.poly(Polygon([(m*w,y+7.5),(m*(w+5),y+.5),(m*w,y-7),(m*(w-5),y+.5)]),'mf',0)
    return a
@reg('syoke')
def _():
    a=B('tee_l',det=True);y=a.zn-17;a.line([(-a.w(y)-1,y),(0,y+1),(a.w(y)+1,y)],'m')
    for m in(1,-1):a.line([(m*(a.w(y)+1),y),(m*(a.w(y)+9),y-5)],'m')
    return a
@reg('sstrap')
def _():
    a=B('tee_l')
    for m in(1,-1):
        st=a.f.difference(affinity.translate(a.f,0,-5.2)).intersection(box(8.6,a.zn-16,40,a.zn+2));a.poly(st if m==1 else mir(st),'mf',.2)
    return a
@reg('raglan2')
def _():
    a=B('srage',zipc=False,collar=False);front(a,a.zn-9,5,step=10)
    for m in(1,-1):
        s=a.info['sl'];a.line([(m*9,a.zn-2.5),(m*18,a.zn-9),(m*27,a.zn-27),(m*37,a.zn-51)],'m')
    col(a);return a
def col(a,c='o',big=1):
    zn=a.zn;a.poly(Polygon([(-6,zn+3),(6,zn+3),(7.4,zn-1),(3,zn-8.5),(-3,zn-8.5),(-7.4,zn-1)]),'i',.3)
    for m in(-1,1):a.poly(Polygon([(m*5.6,zn+3.2),(m*8.6,zn-1.5),(m*(9.6+big),zn-8.5-big),(m*(5.5+big),zn-13-big*1.5),(m*.3,zn-8),(m*4.6,zn-3.2)]),c,0)
    a.line([(-5.6,zn+3.2),(0,zn+3.9),(5.6,zn+3.2)],'o')
@reg('tsport')
def _():
    a=B('tee')
    for m in(1,-1):
        a.line([(m*9.5,a.zn-2.5),(m*12,a.zn-18),(m*14,a.zn-40),(m*(a.w(a.H+4)-5),a.H+.6)],'m');a.line([(m*10,a.zn-6.4),(m*21,a.zn-10)],'s')
        s=a.info['sl'];b=s.bounds;a.line([(m*(a.w(a.zn-16)+2.5),a.zn-10),(m*(b[2]-5.5),b[1]+4.5)],'m')
    return a
# ---- tempo libero
@reg('cas1')
def _():
    a=B('coat',collar=False,btn=False,det=True);a.L=[l for l in a.L if not(l[0]=='l' and l[1]=='d' and max(abs(p[0]) for p in l[2][0])<3.6)];zipper(a,[(0,a.zn-9),(0,a.H+1)]);y=a.zn-17;a.line([(-a.w(y),y),(a.w(y),y)],'s');a.line([(-a.w(y),y-1),(a.w(y),y-1)],'d');flapk(a,11.5,a.zw-19,13,15,2);col(a);belt(a,a.zw,3.2,tie=True);return a
@reg('cas2')
def _():
    a=B('cjacket2',collar=False,sleeves=True);y=a.zn-17
    for m in(1,-1):a.line([(m*.9,y),(m*a.w(y),y)],'s');a.line([(m*.9,y-1),(m*a.w(y),y-1)],'d')
    k=a.w(a.H+5);h=box(-k+.6,a.H-.4,k-.6,a.H+5.4);a.poly(h,'o',0)
    for x in np.arange(-k+2,k-1,1.9):a.line([(x,a.H+.5),(x,a.H+4.6)],'d')
    flapk(a,11.5,a.zw-4,2.2,14,0,'t');col(a);return a
@reg('denim')
def _():
    a=B('wkj',collar=False,patch=False);y=a.zn-17
    for m in(1,-1):
        a.line([(m*1.8,y),(m*(a.w(y)-.3),y)],'s');a.line([(m*1.8,y-1),(m*(a.w(y)-.3),y-1)],'d')
        for x0,x1 in((6.5,4.6),(15.5,10.5)):a.line([(m*x0,y),(m*x1,a.H+5)],'s');a.line([(m*(x0+.9),y-1),(m*(x1+.9),a.H+5)],'d')
    pocket(a,11.2,y+.4,11,13,flap=4.6,pt=2);k=a.w(a.H+5);a.poly(box(-k+.3,a.H-.4,k-.3,a.H+4.8),'o',0);a.line([(-k+1,a.H+.6),(k-1,a.H+.6)],'d')
    for m in(1,-1):a.dot(m*11.2,y-3,.7)
    a.dot(0,a.H+2.2,.9);col(a);return a
@reg('anorak')
def _():
    a=B('rhood',zipc=False,det=False);y=a.zw+6;a.line([(-a.w(y),y),(a.w(y),y)],'s');a.line([(-a.w(y),y-1),(a.w(y),y-1)],'d');zipper(a,[(0,a.zn-8),(0,y)]);a.line([(-a.w(a.H+5),a.H+5.4),(a.w(a.H+5),a.H+5.4)],'d');flapk(a,11.5,a.zw-1,13.5,3.4,2.2)
    for m in(1,-1):a.line([(m*a.w(a.H+5),a.H+4),(m*(a.w(a.H+5)+2),a.H-3)],'s');a.line([(m*3.6,a.zn-7),(m*4.4,a.zn-19)],'s');a.dot(m*4.4,a.zn-19.5,.6)
    return a
# ---- pantaloni
def leg(g,**k):
    a=base(g,**k);f=a.info['front'];a.f=f;a.g=g;a.T=f.bounds[3];a.H=f.bounds[1];a.zw=D[g]['z']['waist'];a.zc=D[g]['z']['crotch']
    def out(y):return halfw(f,y)
    a.w=out;return a
def legx(a,y):
    q=a.f.intersection(LineString([(0.3,y),(200,y)]));return (q.bounds[0],q.bounds[2])
@reg('cargo')
def _():
    a=leg('trouserC');y=a.zc-19
    for m in(1,-1):
        i,o=legx(a,y);a.poly(Polygon([(m*(o-9),y),(m*(o+1.6),y-.6),(m*(o+1.8),y-19),(m*(o-9),y-18.6)]),'t',0);a.poly(Polygon([(m*(o-9.6),y+1.5),(m*(o+2),y+1),(m*(o+2),y-4.8),(m*(o-9.6),y-4.4)]),'t',0);a.dot(m*(o-3.8),y-2,.7);a.line([(m*(o-3.8),y-5),(m*(o-3.8),y-18.4)],'d')
        k=a.zc-43;i,o=legx(a,k);a.line([(m*i,k),(m*o,k)],'s');a.line([(m*i,k-1),(m*o,k-1)],'d')
    return a
@reg('trouserF')
def _():
    a=leg('trouserC');t=a.info['wb'].bounds[1]
    for m in(1,-1):
        for x in(6.8,10):a.line([(m*x,t+.2),(m*(x-.3),t-13)],'m')
        i,o=legx(a,a.zc-20);a.line([(m*8.6,t-15),(m*(i+o)/2,a.zc-20),(m*sum(legx(a,a.H+6))/2,a.H+1)],'d')
    return a
@reg('waistband')
def _():
    a=leg('trouserC');t=a.info['wb'].bounds;crop(a,t[1]-15,t[3]+2)
    w=a.info['wb'];k=t[2];a.poly(w,'mf',.3)
    for x in(-12.5,-5.5,5.5,12.5):a.poly(box(x-.7,t[1]-1,x+.7,t[3]-.2),'t',0)
    a.dot(0,(t[1]+t[3])/2-.8,.9);return a
@reg('swim')
def _():
    a=Art();a.poly(Polygon([(-16.5,8),(16.5,8),(17.2,3.5),(-17.2,3.5)]),'o',0);R=[(17.2,3.5),(18.3,-4.5),(14,-6.5),(9,-10),(5.2,-15.5),(4,-18.5)];a.poly(Polygon([(-17.2,3.5),*R,*[(-x,y) for x,y in R[::-1]]]),'o',0)
    for x in np.arange(-15.3,16,1.7):a.line([(x,7.2),(x,4.3)],'d')
    a.both([(6.5,3.4),(6.2,-4),(3.6,-12),(2.7,-18)],'s');a.both([(17.1,-5.6),(13.2,-8),(8.6,-11.2),(5.4,-16)],'d');a.line([(-1,3.6),(-3.4,-3.5)],'s');a.line([(1,3.6),(2.8,-4.2)],'s');return a
def topleg(a,up,sc=1):pass
@reg('salopette')
def _():
    a=leg('pwork');t=a.info['wb'].bounds;y=t[3]
    for m in(1,-1):a.poly(Polygon([(m*7.2,y+21),(m*10.8,y+21),(m*9,y+45),(m*5.6,y+45)]),'o',0)
    a.poly(Polygon([(-14.5,y-.6),(14.5,y-.6),(11.8,y+10),(11.2,y+24),(-11.2,y+24),(-11.8,y+10)]),'o',.3);a.line([(-10.6,y+22.6),(10.6,y+22.6)],'d')
    for m in(1,-1):a.poly(box(m*9-2.2,y+18.6,m*9+2.2,y+22.2),'t',0);a.dot(m*9,y+19.6,.7)
    pocket(a,0,y+16.5,14,13,pt=0,two=False);a.line([(3,y+14.5),(3,y+3.6)],'d')
    for m in(1,-1):a.line([(m*(t[2]-4.5),t[1]-.5),(m*(t[2]-.2),t[1]-14)],'s')
    return a
@reg('overall')
def _():
    b=leg('pwork',det=False);t=b.info['wb'].bounds;b.L=[l for l in b.L if not(l[0]=='b')]
    u=B('wkj',collar=False,btn=False,patch=False,det=False);dy=t[1]+1.5-u.H-3
    col(u);move(u,0,dy);zn=u.zn+dy;a=Art();a.L=b.L+u.L;k=t[2];a.poly(box(-k-.6,t[1]-1,k+.6,t[1]+4),'o',0)
    for x in np.arange(-k+.6,k,1.8):a.line([(x,t[1]-.2),(x,t[1]+3.2)],'d')
    zipper(a,[(0,zn-9),(0,b.zc+8)]);pocket(a,11.5,zn-19,12,13,flap=4.4,pt=1.6);[a.line([(m*(k-4),t[1]-1.4),(m*(k+.8),t[1]-15)],'s') for m in(1,-1)];return a
# ---- casa
@reg('robe')
def _():
    a=kim('coat2');a.L=[l for l in a.L if l[0]!='b'];shawl(a,a.zw+2);a.line([(-3,a.zw-2),(-5,a.H+.6)],'s');pocket(a,13,a.zw-9,14,16);belt(a,a.zw,4.4);return a
@reg('gown')
def _():
    a=B('coat',collar=False,btn=False);a.L=[l for l in a.L if not(l[0]=='l' and l[1]=='d' and max(abs(p[0]) for p in l[2][0])<3.6)];shawl(a,a.zw+2,w=8.5);a.line([(-3,a.zw-2),(-4,a.H+.6)],'s');flapk(a,12,a.zw-9,13,4,0);belt(a,a.zw,3.6);return a
# ---- colli e dettagli
def coll(g,c='mf',y=17):
    a=B(g,collar=False,seams=False,patch=False,zipc=False,btn=False,det=False);crop(a,a.zn-y-7,a.zn+12,30);return a
@reg('Collo dritto e convertibile')
def _():
    a=coll('shirtK');zn=a.zn;a.line([(0,zn-9),(0,zn-24)],'s');a.poly(Polygon([(-6.2,zn+4),(6.2,zn+4),(7.4,zn-1.5),(-7.4,zn-1.5)]),'i',.6);a.poly(Polygon([(-7.7,zn-1.2),(-6.3,zn+3.9),(-3,zn+1.2),(0,zn+.2),(3,zn+1.2),(6.3,zn+3.9),(7.7,zn-1.2),(4.4,zn-6),(0,zn-8.3),(-4.4,zn-6)]),'mf',.4);a.line([(0,zn+.2),(0,zn-8.3)],'m');return a
@reg('Colli camicia (3 varianti)')
def _():
    a=coll('shirtK');zn=a.zn;a.line([(-1.7,zn-9),(-1.7,zn-24)],'d');a.line([(1.7,zn-9),(1.7,zn-24)],'d');a.dot(0,zn-15,.8);col(a,'mf',1);return a
def jackt(g='cjacket2',**k):
    a=B(g,**{**dict(collar=False,zipc=False,btn=False),**k});a.L=[l for l in a.L if not(l[0]=='l' and l[1]=='d' and max(abs(p[0]) for p in l[2][0])<3.6)];return a
@reg('roll')
def _():a=jackt();shawl(a,a.zw+6,'mf');front(a,a.zw+6,2,step=9);return a
def suitj(long=0,f=.13,c='o',b=2,pk=True,db=False,peak=False,w=10.5):
    a=jackt('cjacket' if not long else 'coat');
    if not long:
        # allunga sotto i fianchi
        h=a.H;f0=a.f;k=a.w(h+4);ext=Polygon([(-k,h+4),(k,h+4),(k+1.6,h-9),(k*.55,h-10.5),(3 if not db else k*.3,h-10.4),(0 if not db else 0,h-9.6),(-3,h-10.4),(-k*.55,h-10.5),(-k-1.6,h-9)])
        g=unary_union([f0,ext]);a.L=[l for l in a.L if not(l[0]=='p' and l[1]=='o' and abs(Polygon(l[2][0]).bounds[1]-h)<1.2 and Polygon(l[2][0]).bounds[0]<0<Polygon(l[2][0]).bounds[2]) and not(l[1]=='d' and max(p[1] for p in l[2][0])<h+6 and max(abs(p[0]) for p in l[2][0])<k+1)]
        a.poly(g,'o');a.f=g;a.H=h-10;a.w=lambda y:halfw(a.f,y)
    if f:fit(a,f)
    brk=a.zw+(4 if b!=3 else 11)
    if not db and not long:
        # bordi davanti arrotondati
        a.line([(-1.8,brk),(-1.8,a.H+9),(-4.5,a.H+2.4),(-9,a.H+.2)],'s');a.poly(Polygon([(-1.6,a.H+8),(1.5,a.H+3.2),(4.6,a.H-1.6),(-7.5,a.H-1.6),(-4.4,a.H+2)]),'bg',.6)
        a.line([(1.9,a.H+7.5),(3,a.H+3.2),(7.5,a.H+.1)],'o')
    lapel(a,brk,c=c,db=db,peak=peak,w=w)
    for k in range(b):
        y=brk-1.8-k*9.5
        if db:a.dot(6.5,y,1);a.dot(-6.5,y,1)
        else:a.dot(0,y,1)
    if db:a.line([(-8.5,brk),(-8.5,a.H+.6)],'s')
    elif long:a.line([(-1.8,brk),(-1.8,a.H+.6)],'s')
    if pk:
        flapk(a,a.w(a.zw-7)*.62,a.zw-8,12.5,4.4,.6);a.poly(Polygon([(8.6,a.zn-26),(17,a.zn-24.8),(17,a.zn-27),(8.6,a.zn-28.2)]),'t',0)
        a.both([(a.w(a.zw)*.55,a.zn-31),(a.w(a.zw)*.5,a.zw-7)],'s')
    return a
O['Giacca da abito classica']=suitj();O['Giacca da abito comoda']=suitj(f=.05,b=3);O['Revers sartoriali']=suitj(c='mf')
@reg('Manica sartoriale a due pezzi')
def _():
    a=suitj(pk=False);s=a.info['sl'];b=s.bounds
    for m in(1,-1):
        L=[]
        for y in np.arange(b[3]-9,b[1]+2,-4):
            q=s.intersection(LineString([(0,y),(200,y)]))
            if not q.is_empty:L.append((m*(q.bounds[0]+(q.bounds[2]-q.bounds[0])*.66),y))
        a.line(L,'m')
        for k in range(3):a.dot(m*(b[2]-3.4-k*.9),b[1]+5.2+k*2.1,.55)
    return a
@reg('rever')
def _():a=jackt('cjacket2');lapel(a,a.zw+8,c='mf');front(a,a.zw+8,3,step=8);pocket(a,12,a.zw-2,13,13);return a
@reg('shaped')
def _():
    a=suitj(long=1,f=.15,pk=False,b=3)
    for m in(1,-1):a.line([(m*(a.w(a.zn-22)-2),a.zn-25),(m*(a.w(a.zn-30)*.72),a.zn-32),(m*(a.w(a.zw)*.66),a.zw),(m*(a.w(a.H+3)*.74),a.H+.6)],'m')
    return a
@reg('fjk')
def _():
    a=jackt('cjacket2');fit(a,.13);front(a,a.zn-9.5,5,step=9);a.line([(1.8,a.zn-9),(1.8,a.H+.6)],'d')
    for m in(1,-1):a.line([(m*(a.w(a.zn-22)-2),a.zn-25),(m*(a.w(a.zn-30)*.72),a.zn-32),(m*(a.w(a.zw)*.66),a.zw),(m*(a.w(a.H+3)*.7),a.H+.6)],'s')
    flapk(a,10.5,a.zw-4,12,4.2,.6);flapk(a,11,a.zn-27,9.5,2.4,.8,two=False);col(a,'o',1.6);return a
@reg('dbj')
def _():
    a=jackt('wk2',patch=False);y=a.zn-17;front(a,a.zn-15,4,True,11);a.line([(-7.5,a.zn-10),(-7.5,a.zn-15)],'s')
    flapk(a,13.5,a.zw-7,13,3.4,2);col(a,'o',2);return a
@reg('trench')
def _():
    a=jackt('coat');y=a.zn-22
    a.poly(Polygon([(-7.6,a.zn-3),(-a.w(a.zn-8)+.4,a.zn-7.6),(-a.w(y)+.6,y-5),(-9,y-8),(-4.5,y-3)]),'t',.4)
    for k in range(4):
        yy=[a.zn-17,a.zn-30,a.zw-10,a.zw-23][k];a.dot(6.3,yy,1);a.dot(-6.3,yy,1)
    a.line([(-8.6,a.zn-12),(-8.6,a.H+.6)],'s')
    for m in(1,-1):a.poly(Polygon([(m*10.2,a.zn-2.6),(m*20,a.zn-6.6),(m*19.2,a.zn-10),(m*11,a.zn-6.6)]),'t',0)
    flapk(a,13.4,a.zw-9,3.6,15,0);lapel(a,a.zn-25,c='o',w=9.5);belt(a,a.zw,4.6,tie=False);a.poly(box(-3.2,a.zw-3.1,3.2,a.zw+3.1),'t',0);a.poly(box(-1.9,a.zw-1.8,1.9,a.zw+1.8),'t',0);a.poly(Polygon([(3.2,a.zw+1.8),(13,a.zw+.4),(12.6,a.zw-3.6),(3.2,a.zw-1.8)]),'o',0);return a
@reg('coatv')
def _():
    a=B('srage',zipc=False,collar=False);h=a.H;k=a.w(h+5);g=unary_union([a.f,Polygon([(-k,h+4),(k,h+4),(k+4.5,h-36),(0,h-37.4),(-k-4.5,h-36)])])
    a.L=[l for l in a.L if not(l[0]=='p' and l[1] in'oi' and Polygon(l[2][0]).bounds[0]<0<Polygon(l[2][0]).bounds[2]) and not(l[0]=='l' and max(abs(p[0]) for p in l[2][0])<k+1)];a.poly(g,'o');a.f=g;a.H=h-37;a.w=lambda y:halfw(g,y)
    for k_ in range(4):a.dot(0,a.zn-15-k_*15,1)
    a.line([(-2.4,a.zn-9),(-2.4,a.H+.6)],'s');a.line([(2.6,a.zn-9),(2.6,a.H+.6)],'d');flapk(a,13,a.zw-5,3.6,16,0)
    for m in(1,-1):a.poly(Polygon([(m*9.8,a.zn-2.8),(m*18.4,a.zn-8.4),(m*17,a.zn-11.6),(m*10.2,a.zn-6.8)]),'t',0)
    col(a,'o',2);return a
@reg('cuff')
def _():
    a=Art()
    def one(x,y,w,h,r,dbl):
        a.poly(Polygon([(x-w*.42,y+16),(x+w*.42,y+16),(x+w*.5,y),(x-w*.5,y)]),'o',0);a.line([(x+w*.16,y+13),(x+w*.16,y)],'s');a.line([(x-w*.22,y),(x-w*.2,y+5)],'s');a.line([(x-w*.04,y),(x-w*.03,y+4)],'s')
        q=box(x-w*.56,y-h,x+w*.56,y);q=q.buffer(-r).buffer(r) if r else q;a.poly(q,'mf',0)
        if dbl:a.line([(x-w*.54,y-h*.5),(x+w*.54,y-h*.5)],'s')
        a.dot(x+w*.34,y-h*(.28 if dbl else .5),.9);a.line([(x-w*.5,y-h+1),(x+w*.5,y-h+1)],'d')
    one(-17,0,22,9,0,False);one(17,0,22,13,2.5,True);return a
@reg('pyjama')
def _():
    u=B('pyjama');b=leg('pnight',det=True);t=b.T;s=.8;a=Art()
    b.L=[(k,c,R) for k,c,R in b.L];move(b,0,u.H+6-t-4);a.L=b.L+u.L;return a
def edge(g,c='m',cut=None,**k):
    a=B(g,**k);e=a.info['front'].boundary.intersection(a.info['sl'].buffer(.8))
    for l in (linemerge(e).geoms if e.geom_type!='LineString' and hasattr(linemerge(e),'geoms') else [e]):
        q=[p for p in l.coords if p[0]>3 and p[1]>a.zn-(cut or 31)]
        if len(q)>2:a.both(q,c)
    return a
for g_ in('srag','srage','skrag','slow','sext'):LZ[g_]=lambda g_=g_:edge(g_)
@reg('spad')
def _():
    a=B('spad');e=[p for p in a.f.exterior.coords if p[0]>9.5 and p[1]>a.zn-13];e.sort();a.both(e,'m');return a
@reg('sback')
def _():
    a=B('sback');s=a.info['sl'];b=s.bounds;L=[]
    for y in np.arange(b[3]-10,b[1]+3,-4):
        q=s.intersection(LineString([(0,y),(200,y)]))
        if not q.is_empty:L.append((q.bounds[2]-(q.bounds[2]-q.bounds[0])*.25,y))
    a.both(L,'m');return a
@reg('zip')
def _():
    a=B('zip');y=[p[1] for p in D['zip']['zip']];a.both([(1.1,max(y)),(1.1,a.H+.4)],'m');return a
@reg('fopen')
def _():
    a=B('fopen');a.both([(1.8,a.zn-12),(1.8,a.H+.4)],'m');return a
@reg('fly')
def _():
    a=B('fly');a.line([(3.4,a.zn-10),(3.4,a.H+.4)],'m');a.line([(-1.7,a.zn-12),(-1.7,a.H+.4)],'m');return a
@reg('flatc')
def _():
    a=B('flatc');f=a.info['fall'];a.poly(mir(f),'mf',.15);a.poly(f,'mf',.15);return a
for n_,f_ in LZ.items():O[n_]=f_()
CSSX='.bg{fill:var(--bg2);stroke:none}'
if __name__=='__main__':
    import gesso;gesso.CSS+=CSSX
    sheet([(g,svg(a)) for g,a in O.items()],'/tmp/s.png')
    for g in D:
        if g not in O and g not in('tee_l','tee_c'):O[g]=base(g)
    o={k:svg(a) for k,a in O.items()};json.dump(o,open('chalk.json','w'),ensure_ascii=False);print(len(o),sum(map(len,o.values())))
