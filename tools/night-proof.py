"""Check camera equality, daytime round trip and the clipped highlight around GELATO."""
from pathlib import Path
from PIL import Image
import json,sys
root=Path(sys.argv[1])
old,new=[json.loads((root/d/'trace.json').read_text()) for d in ['old','final']]
assert len(old)==len(new)==13
def frame(d,k):return Image.open(root/d/(k+'.jpg')).convert('RGB')
for a,b in zip(old,new,strict=True):
 k=a['name']
 assert k==b['name'] and a['camera']==b['camera']
 left,right=frame('old',k),frame('final',k)
 assert left.size==right.size==(844,500)
 if k in ['day','street','sun','return']:assert left.tobytes()==right.tobytes()
 if k in ['dusk','lit']:
  # Fixed region in both versions, surrounding the sign and right eave.
  def clipped(im):
   return sum(min(pixel)>=245 for pixel in im.crop((204,112,632,224)).get_flattened_data())
  print(k,clipped(left),clipped(right))
  assert clipped(right)<clipped(left)
 print(k,a['calls'],b['calls'],a['triangles'],b['triangles'])
assert frame('final','return').tobytes()==frame('final','day').tobytes()
