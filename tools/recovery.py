"""Load a v1 park saved during a live coaster trip and check both camera modes."""
import gzip
import json
import math
from pathlib import Path
from playwright.sync_api import sync_playwright

payload=gzip.decompress(Path('tools/v01.json.gz').read_bytes())
original=json.loads(payload)
coaster=next(b for b in original['items'] if b['k']==1)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=browser.new_page(viewport={'width':844,'height':500},has_touch=True)
 page.set_default_timeout(180000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:5173')
 def tap(label):page.get_by_text(label,exact=True).first.tap()
 def snap(name):page.screenshot(path='/tmp/'+name+'.jpg',quality=92)
 for _ in range(3):page.locator('#speed').tap()
 page.wait_for_function('document.querySelector("#speed").textContent==="Ⅱ"')
 page.locator('#menu').tap()
 page.locator('#file').set_input_files({'name':'old.json','mimeType':'application/json','buffer':payload})
 page.wait_for_function('document.querySelector("aside").hidden')
 def check():
  s=page.evaluate('debugPark().park')
  b=next(b for b in s['items'] if b['k']==1)
  assert s['cash']==original['cash'] and s['income']==original['income']
  assert len(s['people'])==len(original['people'])
  assert math.isclose(b['clock']/b['cycle'],coaster['clock']/coaster['cycle'])
  assert b['exitOffset']==0
  assert all('outfit' in g for g in s['people'])
  print('restored',len(s['people']),s['income'],b['clock']/b['cycle'],flush=True)
 check()
 page.locator('#menu').tap();tap('存檔');tap('讀檔');check()
 tap('漫遊');page.keyboard.down('w');page.wait_for_function('debugPark().cam.position.z<44');page.keyboard.up('w')
 page.mouse.move(730,230);page.mouse.down();page.mouse.move(101,230,steps=4);page.mouse.up()
 snap('guests');page.wait_for_timeout(800);snap('guests2')
 tap('↩ 返回管理')
 assert not errors,errors
 print('legacy pass',flush=True)
 browser.close()
