"""Compare paired full-park dispatches and equal-quality software render runs."""
from pathlib import Path
from statistics import mean, median
from math import ceil
import json
import sys

root = Path(sys.argv[1])
def rows(file):
    return list(map(json.loads, (root / file).read_text().splitlines()))

old, new = rows("prior.log"), rows("current.log")
def ticket(row):
    return tuple(row[key] for key in ("seed", "tick", "k", "n", "paid", "samples"))

assert old and list(map(ticket, old)) == list(map(ticket, new))
for name, batch in (("0.6.1", old), ("0.6.2", new)):
    print(name, "departures", len(batch), "affected", sum(r["overlaps"] > 0 for r in batch))
    print({key:sum(r[key] for r in batch) for key in ("n","paid","samples","intrusions","overlaps")})
    print({key:sum(r["close"][key] for r in batch) for key in ("initial","boarding","leaving")})
for k in sorted(set(r["k"] for r in new)):
    part = [r for r in new if r["k"] == k]
    print(k, len(part), sum(r["n"] for r in part), sum(r["paid"] for r in part),
          *(sum(r["overlaps"] for r in batch if r["k"] == k) for batch in (old,new)))

runs = [json.loads((root / f"run{i}.json").read_text()) for i in range(1,5)]
def load(run):
    assert len(run) == 12 and all(r["error"] == 0 for r in run)
    return [(r["people"],r["calls"],r["triangles"]) for r in run]

assert all(load(run) == load(runs[0]) for run in runs)
for name, data in (("0.6.1", runs[0]+runs[3]), ("0.6.2", runs[1]+runs[2])):
    frames = sorted(r["elapsed"] for r in data)
    print(name, "FPS %.2f" % (1000/mean(frames)), "P95 %.1f" % frames[ceil(len(frames)*.95)-1],
          "sim %.2f" % median(r["sim"] for r in data),
          "submit %.2f" % median(r["submit"] for r in data),
          "heap MiB", *(round(fn(r["heap"] for r in data)/2**20,2) for fn in (min,max)))
