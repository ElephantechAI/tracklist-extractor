# 🎵 TRACKLIST — DJ Set Extractor

A free, no-login website that extracts tracklists from any YouTube or SoundCloud DJ set description.

**[Live demo →](https://your-username.github.io/tracklist-extractor)**

---

## How it works

1. Open the DJ set on YouTube or SoundCloud
2. Click "Show more" under the video/track to expand the description
3. Select all the description text and copy it
4. Paste it into the app → instant tracklist

Supports all common formats:
- `00:00 Artist - Track Title`
- `1. Artist - Track Title`
- `[00:00] - Track Title`
- `00:00:00 Artist – Title`

---

## Deploy to GitHub Pages (free hosting)

### Option A — GitHub website (easiest)

1. Go to [github.com](https://github.com) and create a free account
2. Click **"New repository"** → name it `tracklist-extractor` → click **Create**
3. Click **"uploading an existing file"**
4. Drag and drop all the files (keep the folder structure):
   ```
   index.html
   css/style.css
   js/parser.js
   js/app.js
   README.md
   ```
5. Click **"Commit changes"**
6. Go to **Settings → Pages → Source → Deploy from branch → main → / (root)**
7. Click **Save** — your site will be live at:
   `https://your-username.github.io/tracklist-extractor`

### Option B — GitHub Desktop app

1. Download [GitHub Desktop](https://desktop.github.com/)
2. Sign in → **File → New Repository** → name it `tracklist-extractor`
3. Copy all the project files into the folder it creates
4. Click **Commit to main** → **Publish repository**
5. Go to the repo on github.com → Settings → Pages (same as step 6 above)

### Option C — Git command line

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/tracklist-extractor.git
git push -u origin main
```
Then enable GitHub Pages in repo Settings.

---

## Project structure

```
tracklist-extractor/
├── index.html        # Main page
├── css/
│   └── style.css     # All styles
├── js/
│   ├── parser.js     # Tracklist parsing logic
│   └── app.js        # UI interactions
└── README.md
```

---

## No API key needed. No server needed. Free forever.
