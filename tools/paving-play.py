"""Check rendered road links after building, demolishing, undoing and loading."""
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
 p.set_default_timeout(180000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda e:errors.append(e.text[:500]) if e.type=='error' and 'THREE' in e.text else None)
 p.goto(sys.argv[2],wait_until='networkidle')
 p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
 def tap(t):p.get_by_text(t,exact=True).first.tap()
 def snap(name):
  p.screenshot(path=out/(name+'.jpg'),quality=94)
  print(name,p.evaluate('()=>[debugPark().park.land,debugPark().park.items.map(b=>[b.k,b.x,b.z])]'),flush=True)
 def point(x,z,y=0):
  u,v=p.evaluate("""([x,y,z])=>{const {cam}=debugPark(),q=cam.position.clone().set(x,y,z).project(cam)
   return [(q.x+1)*innerWidth/2,(1-q.y)*innerHeight/2]}""",[x,y,z])
  print('tap',round(u),round(v),flush=True)
  p.touchscreen.tap(u,v)
 def road(x,z):
  tap('步道');point(x,z);tap('確認');tap('取消')
  assert p.evaluate('([x,z])=>{let b=debugPark().park.items.at(-1);return b.k===0&&b.x===x&&b.z===z}',[x,z])
 p.locator('#menu').tap();tap('經營新局');tap('建立')
 p.wait_for_function('debugPark().park.items.length===1&&debugPark().cam.position.y<40')
 def verify(name,expected):
  attrs=p.evaluate("""()=>new Promise(resolve=>{
    const {renderer,park}=debugPark(), original=renderer.renderBufferDirect
    renderer.renderBufferDirect=function(c,s,g,m,o,a){
      if(g.attributes.neighbours){
        this.renderBufferDirect=original
        const roads=park.items.filter(t=>t.k===0),i=roads.findIndex(t=>t.x===0&&t.z===44)
        resolve({count:o.count,links:Array.from(g.attributes.neighbours.array.slice(4*i,4*i+4))})
      }
      return original.apply(this,arguments)
    }
  })""")
  print(name,attrs,flush=True)
  assert attrs=={'count':1+sum(expected),'links':expected}
  snap(name)
 road(0,44);road(-4,44);road(4,44)
 verify('tee',[1,1,0,1])
 p.locator('#menu').tap();tap('存檔');tap('關閉')
 point(4,44);tap('拆除')
 verify('corner',[1,0,0,1])
 tap('↶ 復原')
 verify('restored',[1,1,0,1])
 p.reload(wait_until='networkidle');p.locator('#menu').tap();tap('讀檔')
 p.wait_for_function('debugPark().park.items.length===4')
 verify('loaded',[1,1,0,1])
 assert not errors,errors
 b.close()
 print('pass')
