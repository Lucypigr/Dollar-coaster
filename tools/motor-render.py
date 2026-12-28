"""Render the same isolated Web Audio effects against camera and ride time."""
import base64, json, os, sys, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

clip = Path(sys.argv[1])
record = json.loads(Path(str(clip)+'.json').read_text())
probe = """
async ({k,cycle,dwell,distances})=>{
 const {MotorBus}=await import('/motors.ts');
 const ctx=new OfflineAudioContext(1,24000*distances.length,48000);
 const bus=new MotorBus(ctx),ride={};
 for(let f=0;f<distances.length*30;f++){
   const now=f/60;
   bus.offer(ride,k,(now-dwell)/cycle,distances[Math.floor(f/30)],now);
   bus.flush(now);
 }
 const buffer=await ctx.startRendering(), samples=buffer.getChannelData(0);
 let peak=0, max=0, loudest=0, quiet=0, activity=0;
 for(let a=0;a<samples.length;a+=4800){
   let power=0;
   for(let j=a;j<a+4800;j++){
     const s=samples[j];
     if(!Number.isFinite(s))throw Error("nonfinite audio");
     peak=Math.max(peak,Math.abs(s)); power+=s*s;
   }
   const rms=Math.sqrt(power/4800);
   if(rms>max){max=rms;loudest=a/48000+.05}
   if(a/48000<dwell || a/48000>dwell+cycle+.5)quiet=Math.max(quiet,rms);
   if(rms>.0001)activity++;
 }
 window.pcm=new Uint8Array(samples.buffer);
 return {k,channels:buffer.numberOfChannels,seconds:buffer.duration,peak,max,loudest,quiet,activity};
}
"""
with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium")
    page=browser.new_page()
    page.route('**/effect-probe',lambda r:r.fulfill(content_type='text/html',body='<title>Effect probe</title>'))
    page.goto(os.getenv('PARK_URL','http://127.0.0.1:5166')+'/effect-probe')
    print(browser.version)
    for k in [*range(14,31),37]:
        r=page.evaluate(probe,dict(k=k,cycle=4,dwell=1,distances=[0]*12))
        print(json.dumps(r))
        assert .001<r['peak']<1 and r['quiet']==0 and r['activity']>6
    r=page.evaluate(probe,record)
    print('clip',json.dumps(r))
    assert .001<r['peak']<1 and r['quiet']==0
    if record['k'] in (24,26):
        import math
        u=(r['loudest']-record['dwell'])/record['cycle']
        assert abs(u-math.sin(2*math.pi*u)/(2*math.pi)-.808)<.054
    pcm=Path(tmp)/'audio.raw'
    with pcm.open('wb') as stream:
        for a in range(0,int(r['seconds']*48000)*4,32768):
            stream.write(base64.b64decode(page.evaluate('a=>btoa(String.fromCharCode(...window.pcm.subarray(a,a+32768)))',a)))
    browser.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(clip),'-f','f32le','-ar','48000','-ac','1','-i',str(pcm),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','128k','-af','volume=2','-movflags','+faststart',sys.argv[2]],check=True)
