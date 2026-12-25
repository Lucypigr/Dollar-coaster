"""Capture consecutive frames from a real demo departure without clock overrides."""
from playwright.sync_api import sync_playwright
import os,json,base64
from pathlib import Path

out=Path(os.getenv('RIDE_DIR','/tmp'))
out.mkdir(parents=True,exist_ok=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':844,'height':500},has_touch=True)
    page.set_default_timeout(180000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(os.getenv('PARK_URL','http://127.0.0.1:5173'))
    page.wait_for_function('window.debugPark && debugPark().renderer.info.render.frame>4')
    # A closed demo still permits player departures, without an existing paid cycle.
    page.locator('#open').tap()
    page.wait_for_function('!debugPark().park.open && debugPark().park.items.filter(o=>[5,6].includes(o.k)).every(o=>!o.clock)')
    for k,title in enumerate(['星環飛車','晨曦之輪','月桂木馬','極光塔','潮汐飛椅','星河海盜船'],1):
        if k not in (5,6) or (os.getenv("RIDES") and str(k) not in os.environ["RIDES"].split(",")):
            continue
        for dx,dz in [(0,0),(4,1),(-4,0),(0,3),(-2,-2)]:
            x,y=page.evaluate('''([k,dx,dz])=>{
            const {park,cam}=debugPark(),b=park.items.find(o=>o.k===k)
            const p=cam.position.clone().set(b.x+dx,0,b.z+dz).project(cam)
            return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]}''',[k,dx,dz])
            page.touchscreen.tap(x,y)
            if page.locator('aside').is_visible() and page.locator('aside h2').text_content()==title:
                break
            if page.locator('aside').is_visible():
                page.get_by_text('關閉',exact=True).first.tap()
        assert page.locator('aside h2').text_content()==title,title
        page.evaluate("""k=>{
          const {renderer,park,cam,views}=debugPark(),draw=renderer.render
          const b=park.items.find(v=>v.k===k),eye=views.get(b.id).seats[0]
          if(b.clock)throw Error('Expected a stationary departure '+JSON.stringify([k,b.clock,park.open,debugPark().mode])+'')
          window.trip=[];window.arrived=false
          renderer.render=function(scene,camera){
            draw.call(this,scene,camera)
            if(camera!==cam||debugPark().mode!=='乘坐')return
            const position=eye.getWorldPosition(cam.position.clone())
            const expected=eye.getWorldQuaternion(cam.quaternion.clone())
            const head=expected.invert().multiply(cam.quaternion)
            trip.push({head:head.toArray(),clock:b.clock,cycle:b.cycle,eye:position.toArray(),error:position.distanceTo(cam.position),
              q:cam.quaternion.toArray(),jpg:this.domElement.toDataURL('image/jpeg',.91).split(',')[1]})
            if(b.clock===0||trip.length>400){window.arrived=true;this.render=draw}
          }
        }""",k)
        page.get_by_text('搭乘',exact=True).tap()
        page.wait_for_function('debugPark().mode==="乘坐" && trip.length>=2')
        page.locator('#speed').tap()
        page.wait_for_function('window.arrived',timeout=480000)
        page.wait_for_function('document.querySelector("#hint").innerText.includes("已到站")')
        folder=out/str(k)
        folder.mkdir(exist_ok=True)
        rows=page.evaluate('trip.map(({jpg,...r})=>r)')
        for start in range(0,len(rows),12):
            for i,data in enumerate(page.evaluate('i=>trip.slice(i,i+12).map(r=>r.jpg)',start),start):
                (folder/('%03d.jpg'%i)).write_bytes(base64.b64decode(data))
        (folder/'trace.json').write_text(json.dumps(rows)+'\n')
        assert rows[0]['clock']>=rows[0]['cycle']-.2 and rows[-1]['clock']==0
        assert all(a['clock']>=b['clock'] for a,b in zip(rows,rows[1:]))
        assert max(r['error'] for r in rows)<1e-6
        assert max(r['eye'][1] for r in rows)-min(r['eye'][1] for r in rows)>1
        page.screenshot(path=out/f'dock{k}.jpg',quality=94)
        page.get_by_text('↩ 返回管理',exact=True).tap()
        page.wait_for_function('debugPark().mode==="管理"')
        print('pass',title,len(rows),flush=True)
    assert not errors,errors
    browser.close()
