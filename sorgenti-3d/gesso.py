import json,math,numpy as np
from shapely.geometry import Polygon,MultiPolygon,LineString,MultiLineString,Point,box
from shapely.ops import unary_union,linemerge
from shapely import affinity
D=json.load(open('lines.json'))
def polys(g):
    if g.is_empty:return[]
    return [p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon' and p.area>1.5]
def tri(l,f=lambda t:True):
    o=[]
    for t in l:
        if f(t):
            p=Polygon([(t[0],t[1]),(t[2],t[3]),(t[4],t[5])])
            if p.area>1e-4:o.append(p)
    return unary_union(o).buffer(.25).buffer(-.25) if o else Polygon()
mir=lambda g:affinity.scale(g,-1,1,origin=(0,0))
def sym(g):h=g.intersection(box(-.15,-50,300,300));return unary_union([h,mir(h)]).buffer(.15).buffer(-.15)
def soft(g,r=.7):return g.buffer(r).buffer(-2*r).buffer(r) if r else g
class Art:
    def __init__(s):s.L=[]
    def poly(s,g,c='o',r=.7):
        for p in polys(soft(g,r)):s.L.append(('p',c,[list(p.exterior.coords)[:-1]]+[list(h.coords)[:-1] for h in p.interiors if Polygon(h).area>2]))
        return s
    def line(s,pts,c='s'):
        if len(pts)>1:s.L.append(('l',c,[list(map(tuple,pts))]))
        return s
    def both(s,pts,c='s'):s.line(pts,c);s.line([(-x,y) for x,y in pts],c);return s
    def dot(s,x,y,r=.8):s.L.append(('b','o',[[(x,y)],r]));return s
def corner(a,b,c):
    u=(b[0]-a[0],b[1]-a[1]);v=(c[0]-b[0],c[1]-b[1]);return abs(math.degrees(math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1])))
def path(pts,closed,f):
    ls=LineString(pts+[pts[0]] if closed else pts).simplify(.42);P=list(ls.coords)
    if closed:P=P[:-1]
    n=len(P)
    if n<2:return''
    Q=[f(p) for p in P];o='M%g %g'%Q[0];g=lambda i:Q[i%n] if closed else Q[max(0,min(n-1,i))]
    sharp=[(closed or 0<i<n-1) and corner(P[(i-1)%n],P[i],P[(i+1)%n])>38 for i in range(n)]
    for i in range(n if closed else n-1):
        p0,p1,p2,p3=g(i-1),g(i),g(i+1),g(i+2);j=(i+1)%n
        d=math.dist(p1,p2);t=.16
        c1=p1 if sharp[i] else (p1[0]+(p2[0]-p0[0])*t,p1[1]+(p2[1]-p0[1])*t);c2=p2 if sharp[j] else (p2[0]-(p3[0]-p1[0])*t,p2[1]-(p3[1]-p1[1])*t)
        # evita anse quando i tratti vicini sono molto piu' lunghi
        for k,(c,a) in enumerate(((c1,p1),(c2,p2))):
            l=math.dist(c,a)
            if l>d*.4:
                q=(a[0]+(c[0]-a[0])*d*.4/l,a[1]+(c[1]-a[1])*d*.4/l)
                if k==0:c1=q
                else:c2=q
        straight=max(math.dist(c1,(p1[0]+(p2[0]-p1[0])/3,p1[1]+(p2[1]-p1[1])/3)) if not sharp[i] else 0,0)
        if sharp[i] and sharp[j]:o+='L%g %g'%p2
        else:o+='C%.1f %.1f %.1f %.1f %.1f %.1f'%(*c1,*c2,*p2)
    return (o+('Z' if closed else '')).replace('.0 ',' ')
