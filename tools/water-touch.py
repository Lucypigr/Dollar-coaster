"""Tap the game sound control and observe real water nodes in a running ride."""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
    errors=[]
    p.on("pageerror",lambda exc:errors.append(str(exc)))
    p.add_init_script("""{
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb);
      window.washes=[];
      const play=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.buffer?.duration===1 && args[2]===.32) washes.push(this.context.state);
        return play.apply(this,args);
      }
    }""")
    def patch(route):
        r=route.fetch()
        route.fulfill(response=r,body=r.text()+"""
        window.prepare=raw=>{
          park=validate(JSON.parse(raw));update();focus.set(0,0,0);dist=21;
          const b=park.items.at(-1);speed=1;acc=0;
          spacing.remember(park);step(park,net,.2);
          if(!b.batch)throw Error('missing dispatch');
          const dwell=(b.clock-b.cycle)/2;enter(b.id);b.clock=b.cycle*.35+dwell;
        };
        window.advance=()=>{frame(last);return [mode, sound, washes.length]};
        """)
    p.route('**/main.ts*',patch)
    p.goto(os.getenv("PARK_URL","http://127.0.0.1:5166"),wait_until="networkidle")
    p.wait_for_function('window.prepare && debugPark().stone.lightMap.image?.width===1024')
    p.evaluate('prepare',Path(sys.argv[1]).read_text())
    for enabled,count in [(False,0),(True,1),(False,1),(True,2)]:
        if count:
            p.locator('#audio').tap()
            p.wait_for_function("on=>document.querySelector('#audio').classList.contains('active')===on",arg=enabled)
            p.wait_for_timeout(380)
        state=p.evaluate('advance()')
        print(state)
        assert state==['乘坐',enabled,count]
    print(p.evaluate('washes'),errors)
    assert not errors and p.evaluate('washes')==['running']*2
    b.close()
