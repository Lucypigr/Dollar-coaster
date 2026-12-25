"""Exercise streetlamp edits in night mode and check the same ground under each state."""
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
 p.set_default_timeout(180000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda e:errors.append(e.text[:500]) if e.type=='error' and 'THREE' in e.text else None)
 p.goto(sys.argv[2],wait_until='networkidle')
 p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
 def tap(t):p.get_by_text(t,exact=True).first.tap()
 def snap(name):
  p.screenshot(path=out/(name+'.jpg'),quality=94)
  print(name,p.evaluate('()=>[debugPark().park.land,debugPark().park.items.map(b=>[b.k,b.x,b.z])]'),flush=True)
 def point(x,z,y=0):
  u,v=p.evaluate("""([x,y,z])=>{const {cam}=debugPark(),q=cam.position.clone().set(x,y,z).project(cam)
   return [(q.x+1)*innerWidth/2,(1-q.y)*innerHeight/2]}""",[x,y,z])
  print('tap',round(u),round(v),flush=True)
  p.touchscreen.tap(u,v)
 p.locator('#menu').tap();tap('經營新局');tap('建立')
 p.wait_for_function('debugPark().park.items.length===1&&debugPark().cam.position.y<40')
 import base64
 from PIL import Image, ImageChops, ImageStat
 def night():
  for _ in range(2):p.locator('#sun').tap()
  for _ in range(3):p.locator('#speed').tap()
 def check(name,x):
  snap('ui-'+name)
  lamps=p.evaluate('debugPark().park.items.filter(o=>o.k===12).map(o=>[o.id,o.x,o.z,o.h])')
  if x is None: assert not lamps
  else:assert len(lamps)==1 and lamps[0][1:]==[x,28,.25],lamps
  url=p.evaluate("""()=>new Promise(resolve=>{
   const {views,cam,renderer}=debugPark(),draw=renderer.render
   let old
   views.set(-1,{root:{position:cam.position},detail(){
     old=cam.clone()
     cam.position.set(-6,8,42);cam.lookAt(-6,1,28)
   }})
   renderer.render=function(scene,camera){
     draw.call(this,scene,camera)
     if(camera!==cam)return
     this.render=draw
     views.delete(-1)
     cam.copy(old)
     resolve(this.domElement.toDataURL("image/png"))
   }
  })""")
  (out/(name+'.png')).write_bytes(base64.b64decode(url.split(',')[1]))
  return lamps[0][0] if lamps else None
 night();check('empty',None)
 tap('＋ 建造');tap('星燈 $45');point(-12,28);tap('高度 0');tap('轉向 ↻')
 tap('確認');tap('關閉');lamp=check('placed',-12)
 point(-12,28);tap('移動');point(0,28);tap('確認');tap('關閉')
 assert check('moved',0)==lamp
 p.locator('#menu').tap();tap('存檔');tap('關閉')
 point(0,28);tap('拆除');check('removed',None)
 tap('↶ 復原');assert check('restored',0)==lamp
 p.reload(wait_until='networkidle');p.locator('#menu').tap();tap('讀檔');night()
 assert check('loaded',0)==lamp
 assert not errors,errors
 b.close()
 def ground(name):
  return Image.open(out/(name+'.png')).convert("RGB").crop((85,225,760,407))
 for a,c in [('empty','removed'),('moved','restored')]:
  diff=ImageChops.difference(ground(a),ground(c))
  print(a,c,ImageStat.Stat(diff).mean,flush=True)
  assert diff.getbbox() is None
 for name in ['placed','moved','loaded']:
  delta=ImageChops.difference(ground(name),ground('empty'))
  left,right=[ImageStat.Stat(delta.crop((x,0,x+330,180))).mean[0] for x in (0,345)]
  print(name,left,right,flush=True)
  assert (left>8 and right<1) if name=='placed' else (right>8 and left<1)
 print('pass')