def svg(a,W=100,H=100,pad=3,crop=None):
    xs=[];ys=[]
    for k,c,R in a.L:
        if k=='b':continue
        for x,y in R[0]:xs.append(x);ys.append(y)
    x0,x1,y0,y1=crop or (min(xs),max(xs),min(ys),max(ys));s=min((W-2*pad)/(x1-x0),(H-2*pad)/(y1-y0));cx,cy=(x0+x1)/2,(y0+y1)/2
    f=lambda p:(round(W/2+(p[0]-cx)*s,1),round(H/2-(p[1]-cy)*s,1));o=''
    for k,c,R in a.L:
        if k=='p':o+='<path class="%s" d="%s"/>'%(c,''.join(path(r,True,f) for r in R))
        elif k=='l':o+='<path class="%s" d="%s"/>'%(c,path(R[0],False,f))
        else:
            q=f(R[0][0]);o+='<circle class="%s" cx="%g" cy="%g" r="%.1f"/>'%(c,*q,max(.8,R[1]*s))
    return o
def vis(pts):
    o=[[]]
    for x,y,n in pts:
        if n>.06:o[-1].append((x,y))
        elif o[-1]:o.append([])
    return [l for l in o if len(l)>1]
TAIL={'shirtC','shirtT','wshirt','waistcoat'}
def halfw(g,y):
    q=g.intersection(LineString([(-200,y),(200,y)]));return q.bounds[2] if not q.is_empty else 0
def flat(g,drop=1.2):
    y0=g.bounds[1];y=y0+3;w=halfw(g,y);w2=halfw(g,y+4);k=w+(w-w2)*.6;k=max(w-.8,min(w+.8,k));n=16;c=[(-k+2*k*i/n,y0+.9-drop*math.cos((i/n-.5)*math.pi)*.9) for i in range(n+1)]
    return unary_union([g.intersection(box(-200,y-.05,200,400)),Polygon([(-w,y),*c,(w,y)])]).buffer(.02)
def hemst(a,g,h,c='d'):
    y0=g.bounds[1];k=halfw(g,y0+3)-.5;n=14;a.line([(-k+2*k*i/n,y0+.9+h-math.cos((i/n-.5)*math.pi)*1.08) for i in range(n+1)],c)
