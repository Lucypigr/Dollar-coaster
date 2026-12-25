"""Produce the offline equivalent of ?sunCache=1 without changing the release."""
from pathlib import Path
import sys
base=Path(sys.argv[1])
html=base.read_text()
query='new URLSearchParams(location.search).get("sunCache")'
assert html.count(query)==1
base.with_name(base.stem+'-shadow.html').write_text(html.replace(query,'"1"'))
