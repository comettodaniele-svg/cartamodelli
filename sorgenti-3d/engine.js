import Delaunator from 'delaunator';
import pc from 'polygon-clipping';
import {BODY} from './bodydata.js';
// ===== utilità 2D =====
const hyp=Math.hypot,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const cub=(a,b,c,d,t)=>{const u=1-t;return[u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*d.y];};
function segPts(start,segs){let q=start,o=[[q.x,q.y]];for(const s of segs){if(s.t==='C'){const n=clamp(Math.round(hyp(s.p.x-q.x,s.p.y-q.y)/1.2),3,16);for(let k=1;k<=n;k++)o.push(cub(q,s.c1,s.c2,s.p,k/n));}else o.push([s.p.x,s.p.y]);q=s.p;}return o;}
function clean(p,eps=.03,closed=true){const o=[];for(const q of p)if(!o.length||hyp(q[0]-o[o.length-1][0],q[1]-o[o.length-1][1])>eps)o.push(q);if(closed)while(o.length>2&&hyp(o[0][0]-o[o.length-1][0],o[0][1]-o[o.length-1][1])<eps)o.pop();return o;}
const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1];}return a/2;};
const outline=p=>{let b=null,A=0;for(const it of p.items)if(it.k==='path'&&it.close){const q=clean(segPts(it.start,it.segs)),a=Math.abs(area(q));if(a>A){A=a;b=q;}}return b;};
const lines=p=>p.items.filter(i=>i.k==='path'&&!i.close).map(i=>segPts(i.start,i.segs));
const nm=p=>Array.isArray(p.name)?p.name[0]:p.name.it||String(p.name);
function union(...ps){const r=pc.union(...ps.map(p=>[p.map(q=>[q[0],q[1]])]));let b=null;for(const g of r){const q=clean(g[0]);if(!b||Math.abs(area(q))>Math.abs(area(b)))b=q;}return b;}
function clipX(p,x0){const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],ia=a[0]>=x0-1e-9,ib=b[0]>=x0-1e-9;if(ia)o.push(a);if(ia!==ib){const t=(x0-a[0])/(b[0]-a[0]);o.push([x0,a[1]+t*(b[1]-a[1])]);}}return clean(o);}
const len=p=>{let l=0;for(let i=1;i<p.length;i++)l+=hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l;};
function at(p,ts){const o=[];let i=1,l=0,d=hyp(p[1][0]-p[0][0],p[1][1]-p[0][1]);for(const t of ts){while(t>l+d+1e-9&&i<p.length-1){l+=d;i++;d=hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);}const u=d?clamp((t-l)/d,0,1):0;o.push([p[i-1][0]+u*(p[i][0]-p[i-1][0]),p[i-1][1]+u*(p[i][1]-p[i-1][1])]);}return o;}
const lin=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const rotTo=(p,i)=>p.slice(i).concat(p.slice(0,i));
const arg=(p,f,ok=()=>true)=>{let b=-1,v=-1e9;p.forEach((q,i)=>{if(ok(q,i)){const w=f(q);if(w>v){v=w;b=i;}}});return b;};
const sub=(p,i,j)=>i<=j?p.slice(i,j+1):p.slice(i).concat(p.slice(0,j+1));
// rientro dei margini: ogni bordo ha il suo valore, gli angoli si ricalcolano
function inset(E){const ks=Object.keys(E),n=ks.length,all=ks.flatMap(k=>E[k].p.slice(0,-1)),sg=Math.sign(area(all));
 const tan=(a,b)=>{const l=hyp(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l];},nr=t=>[-t[1]*sg,t[0]*sg];
 const C=ks.map((k,i)=>{const A=E[ks[(i+n-1)%n]],B=E[k],p=A.p,q=B.p,c=q[0];let n1=nr(tan(p[p.length-2],p[p.length-1])),n2=nr(tan(q[0],q[1]));const det=n1[0]*n2[1]-n1[1]*n2[0];
  if(Math.abs(det)<.25){const m=(A.a+B.a)/2;return[c[0]+n2[0]*m,c[1]+n2[1]*m];}
  const r1=n1[0]*c[0]+n1[1]*c[1]+A.a,r2=n2[0]*c[0]+n2[1]*c[1]+B.a;return[(r1*n2[1]-r2*n1[1])/det,(n1[0]*r2-n2[0]*r1)/det];});
 const o={};ks.forEach((k,i)=>{const {p,a}=E[k],c0=C[i],c1=C[(i+1)%n];const L=len(p),m=Math.max(4,Math.ceil(L/.5)),q=at(p,lin(0,L,m)),r=[c0];const t0=tan(q[0],q[1]),t1=tan(q[m-1],q[m]);
  for(let j=1;j<m;j++){const t=tan(q[j-1],q[j+1]),N=nr(t),v=[q[j][0]+N[0]*a,q[j][1]+N[1]*a];const d0=(v[0]-c0[0])*t0[0]+(v[1]-c0[1])*t0[1],d1=(c1[0]-v[0])*t1[0]+(c1[1]-v[1])*t1[1];if((d0>.2||j>m*.4)&&(d1>.2||j<m*.6))r.push(v);}
  r.push(c1);o[k]=clean(r,.01,false);});return o;}
// ===== pezzi =====
const turn=(p,i)=>{const n=p.length,a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n];let d=Math.atan2(c[1]-b[1],c[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0]);while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d*180/Math.PI;};
// mezzo busto normalizzato: centro x=0, fianco +x, y verso il basso -> bordi con nome
function bodyEdges(p,x0,raglan){
 p=clipX(p,x0);if(area(p)<0)p=p.slice().reverse(); // orario a schermo (y giù): centro alto -> collo -> spalla -> fianco
 const s=arg(p,q=>-q[1],q=>q[0]<x0+.02);p=rotTo(p,s);const n=p.length;
 const cb=arg(p,q=>q[1],q=>q[0]<x0+.02);
 const N=arg(p,q=>-q[1]-.02*q[0],(q,i)=>i>0&&i<cb);
 let T=raglan?N:arg(p,q=>q[0]-.6*q[1],(q,i)=>i>N&&i<cb);
 let U=-1;for(let i=T+1;i<cb;i++)if(p[i][1]>p[T][1]+9&&p[i][0]>p[T][0]-.5&&turn(p,i)>12){U=i;while(U+1<cb&&hyp(p[U+1][0]-p[i][0],p[U+1][1]-p[i][1])<2.5&&turn(p,U+1)>12)U++;break;}
 if(U<0)throw Error('ascella');
 let H=U+1;for(;H<cb;H++){const a=p[H],b=p[H+1];const l=hyp(b[0]-a[0],b[1]-a[1]);if(a[1]>p[U][1]+6&&(Math.abs(b[1]-a[1])/l<.75||(b[0]<a[0]&&a[1]>p[U][1]+28&&Math.abs(b[1]-a[1])/l<.97)))break;}
 const e={neck:sub(p,0,N)};if(!raglan)e.sh=sub(p,N,T);e.arm=sub(p,T,U);e.side=sub(p,U,H);e.hem=sub(p,H,cb);e.cen=p.slice(cb).concat([p[0]]);return e;}
function sleeveEdges(p,raglan){
 if(area(p)<0)p=p.slice().reverse();const Y0=Math.min(...p.map(q=>q[1])),Y1=Math.max(...p.map(q=>q[1])),lim=Y0+(Y1-Y0)*.75;
 const A=arg(p,q=>-q[0],q=>q[1]<lim),B=arg(p,q=>q[0],q=>q[1]<lim),HR=arg(p,q=>q[1]+.5*q[0]),HL=arg(p,q=>q[1]-.5*q[0]);
 const e={};if(raglan){const TL=arg(p,q=>-q[1]-.35*q[0]),TR=arg(p,q=>-q[1]+.35*q[0]);e.capL=sub(p,A,TL);e.top=sub(p,TL,TR);e.capR=sub(p,TR,B);}else e.cap=sub(p,A,B);
 e.sR=sub(p,B,HR);e.hem=sub(p,HR,HL);e.sL=sub(p,HL,A);return e;}
function halfSleeve(p,side){ // mezza manica raglan: sopra braccio su x=0, sottobraccio verso -x
 let a=p[arg(p,q=>-q[1]-.01*q[0]*side)];const w=Math.max(...p.map(q=>q[0]))-Math.min(...p.map(q=>q[0])),H=Math.max(...p.map(q=>q[1]))-Math.min(...p.map(q=>q[1]));
 if(w>H*1.3){const b=p[arg(p,q=>q[0]-.3*q[1])],t=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(t),s=Math.sin(t);p=p.map(q=>{const x=q[0]-a[0],y=q[1]-a[1];return[-(-x*s+y*c),x*c+y*s];});}else if(side<0)p=p.map(q=>[-q[0],q[1]]);
 if(area(p)<0)p=p.slice().reverse();const Y0=Math.min(...p.map(q=>q[1])),Y1=Math.max(...p.map(q=>q[1]));
 const A=arg(p,q=>-q[0],q=>q[1]<Y0+(Y1-Y0)*.75),TR=arg(p,q=>-q[1]+.9*q[0]),HR=arg(p,q=>q[1]+.5*q[0]),HL=arg(p,q=>q[1]-.5*q[0]),TL=arg(p,q=>-q[1]-.9*q[0],(q,i)=>q[1]<Y0+5);
 const e={cap:sub(p,A,TL)};if(TL!==TR)e.top=sub(p,TL,TR);e.over=sub(p,TR,HR);e.hem=sub(p,HR,HL);e.und=sub(p,HL,A);return e;}
function legEdges(p){ // fianco a sinistra, cavallo a destra
 if(area(p)<0)p=p.slice().reverse();const K=arg(p,q=>q[0]),WI=arg(p,q=>.5*q[0]-q[1]),WO=arg(p,q=>-.5*q[0]-q[1]),HI=arg(p,q=>q[1]+.5*q[0]),HO=arg(p,q=>q[1]-.5*q[0]);
 return{waist:sub(p,WO,WI),cr:sub(p,WI,K),ins:sub(p,K,HI),hem:sub(p,HI,HO),out:sub(p,HO,WO)};}