def base(g,collar=True,seams=True,det=True,sleeves=True,front=True,zipc=True,btn=True,patch=True,warp=None,merge=False):
    d=json.loads(json.dumps(D[g])) if warp else D[g];a=Art();P=d['parts'];get=lambda *n:sym(tri([t for k in n for t in P.get(k,[])]))
    a.info=i={};leg=d['kind']=='leg';bk=get('BL','BR');a.back=bk;a.g=g;hemv=None
    def dets(names,c='d'):
        if det:
            for p,pts in d['det']:
                if p in names:
                    X=[q[0] for q in pts];Y=[q[1] for q in pts]
                    if p in('FL','FR') and not leg and g not in TAIL and max(Y)<fb+10 and max(X)-min(X)>4:continue
                    if p=='FL' and not leg and max(X)-min(X)<12 and max(Y)-min(Y)>28:
                        e=-1 if np.mean(X[:8])<.3 else 1;w_=abs(np.mean(X[:10]));w_=max(1.5,min(3,w_)) if g!='fly' else (1.7 if w_<2.4 else 3.4);a.line([(e*w_,max(Y)),(e*w_,min(Y)+.4)],c);continue
                    for l in vis(pts):a.line(l,c)
    def pats(names):
        if not patch:return
        K=[(p,pts) for p,pts in d['patch'] if p in names and np.mean([q[2] for q in pts])>.1];seen=0
        two=any(p[1]=='R' for p,_ in K)
        for p,pts in K:
            if two and p[1]=='R':continue
            x0,y0,x1,y1=Polygon([q[:2] for q in pts]).buffer(0).bounds;cx=(x0+x1)/2;h=y1-y0
            if g=='waistcoat':q=[(x0,y0),(x1,y0+1.4),(x1,y1),(x0,y1-1.4)] if 0 else [tuple(z[:2]) for z in pts];q=list(Polygon(q).buffer(0).simplify(1.2).exterior.coords)[:-1]
            elif h<8:w=max(x1-x0,9)+.6;cx=pc;q=[(cx-w/2,pt+1),(cx+w/2,pt+1),(cx+w/2,pt-3),(cx-w/2,pt-3)]
            else:
                w=max(x1-x0,h*.74);cx=max(cx-(w-(x1-x0))/2,w/2+3.2);pc=cx;pt=y1-.5;b=2 if h<22 else 0;q=[(cx-w/2,y1-.5),(cx+w/2,y1-.5),(cx+w/2,y0+.5+b),*([(cx,y0+.5)] if b else []),(cx-w/2,y0+.5+b)]
            for m in ((1,-1) if two else (1,)):a.poly(Polygon([(m*x,y) for x,y in q]),'t',0)
            if h>=8 and g!='waistcoat':
                for m in ((1,-1) if two else (1,)):a.line([(m*(cx-w/2+.3),y1-2.6),(m*(cx+w/2-.3),y1-2.6)],'d')
    seg=[]
    for s in d['seam']:
        if (s[3]+s[6])/2>.1:seg.append(s)
    def seam(names,over=None):
        if not seams:return
        L=[LineString([(s[1],s[2]),(s[4],s[5])]) for s in seg if s[0] in names and math.dist(s[1:3],s[4:6])>.01 and min(s[1],s[4])>-.3]
        if not L:return
        M=linemerge(unary_union(L));
        if over is not None:M=M.difference(over.boundary.buffer(4 if g!='waistcoat' else 1.2).difference(box(-1,0,1,300)))
        for l in (M.geoms if hasattr(M,'geoms') else [M]):
            if l.length>(3 if leg else 11) :
                c=[(x if abs(x)>.35 else 0,y) for x,y in l.coords]
                if all(x==0 for x,_ in c):a.line(c,'s')
                else:a.both(c,'s')
    if leg:
        a.poly(bk,'i');dets(('BL','BR')) if False else None
        fl=soft(tri(P['FL']),1.6).intersection(box(0,-50,200,300));a.poly(mir(fl),'o');a.poly(fl,'o');i['front']=unary_union([fl,mir(fl)])
        a.line([(0,max(q[1] for q in fl.exterior.coords if abs(q[0])<2)),(0,d['z']['crotch']+1.5)],'s');dets(('FL','FR'));pats(('FL','FR'))
        if 'WB' in P:
            w=unary_union([Polygon(q.exterior) for q in polys(tri(P['WB']))]);a.poly(w,'o',.3);i['wb']=w;dets(('WB',))
    else:
        a.poly(bk,'i');col=d.get('collar');hood=d.get('hood')
        if collar and col:
            mid=np.mean([t[2] for t in col]);flat_=lambda t:[t[0],t[1],t[3],t[4],t[6],t[7]];z=lambda t:(t[2]+t[5]+t[8])/3
            a.poly(sym(tri([flat_(t) for t in col if z(t)<mid])),'i',.15)
        sl=tri([t for k in('SL','SBL','SFL') for t in P.get(k,[])]);cu=tri(P.get('KL',[]));fr=soft(get('FL','FR'),.9);fb=fr.bounds[1];hemless=g in TAIL or P.get('HB');
        if not hemless:fr=flat(fr);a.L=[l for l in a.L if 0];a.poly(bk.intersection(box(-200,fb+6,200,400)),'i');
        if collar and col and not hemless:a.poly(sym(tri([flat_(t) for t in col if z(t)<mid])),'i',.15)
        i.update(front=fr,sl=sl,cu=cu)
        sl0=None
        if hood:
            hood_=1
            a.poly(sym(tri([[t[0],t[1],t[3],t[4],t[6],t[7]] for t in hood])),'o');n=40;L=[hood[2*(j*n)][0:2] for j in range(len(hood)//(2*n))];a.poly(Polygon([tuple(p) for p in L]+[(-p[0],p[1]) for p in L[::-1]]).buffer(0),'i',.3)
        if merge:
            a.poly(unary_union([fr,sl,mir(sl)]),'o')
        else:
            if sleeves and not sl.is_empty:
                for m in(0,1):
                    a.poly(mir(sl) if m else sl,'o')
                    if not cu.is_empty:a.poly(mir(cu) if m else cu,'o',.3)
                dets(('SL','SR','SFL','SFR','SBL','SBR','KL','KR'));seam(('SL','SFL','SBL'),unary_union([sl,fr]))
            if front:a.poly(fr,'o')
        seam(('FL','FR','BL','BR'),fr)
        if front:
            dets(('FL','FR'));pats(('FL','FR'))
            if not hemless:hemst(a,fr,2.6)
            hb=P.get('HB')
            if hb:
                h=sym(tri(hb));a.poly(h,'o',.3);i['hb']=h
                x0,y0,x1,y1=h.bounds
                for x in np.arange(x0+1.5,x1,2):a.line([(x,y0+.6+abs(x)*.01),(x,y1-.9)],'d')
            if zipc and d.get('zip'):zipper(a,[(0 if abs(p[0])<1.5 else p[0],p[1]) for p in d['zip']])
            if btn:
                for p,x,y,n in d['btn']:
                    if n>.1:a.dot(x if g=='polo' else 0,y,.85)
        if collar and col:
            fro=[t for t in col if z(t)>=mid]
            if d['fall']:
                zt=np.mean([t[1] for t in fro])
                n=(d['cn']-1)*2;st=[t for k,t in enumerate(col) if k//n<4 and z(t)>=mid];fa=[t for k,t in enumerate(col) if k//n>=4 and z(t)>=mid-2]
                a.poly(sym(tri([flat_(t) for t in st])),'o',.15);f=tri([flat_(t) for t in fa if t[0]+t[3]+t[6]>0]);a.poly(mir(f),'o',.15);a.poly(f,'o',.15);i['fall']=f
            else:
                f=sym(tri([flat_(t) for t in fro]));a.poly(f,'o',.15)
                if zipc and d.get('zip'):a.line([(0,f.bounds[1]),(0,f.intersection(box(-.3,0,.3,300)).bounds[3])],'s')
    b=i['front'].bounds;i['hem']=b[1];i['top']=b[3];i['w']=b[2];i['z']=d['z'];a.d=d
    return a
def zipper(a,p):
    y1=max(q[1] for q in p);y0=min(q[1] for q in p);a.line([(-.7,y1),(-.7,y0)],'s');a.line([(.7,y1),(.7,y0)],'s')
    for k,y in enumerate(np.arange(y0+.8,y1-2,1.5)):a.line([(-.45,y),(.45,y)],'s')
    a.poly(box(-.75,y1-3.2,.75,y1-.3),'o',0)
CSS='svg{background:var(--bg2)}path,circle{fill:none;stroke:var(--chalk);stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}.o,.t{fill:var(--bg2);stroke-width:1.7}.i{fill:var(--in);stroke-width:1.1}.t{stroke-width:1.1}.s{stroke-width:1.1}.d{stroke-width:.9;stroke-dasharray:2.6 2.2;opacity:.8}.m{stroke:var(--mark);stroke-width:2.4}.mf{fill:var(--bg2);stroke:var(--mark);stroke-width:2.4}circle{fill:var(--bg2);stroke-width:1.1}'
PAL=[('#e2f163','#1f2a44','#356dff','#c9d84a'),('#f4f5ef','#1f2a44','#356dff','#dcddd2'),('#356dff','#fff','#e2f163','#2856cf'),('#e6d2ff','#1f2a44','#356dff','#cdb4ee')]
def sheet(items,out,cols=7,size=230):
    h='<style>body{margin:0;background:#222;display:grid;grid-template-columns:repeat(%d,%dpx);gap:8px;padding:8px;font:12px sans-serif}div{border-radius:18px;padding:8px;box-sizing:border-box}%s</style>'%(cols,size,CSS)
    for k,(n,s) in enumerate(items):b,c,m,i=PAL[k%4];h+=f'<div style="--bg2:{b};--chalk:{c};--mark:{m};--in:{i};background:{b};color:{c}"><svg viewBox="0 0 100 100" width="100%">{s}</svg>{n}</div>'
    open('/tmp/sheet.html','w').write(h)
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:b=p.chromium.launch();pg=b.new_page(viewport={'width':cols*(size+8)+8,'height':600});pg.goto('file:///tmp/sheet.html');pg.screenshot(path=out,full_page=True)
if __name__=='__main__':
    sheet([(g,svg(base(g))) for g in D],'/tmp/s.png')
