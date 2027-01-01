// tessuti: armatura, riflesso, rigidezza (b), peso (w), spessore (t, cm), rilievo (r)
export const FAB={
 jersey:{n:['Jersey di cotone','Baumwolljersey','Cotton jersey'],v:'knit',ro:.95,sh:.25,b:.008,w:.9,t:.08,r:.5},
 felpa:{n:['Felpa','Sweatstoff','Sweat fleece'],v:'fleece',ro:1,sh:.5,b:.06,w:1.1,t:.24,r:.8},
 pique:{n:['Piquet di cotone','Piqué','Cotton piqué'],v:'pique',ro:.92,sh:.25,b:.03,w:1,t:.13,r:1.2},
 popeline:{n:['Popeline','Popeline','Poplin'],v:'plain',ro:.74,sh:.12,b:.05,w:.9,t:.07,r:.3},
 batista:{n:['Batista','Batist','Lawn'],v:'plain',ro:.72,sh:.1,b:.012,w:.8,t:.05,r:.2},
 oxford:{n:['Oxford','Oxford','Oxford'],v:'oxford',ro:.85,sh:.15,b:.045,w:1,t:.1,r:.8},
 chambray:{n:['Chambray','Chambray','Chambray'],v:'chambray',ro:.85,sh:.12,b:.035,w:.95,t:.08,r:.4},
 flanella:{n:['Flanella','Flanell','Flannel'],v:'soft',ro:1,sh:.7,b:.035,w:1,t:.15,r:.5},
 tela:{n:['Tela di cotone','Baumwollgewebe','Cotton canvas'],v:'canvas',ro:.95,sh:.05,b:.1,w:1.05,t:.13,r:1.2},
 twill:{n:['Twill di cotone','Baumwolltwill','Cotton twill'],v:'twill',ro:.88,sh:.1,b:.1,w:1.1,t:.13,r:.9},
 drill:{n:['Drill di cotone','Baumwolldrill','Cotton drill'],v:'twill',ro:.92,sh:.05,b:.14,w:1.15,t:.16,r:1.3},
 gabardine:{n:['Gabardine','Gabardine','Gabardine'],v:'twillfine',ro:.72,sh:.2,b:.09,w:1.1,t:.13,r:.6},
 denim:{n:['Denim 12 oz','Denim 12 oz','Denim 12 oz'],v:'denim',ro:.95,sh:.05,b:.16,w:1.2,t:.2,r:1.4},
 lana:{n:['Lana da abito','Anzugwolle','Suiting wool'],v:'suiting',ro:.86,sh:.45,b:.05,w:1.1,t:.12,r:.5},
 cappotto:{n:['Lana da cappotto','Mantelwolle','Coating wool'],v:'felt',ro:1,sh:.9,b:.22,w:1.35,t:.34,r:1.1},
 impermeabile:{n:['Tessuto idrorepellente','Wasserabweisender Stoff','Water-repellent cloth'],v:'ripstop',ro:.58,sh:0,b:.07,w:.95,t:.08,r:.6,cc:.05},
};
// capo: [tessuti adatti (il primo e' quello di partenza), colore, disegno 0 unito 1 righe 2 quadri]
export const USE={
 tee:['jersey',,'#e9e7e1',0],sweat:['felpa,jersey',,'#8f9298',0],ntop:['jersey',,'#7e96b0',0],polo:['pique,jersey',,'#245a47',0],
 shirt:['chambray,popeline,flanella',,'#7d9cc0',0],shirtC:['popeline,oxford,twill',,'#eceef1',0],shirtT:['popeline,oxford,twill',,'#c3d2e6',1],shirtK:['oxford,popeline,twill',,'#a9bfd6',0],fshirt:['tela,popeline',,'#7c7f5e',0],wshirt:['flanella,tela',,'#8e3530',2],
 pyjama:['popeline,flanella,batista',,'#5f7fa8',1],boxer:['popeline,batista',,'#a9bfd6',2],
 jacket:['twill,tela,denim,impermeabile',,'#66684a',0],cjacket:['gabardine,cappotto,impermeabile',,'#a8916c',0],cjacket2:['impermeabile,gabardine,cappotto',,'#2f4d68',0],coat:['cappotto,gabardine,impermeabile',,'#a47c4c',0],coat2:['cappotto,gabardine,impermeabile',,'#4a4c52',0],
 wkj:['drill,gabardine',,'#34588c',0],wk1:['drill,gabardine',,'#5c6973',0],wk2:['drill,gabardine',,'#5f6146',0],
 sback:['gabardine,popeline,tela',,'#8b8164',0],slow:['gabardine,popeline,tela',,'#56677a',0],sext:['gabardine,popeline,tela',,'#7a4b3c',0],spad:['gabardine,popeline,tela',,'#4f5a50',0],srag:['gabardine,popeline,tela',,'#9a8a68',0],srage:['tela,gabardine,popeline',,'#6e7560',0],skrag:['gabardine,popeline,tela',,'#4b5d78',0],
 fopen:['tela,popeline',,'#cbbd9c',0],zip:['tela,popeline',,'#8a8f78',0],flatc:['popeline,tela',,'#e6ddcb',0],fly:['tela,popeline',,'#8c8577',0],
 waistcoat:['lana',,'#363a44',1],trouserC:['lana,flanella,twill',,'#54575e',0],jeans:['denim',,'#33507c',0],pwork:['drill',,'#4c525b',0],
 trouser1:['twill,tela,impermeabile',,'#736b52',0],trouser2:['felpa,impermeabile,twill',,'#2d3646',0],ptrack:['felpa,jersey',,'#4a4d54',0],pnight:['jersey',,'#8398ac',0],prain:['impermeabile',,'#c29a2c',0],
 rhood:['felpa,jersey',,'#7c3038',0],rcoll:['felpa,jersey',,'#2f4262',0],
};
for(const k in USE){const u=USE[k];USE[k]={f:u[0].split(','),c:u[2],p:u[3]};}
// disegna trama (colore) e rilievo; 512 px = 6,4 cm
export function weave(kind,hex,pat){const N=512,c=document.createElement('canvas'),h=document.createElement('canvas');c.width=c.height=h.width=h.height=N;const g=c.getContext('2d'),q=h.getContext('2d');g.fillStyle=hex;g.fillRect(0,0,N,N);
 const R=parseInt(hex.slice(1,3),16),G=parseInt(hex.slice(3,5),16),B=parseInt(hex.slice(5,7),16),light=(R*.3+G*.59+B*.11)>120,dk=light?'rgba(40,50,80,':'rgba(238,238,242,';
 if(pat===1){const fine=kind==='plain'||kind==='oxford';g.fillStyle=dk+(fine?'.6)':'.5)');const n=light?8:4,w=fine?(light?8:18):3;for(let i=0;i<n;i++)g.fillRect(i*N/n+N/n/2,0,w,N);}
 if(pat===2){const soft=kind==='soft';g.fillStyle=soft?'rgba(20,20,26,.48)':dk+'.17)';for(let i=0;i<2;i++){g.fillRect(i*256,0,soft?128:90,N);g.fillRect(0,i*256,N,soft?128:90);}g.fillStyle=soft?'rgba(240,225,190,.5)':dk+'.36)';for(let i=0;i<2;i++){g.fillRect(i*256+(soft?190:170),0,4,N);g.fillRect(0,i*256+(soft?190:170),N,4);}}
 const I=g.getImageData(0,0,N,N),d=I.data,H=q.createImageData(N,N),e=H.data;let s=9;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const slub=Float32Array.from({length:N},rnd),sl2=Float32Array.from({length:N},rnd);
 const bl=new Float32Array(64*64).map(rnd),cloud=(x,y)=>{const a=x/8,b=y/8,i=a|0,j=b|0,u=a-i,v=b-j,f=(p,r)=>bl[(p&63)+(r&63)*64];return(f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v;};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=rnd();let k=0,z=.5;
  switch(kind){
   case'knit':{const u=x%8,v=(y+(u<4?u:8-u))%8;z=.5+.5*Math.sin(u/8*6.283-1.57)*.8-(v<2?.25:0);k=(z-.5)*16+(r-.5)*6;break;}
   case'fleece':{const u=x%8,v=(y+(u<4?u:8-u))%8;z=.45+.3*Math.sin(u/8*6.283)-(v<2?.15:0)+(r-.5)*.3;k=(z-.5)*12+(r>.86?24:r<.14?-24:(r-.5)*16)+(cloud(x,y)-.5)*14;break;}
   case'pique':{const u=((x>>4)+(y>>4))&1,a=(x%16)-7.5,b=(y%16)-7.5,l=Math.sqrt(a*a+b*b);z=u?(l<6?.15+l/12:.75):.8;k=(z-.6)*34+(r-.5)*5;break;}
   case'plain':{z=.5+.2*(((x>>1)+(y>>1))&1?1:-1);k=(z-.5)*10+(r-.5)*5;break;}
   case'oxford':{const u=((x>>2)+(y>>2))&1;z=u?.8:.3;k=(u?26:-8)+(r-.5)*8;break;}
   case'chambray':{const u=((x>>1)+(y>>1))&1;z=u?.65:.35;k=(u?24:-14)+(slub[y]-.5)*7+(sl2[x]-.5)*9+(r-.5)*8;break;}
   case'soft':{z=cloud(x,y)*.6+r*.4;k=(z-.5)*16;break;}
   case'canvas':{const u=((x>>2)+(y>>2))&1;z=(u?.7:.35)+(r-.5)*.2;k=(z-.5)*22+(slub[y]-.5)*4+(sl2[x]-.5)*5+(r-.5)*10;break;}
   case'twill':{const v=(x+y)%8;z=v<5?.5+.35*Math.sin(v/5*3.14):.15;k=(z-.5)*20+(r-.5)*8;break;}
   case'twillfine':{const v=(x+y*2)%6;z=v<4?.7:.3;k=(z-.5)*13+(r-.5)*5;break;}
   case'denim':{const v=(x+y)%8;z=v<5?.5+.4*Math.sin(v/5*3.14):.1;k=(v>=5?40:-4)+(sl2[x]-.5)*22+(r-.5)*16;break;}
   case'suiting':{const hb=(x>>5)&1,v=((hb?x:-x)+y+N*8)%8;z=v<4?.62:.38;k=(z-.5)*20+(r-.5)*11+(cloud(x,y)-.5)*6;break;}
   case'felt':{z=cloud(x,y)*.5+cloud(x*3,y*3)*.3+r*.2;k=(z-.5)*34+(r>.95?16:0);break;}
   case'ripstop':{const u=(x%64<3||y%64<3);z=u?.9:.5;k=(u?9:0)+(r-.5)*3;break;}
  }
  const i=(y*N+x)*4;d[i]+=k;d[i+1]+=k;d[i+2]+=k;e[i]=e[i+1]=e[i+2]=Math.max(0,Math.min(255,z*255));e[i+3]=255;}
 g.putImageData(I,0,0);q.putImageData(H,0,0);return[c,h];}
