"""Require the coastal optimization to preserve the player view and caster count."""
import json, subprocess, sys
from pathlib import Path
root=Path(sys.argv[1])
rows=json.loads(subprocess.check_output([sys.executable,'tools/tide-diff.py',str(root)]))
(root/'diff.json').write_text(json.dumps(rows,indent=2)+'\n')
assert all(row['changed']==0 for row in rows), rows
def pair(name):
    return [json.loads((root/version/name).read_text()) for version in ('old','final')]
old,new=pair('poses.json')
assert [r['casters'] for r in old]==[r['casters'] for r in new]
assert new[1]['versions']==new[2]['versions'] and new[1]['casters']>0
assert new[4]['submitted']==0 and new[4]['casters']==new[1]['casters']
a,b=pair('sweep.json')
assert a['samples']==b['samples']==360
assert a['casters']==b['casters']>0
for k in ('shown','triangles','updates'):
    assert 0<b[k]<a[k],(k,a,b)
print('PASS',a,b)
