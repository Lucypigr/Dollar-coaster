"""Record the simulation clock, not the speed of the software renderer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, subprocess, tempfile, json, os, re
src,out=map(Path,sys.argv[1:3])
out.mkdir(exist_ok=True,parents=True)
probe="""
window.flightSeats=()=>{
 const view=views.get(window.filmRide.id);
 return view.seats.map(o=>{o.updateWorldMatrix(true,false);return o.matrixWorld.toArray()});
};
window.transitSnapshot=k=>{
 const b=park.items.find(o=>o.k===k);
 window.filmRide=b;
 return [b.clock,b.earned,b.reverseCable,park.people.map(p=>[p.uid,p.seat,p.money,p.visits,p.state,p.x,p.z])];
};
window.pickRide=()=>inspect(window.filmRide);
window.seatCheck=()=>{
 const b=window.filmRide;
 return [ridePhase(b,acc),cam.position.distanceTo(views.get(b.id).seats[0].getWorldPosition(new T.Vector3())),cam.quaternion.length()];
};
window.guestTap=uid=>{
 const p=park.people.find(p=>p.uid===uid);
 const q=new T.Vector3(p.x,1.23,p.z).project(cam);
 return [(1+q.x)*innerWidth/2,(1-q.y)*innerHeight/2,p.thought];
};
window.setupQueue=raw=>{
    mode="管理";park=validate(JSON.parse(raw));speed=1;acc=0;update();hud();
    window.filmRide=park.items.find(b=>b.k===14);
    window.trace={};
    let seed=83;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
   };
