"""Measure the rendered transforms at the road/ride boundary, before GPU submission."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

probe = """
window.observeGate=raw=>{
  mode="管理";park=validate(JSON.parse(raw));speed=1;acc=0;update();hud();
  const b=park.items.find(o=>o.k===14);
  let seed=83;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  const frames=[];
  const held=new Set(queueFor(park,b).map(p=>p.uid));
  const result={batch:held.size, samples:0,road:0,close:0,closest:Infinity,streak:0,pairs:[]};
  let lastSeen=new Map(), prior=new Map();
  result.streetClose=result.peakStep=0;
  const fps=window.rate;
  for(let f=0;f<=10*fps;f++){
    if(f%(fps/5)===0){
      spacing.remember(park);step(park,net,.2);
    }
    acc=(f%(fps/5))/fps;
    window.observed=[];
    frame(last);
    const group=observed.filter(p=>held.has(p.id));
    const others=observed.filter(p=>!held.has(p.id)&&p.state!=="ride"&&p.state!=="out");
    if(group.length!==held.size||group.some(p=>p.state!=="ride"))throw Error("batch mismatch");
    frames.push([group.map(p=>p.pos.toArray()),others.filter(p=>Math.abs(p.pos.x)<5 && Math.abs(p.pos.z-24)<6).map(p=>[p.id,p.state,p.pos.x,p.pos.z])]);
    const local=others.filter(p=>Math.abs(p.pos.x)<5 && Math.abs(p.pos.z-24)<6);
    local.forEach((p,i)=>{
      const last=prior.get(p.id);
      if(last)result.peakStep=Math.max(result.peakStep,last.distanceTo(p.pos));
      for(let j=0;j<i;j++)if(p.pos.distanceTo(local[j].pos)<.46)result.streetClose++;
    });
    prior=new Map(local.map(p=>[p.id,p.pos]));
    const seen=new Map();
    for(const p of group){
      result.samples++;
      for(const q of others){
        const distance=p.pos.distanceTo(q.pos);
        result.road++;
        if(distance < result.closest){
          result.closest=distance;
          result.worst=[f,p.id,q.id,q.state,p.pos.toArray(),q.pos.toArray()];
        }
        if(distance>=.46)continue;
        const key=p.id+"-"+q.id;
        const streak=(lastSeen.get(key)||0)+1;
        seen.set(key,streak);
        if(streak===1)result.pairs.push([f,p.id,q.id,q.state]);
        result.streak=Math.max(result.streak,streak);
        result.close++;
      }
    }
    lastSeen=seen;
  }
  return {result,frames};
}
"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page = browser.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
    page.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
    def patch(route):
        r=route.fetch()
        source=r.text()
        a='if (!draft && !terrain) guests.draw'
        b='guests.finish();'
        assert source.count(a)==1 and source.count(b)==1
        source=source.replace(a,'if(window.observed)observed.push({id:p.uid,state:p.state,pos:dummy.position.clone()});'+a)
        source=source.replace(b,b+'if(window.observed)return;')
        route.fulfill(response=r,body=source+'\n'+probe)
    page.route('**/main.ts*',patch)
    page.goto(os.environ['PARK_URL'],wait_until='networkidle')
    page.wait_for_function('window.observeGate !== undefined')
    fps=int(os.getenv("RATE","30"))
    assert fps in [15,30,60]
    page.evaluate("n=>window.rate=n",fps)
    result=page.evaluate("observeGate",Path(sys.argv[1]).read_text())
    if len(sys.argv)>2:Path(sys.argv[2]).write_text(json.dumps(result['frames']))
    result=result['result']
    print(json.dumps(result,indent=2))
    assert result['samples']==8*(fps*10+1) and result['road']>0
    browser.close()
