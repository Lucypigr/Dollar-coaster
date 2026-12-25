"""Exercise both promenade buildings through touch controls."""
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
 tap('步道');point(0,44);tap('確認');point(0,40);tap('確認');tap('取消')
 for t,x,z in [('冰果屋 $220',0,36),('洗手間 $180',-4,40)]:
  tap('＋ 建造');tap(t);point(x,z)
  if x:tap('轉向 ↻')
  tap('確認');tap('關閉')
 def connected():
  return p.evaluate('()=>{const {park,net}=debugPark();return park.items.filter(o=>[7,8].includes(o.k)&&net.linked(o)).length===2}')
 snap('built');assert connected()
 p.locator('#menu').tap();tap('存檔');tap('關閉')
 p.reload(wait_until="networkidle");p.locator('#menu').tap();tap('讀檔');snap('loaded')
 assert connected()
 p.evaluate("""()=>document.querySelector("#open").addEventListener("click",()=>{const {park}=debugPark()
 for(const k of [7,8])for(let i=0;i<(k===7?3:2);i++)park.people.push({outfit:i,x:0,z:40,money:50,fav:1,hunger:k===7?99:0,tired:k===8?99:0,happy:80,target:park.items.find(o=>o.k===k).id,state:"queue",wait:6,last:0,visits:0,lane:0})},{once:true})""")
 p.locator('#open').tap()
 p.wait_for_function("debugPark().park.people.filter(p=>p.state==='ride').length>=5")
 snap('busy')
 import base64
 # Place the camera before the crowd and building LOD updates.
 url=p.evaluate("""()=>new Promise(resolve=>{
   const {cam,renderer,views}=debugPark(),draw=renderer.render
   views.set(-1,{root:{position:cam.position},detail(){
     cam.position.set(2.6,2.2,40.1);cam.lookAt(0,1.4,37.2)
   }})
   renderer.render=function(scene,camera){
     draw.call(this,scene,camera)
     if(camera!==cam)return
     this.render=draw
     views.delete(-1)
     resolve(this.domElement.toDataURL("image/jpeg",.95))
   }
 })""")
 (out/'guests.jpg').write_bytes(base64.b64decode(url.split(',')[1]))
 p.wait_for_function('debugPark().park.people.slice(0,5).every(p=>p.visits>=1)')
 assert p.evaluate('debugPark().park.items.find(o=>o.k===7).earned')==15
 assert not errors,errors
 b.close()
 print('pass')
