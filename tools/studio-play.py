"""Normal pointer/touch path, manual frame clock for software rendering only."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
url,folder,device=sys.argv[1:4]
out=Path(folder);out.mkdir(exist_ok=True,parents=True)
touch=device=='mobile'
probe="""
window.populate=source=>{
 load(source); speed=0
 const ride=park.items.find(x=>x.k===1)
 for(let i=0;i<180 && ride.clock;i++)step(park,net)
 return [park.people.length,ride.clock]
}
window.measureEdit=length=>{
 const original=[...views.values()].map(v=>v.root)
 const start=performance.now()
 sketch.options[0]=length
 updateWorks()
 const cpu=performance.now()
 frame(last)
 const submit=performance.now()
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 return {guests:park.people.length,changeMs:cpu-start,submitMs:submit-cpu,totalMs:performance.now()-start,
  rebuilt:works.rebuilt,parts:works.parts.size,unchanged:original.every((o,i)=>o===[...views.values()][i].root),
  geometries:renderer.info.memory.geometries,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
}
window.sketchRef=()=>sketch;window.oldHidden=()=>[...views.values()].some(v=>!v.root.visible)
window.workState=()=>({placed:[...works.parts.values()].filter(m=>m.group.name==="placed").length,next:[...works.parts.values()].filter(m=>m.group.name==="next").length,issue:works.issue,warning:works.warning,changed:works.rebuilt})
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
  if 'bench' in sys.argv:
   import subprocess,statistics
   play();draw()
   print('fixture',p.evaluate('s=>populate(s)',subprocess.check_output(['node','tools/fixture.mjs'],text=True)))
   draw('populated');land(-24,-20);click('移動 / 編軌');click('自由軌道工坊')
   click('專業編輯');click('海風家庭');click('延伸末端');click('直行');draw('edit')
   samples=[p.evaluate('n=>measureEdit(n)',length) for length in (8,10,12,9,11,8,10,12)][3:]
   (out/'edit.json').write_text(json.dumps(samples,indent=2))
   print('median ms',{k:statistics.median(r[k] for r in samples) for k in ('changeMs','submitMs','totalMs')})
   assert all(r['guests']>=120 and r['unchanged'] and r['rebuilt']<r['parts'] for r in samples)
   draw('updated');sys.exit(0)
  if 'construction' in sys.argv:
   import base64,tempfile,subprocess
   video=tempfile.TemporaryDirectory()
   c=p.context.new_cdp_session(p);frames=[]
   def capture(data):
    c.send('Page.screencastFrameAck',{'sessionId':data['sessionId']})
    file=Path(video.name)/('%06d.jpg'%len(frames));file.write_bytes(base64.b64decode(data['data']));frames.append(file)
   c.on('Page.screencastFrame',capture)
   play();draw();click('#menu');click('經營新局');click('建立');draw()
   click('步道');land(0,44);click('確認');click('取消')
   click('＋ 建造');click('星環飛車 $5200');land(0,20);click('自由軌道工坊');draw()
   c.send('Page.startScreencast',{'format':'jpeg','quality':87,'everyNthFrame':1})
   click('專業編輯');draw('closed');click('從月台開始');draw('station')
   def check():
    data=p.evaluate("workState()")
    print(data,flush=True);assert data['next']>0 and data['placed']==len(state()['points'])-1 and not data['issue']
   check()
   click('放置這段');draw('straight');check()
   click('彎道');draw('bend');click('放置這段');draw('banked');check()
   click('提升');click('放置這段');draw('rise');check()
   click('直行');p.get_by_label('升降',exact=True).fill('-4');draw('downPreview')
   click('放置這段');draw('down')
   assert '高度' in p.evaluate('workState().issue')
   saved=state()['points'];click('放置這段');assert state()['points']==saved
   click('螺旋');draw('helix');click('放置這段');draw('placedHelix')
   assert len(state()['points'])==len(saved)+12
   click('↶');draw('undo');assert state()['points']==saved
   click('↷');draw('redo');assert len(state()['points'])==len(saved)+12
   click('↶');click('直行');draw()
   x,y=p.evaluate('nodeAt(4)');print('drag start',x,y)
   def drag(kind,xy=None):
    c.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=xy[0],y=xy[1])] if xy else []))
   drag('touchStart',(x,y));drag('touchMove',(x-19,y-6));p.wait_for_timeout(140);draw('dragLive')
   assert state()['points']!=saved and p.evaluate('workState().changed')>0
   drag('touchEnd');draw('dragEnd');click('↶');assert state()['points']==saved
   click('下一段');draw()
   x,y=p.evaluate('()=>{const list=sketchRef().samples.filter(s=>s.segment===2);return sketchRef().screen(list[Math.floor(list.length/2)].p.toArray())}')
   tap(x,y);draw('selection');print('picked',state()['index'])
   assert state()['index']==3
   click('插入');assert len(state()['points'])==len(saved)+1
   click('刪除 5');click('↶');click('↶');assert state()['points']==saved
   for label,value in [('水平長度','11'),('側傾°','18'),('高度','4'),('入坡°','10')]:
    slider=p.get_by_label(label,exact=True);slider.fill(value);slider.dispatch_event('change');draw('edit'+value)
   click('入段 · 滑行');assert state()['points'][2][4]==1
   click('逐段建造');before=state()['points'];draw('plan');click('專業編輯');draw('back3d')
   assert before==state()['points']
   click('取消');assert len(state()['park']['items'])==2 and p.evaluate("!sketchRef()")
   click('#menu');click('回到全景');draw()
   click('＋ 建造');click('星環飛車 $5200');land(0,20);click('自由軌道工坊');click('專業編輯')
   click('從月台開始');click('起伏');click('放置這段');click('環形');click('放置這段');draw('beforeJoin')
   click('自動接軌');draw('joined')
   assert not state()['issue'] and state()['closed'] and not p.evaluate('workState().next')
   track=state()['points'];click('確認');draw('finished');assert state()['park']['items'][-1]['points']==track
   click('移動 / 編軌');click('自由軌道工坊');click('雷霆俯衝');draw('replace')
   assert p.evaluate('oldHidden()')
   click('取消');draw('restored');assert not p.evaluate('oldHidden()')
   assert state()['park']['items'][-1]['points']==track
   click('#menu');click('回到全景');draw();land(0,38);click('親乘試車')
   for j in range(9):draw('ride'+str(j),2.6)
   draw('end',3);assert state()['park']['items'][-1]['ready']
   print('trial complete',b.version)
   def encode():
    p.wait_for_timeout(300);c.send('Page.stopScreencast')
    assert len(frames)>12,len(frames)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','6','-i',str(Path(video.name)/'%06d.jpg'),'-c:v','libx264','-pix_fmt','yuv420p','-movflags','faststart',str(out/'touch.mp4')],check=True)
    print('captured',len(frames))
   encode();sys.exit(0)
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
