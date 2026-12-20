"""Stamp a new version on index.html's assets and version.json so phones load fresh files.
Run before every commit that changes a .js or .css file: python tools/bump_version.py"""
import os, re, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
v = time.strftime("%Y%m%d%H%M", time.gmtime())
p = os.path.join(ROOT, "index.html")
s = open(p, encoding="utf8").read()
s = re.sub(r"\?v=\d+", "?v=" + v, s)
s = re.sub(r"window\.OTV = '\d+'", f"window.OTV = '{v}'", s)
open(p, "w", encoding="utf8").write(s)
open(os.path.join(ROOT, "version.json"), "w").write('{"v":"%s"}\n' % v)
print("version", v)
