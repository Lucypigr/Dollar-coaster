"""Normal pointer/touch path, manual frame clock for software rendering only."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
url,folder,device=sys.argv[1:4]
out=Path(folder);out.mkdir(exist_ok=True,parents=True)
touch=device=='mobile'
probe="""
window.sample=()=>({park,mode,station:[draft?.x,draft?.z],points:draft?.points,closed:sketch?.closed,issue:invalid(),index:sketch?.index})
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
 import tempfile,subprocess
 gap='gap' in sys.argv
 def car():return state()['park']['items'][-1]
 def slider(name,value):
  r=p.get_by_label(name,exact=True);r.fill(str(value))
  if r.input_value()==str(value):r.dispatch_event('change')
 try:
  play();draw();click('#menu');click('沙盒新局');click('建立');draw()
  assert state()['park']['expanded']
  click('步道')
  for x,z in [(0,44),(4,44),(8,44),(12,44),(12,40)]:
   land(x,z);click('確認')
  click('取消');print('roads',[(o['x'],o['z']) for o in state()['park']['items']])
  click('＋ 建造');click('星環飛車 $5200');land(0,20);click('自由軌道工坊')
  click('長灣縱走');print('layout',len(state()['points']),state()['issue'])
  assert len(state()['points'])>80 and not state()['issue']
  click('緩推');assert state()['points'][2][6]==10
  click('強推');assert state()['points'][2][6]==28
  click('↶');click('↶')
  click('專業編輯');draw('long')
  click('車站與配色')
  p.get_by_text('朝右',exact=True).nth(1).tap();p.get_by_text('前中',exact=True).first.tap()
  click('海藍');click('車廂');p.get_by_label('主色',exact=True).fill('#fc2781');draw('paint')
  print('station',p.locator('aside').inner_text()[:55]);click('完成客製')
  if gap:
   slider('區段',4);click('建立斷軌');assert state()['points'][3][6]==-8
   draw('cut');click('定位問題段');draw('near')
  else:
   slider('推進目標',10);assert state()['points'][2][6]==10
   draw('boost')
  print('before',state()['issue'],p.locator('aside').inner_text()[:100])
  click('確認');draw('built');assert car()['gates']==[1,4] and car()['paint'][4]==0xfc2781
  click('親乘試車');assert state()['mode']=='乘坐'
  if gap:
   with tempfile.TemporaryDirectory() as tmp:
    for i in range(120):
     draw('',.2)
     p.screenshot(path=Path(tmp)/('%03d.jpg'%i),quality=92)
     if not car()['test']:break
    print('frames',i+1,car()['trialReport'])
    assert car()['lastIncident']['hit'] and car()['lastIncident']['stopped']
    subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','5','-i',tmp+'/%03d.jpg','-c:v','libx264','-pix_fmt','yuv420p','-movflags','faststart',str(out/'gap.mp4')],check=True)
   click('返回設施')
  else:
   with tempfile.TemporaryDirectory() as tmp:
    for i in range(46):
     draw('',.4 if i<16 else 4)
     p.screenshot(path=Path(tmp)/('%03d.jpg'%i),quality=92)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','5','-i',tmp+'/%03d.jpg','-c:v','libx264','-pix_fmt','yuv420p','-movflags','faststart',str(out/'long.mp4')],check=True)
   draw('arrive',20);print(car()['trialReport']);assert car()['ready']
   click('↩ 返回管理');click('#open');draw('paying',14);draw('return',141)
   print('operating',car()['earned'],car()['reactions']);assert car()['reactions']>0
  click('#menu');click('存檔');saved=car()
  play();click('#menu');click('讀檔');draw('loaded')
  for k in ['points','gates','paint','earned','clock','trialReport']:assert car()[k]==saved[k],k
  print('passed',device,b.version)
 finally:
  print('errors',errors);print(p.locator('aside').inner_text()[:230]);p.screenshot(path=out/'last.jpg');b.close()
