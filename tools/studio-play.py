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
 try:
  if 'modules' in sys.argv:
   play();draw();click('#menu');click('沙盒新局');click('建立');draw()
   click('＋ 建造');click('星環飛車 $5200');land(0,20);click('自由軌道工坊');draw()
   for i,label in enumerate(['直行','彎道','環形','螺旋','起伏','提升','推進','減速']):
    click('從月台開始');p.locator('aside .row').filter(has_text='螺旋').get_by_text(label,exact=True).tap();click('放置這段');click('自動接軌')
    p.locator('aside').evaluate('e=>e.scrollTop=0')
    draw('module'+str(i))
    print(label,p.locator('aside p').inner_text()[:48])
    assert state()['closed'] and not state()['issue'] and '安全' in p.locator('aside p').inner_text()
   sys.exit(0)
  if 'dual' in sys.argv:
   play();draw();click('#menu');click('經營新局');click('建立');draw()
   click('步道');land(0,44);click('確認');click('取消')
   click('＋ 建造');click('星環飛車 $5200');land(0,20);click('自由軌道工坊');draw('start')
   click('從月台開始');click('起伏');draw('preview')
   for label,value in [('段長','22'),('轉向','-10'),('升降','3'),('傾斜','5')]:
    p.get_by_label(label,exact=True).fill(value)
   draw('adjust');click('起伏');click('放置這段');before=state()['points'];assert len(before)==9
   click('專業編輯');assert state()['points']==before and not state()['closed']
   click('逐段建造');click('環形');draw('ring');click('放置這段');click('自動接軌');draw('joined')
   def signature():return (state()['points'],p.locator('aside h2').inner_text(),p.locator('aside p').inner_text())
   closed=signature()
   assert state()['closed'] and not state()['issue'] and '安全' in closed[2],closed
   print('joined',len(closed[0]),closed[1:])
   click('專業編輯');assert signature()==closed
   click('負荷熱圖');click('多段起點');click('›');click('›');click('全推進')
   assert all(a[4]==2 for a in state()['points'][2:5]);draw('range')
   click('↶');assert signature()==closed
   click('多段起點');click('‹');click('區間平滑')
   assert state()['points']!=closed[0]
   click('↶');click('逐段建造');assert signature()==closed
   click('確認');draw('built')
   assert state()['park']['items'][-1]['points']==closed[0]
   click('親乘試車')
   for i in range(8):draw('ride'+str(i),2.6)
   draw('finish',6);assert state()['park']['items'][-1]['ready']
   click('↩ 返回管理');click('#open');draw('paying',70)
   bld=state()['park']['items'][-1]
   assert bld['reactions'] and bld['earned']
   print('dual passed',bld['earned'],bld['reactions'],b.version)
   sys.exit(0)
  if 'fit' in sys.argv:
   for name in ['edge','demo']:
    play();draw();click('#menu');click('示範園' if name=='demo' else '沙盒新局');click('建立');draw()
    old=state()['park']['items']
    if name=='edge':
     click('＋ 建造');click('星環飛車 $5200');land(-44,-28)
    else:
     land(-24,-20);click('移動 / 編軌')
    click('自由軌道工坊');draw()
    for i,label in enumerate(['海風家庭','雷霆俯衝','雲上巡航','雙灣交錯']):
     click(label);draw(name+str(i))
     print(name,label,state()['station'],state()['issue'],p.locator('aside p').inner_text()[:64],flush=True)
     assert not state()['issue'] and state()['park']['items']==old
    click('專業編輯');click('海風家庭');previous=state()['points']
    for action in ['左轉','右轉','抬高','降低','平滑']:
     click(action);assert state()['points']!=previous
     click('↶');assert state()['points']==previous
    click('取消')
   assert not errors,errors
   sys.exit(0)
  play();draw();click('#menu');click('經營新局');click('建立');draw()
  click('步道');land(0,44);click('確認');click('取消')
  click('＋ 建造');click('星環飛車 $5200');land(0,20);click('自由軌道工坊');draw('entry')
  assert not state()['issue'],state()['issue']
  original=state()['points']
  click('雷霆俯衝');click('取消')
  assert len(state()['park']['items'])==2 and state()['park']['cash']==9980
  click('＋ 建造');click('星環飛車 $5200');land(0,20);click('自由軌道工坊');draw()
  click('專業編輯');click('從車站畫');click('確認');assert not state()['closed']
  for x,z in [(15,11),(17,-3),(12,-14),(0,-17),(-13,-13),(-17,0),(-14,12)]:
   tap(*p.evaluate('a=>nodePoint(a)',[x,2,z]))
  click('閉合回站');draw('hand');print('hand',state()['issue'])
  assert state()['closed'] and not state()['issue'],state()['issue']
  click('海風家庭');draw()
  x,y=p.evaluate('nodeAt(2)')
  if touch:
   c=p.context.new_cdp_session(p)
   for kind,pts in [('touchStart',[dict(x=x,y=y)]),('touchMove',[dict(x=x+8,y=y-3)]),('touchEnd',[])]:c.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=pts))
  else:
   p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+8,y-3,steps=3);p.mouse.up()
  assert state()['points']!=original
  click('↶');assert state()['points']==original
  click('↷');assert state()['points']!=original
  click('插入');assert len(state()['points'])==len(original)+1
  click('刪除 4')
  click('進階');p.get_by_label('高度',exact=True).fill('41');p.get_by_label('高度',exact=True).dispatch_event('change')
  assert not state()['issue'] and '危險' in p.locator('aside p').inner_text();draw('unsafe')
  for name,stem in [('海風家庭','family'),('雲上巡航','vista'),('雙灣交錯','crossing'),('雷霆俯衝','fast')]:
   click(name);assert not state()['issue'],state()['issue']
   p.locator('aside').evaluate('e=>e.scrollTop=e.scrollHeight')
   draw(stem);print(name,p.locator('aside').inner_text()[-135:])
  click('保存藍圖');click('海風家庭');click('套用 · 晴灣特快')
  click('確認');draw('built')
  assert len(state()['park']['items'])==3
  if touch:click('前排')
  else:click("舒適視角")
  click('親乘試車')
  assert state()['mode']=='乘坐'
  for i in range(5):draw('ride'+str(i),3)
  draw('end',12);assert state()['park']['items'][-1]['ready']
  click('↩ 返回管理');click('#open')
  draw('operating',55);ride=state()['park']['items'][-1];print('sales',ride['earned'],ride['reactions'])
  assert ride['earned'] and ride['reactions']
  land(0,38);draw('status')
  assert '滿意加成' in p.locator('aside').inner_text()
  if not ride['clock']:
   draw('',3);ride=state()['park']['items'][-1]
  assert ride['clock']>0
  click('移動 / 編軌');assert state().get('points') is None
  click('拆除');assert len(state()['park']['items'])==3
  if touch:
   p.set_viewport_size(dict(width=390,height=844));draw('portrait')
   p.set_viewport_size(dict(width=844,height=390));draw()
  click('#menu');click('存檔');saved=state()['park']
  play();click('#menu');click('讀檔');draw('loaded')
  assert state()['park']['items'][-1]['points']==saved['items'][-1]['points']
  assert state()['park']['items'][-1]['earned']==ride['earned']
  assert state()['park']['items'][-1]['clock']==ride['clock']
  if not touch:
   p.mouse.move(270,340);p.mouse.wheel(0,-1250);p.wait_for_timeout(120);draw("close")
  print('passed',device,b.version)
 finally:
  print('errors',errors);print(p.locator('aside').inner_text()[:230]);p.screenshot(path=out/'last.jpg');b.close()
