"""Replay the actual all24 save. Use the in-game ride and return controls."""
import os, subprocess, sys
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
probe="""
window.startTour=raw=>{
  load(raw);
  if(park.people.length!==155||park.items.filter(o=>o.k>=14).length!==24)
    throw Error("load");
  let seed=83;
  Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  acc=0;speed=1;reset();expires=0;
}
window.openCable=()=>inspect(park.items.find(b=>b.k===30));
window.snapTour=([i,x,z,y,d,a,t,steps])=>{
  for(let j=0;j<steps;j++){
    spacing.remember(park);
    step(park,net,.2);
  }
  focus.set(x,y,z);dist=d;yaw=a;pitch=t;hud();frame(last);
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
  if(gl.getError()||!cam.position.toArray().every(Number.isFinite))throw Error("frame");
  if(mode==="乘坐"&&cam.position.distanceTo(views.get(riding).seats[0].getWorldPosition(new T.Vector3()))>.001)throw Error("seat");
  return [i,park.time,mode,park.people.length,park.items.filter(b=>b.k>=14&&b.clock).length,park.income]
}
"""
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
    p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
    def patch(route):
        r=route.fetch()
        route.fulfill(response=r,body=r.text()+"\n"+probe)
    p.route("**/main.ts*",patch)
    p.goto(os.environ['PARK_URL'],wait_until='networkidle')
    p.wait_for_function('window.startTour && debugPark().stone.lightMap.image?.width===1024')
    p.evaluate("startTour",Path("docs/crowd-scenes/all24.json").read_text())
    for i in range(100):
        j=i%20
        if i==60:
            p.evaluate("openCable()")
            p.get_by_text("搭乘",exact=True).tap()
        if i==80:
            p.locator("footer button").first.tap()
        camera=[
            [0,3,0,152,-.26+j*.012,1.14],
            [0,43,2,24,-.23+j*.018,.65],
            [-48,6,1.8,11,3.0+j*.015,.42],
            [20,20,0,35,0,.6],
            [-16,-16,3,48,-.45+j*.025,.76]
        ][i//20]
        state=p.evaluate("snapTour",[i,*camera,int(i!=0)])
        assert state[2]==("乘坐" if 60<=i<80 else "管理"), state
        if j in (0,10,19):print(state,flush=True)
        p.screenshot(path=Path(tmp)/f"{i:03}.jpg",quality=94)
        if j==10:(out/f"scene{i//20}.jpg").write_bytes((Path(tmp)/f"{i:03}.jpg").read_bytes())
    assert not errors,errors
    b.close()
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","5","-i",tmp+"/%03d.jpg","-vf","scale=out_range=tv,format=yuv420p","-color_range","tv","-c:v","libx264","-crf","17","-pix_fmt","yuv420p","-movflags","+faststart",sys.argv[2]],check=True)