window.setup=([raw,detail,liveRide])=>{
 mode="管理";park=validate(JSON.parse(raw));speed=1;acc=0;focus.set(0,4,0);pitch=.53;yaw=-.44;dist=35;
 if(!detail&&park.items.at(-1).k===22){focus.y=6.8;dist=30}
 if(detail){focus.set(0,1.4,3);dist=19;pitch=.87;yaw=-.28}
 if(detail&&park.items.at(-1).k===26){focus.set(0,1.52,11.6);dist=8.4;pitch=.63;yaw=-1.93}
 update();hud();
 window.filmRide=liveRide?park.items.find(o=>o.k===liveRide):park.items.at(-1);
 const b=window.filmRide;
 if(liveRide){
   focus.set(b.x-5,2,b.z);yaw=-1.34;pitch=.83;dist=27;
   let seed=83;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
   const riders=park.people.filter(p=>p.target===b.id&&p.state==="ride");
   if(!riders.length||riders.length!==b.batch)throw Error("missing departure");
   window.filmIds=riders.map(p=>p.uid);
   return [b.clock,b.cycle,b.batch]
 }
 const base=park.people[0];
 for(let j=1;j<types[b.k][4];j++)park.people.push({...structuredClone(base),uid:park.nextGuest++,outfit:j%5,wait:base.wait-j*.08});
 if(detail)park.people.forEach((p,i)=>{p.x=((i%4)-1.5)*.81;p.z=types[b.k][1]*2+.56+Math.floor(i/4)*.8});
 Math.random=()=>.99;
 spacing.remember(park);step(park,net,.2);
 if(b.batch!==types[b.k][4])throw Error("batch "+b.batch)
 return [b.clock,b.cycle,b.batch]
}
window.sample=(ticks,part,fp,draw)=>{
 const b=window.filmRide
 for(let i=0;i<ticks;i++){spacing.remember(park);step(park,net,.2)}
 acc=part
 if(fp&&mode!=="乘坐")enter(b.id)
 if(draw){hud();frame(last);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}
 if(!cam.position.toArray().every(Number.isFinite)||gl.getError())throw Error("draw")
 return [b.k,b.clock,b.batch,b.earned,mode,park.people.filter(p=>p.state==="ride"&&p.target===b.id&&(!window.filmIds||window.filmIds.includes(p.uid))).length,park.people.length,mode==="乘坐"?0:Math.hypot(b.x-cam.position.x,b.z-cam.position.z)]
}
"""
midway_test=os.getenv("MIDWAY_VIEW")=="1"
tour=os.getenv("TOUR_VIEW")=="1"
speech=os.getenv("SPEECH_VIEW")=="1"
queue_view=speech or os.getenv("QUEUE_VIEW")=="1"
lock=os.getenv("LOCK_VIEW")=="1"
lens=os.getenv('LENS_VIEW')=='1'
turn=os.getenv('DISK_TURN')=='1'
gate=os.getenv('GATE_VIEW')
live=src.is_file()
detail=not live and os.getenv('BOARDING')=='1'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
 def patch(route):
  r=route.fetch()
  source=r.text()
  if os.getenv("DARK_CAR"):
   marker="crowd.reset();"
   assert source.count(marker)==1
   source=source.replace(marker,"""if(window.filmRide && window.carView){
     const ride=window.filmRide;
     const at=(x,y,z)=>new T.Vector3(x,y,z).applyAxisAngle(localUp,ride.a).add(new T.Vector3(ride.x,0,ride.z));
     const dock=window.carView==="dock";
     cam.position.copy(dock?at(4.9,3.8,12.7):at(3.8,3.8,-4.9));
     cam.lookAt(dock?at(0,1.5,9):at(.05,1.37,-8.6));
     cam.updateMatrixWorld();
   }
   """+marker)
  if os.getenv('FOOT_VIEW'):
   marker='if (!draft && !terrain) guests.draw'
   assert marker in source
   source=source.replace(marker,"""if(window.footView){
      const seat=views.get(window.filmRide.id).seats[0];
      const at=(x,y,z)=>seat.localToWorld(cam.position.clone().set(x,y,z));
      cam.position.copy(at(-1.23,-.37,-1.63));
      cam.lookAt(at(0,-1.05,-.28));
      cam.updateMatrixWorld();
   }
   """+marker)
  if gate:
   marker="crowd.reset();"
   assert source.count(marker)==1
   source=source.replace(marker,"""if(window.filmRide){
     const ride=window.filmRide;
     const sign=window.rear?-1:1;
     const r=types[ride.k][1]*2;
     const at=(x,y,z)=>new T.Vector3(x,y,sign*(r+z)).applyAxisAngle(localUp,ride.a).add(new T.Vector3(ride.x,0,ride.z));
     cam.position.copy(at(3.1,window.aisle?6.7:3.1,4.5));
     cam.lookAt(at(0,1.13,window.aisle ? .4:-.55));
     cam.updateMatrixWorld();
   }
   """+marker)
  if queue_view:
   marker="crowd.reset();"
   assert source.count(marker)==1
   source=source.replace(marker,"""if(window.filmRide){
     const ride=window.filmRide;
     cam.position.set(ride.x-14.9,7.2,ride.z+1.3);
     cam.lookAt(ride.x-14.9,.7,ride.z);
     cam.updateMatrixWorld();
   }
   """+marker)
   marker="if (!draft && !terrain) guests.draw"
   assert source.count(marker)==1
   source=source.replace(marker,"if(window.trace && [216,217].includes(p.uid))window.trace[p.uid]=dummy.position.toArray();"+marker)
  if lock:
   marker="crowd.reset();"
   assert source.count(marker)==1
   source=source.replace(marker,"""if(window.filmRide){
     const seat=views.get(window.filmRide.id).seats[0];
     const at=(x,y,z)=>seat.localToWorld(cam.position.clone().set(x,y,z));
     cam.position.copy(at(1.1,.10,-1.96));
     cam.lookAt(at(0,-.49,-.17));
     cam.updateMatrixWorld();
   }
   """+marker)
  if turn:
   marker="crowd.reset();"
   assert source.count(marker)==1
   source=source.replace(marker,"""if(window.filmRide){
     cam.position.set(-5.7,3.35,-2.55);
     cam.lookAt(-2.72,1.78,-.89);
     cam.updateMatrixWorld();
   }
   """+marker)
  version=re.search(r'夢境樂園 · (\d+\.\d+\.\d+)',source)
  assert version, 'Missing game version'
  route.fulfill(response=r,body=source+'\nwindow.filmVersion='+json.dumps(version.group(1))+';\n'+probe)
 p.route('**/main.ts*',patch)
 p.goto(os.getenv("PARK_URL","http://127.0.0.1:5160"),wait_until='networkidle')
 p.wait_for_function('window.setup&&debugPark().stone.lightMap.image?.width===1024')
 for k in map(int,sys.argv[3:]):
  if queue_view:
   assert live and k==14
   p.evaluate("setupQueue",src.read_text())
   total,cycle,n=3,3,8
  else:total,cycle,n=p.evaluate('setup',[(src if live else src/f'queue{k}.json').read_text(),detail,k if live else 0])
  dwell=(total-cycle)/2
  if os.getenv("DARK_CAR"):
   assert k in (27,29)
   done=0
   for label,u in [("dock",0),("approach",.477),("flash",.5),("retreat",.521)]:
    sec=dwell+cycle*u
    ticks=int(sec*5)
    p.evaluate("label=>window.carView=label",label)
    state=p.evaluate("x=>sample(...x)",[ticks-done,sec-ticks*.2,False,True])
    assert state[5]==n and not errors
    p.locator("canvas").first.screenshot(path=out/f"{k}-{label}.jpg")
    done=ticks
   continue
  if os.getenv("TRANSIT_SAVE"):
   assert k in (20,22,27,29,30)
   ticks=int(total*2.5)
   p.evaluate("i=>sample(i,0,false,true)",ticks)
   if k in (22,27,29):anchors=p.evaluate("flightSeats()")
   before=p.evaluate("transitSnapshot",k)
   assert before[0]>0 and len(before[3])==n and all(r[4]=="ride" for r in before[3])
   p.locator("#menu").tap()
   p.get_by_text("存檔",exact=True).tap()
   assert p.evaluate("!!localStorage['dreamscape.v1']")
   p.reload(wait_until="networkidle")
   p.wait_for_function("window.setup&&debugPark().stone.lightMap.image?.width===1024")
   p.locator("#menu").tap()
   p.get_by_text("讀檔",exact=True).tap()
   assert p.evaluate("transitSnapshot",k)==before
   assert not p.get_by_text("讀檔",exact=True).is_visible()
   if k in (22,27,29):
    p.evaluate("sample(0,0,false,true)")
    restored=p.evaluate("flightSeats()")
    assert len(restored)==len(anchors)==n
    error=max(abs(a-b) for row,other in zip(anchors,restored) for a,b in zip(row,other))
    print("maximum anchor error",error,flush=True)
    assert error<1e-6
   p.evaluate("Math.random=()=>.99")
   p.evaluate("i=>sample(i,0,false,true)",round(total*5)-ticks+1)
   after=p.evaluate("transitSnapshot",k)
   assert after[0]==0 and after[1]==before[1] and len(after[3])==n
   assert all(r[1] is None and r[3]==1 and (abs(r[6]-(12 if k==22 else 16))<2 if k in (22,27,29) else r[6]<-18) for r in after[3]),after
   if k==30:assert after[2] and not before[2]
   assert not errors,errors
   print("restored",k,before,after,flush=True)
   p.screenshot(path=out/f"arrival-{k}.jpg",quality=92)
   continue
  if os.getenv('MIDWAY_KEYS'):
   p.evaluate("pickRide()")
   p.get_by_text("搭乘",exact=True).tap()
   t=dwell+cycle*(9 if k==28 else 6)/48
   tick=int(t*5)
   p.evaluate("x=>sample(...x)",[tick,t-tick*.2,False,True])
   controls=p.locator("footer [data-action]")
   assert controls.count()==(1 if k==28 else 3)
   for _ in range(3):p.locator("#speed").tap()
   p.evaluate("sample(0,0,false,true)")
   assert not p.locator("footer [data-action]:enabled").count()
   p.keyboard.press("f")
   p.locator("#speed").tap()
   p.evaluate("sample(0,0,false,true)")
   assert p.locator("footer [data-action]:enabled").count()==controls.count()
   for key,expected in ([("f","花燈 1/4")] if k==28 else [("a","內線"),("d","外線"),("f","衝刺中")]):
    p.keyboard.press(key)
    label=p.locator("#hint").inner_text()
    assert expected in label,(k,label)
    print(k,key,label,flush=True)
   p.locator("footer button").first.tap()
   assert not errors and not controls.count()
   continue
  print(k,total,cycle,n,flush=True)
  if os.getenv('FOOT_VIEW'):
   p.evaluate("window.footView=true")
   print(p.evaluate('ticks=>sample(ticks,0,false,true)',int((dwell+1)*5)))
   p.locator("canvas").first.screenshot(path=out/f"{k}.jpg")
   assert not errors,errors
   continue
  with tempfile.TemporaryDirectory() as temp:
   distances=[]
   last=0
   # Record arrival, then the complete powered cycle and unload, at 2 Hz.
   times=[i/2 for i in range(2*total+1)]
   if detail:times=[i/4 for i in range(round(4*(dwell+2)))]+[total-dwell-2+i/4 for i in range(round(4*(dwell+2))+1)]
   if turn:
    assert k==17 and not live and not detail
    times=[dwell-2+i/12 for i in range(25)]
   if gate:
    assert not turn and ((live and gate=="aisle") or (not live and detail))
    p.evaluate('tag=>{window.rear=tag==="rear";window.aisle=tag==="aisle"}',gate)
    times=[(total-3 if gate=='rear' else 0)+i/8 for i in range(25)]
   if lock:
    assert detail
    times=[dwell-1.7+i/12 for i in range(25)]
   if lens:
    assert not (turn or gate or detail or live)
    center={14:.77,15:.5,27:.71,29:.71,30:.43}[k]
    times=[dwell+cycle*center+(i-12)/8 for i in range(25)]
   if queue_view:times=[i/12 for i in range(25)]
   if tour:
    assert not (queue_view or detail or live or gate or lens or lock or turn)
    p.evaluate("pickRide()")
    p.get_by_text("搭乘",exact=True).tap()
    intervals=int(os.getenv("TOUR_INTERVALS","24"))
    times=[dwell+cycle*i/intervals for i in range(intervals+1)]
   for i,t in enumerate(times):
    tick=int(t*5)
    fp=not tour and not queue_view and not detail and dwell+cycle*.36<=t<total-dwell
    if not tour and not detail and t>=total-dwell:p.evaluate('if(debugPark().mode==="乘坐")document.querySelector("footer button").click()')
    state=p.evaluate('x=>sample(...x)',[tick-last,t-tick*.2,fp,True])
    if tour:
     phase,gap,norm=p.evaluate("seatCheck()")
     assert state[4]=="乘坐" and state[5]==n and abs(phase-(t-dwell))<.001 and gap<.001 and abs(1-norm)<.001,(k,i,state,phase,gap,norm)
    if midway_test:
     assert tour and intervals==48
     controls=p.locator("footer [data-action]")
     assert controls.count()==(1 if k==28 else 3)
     if k==28:
      lamp=p.locator('[data-action="collect"]')
      if i in (9,19,25,31):
       assert lamp.is_enabled(),i
       p.screenshot(path=out/f"light-{i}.jpg",quality=92)
       lamp.tap()
       assert lamp.is_disabled()
     elif i in (6,12,18,24,30):
      key={6:"inner",12:"boost",18:"outer",24:"boost",30:"inner"}[i]
      control=p.locator(f'[data-action="{key}"]')
      control.tap(timeout=5000)
      if key=="boost":assert control.is_disabled()
     if i in (6,9,12,18,19,24,25,30,31,35,48):
      print("action",k,i,p.locator("#hint").inner_text(),flush=True)
     if i==35:
      label=p.locator("#hint").inner_text()
      assert ("4/4" in label if k==28 else re.search(r"碰撞 [1-9]",label)),(k,label)
     if i==48:assert not p.locator("footer [data-action]:enabled").count()
    if speech:
     texts=p.locator(".thought:visible").all_text_contents()
     print("captions",i,texts)
     if not os.getenv("BASELINE"):
      assert len(texts)==len(set(texts)) and all(texts)
      if not i:assert texts
    if queue_view and i in (0,3):
     print("feet",i,p.evaluate("window.trace"))
     assert state[5]==(0 if i==0 else n)
    distances.append(state[-1])
    last=tick
    if i%12==0:print(i,state,flush=True)
    p.screenshot(path=Path(temp)/f'{i:04}.jpg',quality=92)
    if speech and not i:
     x,y,thought=p.evaluate("guestTap",120)
     p.touchscreen.tap(x,y)
     p.locator("#guestInfo").wait_for(timeout=5000)
     assert "遊客 #120" in p.locator("h2").inner_text()
     assert thought in p.locator("#guestInfo").inner_text()
     print("guest",120,thought)
     p.screenshot(path=out/("guest-"+p.evaluate("window.filmVersion")+".jpg"))
     p.get_by_text("關閉",exact=True).tap()
   if tour:
    p.locator("footer button").first.tap()
    if midway_test:assert not p.locator("footer [data-action]").count()
    final=p.evaluate("x=>sample(x,0,false,false)",round((total-times[-1])*5)+1)
    assert not errors and final[4]=="管理" and final[5]==0,(errors,final)
    print("returned",final)
   if gate or turn or lens or lock or queue_view or tour:
    assert not errors and state[5]==(0 if gate=='rear' else n)
    if lens:assert state[4]=="乘坐"
    tag='tour' if tour else 'speech' if speech else 'queue' if queue_view else 'lock' if lock else gate or ('lens' if lens else 'turn')
    filename=f"Dreamscape-{p.evaluate('window.filmVersion')}-{tag}-{k}.mp4"
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','4','-i',temp+'/%04d.jpg','-vf','scale=out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-movflags','faststart',str(out/filename)],check=True)
    continue
   state=p.evaluate('sample(1,0,false,false)')
   print(state,errors,flush=True)
   assert not errors and state[5]==0
   tag = 'flow-' if live else 'boarding-' if detail else ''
   filename = f"Dreamscape-{p.evaluate('window.filmVersion')}-{tag}{k}.mp4"
   if os.getenv("RIDE_AUDIO")=="1":
    assert not detail and not live, 'Use a single complete ride for the isolated effects track'
    (out/(filename+'.json')).write_text(json.dumps(dict(k=k,cycle=cycle,dwell=dwell,distances=distances)))
   subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','4' if detail else '2','-i',temp+'/%04d.jpg','-vf','scale=out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-movflags','faststart',str(out/filename)],check=True)
 b.close()
