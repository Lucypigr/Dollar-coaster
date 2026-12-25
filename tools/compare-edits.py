"""Compare identical save states and fixed-time rendered frames."""
from pathlib import Path
from statistics import median
import json, sys
root=Path(sys.argv[1])
summary={}
for version in ('v52','v53','v54'):
    p=root/version
    rows=json.loads((p/'samples.json').read_text())
    assert len(rows)==31 and all(row['guests']==120 for row in rows)
    assert all(r['tiles']==82+i%2 and r['history']==min(i,18) and not r['error'] for i,r in enumerate(rows))
    assert all(r['kept']==(6 if version=='v54' else 0) for r in rows[1:])
    def timing(mode):
        return round(median(r['edit'] for r in rows if r['op']==mode),2)
    record=dict(addMs=timing('add'),removeMs=timing('remove'),editMs=round(median(r['edit'] for r in rows[1:]),2),
                postGC={str(i):r['after'] for i,r in enumerate(rows) if 'after' in r},
                beforeGcPeak=[max(r['before'][i] for r in rows) for i in range(2)],
                geometries=sorted({r['geometries'] for r in rows[2:]}),
                textures=sorted({r['textures'] for r in rows[2:]}))
    print(version,record)
    summary[version]=record
    if version=='v53':reference=rows
    if version=='v54':
        for key in ('calls','triangles'):
            print(key,[(i,r[key],reference[i][key]) for i,r in enumerate(rows) if r[key]!=reference[i][key]][:4])
        for name in ('load','add'):
            identical=(p/(name+'.png')).read_bytes()==(root/'v53'/(name+'.png')).read_bytes()
            print(name,identical)
            record[name+'PngIdentical']=identical
(root/'comparison.json').write_text(json.dumps(summary,indent=2)+'\n')