// triangolazione: bordo campionato + punti interni
function mesh(E,ts,h,dart){const tag={},pts=[],ks=Object.keys(E);
 for(const k of ks){const q=at(E[k],ts[k]);tag[k]=q.slice(0,-1).map((_,i)=>pts.length+i);for(let i=0;i<q.length-1;i++)pts.push(q[i]);}
 ks.forEach((k,i)=>tag[k].push(tag[ks[(i+1)%ks.length]][0]));
 let loop=pts.map((_,i)=>i);tag.dart=[];
 if(dart){const {top,w,hw,hh}=dart,hs=tag.hem,dec=pts[hs[0]][0]>pts[hs[hs.length-1]][0],hy=x=>{for(let i=1;i<hs.length;i++){const a=pts[hs[i-1]],b=pts[hs[i]];if((x-a[0])*(x-b[0])<=0)return a[1]+(b[1]-a[1])*(x-a[0])/((b[0]-a[0])||1);}return pts[hs[0]][1];};
  const leg=s=>{const x=top[0]+s*hh,l=[top,[top[0]+s*hw,w],[x,hy(x)]];return at(l,lin(0,len(l),Math.round(len(l)/h))).slice(1);};const A=leg(1),B=leg(-1),ti=pts.length;pts.push(top);const ia=A.map(q=>(pts.push(q),pts.length-1)),ib=B.map(q=>(pts.push(q),pts.length-1));ia.forEach((a,i)=>tag.dart.push([a,ib[i]]));
  const drop=new Set(hs.slice(1,-1).filter(i=>Math.abs(pts[i][0]-top[0])<hh+.35)),first=dec?ia:ib,sec=dec?ib:ia,o=[];let done=false;
  for(const i of loop){if(hs.includes(i)&&!done&&i!==hs[0]&&(dec?pts[i][0]<top[0]:pts[i][0]>top[0])){o.push(...first.slice().reverse(),ti,...sec);done=true;}if(!drop.has(i))o.push(i);}loop=o;tag.hem=tag.hem.filter(i=>!drop.has(i));}
 const poly=loop.map(i=>pts[i]),inside=(x,y)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
 const far=(x,y)=>{for(const q of poly){const dx=q[0]-x,dy=q[1]-y;if(dx*dx+dy*dy<.42*h*h)return false;}return true;};
 const xs=poly.map(q=>q[0]),ys=poly.map(q=>q[1]),X1=Math.max(...xs),Y1=Math.max(...ys);let row=0,sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647-.5;
 for(let y=Math.min(...ys)+h*.5;y<Y1;y+=h*.866,row++)for(let x=Math.min(...xs)+(row%2?h*.5:0);x<X1;x+=h){const a=x+rnd()*h*.25,b=y+rnd()*h*.25;if(inside(a,b)&&far(a,b))pts.push([a,b]);}
 const used=new Set(loop);for(let i=poly.length?Math.max(...loop)+1:0;i<pts.length;i++)used.add(i);
 const ids=[...used],D=Delaunator.from(ids.map(i=>pts[i])),T=[];for(let i=0;i<D.triangles.length;i+=3){const t=[0,1,2].map(k=>ids[D.triangles[i+k]]),[a,b,c]=t.map(k=>pts[k]);if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))>.02*h*h&&inside((a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3))T.push(t);}
 return{pts,T,tag};}
