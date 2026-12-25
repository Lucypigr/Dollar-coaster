"""Walk against 120 guests leaving the park. The save supplies positions, not camera controls."""
from pathlib import Path
import sys,json,base64,subprocess
from playwright.sync_api import sync_playwright
root=Path(sys.argv[2]);root.mkdir(exist_ok=True,parents=True)
payload=subprocess.check_output(['node','--input-type=module','-e',"""
import {fresh} from './sim.ts'
const s=fresh(true)
s.open=false
for(let row=0;row<24;row++)for(let j=0;j<5;j++){
 const x=(j-2)*.72
 s.people.push({state:'walk',x,z:15+row*.88+.08*j,yaw:0,lane:x,path:[[x,48]],outfit:(row+j)%5,
 target:0,money:50,happy:80,tired:0,hunger:0,visits:1,wait:0,last:0,fav:1})
}
console.log(JSON.stringify(s))
"""])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
 p.set_default_timeout(240000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1],wait_until='networkidle')
 p.locator('#menu').tap()
 p.locator('#file').set_input_files({'name':'lane.json','mimeType':'application/json','buffer':payload})
 p.wait_for_function('debugPark().park.people.length===120')
 p.get_by_text('漫遊',exact=True).tap()
 p.wait_for_function('debugPark().mode==="漫遊"')
 p.evaluate("""()=>{
   const {cam,renderer,park}=debugPark(),draw=renderer.render
   let bodies
   window.frameset=[]
   renderer.render=function(scene,camera){
     draw.call(this,scene,camera)
     if(camera!==cam||cam.position.z>49)return
     if(!bodies)bodies=scene.children.filter(m=>{
       if(!m.isInstancedMesh||m.instanceMatrix.count!==160)return false
       m.geometry.computeBoundingBox()
       const {min,max}=m.geometry.boundingBox
       return min.y>.5&&max.y>1.8
     })
     let gap=Infinity
     for(const m of bodies)if(m.visible){
       const a=m.instanceMatrix.array
       for(let i=0;i<m.count;i++)gap=Math.min(gap,Math.hypot(a[16*i+12]-cam.position.x,a[16*i+14]-cam.position.z))
     }
     frameset.push({z:cam.position.z,gap,count:park.people.length,clock:park.time,jpg:this.domElement.toDataURL('image/jpeg',.93).split(',')[1]})
     if(cam.position.z<29||frameset.length>=60){window.done=true;this.render=draw}
   }
 }""")
 p.keyboard.down('w')
 p.wait_for_function('window.done')
 p.keyboard.up('w')
 rows=p.evaluate('frameset')
 for i,r in enumerate(rows):(root/f'{i:02d}.jpg').write_bytes(base64.b64decode(r.pop('jpg')))
 (root/'trace.json').write_text(json.dumps(rows,indent=2)+'\n')
 p.get_by_text('↩ 返回管理',exact=True).tap()
 p.wait_for_function('debugPark().mode==="管理"')
 assert not errors and rows[-1]['z']<29 and min(r['count'] for r in rows)>=100
 print(len(rows),min(r['gap'] for r in rows if r['gap']!=None))
 b.close()
