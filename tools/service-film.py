"""Sample full service batches in the Vite game, with a fixed inspection camera."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,os,subprocess

src,out,movie=map(Path,sys.argv[1:4])
out.mkdir(exist_ok=True,parents=True)
probe="""
window.setup=raw=>{
 mode="管理";park=validate(JSON.parse(raw));speed=1;acc=0;focus.set(0,1,2);
 update();hud();
 const b=window.serviceBuilding=park.items.at(-1);
 const base=park.people[0],n=types[b.k][4];
 for(let j=1;j<n;j++)park.people.push({...structuredClone(base),uid:park.nextGuest++,outfit:j%5,wait:base.wait-j*.08});
 park.people.forEach((p,i)=>{p.x=(i%4-1.5)*.75;p.z=types[b.k][1]*2+1.26+Math.floor(i/4)*.75});
 Math.random=()=>.99;
 spacing.remember(park);step(park,net,.2);
 if(park.people.filter(p=>p.state==="ride").length!==n)throw Error("dispatch");
 return [b.clock,b.price*n,n,types[b.k][0]]
};
window.sample=([ticks,part,wide])=>{
 window.wide=wide;
 const b=window.serviceBuilding;
 for(let i=0;i<ticks;i++){spacing.remember(park);step(park,net,.2)}
 acc=part;hud();frame(last);
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 if(gl.getError())throw Error("draw");
 return [b.clock,b.earned,park.people.filter(p=>p.last===b.id).length];
}
"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
 def patch(route):
  r=route.fetch()
  marker="crowd.reset();"
  assert r.text().count(marker)==1
  source=r.text().replace(marker,"""if(window.serviceBuilding){
    const k=window.serviceBuilding.k;
    if(k===35){cam.position.set(4,6,13);cam.lookAt(0,1.4,3.6)}
    else if(k===37){cam.position.set(3,5,12);cam.lookAt(0,1.9,3.5)}
    else {cam.position.set(2.1,2.4,6);cam.lookAt(0,1.35,2.15)}
    if(window.wide){
      const large=k===35||k===37;
      cam.position.set(...(large?[10,10,18]:[4.2,4.4,8.45]));
      cam.lookAt(0,large?3.6:2.52,0);
    }
    cam.updateMatrixWorld();
  }
  """+marker)
  route.fulfill(response=r,body=source+'\n'+probe)
 p.route('**/main.ts*',patch)
 p.goto(os.environ["PARK_URL"],wait_until="networkidle")
 p.wait_for_function('window.setup&&debugPark().stone.lightMap.image?.width===1024')
 p.add_style_tag(content="body *:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}")
 filters=['pad=844:456:0:0:color=0x0d3034']
 for j,k in enumerate(range(31,38)):
  seconds,cost,n,name=p.evaluate("setup",(src/f'queue{k}.json').read_text())
  prev=0
  for i in ([8,15] if os.getenv('CHECK') else range(16)):
   t=seconds*i/15+(.2 if i==15 else 0)
   tick=int(t*5+1e-7)
   result=p.evaluate("sample",[tick-prev,t-tick/5,bool(os.getenv('FRONTAGES')) and (i<6 or i>=14)])
   prev=tick
   p.screenshot(path=out/f'{j*16+i:04}.jpg',quality=93)
   assert not errors,errors
  print(k,name,seconds,n,cost,result,flush=True)
  assert result==[0,cost,n]
  font="/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
  for label,x,color in [(f'{j+1:02} / 07',22,'0xfbd072'),(name,142,'white'),(f'{n} 人  ·  {seconds:g} 秒流程縮時',524,'0x8ddad1')]:
   filters.append(f"drawtext=fontfile={font}:text='{label}':x={x}:y=409:fontsize=24:fontcolor={color}:enable='between(n,{16*j},{16*j+15})'")
 b.close()
if not os.getenv('CHECK'):
 subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','4','-i',str(out/'%04d.jpg'),'-frames:v','112','-vf',','.join(filters),'-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-movflags','faststart',str(movie)],check=True)