// ===== manichino su misura =====
const b64=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer);};
export function makeBody(m){const p=b64(BODY.p,Int16Array),T=b64(BODY.t,Uint16Array),w=b64(BODY.w,Uint8Array),n=p.length/3,X=new Float64Array(n*3);
 const waist=m.waist||Math.min(m.tw-4,m.chest),sC=m.chest/99.9,sW=waist/85.9,sH=m.seat/98.5,sN=m.neck/39.5,sL=Math.sqrt(sH);
 const K=[[0,sL],[45,sL],[78,sH],[92,sH],[103.5,m.tw/88.6],[108.5,sW],[111,sW],[125,sC],[140,Math.sqrt(sC*m.hb/20)],[147,sN],[156,sN]];
 const S=z=>{if(z<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(z<=K[i][0]){const t=sm((z-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[i-1][1]*(1-t)+K[i][1]*t;}return sN;};
 const kT=clamp(m.bnw/44.2,.8,1.25),kL=clamp(m.inside/80,.75,1.25),zW=106*1,Zc=79;
 const Z=z=>{const c=Zc*kL;if(z<Zc)return z*kL;const w0=c+(zW-Zc)*clamp(m.rise/28.1,.85,1.2);return z<zW?c+(z-Zc)/(zW-Zc)*(w0-c):w0+(z-zW)*kT;};
 const ank=[0,0,0];for(let i=0;i<n;i++){const z=p[i*3+2]/100;if(z>14&&z<18){ank[0]+=Math.abs(p[i*3]/100);ank[1]+=p[i*3+1]/100;ank[2]++;}}ank[0]/=ank[2];ank[1]/=ank[2];
 const J=17.3,sJ=S(141);
 for(let i=0;i<n;i++){let x=p[i*3]/100,y=p[i*3+1]/100,z=p[i*3+2]/100;const a=w[i]/255;if(z<16&&!a){const sx=Math.sign(x),dx=Math.abs(x)-ank[0],dy=y-ank[1],l=hyp(dx,dy),mx=4.6;if(l>mx){x=sx*(ank[0]+dx*mx/l);y=ank[1]+dy*mx/l;}}if(z<76&&!a)x-=Math.sign(x)*Math.min((76-z)*.075,Math.abs(x)*.5);
  const s=S(z),c=z>95?-3.2:-1.8,tx=x*s,ty=c+(y-c)*s,tz=Z(z);const sg=Math.sign(x),ax=sg*(J*sJ+(Math.abs(x)-J)*1.0),ay=-1.5+(y+1.5)*Math.sqrt(sC),az=Z(141)+(z-141)*(m.sleeve||65)/65;
  X[i*3]=tx*(1-a)+ax*a;X[i*3+1]=ty*(1-a)+ay*a;X[i*3+2]=tz*(1-a)+az*a;}
 return{X,T,z:{nape:Z(149),waist:Z(107.5),crotch:Z(79.5),chest:Z(126)},sh:[J*sJ+1.6,-1.5,Z(142.5)],half:16*S(125),waist};}
function nrm(X,T,N){N=N||new Float64Array(X.length);N.fill(0);for(let i=0;i<T.length;i+=3){const a=T[i]*3,b=T[i+1]*3,c=T[i+2]*3,ux=X[b]-X[a],uy=X[b+1]-X[a+1],uz=X[b+2]-X[a+2],vx=X[c]-X[a],vy=X[c+1]-X[a+1],vz=X[c+2]-X[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){N[k]+=x;N[k+1]+=y;N[k+2]+=z;}}for(let i=0;i<N.length;i+=3){const l=hyp(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l;}return N;}
// distanza dal corpo su griglia
function field(B){const h=1.25,{X,T}=B;let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<X.length;i++){mn[i%3]=Math.min(mn[i%3],X[i]);mx[i%3]=Math.max(mx[i%3],X[i]);}mn=mn.map(v=>v-9);mx=mx.map(v=>v+9);
 const d=mn.map((v,i)=>Math.ceil((mx[i]-v)/h)+1),[a,b,c]=d,N=nrm(X,T);let sgn=0;for(let i=0;i<X.length;i+=3)sgn+=N[i+1]*(X[i+1]+3);if(sgn<0)for(let i=0;i<N.length;i++)N[i]=-N[i];
 const near=new Int32Array(a*b*c).fill(-1),dd=new Float32Array(a*b*c).fill(1e9),q=[];const P=[],Q=[];
 const addp=(x,y,z,u,v,w)=>{P.push(x,y,z);Q.push(u,v,w);};for(let i=0;i<X.length;i+=3)addp(X[i],X[i+1],X[i+2],N[i],N[i+1],N[i+2]);
 for(let i=0;i<T.length;i+=3){const A=T[i]*3,Bb=T[i+1]*3,Cc=T[i+2]*3,v=k=>(X[A+k]+X[Bb+k]+X[Cc+k])/3,u=k=>(N[A+k]+N[Bb+k]+N[Cc+k])/3;const l=hyp(u(0),u(1),u(2))||1;addp(v(0),v(1),v(2),u(0)/l,u(1)/l,u(2)/l);}
 const pos=(g,i)=>{const z=Math.floor(g/(a*b)),y=Math.floor((g-z*a*b)/a),x=g-z*a*b-y*a;return hyp(mn[0]+x*h-P[i],mn[1]+y*h-P[i+1],mn[2]+z*h-P[i+2]);};
 for(let i=0;i<P.length;i+=3){const g=Math.round((P[i]-mn[0])/h)+a*(Math.round((P[i+1]-mn[1])/h)+b*Math.round((P[i+2]-mn[2])/h)),e=pos(g,i);if(e<dd[g]){if(near[g]<0)q.push(g);dd[g]=e;near[g]=i;}}
 const off=[];for(let z=-1;z<2;z++)for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)if(x||y||z)off.push([x,y,z]);
 for(let k=0;k<q.length;k++){const g=q[k],z=Math.floor(g/(a*b)),y=Math.floor((g-z*a*b)/a),x=g-z*a*b-y*a;for(const o of off){const X_=x+o[0],Y=y+o[1],Zz=z+o[2];if(X_<0||Y<0||Zz<0||X_>=a||Y>=b||Zz>=c)continue;const gg=X_+a*(Y+b*Zz),e=pos(gg,near[g]);if(e<dd[gg]-1e-4){const f=near[gg]<0;dd[gg]=e;near[gg]=near[g];if(f||q.length<4e6)q.push(gg);}}}
 const sd=new Float32Array(a*b*c);for(let g=0;g<sd.length;g++){const i=near[g],z=Math.floor(g/(a*b)),y=Math.floor((g-z*a*b)/a),x=g-z*a*b-y*a,s=(mn[0]+x*h-P[i])*Q[i]+(mn[1]+y*h-P[i+1])*Q[i+1]+(mn[2]+z*h-P[i+2])*Q[i+2];sd[g]=dd[g]<2.2?s:Math.sign(s)*dd[g];}
 const ab=a*b;return(x,y,z,o)=>{const u=clamp((x-mn[0])/h,0,a-1.01),v=clamp((y-mn[1])/h,0,b-1.01),w=clamp((z-mn[2])/h,0,c-1.01),i=u|0,j=v|0,k=w|0,fx=u-i,fy=v-j,fz=w-k,g=i+a*j+ab*k;
  const A=sd[g],B_=sd[g+1],C=sd[g+a],D=sd[g+a+1],E=sd[g+ab],F=sd[g+ab+1],G=sd[g+ab+a],H=sd[g+ab+a+1];
  const c00=A+(B_-A)*fx,c10=C+(D-C)*fx,c01=E+(F-E)*fx,c11=G+(H-G)*fx,c0=c00+(c10-c00)*fy,c1=c01+(c11-c01)*fy;
  o[1]=((B_-A)*(1-fy)+(D-C)*fy)*(1-fz)+((F-E)*(1-fy)+(H-G)*fy)*fz;o[2]=(c10-c00)*(1-fz)+(c11-c01)*fz;o[3]=c1-c0;const l=hyp(o[1],o[2],o[3])||1;o[1]/=l;o[2]/=l;o[3]/=l;o[0]=c0+(c1-c0)*fz;};}
// ===== regole di montaggio =====
const TOP='tee sweat shirt jacket ntop polo shirtK cjacket cjacket2 coat coat2 shirtC shirtT fshirt wshirt wkj wk1 wk2 sback slow sext spad fopen zip flatc fly waistcoat pyjama'.split(' ');
const LEG='trouser1 trouser2 ptrack pwork pnight prain boxer jeans trouserC'.split(' ');
const RAG='srag srage skrag rhood rcoll'.split(' ');
const SHIRT='shirt shirtC shirtT shirtK fshirt wshirt pyjama'.split(' ');
export const isShirt=g=>SHIRT.includes(g);
export const supported=g=>TOP.includes(g)||LEG.includes(g)||RAG.includes(g);
const edgeLine=(p,bottom)=>{const o=outline(p),xs=o.map(q=>q[0]),ys=o.map(q=>q[1]),W=Math.max(...xs)-Math.min(...xs),Y=bottom?Math.max(...ys):Math.min(...ys);let best=0;for(const l of lines(p)){const a=l[0],b=l[l.length-1];if(Math.abs(b[0]-a[0])<W*.28||Math.abs(b[1]-a[1])>6)continue;const d=bottom?Y-Math.max(a[1],b[1]):Math.min(a[1],b[1])-Y;if(d>1&&d<9&&(!best||d<best))best=d;}return best;};
function spec(g,draft,fields,m,opt={}){const P=draft.pieces,f=r=>P.find(p=>r.test(nm(p))),out={kind:LEG.includes(g)?'leg':RAG.includes(g)?'raglan':'top',left:[],add:[],pk:[],btns:[]};const add=k=>{if(!out.add.includes(k))out.add.push(k);};
 const hem=fields.includes('hem')?+m.hem||0:0,used=new Set(),O=p=>{used.add(p);return outline(p);};
 if(out.kind==='leg'){const one=f(/^Gamba/);let F_,B_;
  if(one){const p=O(one);F_=clipX(p,0);B_=clipX(p.map(q=>[-q[0],q[1]]),0);}else{F_=O(f(/^Davanti/));B_=O(f(/^Dietro/));}
  const src=one||f(/^Davanti/),cin=f(/^Cinturino/),wa=fields.includes('casing')?+m.casing||0:cin?1:edgeLine(src,false)||1,lh=hem||edgeLine(src,true);out.hh=lh||2;out.wa=wa;if(cin){used.add(cin);const q=outline(cin),H=Math.max(...q.map(v=>v[1]))-Math.min(...q.map(v=>v[1]));out.W={h:H/2-1};}const mk=(p)=>{const e=legEdges(p);return inset({waist:{p:e.waist,a:wa},cr:{p:e.cr,a:1},ins:{p:e.ins,a:1},hem:{p:e.hem,a:lh},out:{p:e.out,a:one?0:1}});};
  out.F=mk(F_);out.B=mk(B_);{const t=f(/^Taschino/);if(t){used.add(t);if(g==='boxer')out.pk.push({p:['FL'],abs:true,cx:10.5,cy:8,w:12,h:12});else out.pk.push({p:['BR'],rel:'back',w:12,h:13});}if(f(/^Sacco tasca/))out.side=true;if(g==='jeans'||g==='trouserC'){out.side=true;add('pockets');}if(out.W&&g!=='pwork'){out.fly=true;add('fly');}else if(out.W)out.fly=true;}out.elastic=!cin&&wa>1.5;out.left=P.filter(p=>!used.has(p)&&!/Sacco|patta/.test(nm(p))).map(nm);return out;}
 const rag=out.kind==='raglan',w=g==='waistcoat';let B,F,corpo=f(/^Corpo/),opening=false,ov=0;
 if(corpo){B=O(corpo);const nk=lines(corpo).find(l=>l.length>3&&l[l.length-1][0]<.01&&l[0][1]<=Math.min(...B.map(q=>q[1]))+.3);F=B;if(nk){const lo=nk[nk.length-1],r=clipX(B,0);let q=area(r)<0?r.slice().reverse():r;q=rotTo(q,arg(q,v=>-v[1],v=>v[0]<.02));const N=arg(q,v=>-v[1]-.02*v[0]);F=nk.slice().reverse().concat(q.slice(N+1).filter(v=>!(v[0]<.02&&v[1]<lo[1])));}}
 else{const cb=f(/^Carré( dietro| \(sprone\))/),bb=f(/^Dietro/),cf=f(/^Carré davanti/),ff=f(/^Davanti/);const join=(y,b)=>{const a=clipX(O(y),0),c=O(b);out.yB=Math.max(...a.map(q=>q[1]));const d=Math.max(...a.map(q=>q[1]))-c[arg(c,q=>q[0]*.3-q[1],q=>q[1]<Math.min(...c.map(v=>v[1]))+4)][1];return union(a,c.map(q=>[q[0],q[1]+d-.05]));};
  B=cb?join(cb,bb):O(bb);
  let Fo=O(ff),fl=lines(ff),yo=cf?O(cf):null;const mn=Math.min(...Fo.map(q=>q[0])),mx=Math.max(...Fo.map(q=>q[0])),H=Math.max(...Fo.map(q=>q[1]))-Math.min(...Fo.map(q=>q[1]));
  const vert=fl.filter(l=>Math.abs(l[0][0]-l[l.length-1][0])<.15&&Math.abs(l[0][1]-l[l.length-1][1])>H*.45).map(l=>l[0][0]);
  let CF=0,mir=false;if(mn>5){mir=true;const c=vert.filter(x=>x>mn+(mx-mn)*.6).sort((a,b)=>a-b);CF=w?mx-2.5:c.length?c[0]:mx;ov=w?1.5:mx-CF>.8?Math.min(1.8,mx-CF):0;}
  else ov=mn<-.8?Math.min(1.8,-mn):0;
  const t=p=>mir?p.map(q=>[CF-q[0],q[1]]):p;F=t(Fo);if(yo){yo=t(yo);out.yF=Math.max(...yo.map(q=>q[1]));const d=Math.max(...yo.map(q=>q[1]))-Math.min(...F.map(q=>q[1]));F=union(yo,F.map(q=>[q[0],q[1]+d-.05]));}
  opening=g!=='polo'&&!/ in piega/.test((ff.items.filter(i=>i.k==='text').map(i=>i.str)).join('|'));}
 if(g==='shirt'||g==='jacket'){opening=true;out.added=true;if(g==='shirt'){ov=1.8;const q=clipX(F,0),c=q.filter(v=>v[0]<.02).map(v=>v[1]),a=Math.min(...c),b=Math.max(...c);F=union(q,[[-1.8,a],[.05,a],[.05,b],[-1.8,b]]);}}
 const band=(p)=>{const q=outline(p),W=Math.max(...q.map(v=>v[0]))-Math.min(...q.map(v=>v[0])),Y=q.map(v=>v[1]),y0=Math.min(...Y),H=Math.max(...Y)-y0,f=lines(p).some(l=>l.length===2&&Math.abs(l[0][1]-l[1][1])<.01&&Math.abs(l[0][1]-y0-H/2)<.05&&Math.abs(l[1][0]-l[0][0])>W*.9);return{W,H:f?H/2-1:H-2};};
 {const cu=f(/^Pols(ino|ini|i)\b(?! \(sag)/);if(cu&&!/spacco/.test(nm(cu))){const k=band(cu),rib=/costine/.test(nm(cu));used.add(cu);out.K={w:k.W-2-(rib?0:2),h:k.H,rib};}
 const so=f(/^Solino/),ve=f(/^Vela/),co=f(/^Colletto$/),cr=f(/^Collo a costine/),cd=f(/^Collo dritto/);
 if(so&&ve){out.C={stand:band(so).H,fall:band(ve).H,pt:2.4};used.add(so);used.add(ve);}else if(co){const k=band(co).H;out.C={stand:k*.4,fall:k*.6,pt:1.8};used.add(co);}else if(cr){const k=band(cr).H;out.C={stand:k*.42,fall:k*.58,pt:.6};used.add(cr);}else if(cd){out.C={stand:band(cd).H,fall:0,pt:0};used.add(cd);}else if(g==='flatc'&&f(/^Coll/)){const q=outline(f(/^Coll/)),c=q.filter(v=>v[0]<.05).map(v=>v[1]);used.add(f(/^Coll/));out.C={stand:.7,fall:Math.max(3,Math.max(...c)-Math.min(...c)-2),pt:.3};}
 else if(g==='tee'||g==='sweat'||g==='ntop'){const k=f(/^Bordo collo/);if(k){used.add(k);out.C={stand:band(k).H,fall:0,pt:0,rib:true};}else{out.C={stand:2,fall:0,pt:0,rib:true};add('rib');}}
 else if(g==='rhood'){used.add(f(/^Cappuccio/));const q=outline(f(/^Cappuccio/)),v=k=>Math.max(...q.map(z=>z[k]))-Math.min(...q.map(z=>z[k]));out.hood={d:v(0)-1,h:v(1)-1};}
 else if(!w){add('collar');out.C=g==='shirt'||['sback','slow','sext','spad','fopen','fly'].includes(g)?{stand:3,fall:4.5,pt:2.4}:/^coat/.test(g)?{stand:3,fall:6,pt:2.6}:{stand:4.5,fall:0,pt:0};}
 if(!out.K&&g!=='tee'&&g!=='ntop'&&(g==='shirt'||g==='shirtK'||g==='sweat')&&opt.slvL!=='short'){const rib=g==='sweat';out.K={w:(m.wrist||17.8)+(rib?4:6.5),h:6,rib,cut:6};add('cuffs');}
 const hb=f(/^Fascia a costine/);if(hb){used.add(hb);out.Hb={h:band(hb).H,w:band(hb).W-2};}else if(g==='sweat'){out.Hb={h:6,k:.84,cut:6};add('band');}}
 if(g==='coat'||g==='coat2'){ov=2.5;out.nb=4;add('front');const q=clipX(F,0),c=q.filter(v=>v[0]<.02).map(v=>v[1]),a=Math.min(...c),b=Math.max(...c);F=union(q,[[-2.5,a],[.05,a],[.05,b],[-2.5,b]]);}
 if(g==='rhood'||g==='rcoll')opening=true;
 if(g==='shirt'||g==='jacket')add('front');
 if(g==='polo'){const cl=p=>{const Y=Math.max(...p.map(q=>q[1])),x=Math.max(...p.filter(q=>q[1]<Y-22).map(q=>q[0]));return clipX(p.map(q=>[-q[0],q[1]]),-x).map(q=>[-q[0],q[1]]);};B=cl(B);F=cl(F);}
 const neckA=w||rag?1:(g==='tee'||g==='sweat')?out.C.stand:0,bE=bodyEdges(B,0,rag),fE=bodyEdges(F,-ov,rag);
 const ins=(e,cen)=>{const o={neck:{p:e.neck,a:neckA}};if(e.sh)o.sh={p:e.sh,a:1};o.arm={p:e.arm,a:1};o.side={p:e.side,a:1};o.hem={p:e.hem,a:w?1:hem+(out.Hb&&out.Hb.cut||0)};o.cen={p:e.cen,a:cen};return inset(o);};
 if(w){ // gilet: centro dietro e davanti sagomati
  const shp=(p,left)=>{if(area(p)<0)p=p.slice().reverse();const C=arg(p,q=>-q[0]*1-q[1],()=>true);return p;};
  const bp=area(B)<0?B.slice().reverse():B,fp=area(F)<0?F.slice().reverse():F;
  const e=(p,c0,b0)=>{let q=rotTo(p,c0(p));const cb=b0(q),N=arg(q,v=>-v[1]-.02*v[0],(v,i)=>i<cb),T=arg(q,v=>v[0]-.6*v[1],(v,i)=>i>N&&i<cb);let U=-1;for(let i=T+1;i<cb;i++)if(q[i][1]>q[T][1]+9&&turn(q,i)>12){U=i;break;}let H=arg(q,v=>v[1]+v[0]*3,(v,i)=>i>U&&i<cb&&v[1]>q[U][1]+15);return{q,cb,N,T,U,H};};
  const a=e(bp,p=>arg(p,v=>-v[0]-v[1]*1.0),q=>arg(q,v=>v[1]*2-v[0]));bE.neck=sub(a.q,0,a.N);bE.sh=sub(a.q,a.N,a.T);bE.arm=sub(a.q,a.T,a.U);bE.side=sub(a.q,a.U,a.H);bE.hem=sub(a.q,a.H,a.cb);bE.cen=a.q.slice(a.cb).concat([a.q[0]]);
  const b=e(fp,p=>arg(p,v=>-v[1]),q=>arg(q,v=>v[1]));const c=b.q.slice(b.cb).concat([b.q[0]]),k=c.findIndex((v,i)=>i>0&&Math.abs(v[0]+2.5)<.05),k2=c.length-1-c.slice().reverse().findIndex(v=>Math.abs(v[0]+2.5)<.05);
  const o={};o.sh={p:sub(b.q,0,b.T),a:1};o.arm={p:sub(b.q,b.T,b.U),a:1};o.side={p:sub(b.q,b.U,b.H),a:1};o.hem={p:sub(b.q,b.H,b.cb),a:1};o.tip={p:c.slice(0,k+1),a:1};o.cen={p:c.slice(k,k2+1),a:1};o.neck={p:c.slice(k2),a:1};
  out.B=ins(bE,1);out.F=inset(o);const D=(p,mr)=>{const L=lines(p).map(l=>l.map(q=>mr?[CFw-q[0],q[1]]:q)),s=L.filter(l=>l.length===2&&L.filter(k=>hyp(k[0][0]-l[0][0],k[0][1]-l[0][1])<.01).length===2&&Math.abs(l[1][0]-l[0][0])<2&&l[1][1]>l[0][1]+5);if(s.length<2)return null;const t=s[0][0],w_=s[0][1][1],hw=Math.abs(s[0][1][0]-t[0]),e2=L.find(l=>l.length===2&&hyp(l[0][0]-s[0][1][0],l[0][1]-s[0][1][1])<.01);return{top:t,w:w_,hw,hh:Math.max(.03,e2?Math.abs(e2[1][0]-t[0]):.03)};};
  const CFw=Math.max(...outline(f(/^Davanti/)).map(q=>q[0]))-2.5;out.dB=D(f(/^Dietro/),false);out.dF=D(f(/^Davanti/),true);out.ov=1.5;out.opening=true;out.btn=[4.2,8.4,12.6,16.8,21].map(v=>m.scye+4+v);out.left=[];return out;}
 out.B=ins(bE,0);out.F=ins(fE,0);out.ov=opening?ov:0;out.opening=opening;if(opening&&ov>.8){const c=out.F.cen,y0=Math.min(c[0][1],c[c.length-1][1]),y1=Math.max(c[0][1],c[c.length-1][1]),n=out.nb||Math.max(4,Math.round((y1-y0-8)/10));out.btn=lin(y0+(out.nb?3:1.5),y1-(out.nb?38:12),n-1);if(g==='fly'){out.hidden=true;}}
 out.zip=opening&&!ov;if(out.zip&&g!=='zip'&&!/^r/.test(g))add('zip');out.hh=hem||2.5;
 const full=(p)=>{const q=clipX(p,0);return q.map(v=>[-v[0],v[1]]).reverse().concat(q);};
 if(rag){const mk=(r,sd)=>{const e=halfSleeve(O(f(r)),sd),o={};for(const k in e)o[k]={p:e[k],a:k==='hem'?hem:1};return inset(o);};out.H=[mk(/^Manica raglan dietro/,1),mk(/^Manica raglan davanti/,-1)];}
 else{const s1=f(/^Manica dietro/),s2=f(/^Manica davanti/),s=f(/^Manica/);let p=null;if(s1&&s2){const half=(q,left)=>{if(area(q)<0)q=q.slice().reverse();const Y0=Math.min(...q.map(v=>v[1])),Y1=Math.max(...q.map(v=>v[1])),l=Y0+(Y1-Y0)*.6,A=arg(q,v=>-v[0]-(left?0:.6)*v[1],v=>v[1]<l),B_=arg(q,v=>v[0]-(left?1.5:0)*v[1],v=>v[1]<l),HR=arg(q,v=>v[1]+.5*v[0]),HL=arg(q,v=>v[1]-.5*v[0]);return inset({cap:{p:sub(q,A,B_),a:1},R:{p:sub(q,B_,HR),a:1},hem:{p:sub(q,HR,HL),a:hem||1},L:{p:sub(q,HL,A),a:1}});};out.D=[half(O(s1),true),half(O(s2),false)];}else if(s){p=O(s);if(Math.min(...p.map(q=>q[0]))>-.05&&Math.abs(p.reduce((a,q)=>q[1]<a[1]?q:a)[0])<.5)p=full(p);}
  if(p){const e=sleeveEdges(p);out.S=inset({cap:{p:e.cap,a:1},sR:{p:e.sR,a:1},hem:{p:e.hem,a:(hem||1)+(out.K&&out.K.cut||0)},sL:{p:e.sL,a:1}});}}
 {const U=out.F.side[0],waistY=U[1]+(m.bnw-m.scye),hp=(p,cx,cy,two,w,h,flap)=>out.pk.push({p:two?['FL','FR']:['FL'],cx,cy,w,h,flap});
 const dim=p=>{const q=outline(p),v=k=>Math.max(...q.map(z=>z[k]))-Math.min(...q.map(z=>z[k]));used.add(p);return[v(0)-2,v(1)-4];},tc=f(/^Taschino/),ts=f(/^Tasca( \(|$)/),al=f(/^Aletta/);if(al)used.add(al);
 if(tc){const[a,b]=dim(tc);hp(tc,U[0]*.52,U[1]-3,false,a,b);}
 if(ts){let[a,b]=dim(ts);if(/piega/.test(nm(ts)))a-=8;if(g==='fshirt')hp(ts,U[0]*.52,U[1]-3,true,a,b,al?4:0);else hp(ts,U[0]*.55,Math.min(waistY+5,out.F.hem[0][1]-b-3),true,a,b,al?4:0);}
 if(g==='rhood'||g==='rcoll'){const t=f(/^Tasca davanti/);used.add(t);out.pl=lines(f(/^Davanti/)).filter(l=>l.length===2&&!(Math.abs(l[0][0]-l[1][0])<.1&&l[0][0]<2.5));}}
 const inner=/Paramontura|Patta|Listino|Spallina imb|Davanti destro|Abbottonatura|Sacco/;
 out.left=P.filter(p=>!used.has(p)&&!inner.test(nm(p))).map(nm);return out;}
// ===== assemblaggio =====
export function assemble(g,draft,fields,m,opt={},h=1.5){const S=spec(g,draft,fields,m,opt),B=makeBody(m),nn=l=>Math.max(2,Math.round(l/h)),L=E=>{const o={};for(const k in E)o[k]=len(E[k]);return o;};
 const X=[],uv=[],pan=[],T=[],sew=[],hold=[],parts=[];const put=(name,M,sd,pos,axis)=>{const o=X.length/3;M.pts.forEach(q=>{const v=pos(q);X.push(v[0]*sd,v[1],v[2]);uv.push(q[0]*sd,-q[1]);pan.push(parts.length);});for(const t of M.T)T.push(t[0]+o,t[1]+o,t[2]+o);parts.push({name,o,n:M.pts.length,sd,M,axis});return o;};
 const pair=(a,b)=>{const n=Math.min(a.length,b.length);for(let i=0;i<n;i++)if(a[i]!==b[i])sew.push([a[i],b[i]]);};const mv=(l,o)=>l.map(i=>i+o);const rv=l=>l.slice().reverse();
 const ext=(n,l,L2)=>{const a=lin(0,l,n);if(L2>l+.3)a.push(...lin(l,L2,Math.max(1,Math.round((L2-l)/h))).slice(1));return a;};
 const info={};let A_fold=[];S.det=[];
 const strip=(name,R,w,bh,dir,sd,axis,tap=0)=>{const n=R.length-1,Ri=R.map(i=>[X[i*3]*sd,X[i*3+1],X[i*3+2]]),E={top:[[0,0],[w,0]],r:[[w,0],[w,bh]],bot:[[w,bh],[0,bh]],l:[[0,bh],[0,0]]},M=mesh(E,{top:lin(0,w,n),r:lin(0,bh,nn(bh)),bot:lin(0,w,nn(w)),l:lin(0,bh,nn(bh))},h);
  const o=put(name,M,sd,p=>{const t=clamp(p[0]/w*n,0,n-1e-6),i=Math.floor(t),u=t-i,a=Ri[i],b_=Ri[i+1];return[0,1,2].map(k=>a[k]+(b_[k]-a[k])*u+dir[k]*p[1]);},axis);pair(mv(M.tag.top,o),R);pair(mv(M.tag.r,o),mv(rv(M.tag.l),o));A_fold.push(...mv(M.tag.r,o),...mv(M.tag.l,o));return o;};
 const uniq=l=>l.filter((v,i)=>!i||v!==l[i-1]);
 const hemLine=(ps_,E,hh)=>{const L_=len(E),q=at(E,lin(.1,L_-.1,Math.max(6,Math.round(L_/1.5)))).map(v=>[v[0],v[1]-hh]);for(const p of ps_)S.det.push({p,pts:q});};
 const stp=(ps_,pts)=>{for(const p of ps_)S.det.push({p,pts});};
 if(S.kind==='leg'){const lF=L(S.F),lB=L(S.B),tf={},tb={};for(const k of['waist','hem']){tf[k]=lin(0,lF[k],nn(lF[k]));tb[k]=lin(0,lB[k],nn(lB[k]));}
  for(const k of['cr','ins','out']){const n=k==='cr'?null:nn(Math.max(lF[k],lB[k]));tf[k]=lin(0,lF[k],n||nn(lF[k]));tb[k]=lin(0,lB[k],n||nn(lB[k]));}
  const MF=mesh(S.F,tf,h),MB=mesh(S.B,tb,h);const kF=S.F.ins[0],kB=S.B.ins[0],bz=B.z.crotch-1.5,yF=Math.max(...S.F.hem.map(q=>q[1])),girthW=2*(lF.waist+lB.waist);
  const row=(E,y)=>{const cut=(p)=>{let r=null;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if((a[1]-y)*(b[1]-y)<=0&&Math.abs(a[1]-b[1])>1e-6){const t=(y-a[1])/(b[1]-a[1]);r=a[0]+t*(b[0]-a[0]);}}return r;};const near=(p)=>p.reduce((a,q)=>Math.abs(q[1]-y)<Math.abs(a[1]-y)?q:a)[0];const o=cut(E.out)??near(E.out),i=cut(E.cr)??cut(E.ins)??near(E.cr.concat(E.ins));return[o,i];};
  const pos=(E,K,bk)=>q=>{const [o,i]=row(E,q[1]),t=clamp((q[0]-o)/((i-o)||1),0,1),z=bz+(K[1]-q[1]);const c=clamp((z-bz)/14,0,1),th=t*Math.PI/2,s=bk?1:-1,sc=Math.max(1,m.seat/100);const tor=[20.5*sc*Math.cos(th),-2+(bk?14.5:13)*sc*Math.sin(th)*s];const lx=(9.3+Math.max(0,(bz-z)*.012))*sc,rx=Math.max(7,11.2*sc-Math.max(0,bz-z)*.05),ph=t*Math.PI;const leg=[lx+rx*Math.cos(ph),-1+rx*1.05*Math.sin(ph)*s];const w=sm(c);return[leg[0]*(1-w)+tor[0]*w,leg[1]*(1-w)+tor[1]*w,z];};
  for(const sd of[1,-1]){const f=put(sd>0?'FL':'FR',MF,sd,pos(S.F,kF,false)),b=put(sd>0?'BL':'BR',MB,sd,pos(S.B,kB,true));pair(mv(MF.tag.ins,f),mv(MB.tag.ins,b));pair(mv(MF.tag.out,f),mv(MB.tag.out,b));hold.push(...mv(MF.tag.waist,f),...mv(MB.tag.waist,b));}
  pair(mv(MF.tag.cr,parts[0].o),mv(MF.tag.cr,parts[2].o));pair(mv(MB.tag.cr,parts[1].o),mv(MB.tag.cr,parts[3].o));
  const wr=uniq([...rv(mv(MF.tag.waist,parts[0].o)),...mv(MB.tag.waist,parts[1].o),...rv(mv(MB.tag.waist,parts[3].o)),...mv(MF.tag.waist,parts[2].o)]);
  {let z=wr.map(i=>X[i*3+2]);const c=z.length;for(let k=0;k<60;k++)z=z.map((v,i)=>v*.5+(z[(i+c-1)%c]+z[(i+1)%c])*.25);const zm=new Map();wr.forEach((i,k)=>{X[i*3+2]=z[k];zm.set(k,z[k]);});const all=[...mv(MF.tag.waist,parts[0].o),...mv(MB.tag.waist,parts[1].o),...mv(MF.tag.waist,parts[2].o),...mv(MB.tag.waist,parts[3].o)];for(const i of all)if(!wr.includes(i)){let b=0,d=1e9;wr.forEach((j,k)=>{const e=hyp(X[i*3]-X[j*3],X[i*3+1]-X[j*3+1]);if(e<d){d=e;b=k;}});X[i*3+2]=z[b];}}
  hemLine(['FL','FR'],S.F.hem,S.hh);hemLine(['BL','BR'],S.B.hem,S.hh);
  {const WF=S.F.waist,WB=S.B.waist,wi=WF[WF.length-1],wo=WF[0],bi=WB[WB.length-1],bo=WB[0];
   if(S.elastic){S.gather={k:clamp((m.tw-2)/girthW,.5,1),y:S.wa,len:11};for(const d of[S.wa-.15,S.wa*.5])for(const [q_,W_,E_] of[['F',WF,S.F],['B',WB,S.B]]){const a=W_[0],b=W_[W_.length-1];stp([q_+'L',q_+'R'],lin(0,1,24).map(t=>{const y=a[1]+(b[1]-a[1])*t+d,r=row(E_,y);return[r[0]+.06+(r[1]-r[0]-.12)*t,y];}));}}
   if(S.W){const w=Math.min(girthW,m.tw-.5);S.tap={name:'WB',h:S.W.h,k:.05};{const o=strip('WB',wr,w,S.W.h,[0,0,1],1,0);hold.push(...mv(parts[parts.length-1].M.tag.bot,o));}S.gather={k:w/girthW,y:0,len:9};S.btns.push(['WB',[.01+w-1.2,S.W.h/2]]);for(const k of[.09,.25,.42,.58,.75,.91])for(const d of[-.55,.55])S.det.push({p:'WB',pts:lin(.15,S.W.h-.15,4).map(y=>[w*k+d,y])});S.det.push({p:'WB',pts:lin(.1,w-.1,70).map(x=>[x,S.W.h-.35])});}
   if(S.fly){const c=[];for(let i=0;i<=14;i++){const t=i/14,y=t*16;c.push([wi[0]-3.6*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(t-.6)/.4),2))),wi[1]+.2+y]);}const xin=y=>{const r=S.F.cr.reduce((a,q)=>Math.abs(q[1]-y)<Math.abs(a[1]-y)?q:a);return r[0];};stp(['FL'],c.map(q=>[Math.min(q[0],xin(q[1])-.05)+(q[1]>wi[1]+10?0:0),q[1]]));}
   if(S.side){if(g==='jeans'){stp(['FL','FR'],lin(0,1,12).map(t=>{const a=t*Math.PI/2;return[wo[0]+.15+10.5*Math.cos(a),wo[1]+.2+7.5*Math.sin(a)];}));const yk=x=>bo[1]+6+(bi[1]-bo[1]+1.5)*(x-bo[0])/(bi[0]-bo[0]);stp(['BL','BR'],lin(bo[0]+.1,bi[0]+1.5,16).map(x=>[x,yk(x)+1]));const cx=(bo[0]+bi[0])/2+.5,y0=yk(cx)+3.2;S.pk.push({p:['BL','BR'],abs:true,cx,cy:y0,w:14,h:14});}
    else{stp(['FL','FR'],lin(0,1,10).map(t=>[wo[0]+4.5*(1-t)+.12,wo[1]+(S.elastic?S.wa:0)+.2+t*16]));if(g==='trouserC'){const cx=(bo[0]+bi[0])/2;for(const d of[0,1])stp(['BL','BR'],lin(cx-6.5,cx+6.5,8).map(x=>[x,bo[1]+7.5+d]));}}}
   for(const k of S.pk)if(k.rel==='back'){k.abs=true;k.cx=(bo[0]+bi[0])/2+1;k.cy=Math.max(bo[1],bi[1])+S.wa+8;}}
  const wy=S.F.cr[0][1],wid=(E,y)=>{const r=row(E,y);return r[1]-r[0];};const yh=wy+(kF[1]-wy)*.7,hip=2*(wid(S.F,yh)+wid(S.B,yh+(kB[1]-kF[1])));info.seat=[hip,m.seat];info.waist=[girthW,m.tw];S.girthW=girthW;
 }else{const rag=S.kind==='raglan',lB=L(S.B),lF=L(S.F),lS=S.S?L(S.S):null,tb={},tf={};for(const k in lB)tb[k]=lin(0,lB[k],nn(lB[k]));for(const k in lF)tf[k]=lin(0,lF[k],nn(lF[k]));
  if(!rag)tf.sh=lin(0,lF.sh,nn(lB.sh));const d=lB.side-lF.side,mi=Math.min(lB.side,lF.side),ns=nn(mi);if(Math.abs(d)<1.6){tb.side=lin(0,lB.side,ns);tf.side=lin(0,lF.side,ns);}else{tb.side=ext(ns,mi,lB.side);tf.side=ext(ns,mi,lF.side);}
  const MB=mesh(S.B,tb,h,S.dB),MF=mesh(S.F,tf,h,S.dF);const bU=S.B.side[0],fU=S.F.side[0],zU=B.z.nape+3.2-(bU[1]-S.B.neck[0][1]),W=(bU[0]+fU[0])*2,sc=Math.max(1,W/112,B.half*1.27/21.5),a=21.5*sc,b=14*sc,cy=-3.2;
  const wd=(E,y)=>{const all=Object.values(E).flatMap(p=>p.slice(0,-1));let x=[];for(let i=0;i<all.length;i++){const p=all[i],q=all[(i+1)%all.length];if((p[1]-y)*(q[1]-y)<0)x.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]));}x.sort((p,q)=>p-q);return x.length>1?[x[0],x[x.length-1]]:[0,0];};
  const pos=(U,bk,rad)=>q=>{const th=(q[0]/U[0])*Math.PI/2,s=bk?1:-1,r=rad?rad(q):0;return[(a+r)*Math.sin(th),cy+(b+r)*Math.cos(th)*s,zU+U[1]-q[1]];};
  for(const sd of[1,-1]){const o1=put(sd>0?'BL':'BR',MB,sd,pos(bU,true)),o2=put(sd>0?'FL':'FR',MF,sd,pos(fU,false,S.ov?q=>clamp((6-q[0])/6,0,1)*(sd>0?.45:-.35):null));pair(mv(MB.tag.side,o1),mv(MF.tag.side,o2));if(!rag)pair(mv(MB.tag.sh,o1),mv(MF.tag.sh,o2));else sew.push([MB.tag.arm[0]+o1,MF.tag.arm[0]+o2].slice(0,0));sew.push(...MB.tag.dart.map(q=>[q[0]+o1,q[1]+o1]),...MF.tag.dart.map(q=>[q[0]+o2,q[1]+o2]));}
  for(let i=sew.length-1;i>=0;i--)if(sew[i].length<2)sew.splice(i,1);
  pair(mv(MB.tag.cen,parts[0].o),mv(MB.tag.cen,parts[2].o));if(!S.ov)pair(mv(MF.tag.cen,parts[1].o),mv(MF.tag.cen,parts[3].o));
  if(S.S){const na=MB.tag.arm.length-1,nf=MF.tag.arm.length-1,ts={};for(const k in lS)ts[k]=lin(0,lS[k],nn(lS[k]));const ns2=nn(Math.max(lS.sL,lS.sR));ts.sL=lin(0,lS.sL,ns2);ts.sR=lin(0,lS.sR,ns2);
   if(rag){ts.capL=lin(0,lS.capL,na);ts.capR=lin(0,lS.capR,nf);}else{const c=lS.cap*lB.arm/(lB.arm+lF.arm);ts.cap=lin(0,c,na).concat(lin(c,lS.cap,nf).slice(1));}
   const MS=mesh(S.S,ts,h),sl=S.S.sL,sr=S.S.sR,yA=sl[sl.length-1][1],top=Math.min(...MS.pts.map(q=>q[1])),half=(sr[0][0]-sl[sl.length-1][0])/2;
   const xa=(p,y)=>p.reduce((c,q)=>Math.abs(q[1]-y)<Math.abs(c[1]-y)?q:c)[0],u=64*Math.PI/180,ax=[Math.cos(u),0,-Math.sin(u)],ou=[Math.sin(u),0,Math.cos(u)],sh=B.sh,off=rag?-(yA-top)+15:-1;
   const ps=q=>{const y=Math.max(q[1],yA),l=xa(sl,y),r=xa(sr,y),mid=(l+r)/2,w=(r-l)/2,ph=(q[0]-mid)/(w||1)*Math.PI,R=Math.max(5.6,w*2/(2*Math.PI)),t=q[1]-top+off;return[sh[0]+ax[0]*t+ou[0]*R*(Math.cos(ph)-.55),sh[1]-R*Math.sin(ph),sh[2]+ax[2]*t+ou[2]*R*(Math.cos(ph)-.55)];};
   for(const sd of[1,-1]){const o=put(sd>0?'SL':'SR',MS,sd,ps,1),i=sd>0?0:2,b1=parts[i].o,f1=parts[i+1].o;pair(mv(MS.tag.sL.slice().reverse(),o),mv(MS.tag.sR,o));
    const arm=mv(rv(MB.tag.arm),b1),fa=mv(MF.tag.arm,f1);if(rag){pair(mv(MS.tag.capL,o),arm);pair(mv(MS.tag.capR,o),fa);}else pair(mv(MS.tag.cap,o),arm.concat(fa.slice(1)));}
   info.sleeve=lS.sL;}
  if(S.D){const [EB,EF]=S.D,cb=len(EB.cap),cf=len(EF.cap),tot=cb+cf,na=MB.tag.arm.length-1,nf=MF.tag.arm.length-1,nT=na+nf,kb=clamp(Math.round(nT*cb/tot),3,nT-3),nsd=nn(Math.max(len(EB.L),len(EF.R))),nsm=nn(Math.max(len(EB.R),len(EF.L)));
   const split=tot*lB.arm/(lB.arm+lF.arm),par_=i=>i<=na?split*i/na:split+(tot-split)*(i-na)/nf,t1=Array.from({length:kb+1},(_,i)=>par_(i)*cb/par_(kb)),t2=Array.from({length:nT-kb+1},(_,i)=>(par_(i+kb)-par_(kb))*cf/(tot-par_(kb)));
   const M1=mesh(EB,{cap:t1,R:lin(0,len(EB.R),nsm),hem:lin(0,len(EB.hem),nn(len(EB.hem))),L:lin(0,len(EB.L),nsd)},h),M2=mesh(EF,{cap:t2,R:lin(0,len(EF.R),nsd),hem:lin(0,len(EF.hem),nn(len(EF.hem))),L:lin(0,len(EF.L),nsm)},h);
   const sl=EB.L,sr=EF.R,yA=sl[sl.length-1][1],top=Math.min(...M2.pts.map(q=>q[1])),xa=(p,y)=>p.reduce((c,q)=>Math.abs(q[1]-y)<Math.abs(c[1]-y)?q:c)[0],u=64*Math.PI/180,ax=[Math.cos(u),0,-Math.sin(u)],ou=[Math.sin(u),0,Math.cos(u)],sh=B.sh;
   const ps=q=>{const y=Math.max(q[1],yA),l=xa(sl,y),r=xa(sr,y),w=(r-l)/2,ph=clamp((q[0]-(l+r)/2)/(w||1),-1,1)*Math.PI,R=Math.max(5.6,w/Math.PI),t=q[1]-top-1;return[sh[0]+ax[0]*t+ou[0]*R*(Math.cos(ph)-.55),sh[1]-R*Math.sin(ph),sh[2]+ax[2]*t+ou[2]*R*(Math.cos(ph)-.55)];};
   for(const sd of[1,-1]){const i=sd>0?0:2,o1=put(sd>0?'SBL':'SBR',M1,sd,ps,1),o2=put(sd>0?'SFL':'SFR',M2,sd,ps,1);pair(mv(M1.tag.R,o1),mv(rv(M2.tag.L),o2));pair(mv(rv(M1.tag.L),o1),mv(M2.tag.R,o2));const a=mv(rv(MB.tag.arm),parts[i].o).concat(mv(MF.tag.arm,parts[i+1].o).slice(1));pair(mv(M1.tag.cap,o1),a.slice(0,kb+1));pair(mv(M2.tag.cap,o2),a.slice(kb));}}
  if(S.H){const u=64*Math.PI/180,ax=[Math.cos(u),0,-Math.sin(u)],ou=[Math.sin(u),0,Math.cos(u)],sh=B.sh;const tags=[];const E0=S.H[0],E1=S.H[1],no=nn(Math.max(len(E0.over),len(E1.over))),nu=nn(Math.max(len(E0.und),len(E1.und)));
   const Ms=S.H.map((E,k)=>{const t={};for(const q in E)t[q]=lin(0,len(E[q]),nn(len(E[q])));t.over=lin(0,len(E.over),no);t.und=lin(0,len(E.und),nu);t.cap=lin(0,len(E.cap),(k?MF:MB).tag.arm.length-1);return mesh(E,t,h);});
   const ps=k=>{const E=S.H[k],yA=E.cap[0][1],top=Math.min(...E.over.map(q=>q[1])),xa=(p,y)=>p.reduce((c,q)=>Math.abs(q[1]-y)<Math.abs(c[1]-y)?q:c)[0],capH=yA-top,s_=k?-1:1;return q=>{const t=q[1]-yA+14,yy=Math.max(q[1],yA),r=xa(E.over,yy),l=xa(E.und,yy),w=r-l,f=clamp((r-q[0])/(w||1),0,1),ph=f*Math.PI,R=Math.max(6,w/Math.PI);
     if(t>6){return[sh[0]+ax[0]*t+ou[0]*R*(Math.cos(ph)-.55),sh[1]+s_*R*Math.sin(ph),sh[2]+ax[2]*t+ou[2]*R*(Math.cos(ph)-.55)];}
     const g=clamp((6-t)/(capH-8),0,1),p0=[sh[0]+ax[0]*6+ou[0]*R*(Math.cos(ph)-.55),sh[1]+s_*R*Math.sin(ph),sh[2]+ax[2]*6+ou[2]*R*(Math.cos(ph)-.55)],p1=[7.5,sh[1]+s_*(1+f*12),B.z.nape+2.5-f*8];const arc=Math.sin(g*Math.PI)*2;return[p0[0]*(1-g)+p1[0]*g,p0[1]*(1-g)+p1[1]*g,p0[2]*(1-g)+p1[2]*g+arc];};};
   for(const sd of[1,-1]){const i=sd>0?0:2,o1=put(sd>0?'SBL':'SBR',Ms[0],sd,ps(0),1),o2=put(sd>0?'SFL':'SFR',Ms[1],sd,ps(1),1);pair(mv(Ms[0].tag.over,o1),mv(Ms[1].tag.over,o2));pair(mv(Ms[0].tag.und,o1),mv(Ms[1].tag.und,o2));pair(mv(Ms[0].tag.cap,o1),mv(rv(MB.tag.arm),parts[i].o));pair(mv(Ms[1].tag.cap,o2),mv(rv(MF.tag.arm),parts[i+1].o));}}
  const ring={},tagsOf=nme=>{const p=parts.find(q=>q.name===nme);return p?{t:p.M.tag,o:p.o}:null;};
  for(const q of['L','R']){const a=tagsOf('S'+q),b_=tagsOf('SB'+q),c=tagsOf('SF'+q);if(a)ring[q]=mv(a.t.hem,a.o);else if(S.D&&b_)ring[q]=mv(c.t.hem,c.o).concat(mv(b_.t.hem,b_.o));else if(S.H&&b_)ring[q]=mv(rv(c.t.hem),c.o).concat(mv(b_.t.hem,b_.o));}
  if(S.K&&ring.L){const u=64*Math.PI/180;for(const q of['L','R'])strip('K'+q,uniq(ring[q]),S.K.w,S.K.h,[Math.cos(u),0,-Math.sin(u)],q==='L'?1:-1,1);}
  else{if(S.S)hemLine(['SL','SR'],S.S.hem,S.hh);if(S.D){hemLine(['SBL','SBR'],S.D[0].hem,S.hh);hemLine(['SFL','SFR'],S.D[1].hem,S.hh);}if(S.H){hemLine(['SBL','SBR'],S.H[0].hem,S.hh);hemLine(['SFL','SFR'],S.H[1].hem,S.hh);}}
  if(S.K&&!S.K.rib)for(const q of['KL','KR'])for(const d of[.5,S.K.h-.5])S.det.push({p:q,pts:lin(.1,S.K.w-.1,24).map(x=>[x,d])});
  if(S.Hb){const r1=[...rv(mv(MF.tag.hem,parts[1].o)),...mv(MB.tag.hem,parts[0].o)],r2=[...rv(mv(MB.tag.hem,parts[2].o)),...mv(MF.tag.hem,parts[3].o)],R=uniq(S.opening?[...r1,...r2]:[...r2,...r1]),rl=2*(lB.hem+lF.hem);strip('HB',R,Math.min(rl,S.Hb.w||rl*S.Hb.k),S.Hb.h,[0,0,-1],1,0);}
  else if(!S.dB){hemLine(['BL','BR'],S.B.hem,S.hh);hemLine(['FL','FR'],S.F.hem,S.hh);}
  if(S.pl)for(const l of S.pl)stp(['FL','FR'],lin(0,1,14).map(t=>[Math.max(.1,l[0][0]+(l[1][0]-l[0][0])*t),l[0][1]+(l[1][1]-l[0][1])*t]));
  if(S.dB){const wl=(cy,w)=>{const c=S.dF.top[0];S.pk.push({p:['FL','FR'],abs:true,cx:c,cy,w,h:2,slant:-1.6});};wl(fU[1]-1+2.2,10);wl(fU[1]-1+(m.bnw-m.scye)-4.2,13);}
  if(g==='polo'){const n=S.F.cen,ys=MF.pts.length?S.F.neck:[];const yb=Math.max(...S.F.neck.map(q=>q[1])),yt=Math.min(...S.F.neck.filter(q=>q[0]<1.6).map(q=>q[1]));for(const p of['FL','FR'])S.det.push({p,pts:[...lin(yt+.4,yb+1.6,12).map(y=>[1.9,y]),[.1,yb+1.6]]});for(const y of[yt+2,yt+6.5])S.btns.push(['FL',[1.1,y]]);}
  if(S.btn&&!S.hidden)for(const y of S.btn)S.btns.push(['FL',[0,y]]);if(S.hidden)stp(['FL'],lin(S.F.cen[0][1]-1,S.btn[0],30).map(y=>[3.6,y]));
  if(S.zip){const c=S.F.cen,ya=Math.min(c[0][1],c[c.length-1][1]),yb=Math.max(c[0][1],c[c.length-1][1]);S.zl=lin(ya+.1,yb-.1,60).map(y=>[0,y]);}
  {const t=(nme,k)=>{const p=tagsOf(nme);if(!p||!p.t[k])return[];let l=p.t[k];if(k==='neck'&&nme[0]==='F'&&g==='polo'){const P=MF.pts,e=l.length-1;let i=e;while(i>0&&Math.abs(P[l[i-1]][0]-P[l[i]][0])>.35*Math.abs(P[l[i-1]][1]-P[l[i]][1]))i--;l=l.slice(i);}return mv(l,p.o);};S.neckLoop=S.C&&S.C.rib?[...t('BR','neck'),...rv(t('FR','neck')),...t('FL','neck'),...rv(t('BL','neck'))]:[...t('FL','neck'),...t('SFL','top'),...rv(t('SBL','top')),...rv(t('BL','neck')),...t('BR','neck'),...t('SBR','top'),...rv(t('SFR','top')),...rv(t('FR','neck'))];}
  // linee visibili: listino e carré
  const rowX=(E,y)=>{const r=wd(E,y);return r;};
  if(S.ov>1&&!S.dB&&S.opening){const c=S.F.cen,y0=Math.min(c[0][1],c[c.length-1][1]),y1=Math.max(c[0][1],c[c.length-1][1]);for(const xx of[-S.ov+.12,S.ov])S.det.push({p:'FL',pts:lin(y0+.4,y1-.3,40).map(y=>[xx,y])});}
  for(const [y,E,ps_] of[[S.yB,S.B,['BL','BR']],[S.yF,S.F,['FL','FR']]])if(y){const r=wd(E,y+.0137);for(const p of ps_)S.det.push({p,pts:lin(Math.max(p[0]==='F'?-S.ov:0,r[0])+.1,r[1]-.1,24).map(x=>[x,y])});}
  A_fold=[...(g==='waistcoat'?[]:[...mv(MB.tag.cen,parts[0].o),...mv(MB.tag.cen,parts[2].o)]),...(S.opening?[]:[...mv(MF.tag.cen,parts[1].o),...mv(MF.tag.cen,parts[3].o)])];
  const gir=dy=>{dy+=.0137;const b_=wd(S.B,bU[1]+dy),f_=wd(S.F,fU[1]+dy);return 2*(b_[1]-Math.max(0,b_[0])+f_[1]);};const dw=(m.bnw)-(bU[1]-S.B.neck[0][1]);const dk=(D)=>D?4*D.hw:0;info.chest=[gir(1.2),m.chest];if(dw<lB.side-1)info.waist=[gir(dw)-dk(S.dB)-dk(S.dF),B.waist];
 }
 S.patch=[];for(const k of S.pk){const x0=k.cx-k.w/2,x1=k.cx+k.w/2,y0=k.cy,y1=k.cy+k.h,sl=x=>k.slant?k.slant*(.5-(x-x0)/k.w)*-1*-1:0,pt=k.slant||k.w>15?0:1.8,add_=(o,lb)=>{const E={a:[o[0],o[1]]};const ks=['a','b','c','d','e'];const ed={};o.forEach((q,i)=>ed[ks[i]]=[q,o[(i+1)%o.length]]);const ts={};for(const z in ed)ts[z]=lin(0,len(ed[z]),Math.max(1,Math.round(len(ed[z])/1.2)));const M=mesh(ed,ts,1.2);const loop=Object.keys(ed).flatMap(z=>M.tag[z].slice(0,-1));for(const p of k.p)S.patch.push({p,pts:M.pts,T:M.T,loop,z:lb});};
  add_(pt?[[x0,y0],[x1,y0],[x1,y1-pt],[k.cx,y1],[x0,y1-pt]]:[[x0,y0+sl(x0)],[x1,y0+sl(x1)],[x1,y1+sl(x1)],[x0,y1+sl(x0)]],0);if(k.flap)add_([[x0-.3,y0-1],[x1+.3,y0-1],[x1+.3,y0+k.flap-1],[x0-.3,y0+k.flap-1]],1);else if(!k.slant)for(const p of k.p)S.det.push({p,pts:lin(x0+.1,x1-.1,10).map(x=>[x,y0+2]),z:1});}
 // orientamento verso l'esterno
 for(let i=0;i<T.length;i+=3){const a=T[i]*3,b=T[i+1]*3,c=T[i+2]*3,p=parts[pan[T[i]]],u=[X[b]-X[a],X[b+1]-X[a+1],X[b+2]-X[a+2]],v=[X[c]-X[a],X[c+1]-X[a+1],X[c+2]-X[a+2]],uva=T[i]*2,uvb=T[i+1]*2,uvc=T[i+2]*2;const s=(uv[uvb]-uv[uva])*(uv[uvc+1]-uv[uva+1])-(uv[uvc]-uv[uva])*(uv[uvb+1]-uv[uva+1]);p.vote=p.vote||0;const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];let cx=0,cyy=-3;if(p.axis){const ss=B.sh;const t=(ss[2]-X[a+2])/Math.sin(64*Math.PI/180);cx=p.sd*(ss[0]+Math.cos(64*Math.PI/180)*t);cyy=ss[1];}else if(S.kind==='leg'){cx=X[a+2]<B.z.crotch?p.sd*9.5:0;cyy=-1;}p.vote+=Math.sign(s)*(n[0]*(X[a]-cx)+n[1]*(X[a+1]-cyy));}
 for(let i=0;i<T.length;i+=3){const p=parts[pan[T[i]]],a=T[i]*2,b=T[i+1]*2,c=T[i+2]*2,s=(uv[b]-uv[a])*(uv[c+1]-uv[a+1])-(uv[c]-uv[a])*(uv[b+1]-uv[a+1]);if(Math.sign(s)!==Math.sign(p.vote)){const t=T[i+1];T[i+1]=T[i+2];T[i+2]=t;}}
 let gath=null;if(S.elastic){gath=new Float32Array(uv.length/2);for(let i=0;i<gath.length;i++){const p=parts[pan[i]];if(!/^[FB][LR]$/.test(p.name))continue;const w=(p.name[0]==='F'?S.F:S.B).waist,a=w[0],b=w[w.length-1],x=uv[i*2]*p.sd,y=-uv[i*2+1]-(a[1]+(b[1]-a[1])*clamp((x-a[0])/((b[0]-a[0])||1),0,1));gath[i]=Math.pow(1-clamp((y-S.wa)/10,0,1),1.6);}}
 return{gath,g,fold:new Set(A_fold),S,B,X,uv,pan,T,sew,hold,parts,info,h,m};}
