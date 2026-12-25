"""Bundle the built site for the separate Pages repository layout."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import hashlib,sys
source=Path(__file__).parent
files={'site/'+str(p.relative_to('dist')):p.read_bytes() for p in sorted(Path('dist').rglob('*')) if p.is_file()}
assert files['site/index.html']
files['SHA256SUMS']=''.join(f'{hashlib.sha256(data).hexdigest()}  {path}\n' for path,data in files.items()).encode()
for p in (source/'workflows').glob('*.yml'):
    files['.github/workflows/'+p.name]=p.read_bytes()
files['checks/live.py']=(source/'checks/live.py').read_bytes()
with ZipFile(sys.argv[1],'w',ZIP_DEFLATED) as z:
    for path,data in files.items():z.writestr(path,data)
with ZipFile(sys.argv[1]) as z:
    assert set(z.namelist())==set(files)
    for path,data in files.items():assert z.read(path)==data
