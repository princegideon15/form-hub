# Form Hub – static site (no build step)

```
index.html                the hub (header, search, cards, Byte, theme)
forms/
  manifest.json           list of form folders, in any order
  vehicle/ parking/ personnel/ pds/ saln/ leave/ cto/
  activity/ validation/ doctrack/ ict/ customer/ expert/ ojt/
     index.html           the form itself (edit this to update the form)
     meta.json            card title, group, description, icon, order, search words
```
The hub loads each form from its own folder when it is opened. Nothing needs to be built.

## Put it online (GitHub + Vercel)
1. Create a GitHub repository and upload everything inside this folder so that `index.html` sits at the top of the repository (not inside another folder).
2. In Vercel: Add New > Project > import the repository.
   - Framework Preset: **Other**
   - Root Directory: **leave empty**
   - Build Command, Output Directory, Install Command: **leave all empty**
3. Click Deploy. Your site address shows the hub; `/#cto` opens the CTO form directly.

GitHub Pages also works: Settings > Pages > Deploy from branch > main / (root).

## Update one form
Replace or edit `forms/<name>/index.html` and commit. Vercel redeploys by itself. No build.
(GitHub's web editor cannot open very large files such as `forms/parking/index.html`; use Add file > Upload files instead.)

## Change a card (title, group, description, icon, order, search words)
Edit `forms/<name>/meta.json`. Group: 0 Requests, 1 Logs and routing, 2 Feedback and learning.

## Add a form
Create `forms/<newname>/` with `index.html` and `meta.json`, then add `"newname"` to `forms/manifest.json`.

## Remove a form
Delete its folder and remove its name from `forms/manifest.json`.

## Test on your computer
Opening `index.html` by double-click will not work (browsers block loading files that way). Run this inside the folder and open http://localhost:8000
```
python -m http.server 8000
```
