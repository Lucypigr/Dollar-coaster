"""Place a raised maple, move it, save and restore through the touch UI."""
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
 def check(name,x=None):
  snap(name)
  state=p.evaluate("""()=>new Promise(resolve=>{
   const {park,renderer,cam}=debugPark(),render=renderer.render
   renderer.render=function(scene,camera){
     render.call(this,scene,camera)
     if(camera!==cam)return
     renderer.render=render
     const trees=park.items.filter(b=>b.k===11)
     const wood=scene.children.filter(m=>m.isInstancedMesh&&m.visible&&m.material.bumpMap&&m.material.bumpScale===.023)
     const crowns=scene.children.filter(m=>m.children.some(c=>c.name==='Maple branchlets'))
     resolve([crowns.map(m=>[m.count,m.children[0].count]),trees.map(b=>[b.x,b.z,b.h,b.id]),wood.map(m=>[m.count,...[12,13,14,5].map(i=>m.instanceMatrix.array[i])])])
   }
  })""")
  crowns,trees,wood=state
  assert crowns==([] if x is None else [[24,0]]),state
  print(name,trees,wood,flush=True)
  if x is None:
   assert trees==[] and wood==[]
   return
  assert len(trees)==len(wood)==1 and trees[0][:3]==[x,28,.25]
  assert wood[0][:4]==[1,x,0,28] and abs(wood[0][4]-(1+.25/4.61))<1e-6
  return trees[0][-1]
 tap('＋ 建造');tap('楓樹 $25');point(-12,28);tap('高度 0');tap('轉向 ↻')
 tap('確認');tap('關閉');tree=check('placed',-12)
 point(-12,28);tap('移動');point(0,28);tap('確認');tap('關閉')
 assert check('moved',0)==tree
 p.locator('#menu').tap();tap('存檔');tap('關閉')
 point(0,28);tap('拆除');check('removed')
 tap('↶ 復原');assert check('restored',0)==tree
 p.reload(wait_until='networkidle');p.locator('#menu').tap();tap('讀檔')
 assert check('loaded',0)==tree
 assert not errors,errors
 b.close()
 print('pass')
