"""Normal pointer/touch path, manual frame clock for software rendering only."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
url,folder,device=sys.argv[1:4]
out=Path(folder);out.mkdir(exist_ok=True,parents=True)
touch=device=='mobile'
probe="""
Object.defineProperty(window,"park",{get:()=>park});Object.defineProperty(window,"net",{get:()=>net});Object.assign(window,{step,profile,ridePhase})
window.sample=()=>({park,mode,points:draft?.points,closed:sketch?.closed,issue:invalid(),index:sketch?.index})
window.frameAt=(seconds=0)=>{
 for(let i=0;i<Math.round(seconds*5);i++)step(park,net)
 frame(last);hud()
}
window.projectGround=([x,z])=>{let v=new T.Vector3(x,0,z).project(cam);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]}
window.nodePoint=a=>sketch.screen(a);window.nodeAt=i=>sketch.screen(sketch.nodes[i])
"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844 if touch else 1240,'height':390 if touch else 740},has_touch=touch,is_mobile=touch)
 p.set_default_timeout(25000)
 p.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
 def patch(route):
  r=route.fetch();route.fulfill(response=r,body=r.text()+'\n'+probe)
 p.route('**/main.ts*',patch)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('dialog',lambda d:d.accept("晴灣特快"))
 def play():
  p.goto(url,wait_until="networkidle")
  p.wait_for_function("window.sample && debugPark().stone.lightMap.image?.width===1024")
 def draw(name='',t=0):
  p.evaluate("t=>frameAt(t)",t)
  if name:p.screenshot(path=out/(name+'.jpg'),quality=90)
  assert not errors,errors
 def click(s):
  el=p.locator(s) if s.startswith("#") else p.get_by_text(s,exact=True)
  (el.tap if touch else el.click)()
 def tap(x,y):(p.touchscreen.tap if touch else p.mouse.click)(x,y)
 def land(x,z):tap(*p.evaluate('a=>projectGround(a)',[x,z]))
 def state():return p.evaluate('sample()')
 try:
  play();draw();click('#menu');click('經營新局');click('建立');draw()
  click('步道');land(0,44);click('確認');click('取消')
  click('＋ 建造');click('星環飛車 $5200');land(0,20);click('自由軌道工坊');draw('entry')
  click('專業編輯');click('雷霆俯衝')
  for _ in range(3):click('›')
  click('動力 · 煞車')
  assert '危險' in p.locator('aside p').inner_text()
  click('定位問題段');p.locator('aside').evaluate('e=>e.scrollTop=0');draw('warning')
  click('看全線');draw();click('保存藍圖');click('確認');draw('committed')
  def car():return state()['park']['items'][-1]
  click('風險營運');assert not car()['ready']
  click('開始試車');draw('empty',18)
  assert car()['incident']['trial'] and car()['batch']==0 and car()['earned']==0
  draw('',9);assert car()['tested'] and not car()['ready']
  click('風險營運');draw('confirm');click('暫不開放');assert not car()['ready']
  click('風險營運');click('承擔風險並開放');assert car()['ready']
  click('#open');click('#menu');click('存檔');click('關閉')
  def seeded(seed):
   p.evaluate("""seed=>{
   Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
   for(let i=0;i<250;i++){step(park,net);const b=park.items.at(-1);if(b.clock)break}
   }""",seed)
  seeded(11);draw('dispatch')
  assert car()['clock'] and not car()['incident']
  click('#menu');click('讀檔');draw()
  seeded(10);assert car()['clock'] and car()['batch']==8
  land(0,38)
  click('觀察列車')
  p.evaluate("""()=>{const b=park.items.at(-1);const stop=profile(b.points).seconds[b.hazard.index]
   for(let i=0;i<200&&ridePhase(b)<stop-.65;i++)step(park,net)}""")
  for i in range(12):draw('impact%02d'%i,.2)
  ev=car()['incident'];assert ev['hit'] and ev['loss']==0
  print('moving',ev['elapsed'],ev['hit'])
  assert ev['kind']=='脫軌' and not ev.get('stopped')
  click('#menu');click('存檔');before=state()['park'];click('讀檔');draw('resume')
  assert state()['park']['cash']==before['cash'] and car()['incident']==ev
  click('#menu');click('回到全景');draw();land(0,38);click('車上視角');draw('cab');assert state()['mode']=='乘坐'
  click('↩ 返回管理');click('#menu');click('回到全景');draw();land(0,38);click('觀察列車')
  for i in range(8):draw('fall%02d'%i,.4)
  draw('evacuate',.4);draw('stopped',12);print('settlement',car()['lastIncident']);assert car()['lastIncident']['loss'] and car()['lastIncident']['injured']
  assert car()['age']>=180 and not car()['clock'] and not any(v['state']=='ride' for v in state()['park']['people'])
  click('#menu');click('回到全景');draw();land(0,38);draw('damage')
  click('派工維修 $60');draw('',9);assert car()['age']==0 and not car()['ready']
  click('移動 / 編軌');click('自由軌道工坊');click('海風家庭');click('確認')
  click('開始試車');draw('reopen',21);assert car()['ready']
  draw('revenue',30);assert car()['earned']>before['items'][-1]['earned']
  print('repaired and reopened',car()['earned'],car()['reactions'])
 finally:
  print('errors',errors);print(p.locator('aside').inner_text()[:220]);p.screenshot(path=out/'last.jpg');b.close()
