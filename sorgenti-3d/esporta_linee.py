from playwright.sync_api import sync_playwright
import json
src=open('shot.py').read();OPEN=src[src.index("OPEN='''")+8:src.index("'''\nwith")]
OPEN=OPEN.replace("(g)=>{","([g,ov])=>{").replace("window.M=","Object.assign(op,ov.opt||{});for(const k in ov.m||{})m[k]=ov.m[k];window.M=")
V={'tee':{},'tee_l':{'opt':{'slv':'long','fit':'easy'}},'tee_c':{'opt':{'slv':'long','fit':'close'}},'boxer':{}}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':300,'height':300});pg.goto('file:///home/claude/cartamodelli/index.html');pg.evaluate('window.__S3TEST=1;window.__N=1e9');pg.add_script_tag(path='sew3d.js');o={}
    L={g:(g,{}) for g in pg.evaluate('[...SEW3D]')};L['tee_l']=('tee',{'opt':{'slv':'long','fit':'easy'}});L['tee_c']=('tee',{'opt':{'slv':'long','fit':'close'}})
    for k,(g,ov) in L.items():
        r=pg.evaluate(OPEN,[g,ov])
        if r=='ERR':print('ERR',k);continue
        o[k]=pg.evaluate('M.export()')
    json.dump(o,open('lines.json','w'));print(len(o))