// ===== simulazione (XPBD) =====
export function simulator(A){const {S,B,T,uv,sew,parts,pan}=A,n0=A.X.length/3,par=Array.from({length:n0},(_,i)=>i),find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;};for(const [a,b] of sew)par[find(a)]=find(b);
 const W=new Int32Array(n0),map=new Map();for(let i=0;i<n0;i++){const r=find(i);if(!map.has(r))map.set(r,map.size);W[i]=map.get(r);}const n=map.size,x=new Float64Array(n*3),cnt=new Float64Array(n);for(let i=0;i<n0;i++){cnt[W[i]]++;for(let k=0;k<3;k++)x[W[i]*3+k]+=A.X[i*3+k];}for(let i=0;i<n;i++)for(let k=0;k<3;k++)x[i*3+k]/=cnt[i];
 const G_=S.gather,topY=(pn,x)=>{const w=(pn[0]==='F'?S.F:S.B).waist,a=w[0],b=w[w.length-1];return a[1]+(b[1]-a[1])*clamp((x-a[0])/((b[0]-a[0])||1),0,1);};
 const kx=(i,j)=>{const p=parts[pan[i]];if(G_&&/^[FB][LR]$/.test(p.name)){const x=Math.abs(0)+(uv[i*2]+uv[j*2])/2*p.sd,y=-(uv[i*2+1]+uv[j*2+1])/2-topY(p.name,x),t=clamp((y-G_.y)/G_.len,0,1);return G_.k+(1-G_.k)*sm(t);}if(S.tap&&p.name===S.tap.name)return 1-S.tap.k*clamp(-(uv[i*2+1]+uv[j*2+1])/2/S.tap.h,0,1);return 1;};
 const E=new Map(),d=(i,j)=>hyp((uv[i*2]-uv[j*2])*kx(i,j),uv[i*2+1]-uv[j*2+1]),im=new Float64Array(n);
 for(let i=0;i<T.length;i+=3){const t=[T[i],T[i+1],T[i+2]],ar=Math.abs((uv[t[1]*2]-uv[t[0]*2])*(uv[t[2]*2+1]-uv[t[0]*2+1])-(uv[t[2]*2]-uv[t[0]*2])*(uv[t[1]*2+1]-uv[t[0]*2+1]))/2;for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3],c=t[(k+2)%3],p=W[a],q=W[b];im[p]+=ar/3;const key=p<q?p*1e6+q:q*1e6+p;let e=E.get(key);if(!e)E.set(key,e={p:Math.min(p,q),q:Math.max(p,q),l:0,c:0,o:[]});e.l+=d(a,b);e.c++;const l=d(a,b)||1,s=((uv[c*2]-uv[a*2])*(uv[b*2]-uv[a*2])+(uv[c*2+1]-uv[a*2+1])*(uv[b*2+1]-uv[a*2+1]))/l,hh=2*ar/l;e.o.push([W[c],p<q?s:l-s,hh,c]);}}
 const ws=new Set(A.hold.map(i=>W[i]));let wl=0;for(const e of E.values())if(e.c===1&&ws.has(e.p)&&ws.has(e.q))wl+=e.l;const gather=1;
 const C=[];for(const e of E.values()){let r=e.l/e.c;if(gather<1&&e.c===1&&ws.has(e.p)&&ws.has(e.q))r*=gather;C.push([e.p,e.q,r,1e-7]);if(e.o.length===2){const[a,b]=e.o;if(a[0]!==b[0]){const u_=hyp(a[1]-b[1],a[2]+b[2]),raw=hyp(uv[a[3]*2]-uv[b[3]*2],uv[a[3]*2+1]-uv[b[3]*2+1]);C.push([a[0],b[0],pan[a[3]]===pan[b[3]]&&Math.abs(raw-u_)<.5?d(a[3],b[3]):u_,1]);}}}
 const stiff=C.filter(c=>c[3]<1e-3),bend=C.filter(c=>c[3]===1);const shuffle=a=>{let s=5;for(let i=a.length-1;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1),t=a[i];a[i]=a[j];a[j]=t;}return a;};shuffle(stiff);shuffle(bend);
 const pack=a=>({i:Int32Array.from(a.map(c=>c[0]*3)),j:Int32Array.from(a.map(c=>c[1]*3)),r:Float64Array.from(a.map(c=>c[2]))}),Cs=pack(stiff),Cb=pack(bend);
 for(let i=0;i<n;i++)im[i]=1/Math.max(im[i],.2);
 const sd=field(B),out=[0,0,0,0];
 // abbottonatura: lembo sinistro sopra il destro
 const lap=[];if(S.ov){const L=parts.find(p=>p.name==='FL'),R=parts.find(p=>p.name==='FR'),yl=S.dB?Math.max(...S.btn)+1.5:1e9,ry=R.M;for(let i=0;i<L.n;i++){const q=L.M.pts[i];if(!q||q[0]>S.ov+.3)continue;const y=q[1],xx=-q[0];let hit=null;for(const t of ry.T){const[a,b,c]=t.map(k=>ry.pts[k]),D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]),u=((b[1]-c[1])*(xx-c[0])+(c[0]-b[0])*(y-c[1]))/D,v=((c[1]-a[1])*(xx-c[0])+(a[0]-c[0])*(y-c[1]))/D;if(u>-.01&&v>-.01&&u+v<1.01){hit=[t.map(k=>W[k+R.o]*3),[u,v,1-u-v]];break;}}if(hit)lap.push({i:W[i+L.o]*3,t:hit[0],w:hit[1],free:y>yl||(!!S.btn&&y<S.btn[0]-1.2)});}}
 const thick=new Float64Array(n).fill(.45);for(const l of lap)thick[l.i/3]=.75;for(const p of parts)if(p.name==='WB')for(let i=0;i<p.n;i++)thick[W[p.o+i]]=.2;if(S.kind==='leg')for(const i of A.hold)thick[W[i]]=.2;
 const v=new Float64Array(n*3),px=new Float64Array(n*3),hz=[];for(const i of ws)hz.push([i*3+2,S.elastic||1?x[i*3+2]:0]);const WT=Int32Array.from(T,i=>W[i]),N=new Float64Array(n*3);
 const solve=(K,al)=>{const{i,j,r}=K,l=i.length;for(let c=0;c<l;c++){const a=i[c],b=j[c],dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],L=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,wa=im[a/3],wb=im[b/3];let e=L-r[c];const s=e*al/(L*(wa+wb));x[a]+=dx*s*wa;x[a+1]+=dy*s*wa;x[a+2]+=dz*s*wa;x[b]-=dx*s*wb;x[b+1]-=dy*s*wb;x[b+2]-=dz*s*wb;}};
 let fr=0;const fb=A.fab||{b:.04,w:1},kb=S.dB?.35:A.g==='boxer'?.12:fb.b,sub=8,dt=1/60/sub,total=S.kind==='leg'?330:300;
 const frame=()=>{const g=330*fb.w*clamp((fr-25)/60,.1,1),damp=fr<total*.75?.996:.985;if(lap.length)nrm(x,WT,N);
  const st=fr<12?.35:1;
  for(let s=0;s<sub;s++){for(let i=0;i<n*3;i+=3){px[i]=x[i];px[i+1]=x[i+1];px[i+2]=x[i+2];v[i+2]-=g*dt;const sp=hyp(v[i],v[i+1],v[i+2]),k=(sp>120?120/sp:1)*damp*dt;x[i]+=v[i]*k;x[i+1]+=v[i+1]*k;x[i+2]+=v[i+2]*k;}
   solve(Cb,kb);solve(Cs,st);solve(Cs,st);
   for(const l of lap){const i=l.i,[a,b,c]=l.t,w=l.w;const tx=x[a]*w[0]+x[b]*w[1]+x[c]*w[2],ty=x[a+1]*w[0]+x[b+1]*w[1]+x[c+1]*w[2],tz=x[a+2]*w[0]+x[b+2]*w[1]+x[c+2]*w[2],nx=N[a],ny=N[a+1],nz=N[a+2];let ex=tx+nx*.3-x[i],ey=ty+ny*.3-x[i+1],ez=tz+nz*.3-x[i+2];if(l.free){const p=ex*nx+ey*ny+ez*nz;if(p<0)continue;ex=p*nx;ey=p*ny;ez=p*nz;}const k=.3;x[i]+=ex*k;x[i+1]+=ey*k;x[i+2]+=ez*k;for(let q=0;q<3;q++){const o=l.t[q],f=k*w[q];x[o]-=ex*f;x[o+1]-=ey*f;x[o+2]-=ez*f;}}
   for(const [i,z] of hz)x[i]+=(z-x[i])*.25;
   for(let i=0;i<n*3;i+=3){sd(x[i],x[i+1],x[i+2],out);const e=thick[i/3]-out[0];if(e>0){const pu=Math.min(e,.5);x[i]+=out[1]*pu;x[i+1]+=out[2]*pu;x[i+2]+=out[3]*pu;const mx=x[i]-px[i],my=x[i+1]-px[i+1],mz=x[i+2]-px[i+2],dn=mx*out[1]+my*out[2]+mz*out[3],f=.35;x[i]-=(mx-dn*out[1])*f;x[i+1]-=(my-dn*out[2])*f;x[i+2]-=(mz-dn*out[3])*f;}}
   for(let i=0;i<n*3;i++)v[i]=(x[i]-px[i])/dt;}
  fr++;return fr>=total;};
 const report=()=>{let s=0,mx=0,pen=0,c=0,hi=0;for(let k=0;k<Cs.i.length;k++){const a=Cs.i[k],b=Cs.j[k],e=hyp(x[a]-x[b],x[a+1]-x[b+1],x[a+2]-x[b+2])/Cs.r[k]-1;s+=Math.abs(e);if(e>.08)hi++;mx=Math.max(mx,e);}let vm=0;for(let i=0;i<n*3;i+=3){sd(x[i],x[i+1],x[i+2],out);if(out[0]<-.2)pen++;vm+=hyp(v[i],v[i+1],v[i+2]);}return{n,mean:s/Cs.i.length,max:mx,hi:hi/Cs.i.length,pen:pen/n,vel:vm/n};};
 const at2=(name,q)=>{const P=parts.find(p=>p.name===name);let b=null,bd=1e9;for(const t of P.M.T){const[a,c,d]=t.map(k=>P.M.pts[k]),D=(c[1]-d[1])*(a[0]-d[0])+(d[0]-c[0])*(a[1]-d[1]),u=((c[1]-d[1])*(q[0]-d[0])+(d[0]-c[0])*(q[1]-d[1]))/D,w=((d[1]-a[1])*(q[0]-d[0])+(a[0]-d[0])*(q[1]-d[1]))/D,o=Math.max(-u,-w,u+w-1);if(o<bd){bd=o;b={t:t.map(k=>k+P.o),w:[u,w,1-u-w]};}}if(bd>.15){const z=b.w.map(v=>Math.max(0,v)),q_=z[0]+z[1]+z[2];b.w=z.map(v=>v/q_);}return b;};
 return{at2,sd,frame,x,W,n,WT,total,report,get f(){return fr;}};}
