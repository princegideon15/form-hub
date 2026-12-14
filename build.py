#!/usr/bin/env python3
"""Build dist/form-hub.html from shell/index.html + forms/<id>/ folders.

Usage:  python build.py          (needs Python 3.8+, no packages)
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).parent
SHELL = ROOT / "shell" / "index.html"
OUT = ROOT / "dist" / "form-hub.html"

def enc(s):
    # Forms are stored as plain text inside <script type="text/plain"> tags, so any
    # sequence that could end or confuse that tag is swapped for a safe token.
    return s.replace("<!--", "<!%%--").replace("</script", "</scr%%ipt").replace("<script", "<scr%%ipt")

def fail(msg):
    sys.exit("ERROR: " + msg)

shell = SHELL.read_text(encoding="utf-8")
for marker in ("<!--FORMDATA-->", "/*__FORMS__*/", "/*__KW__*/"):
    if shell.count(marker) != 1:
        fail(f"shell/index.html must contain {marker} exactly once")

icons = set(re.findall(r"^\s*(\w+):'<", shell[shell.index("const I={"):], re.M))
gm = re.search(r"const GROUPS=\[(.*?)\n\];", shell, re.S)
groups = len(re.findall(r"^\s*\['", gm.group(1), re.M)) if gm else 3

forms = []
for d in sorted((ROOT / "forms").iterdir()):
    if not d.is_dir():
        continue
    html, meta_f = d / "index.html", d / "meta.json"
    if not html.exists() or not meta_f.exists():
        fail(f"{d.name}: needs both index.html and meta.json")
    meta = json.loads(meta_f.read_text(encoding="utf-8"))
    for k in ("title", "group", "description", "icon", "order"):
        if k not in meta:
            fail(f"{d.name}/meta.json is missing '{k}'")
    if not re.fullmatch(r"[a-z0-9]+", d.name):
        fail(f"folder name '{d.name}' must be lowercase letters/digits only (it becomes the #link)")
    if meta["icon"] not in icons:
        fail(f"{d.name}: icon '{meta['icon']}' is not defined in shell/index.html (const I). Available: {sorted(icons)}")
    if not 0 <= meta["group"] < groups:
        fail(f"{d.name}: group must be 0 to {groups - 1}")
    forms.append((meta["order"], d.name, meta, html.read_text(encoding="utf-8")))

forms.sort(key=lambda x: (x[0], x[1]))

js = json.dumps
forms_js = "const FORMS=[\n" + ",\n".join(
    " {id:%s,g:%d,t:%s,d:%s,i:%s}" % (js(i), m["group"], js(m["title"], ensure_ascii=False), js(m["description"], ensure_ascii=False), js(m["icon"]))
    for _, i, m, _ in forms) + "\n];"
kw_js = "const KW=[" + ",".join(
    "[%s,/%s/%s]" % (js(i), m["keywords"]["pattern"], m["keywords"].get("flags", ""))
    for _, i, m, _ in forms if m.get("keywords")) + "];"

blocks = "\n".join(f'<script type="text/plain" data-form="{i}">{enc(h)}</script>' for _, i, _, h in forms) + "\n"
out = (shell.replace("<!--FORMDATA-->", blocks)
            .replace("/*__FORMS__*/", forms_js)
            .replace("/*__KW__*/", kw_js))
OUT.parent.mkdir(exist_ok=True)
OUT.write_text(out, encoding="utf-8")
print(f"Built {OUT.relative_to(ROOT)}  ({len(out)/1e6:.2f} MB, {len(forms)} forms)")
for _, i, m, h in forms:
    print(f"  {m['order']:>4}  {i:<11} {m['title']}  [{len(h)//1024} KB]")
