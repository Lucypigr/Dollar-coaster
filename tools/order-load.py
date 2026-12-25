"""Import a paid, partially served 0.4.15 order via the menu."""
from pathlib import Path
import json,sys,base64
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
 p.set_default_timeout(120000)
 errors=[]
 p.on("console",lambda m:errors.append(m.text[:600]) if m.type=="error" and "THREE" in m.text else None)
 p.on('pageerror' ,lambda e:errors.append(str(e)))
 p.add_init_script("""document.addEventListener('DOMContentLoaded',()=>{
   for(let i=0;i<3;i++)document.querySelector('#speed').click()
 })""")
 p.goto(sys.argv[2],wait_until='networkidle')
 p.locator('#menu').tap()
 fixture=out/'order-v1.json'
 p.locator('#file').set_input_files(str(fixture.resolve()))
 p.wait_for_function('document.querySelector("aside").hidden')
 state="""()=>{const {park}=debugPark(),b=park.items.find(o=>o.k===7&&o.x===-8)
 return [b.clock,b.earned,park.people.map(o=>[o.seat,o.money,o.visits,o.hunger])]}"""
 before=p.evaluate(state)
 print('load',before,flush=True)
 assert abs(before[0]-2)<.00001 and before[1]==15
 assert sorted(row[0] for row in before[2])==[0,1,2]
 p.locator('#speed').tap()
 p.wait_for_function("debugPark().park.people.filter(o=>o.visits===1).length===3")
 after=p.evaluate(state)
 print('finish',after,flush=True)
 assert after[0]==0 and after[1]==15 and len(after[2])==3
 assert all(seat is None and money==45 and visits==1 and hunger<1 for seat,money,visits,hunger in after[2])
 assert not errors,errors
 b.close()
 print('pass')
