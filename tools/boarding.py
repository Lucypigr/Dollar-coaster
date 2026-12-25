"""A small real simulation fixture, played through the browser with the clock and file menu."""
import os
import json
import subprocess
from playwright.sync_api import sync_playwright

payload = subprocess.check_output(["node","--input-type=module","-e","""
import {fresh,roads,make,step,queueFor} from './sim.ts'
const s=fresh(),put=(b)=>{b.id=s.next++;s.items.push(b);return b}
for(let z=8;z<48;z+=4)put(make(0,0,z))
put(make(0,4,8))
let b=put(make(3,0,0));b.exitOffset=4;s.open=true
let n=roads(s)
for(let i=0;i<1000;i++){
 step(s,n)
 if(!b.clock&&queueFor(s,b).length>=3&&queueFor(s,b)[0].wait>2.5)break
}
if(b.clock||queueFor(s,b).length<3)throw Error('Could not form queue')
console.log(JSON.stringify(s))
"""])
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':844,'height':500},has_touch=True)
    page.set_default_timeout(180000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(os.getenv('PARK_URL','http://127.0.0.1:5173'))
    def tap(item): page.get_by_text(item,exact=True).first.tap()
    def speed(): page.locator('#speed').tap()
    def shot(name):
        page.screenshot(path='/tmp/'+name+'.jpg',quality=92)
        print(name,page.evaluate('debugPark().park.items.at(-1).clock'),flush=True)
    def wait(cond):
        page.wait_for_function('()=>{let b=debugPark().park.items.at(-1);return '+cond+'}')
    for _ in range(3):speed()
    page.wait_for_function('document.querySelector("#speed").textContent==="Ⅱ"')
    page.locator('#menu').tap()
    page.locator('#file').set_input_files({'name':'boarding.json','mimeType':'application/json','buffer':payload})
    page.wait_for_function('document.querySelector("aside").hidden')
    page.mouse.move(420,275)
    page.mouse.wheel(0,-1700)
    page.mouse.down(button='right')
    page.mouse.move(390,209,steps=5)
    page.mouse.up(button='right')
    shot('waiting')
    speed()
    wait('b.batch>0&&b.clock<27.6')
    shot('boarding')
    page.locator('#open').tap()
    page.locator('#menu').tap()
    tap('存檔')
    saved=page.evaluate('JSON.parse(localStorage["dreamscape.v1"])')
    b=saved['items'][-1]
    assert b['batch']>=3 and b['clock']>0
    assert saved['income']==b['batch']*b['price']
    tap('讀檔')
    wait('b.clock<21')
    shot('running')
    if os.getenv('FAST_RETURN')=='1':
        speed();speed()
        page.wait_for_function("document.querySelector('#speed').textContent==='4×'")
    wait('b.clock<14')
    shot('riders')
    wait('b.clock<4.6 && b.clock>0')
    shot('leaving')
    wait('b.clock===0')
    shot('exited')
    assert page.evaluate('debugPark().park.income')==saved['income']
    assert page.evaluate('debugPark().park.people.every(p=>p.state!=="ride")')
    assert not errors,errors
    print('Boarding pass',b['batch'],saved['income'],b['clock'],flush=True)
    browser.close()
