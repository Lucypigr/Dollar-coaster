"""Seat-frame lighting and clothing checks, through the game's crowd renderer."""
from pathlib import Path
import sys,base64,json
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
    p.set_default_timeout(150000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text[:300]) if e.type=='error' else None)
    p.add_init_script("""{
        const raf=requestAnimationFrame.bind(window), now=performance.now.bind(performance);
        performance.now=()=>1000;
        addEventListener('DOMContentLoaded',()=>performance.now=now,{once:true});
        window.requestAnimationFrame=cb=>raf(cb.name==='frame'?()=>cb(1000):cb);
    }""")
    p.goto(sys.argv[1],wait_until='networkidle')
    p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    rows=p.evaluate("""async([orbit,empty,canopy,platform,unculled,steps])=>{
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      const offset=0;park.open=false;park.time=9-offset
      const first=views.values().next().value,detail=first.detail,draw=renderer.render
      const samples=[
       ['side',3,[.05,.44,2.54],[0,.33,0]],
       ['tack',3,[.16,.35,1.02],[.08,.18,.26]],
       ['spur',3,[.76,.08,1.06],[.31,-.04,.34]],
       ['face',3,[1.48,.9,.68],[.84,.72,0]],
       ['crest',3,[.28,1.49,.65],[.56,.8,0]],
       ['front',3,[2.05,1.1,-1.62],[.22,.63,0]],
       ['back',3,[-1.78,1.1,1.32],[-.1,.55,0]],
       ['bare',3,[.04,.57,2.34],[0,.25,0]],
       ['reverse',3,[.17,.62,-1.75],[0,.27,0]],
       ['coaster',1,[1.06,.72,.53],[0,.35,0]],
       ['wheel',2,[.64,.79,.75],[0,.52,0]],
       ['tower',4,[1.09,.67,.78],[0,.45,0]],
       ['swing',5,[1.25,.66,.63],[0,.42,0]],
       ['boat',6,[.91,.67,.63],[0,.44,0]],
       ['dusk',3,[1.55,.97,1.63],[.22,.53,0]],
       ['night',3,[.53,.93,1.99],[.26,.58,0]]],rows=[]
      const near=samples.filter(([name])=>['side','coaster','wheel','tower','swing','boat'].includes(name))
      samples.splice(0,samples.length,...near,...near.map(([n,...v])=>['ride-'+n,...v]),
        ...['day','dusk','night'].map(n=>[n,1,[0,0,0],[0,0,0]]))
      if(empty){
        samples.length=0
        for(const [name,k] of near.filter(([,k])=>[1,2,4,6].includes(k))){
          samples.push([name,k,k===2?[.65,.96,.91]:[1.22,.89,1.22],[0,.38,0]],['rear-'+name,k,k===4?[-1.04,.85,-.49]:k===2?[-.72,1.03,-.84]:[-1.23,.75,-1.12],[0,.4,0]])
        }
      }
      if(canopy) {
        samples.splice(0,samples.length,
          ['cabin',2,[2.85,1.45,3.65],[0,.65,0]],
          ['pivot',2,[1.49,2.65,1.76],[0,1.52,0]],
          ['lining',2,[0,.91,0],[.12,1.53,.34]],
          ['rim',2,[0,.91,0],[0,1.29,.96]],
          ['ride-wheel',2,[0,0,0],[0,0,0]],
          ['dusk',2,[2.85,1.45,3.65],[0,.65,0]],
          ['night',2,[2.85,1.45,3.65],[0,.65,0]])
      }
      if(platform){
        samples.splice(0,samples.length,
          ['stairs',2,[0,1.33,7.8],[0,.23,2.1]],
          ['sidewalk',2,[4.6,1.62,6.1],[0,.21,2.36]],
          ['rail',2,[1.21,1.34,3.84],[2.26,.44,2.34]],
          ['ride-dock',2,[0,0,0],[0,0,0]],
          ['dusk',2,[4.6,1.62,6.1],[0,.21,2.36]],
          ['night',2,[0,1.33,7.8],[0,.23,2.1]])
      }
      if(steps){
        samples.splice(0,samples.length,...[.576,.616,.656,.696].map((t,i)=>['step'+i,2,[1.68,.84,4.36],[0,.03,3.27],t]))
      }
      if(unculled) for(const v of views.values()) if(v.prepareCabins){
        v.prepareCabins=undefined
        v.root.traverse(m=>{if(m.isInstancedMesh) m.onBeforeRender=()=>{}})
      }
      const restore=[]
      if(orbit){
        samples.length=0
        for(let j=0;j<16;j++)samples.push(['phase'+j,3,[.18,.45,2.81],[0,.37,0]])
      }
      const {seatLens}=await import('/grip.ts')
      const rides=park.items.filter(o=>o.k>=1&&o.k<=6)
      for(const r of rides){
        const v=views.get(r.id),tick=v.tick
        restore.push(()=>v.tick=tick)
        v.tick=()=>{
          if(!samples.length)return tick(0)
          r.batch=orbit&&r.k===3?10:1
          const fraction=orbit?.32+(16-samples.length)/96:.38
          r.clock=r.cycle*(1-fraction)+[0,4,5,5,4,6,5][r.k]+offset
          if(steps&&r.k===2){
            r.clock=r.cycle+10-5*samples[0][4]
            park.time=9+5*samples[0][4]
          }
          tick((platform||steps)&&r.k===2?0:r.cycle*fraction,offset)
        }
      }
      first.detail=()=>{
        const [name,k,eye,aim]=samples[0],ride=rides.find(o=>o.k===k),v=views.get(ride.id)
        if(name==='dusk'||name==='night')document.querySelector('#sun').click()
        park.people.length=0
        if(!['lining','rim'].includes(name)&&!empty&&name!=='bare'&&name!=='reverse')park.people.push({state:'ride',seat:0,target:ride.id,outfit:0,happy:80,lane:0})
        if(orbit)for(let j=1;j<10;j++)park.people.push({state:'ride',seat:j,target:ride.id,outfit:j%5,happy:80,lane:0})
        const seat=v.seats[0]
        const at=([x,y,z])=>seat.localToWorld(cam.position.clone().set(...(k===3?[z,y-seatLens[k],-x]:[-x,y-seatLens[k],-z])))
        const pos=at(eye),target=at(aim)
        if(orbit){
          const dy=1.92-seat.parent.position.y
          pos.y+=dy;target.y+=dy
        }
        cam.position.copy(pos);cam.lookAt(target)
        if(name.startsWith('ride-')){
          park.people.length=0
          seat.getWorldPosition(cam.position);seat.getWorldQuaternion(cam.quaternion)
        }
        if(!platform&&!canopy&&['day','dusk','night'].includes(name)){
          cam.position.set(18,62,82);cam.lookAt(0,0,5)
        }
        detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const [name]=samples.shift()
          rows.push({name,time:clock.value,cam:cam.matrixWorld.toArray(),calls:this.info.render.calls,triangles:this.info.render.triangles,jpg:this.domElement.toDataURL().split(',')[1]})
          if(!samples.length){this.render=draw;first.detail=detail;restore.forEach(f=>f());resolve(rows)}
        }
      })
    }""",["--orbit" in sys.argv,"--empty" in sys.argv,"--canopy" in sys.argv,"--platform" in sys.argv,"--unculled" in sys.argv,"--steps" in sys.argv])
    for r in rows:(out/(r['name'] +'.png')).write_bytes(base64.b64decode(r.pop('jpg')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()
