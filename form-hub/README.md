# Form Hub – project folder

Each form lives in its own folder so you can update one form without touching the others.
A small build script (`build.py`) puts everything back together into the single page that gets published.

```
form-hub/
├─ build.html               easiest: open in your browser to rebuild the hub (no Python)
├─ build.py                 same thing for people who have Python
├─ shell/index.html         the hub itself (header, search, cards, loader, Byte chatbot, theme)
├─ forms/
│  ├─ vehicle/              one folder per form (folder name = the #link, e.g. #vehicle)
│  │   ├─ index.html        the complete, standalone form
│  │   └─ meta.json         how it appears on the hub (title, group, description, icon, order, search words)
│  ├─ parking/  personnel/  pds/  saln/  leave/  cto/
│  ├─ activity/  validation/  doctrack/  ict/
│  └─ customer/  expert/  ojt/
└─ dist/form-hub.html       the built hub (this is the file you publish)
```

## Update one form
1. Edit `forms/<name>/index.html` (each one is a normal HTML file; you can open it directly in a browser to test).
2. Rebuild: open `build.html` in your browser, click **Choose project folder**, pick this `form-hub` folder, then **Download form-hub.html**.
   (Or, if you have Python 3.8+: run `python build.py`, which writes `dist/form-hub.html`.)
3. Publish `dist/form-hub.html`. In Claude: upload it and ask "publish this as my Form Hub update".

## Change how a card looks on the hub
Edit `forms/<name>/meta.json`:

| key | what it does |
|---|---|
| `title` | card title |
| `group` | 0 = Requests, 1 = Logs and routing, 2 = Feedback and learning |
| `description` | text under the title |
| `icon` | animated icon: `car park users clock route star book log pc chat cal` |
| `order` | position on the page (10, 20, 30 …; use 15 to slot between 10 and 20) |
| `keywords` | optional. `pattern` is a regular expression Byte uses to suggest the form |

Group names and the icon list live in `shell/index.html` (`GROUPS` and `const I`).

## Add a new form
1. Create `forms/<newname>/` (lowercase letters and digits only).
2. Put the standalone page in `index.html` and fill in `meta.json` (copy one from another form).
3. Rebuild (`build.html` or `python build.py`).

## Remove a form
Delete its folder and rebuild.

## Rules every form follows (so the hub stays consistent)
- One self-contained HTML file; images are embedded as `data:` URIs.
- Light/dark theme comes from `data-theme` on `<html>` (the hub sets it); use the hub palette:
  light `#1a73e8` on `#f8f9fa`, dark navy `#0a1228` / `#101a38` with `#8ab4f8` accent.
- PDF buttons say **Download PDF** with the download icon and sit **below** the form; the clear button says **Reset**.
- Save files with `claude.use("downloads")` (the hub provides it inside each form). Do not use `claude.use("sample")`.
- `shell/index.html` has two markers the build fills in: `<!--FORMDATA-->`, `/*__FORMS__*/` and `/*__KW__*/`. Do not delete them.

## Notes
- `forms/parking` is large (about 3.3 MB) because of embedded template data; the other forms are small.
- The hub file must stay under 16 MB.
