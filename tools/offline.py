"""Run after npm run build, passing a destination HTML path."""
import base64
from pathlib import Path
import re
import sys
root = Path('dist')
html = (root/'index.html').read_text()
js = next((root/'assets').glob('*.js')).read_text()
css = next((root/'assets').glob('*.css')).read_text()
for name, mime in [('gi.png','image/png'), ('arc.glb','model/gltf-binary'),
                   ('lagoon.hdr','application/octet-stream'), ('park.mp3','audio/mpeg'),
                   ('rail.mp3','audio/mpeg')]:
    assert js.count('./'+name)==1
    encoded = base64.b64encode((root/name).read_bytes()).decode()
    js = js.replace('./'+name, 'data:'+mime+';base64,'+encoded)
license_text = (root/'THREE-LICENSE.txt').read_text() + (root/'RAPIER-LICENSE.txt').read_text()
html = re.sub('<script type="module".*?</script>',lambda m:'<!--'+license_text+'--><script type="module">'+js.replace('</script','<\\/script')+'</script>',html)
html = re.sub('<link rel="stylesheet".*?>',lambda m:'<style>'+css+'</style>',html)
Path(sys.argv[1]).write_text(html)
