"""Record the baseline game's static atlas coverage and instance poses for offline replay."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,base64,hashlib,struct
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':500})
 p.goto(sys.argv[1],wait_until='networkidle',timeout=120000)
 if len(sys.argv)>3:p.evaluate("window.captureRidge=true")
 records=p.evaluate("""()=>new Promise(resolve=>{
  const {renderer,cam}=debugPark(),draw=renderer.render
  renderer.render=function(scene,camera){
   draw.call(this,scene,camera)
   if(camera!==cam)return
   this.render=draw
   const inspect=m=>{
    const canvas=m.material.map.image,ctx=canvas.getContext('2d')
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
    let occupied=0
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]>=255*m.material.alphaTest)occupied++
    const ridge=m.geometry.attributes.patchOrigin
    // Envelope of every nonzero texel, taking the union over all four variants.
    let bands
    if(ridge){
      bands=Array.from({length:16},()=>[512,-1])
      for(let i=0;i<pixels.length/4;i++)if(pixels[i*4+3]){
       const x=i%512,y=Math.floor(i/1024)%640,b=bands[Math.floor(y/40)]
       b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x)
      }
    }
    const proof=ridge&&window.captureRidge?{image:canvas.toDataURL(),tints:Array.from(m.instanceColor.array),uv:Array.from(ridge.array),count:m.count}:{}
    return {...proof,size:canvas.width*canvas.height,occupied,bands,poses:ridge?Array.from(m.instanceMatrix.array):null}
   }
   resolve({projection:cam.projectionMatrix.toArray(),groups:scene.children.filter(m=>m.isInstancedMesh&&m.material.alphaTest>0&&m.material.map?.image?.getContext).map(inspect)})
  }
 })""")
 assert sum(bool(g['poses']) for g in records['groups'])==2
 if len(sys.argv)>3:
  out=Path(sys.argv[3])
  out.mkdir(parents=True,exist_ok=True)
  for i,g in enumerate(records['groups']):
   if 'image' not in g:continue
   (out/f'trees{i}.png').write_bytes(base64.b64decode(g.pop('image').split(',')[1]))
   for name in ('poses','tints','uv'):
    values=g.pop(name)
    g[name]=hashlib.sha256(struct.pack(f'<{len(values)}f',*values)).hexdigest()
 Path(sys.argv[2]).write_text(json.dumps(records))
 b.close()
