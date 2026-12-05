# Mechanical Engineering Portfolio

A 3-page portfolio site styled like an engineering drawing: a project wheel built as a 3D turntable (a brushless motor driving a planetary gear train, with the project cards standing on the platter as frosted glass), a 3D part viewer and case-study pages.
It is plain HTML, CSS and JS with **no build step**, so it runs on GitHub Pages as-is.

The home page has three parts, matching the menu and the "Section 1 of 3" counter:
1. **Home**: cover sheet, 1.1 About, 1.2 Story, 1.3 Education
2. **Projects**: 2.1 Project wheel (the card in front is the selected one), 2.2 Skills and tools, 2.3 3D model, Currently
3. **Contact**: 3.1 Contact

```
index.html        Home page (all three parts)
projects.html     All projects + category filters
project.html      Case-study template (project.html?id=<project id>)
data/content.js   ← ALL your text lives here
css/style.css     Styles (colours, fonts and motion timings are variables at the top)
js/               Page scripts (you shouldn't need to touch these)
assets/images/    Your photos, renders, drawings
assets/models/    part.glb (3D model)
assets/resume.pdf Your résumé
assets/favicon.svg
```

## 1. Edit your content

Open `data/content.js` and replace every `[PLACEHOLDER]`.

- **name / title / subtitle / tagline / location**: the cover sheet.
- **about / quickFacts**: 1.1 About.
- **story**: 1.2, three short chapters (Then, Now, Next). `current: true` marks the one you're in now.
- **timeline**: 1.3 Education and experience, newest first.
- **skills**: 4 groups shown as frosted glass cards; the first and last are twice as wide. Items reading `[ADD SKILL]` stay hidden until you replace them.
- **tools**: the Software card in the same grid.
- **building**: the "Currently" row at the end of the Projects part.
- **contact**: the headline and note above your links, then email, LinkedIn, GitHub, GrabCAD and the résumé path.
- **config.centrePiece**: `"motor"` or `"gear"`: what the flat drawing shows in the middle of the wheel. It's only used when a browser can't draw the 3D machine.
- **projects**: each object is one case study. The `id` is used in the URL, so keep it lowercase-with-dashes.
  `category` must be `CAD`, `Robotics`, `Vehicles` or `Design` (these are the filters).
  `specs` can have any keys you like; they show up in the spec-sheet box.
  Leave a link as `""` to hide its button.

To add a project, copy one `{ ... }` block in the `projects` list, paste it after the last one (keep the comma between blocks) and edit it.

Small slips are forgiven, so you don't have to be exact:
- `"cad"`, `"robot"` or `"car"` work as categories, `"wip"` or `"done"` as a status.
- Links work without `https://` (`linkedin.com/in/you`), and an email can be written with or without `mailto:`.
- An image can be just a file name (`"bag-cover.jpg"`); it's looked up in `assets/images/`.
- Tools and skills can be a list or one comma-separated string; repeated skills are shown once.
- A project link like `project.html?id=Smart_Indicator_Bag` or `project.html?id=2` still finds the right page.

## 2. Add images, model and résumé

| What | Where | Tip |
|---|---|---|
| Profile photo | `assets/images/profile.jpg` | Portrait, about 800×1000 px |
| Project covers / gallery / drawings | `assets/images/…` | Use the same file names you wrote in content.js. Keep each under ~300 KB (export JPG at 1600 px wide, quality 80) |
| LinkedIn preview image | `assets/images/og-image.jpg` | 1200×630 px |
| Résumé | `assets/resume.pdf` | |
| 3D model | `assets/models/part.glb` | See below |

Any image that is missing shows a plain sheet of drawing paper with a centre mark until you add the real file.

### Exporting a .glb from SolidWorks
1. In SolidWorks: **File → Save As → STEP (*.step)**, or **STL** for a single part.
2. Convert it to `.glb`. Free options:
   - Blender: install the STEP importer add-on (or import the STL) → **File → Export → glTF 2.0 (.glb)**
   - Or any online "STEP to GLB" / "STL to GLB" converter
3. Keep the file under ~5 MB (reduce the mesh / decimate in Blender if needed).
4. Save it as `assets/models/part.glb`. Until the file exists, the viewer shows "3D model · coming soon".

## 3. Preview locally

Opening `index.html` by double-clicking works, but the 3D viewer needs a local server.
From inside the folder, run:

```powershell
python -m http.server 8000
```

Then open http://localhost:8000.

## 4. Deploy to GitHub Pages (free)

1. Create a GitHub account and click **New repository**. Name it `portfolio` (or `your-username.github.io` for a root URL) and make it **Public**.
2. Click **uploading an existing file**, then drag in *everything inside this folder* (index.html, css, js, data, assets…). Commit.
3. Go to **Settings → Pages → Build and deployment → Source: Deploy from a branch**. Branch: `main`, folder: `/ (root)`. Save.
4. After about 1 minute, your site is live at `https://your-username.github.io/portfolio/`.
5. Update the `og:url` and `og:image` URLs in the `<head>` of the 3 HTML files to that address, then re-upload. LinkedIn will now show a proper preview card.
   (Use LinkedIn's Post Inspector to refresh a cached preview.)

To update later, edit `data/content.js` (on GitHub you can click the file → ✏️ edit) and commit. The site redeploys automatically.

## Accessibility & motion
- The project wheel works with mouse drag, scroll, the ← → keys, Tab focus and the arrow buttons.
- On phones you swipe sideways on the wheel to turn it.
- The machine under the cards is drawn with three.js, fetched from a CDN only when the wheel is close to the screen (`js/wheel3d.js`).
  Without WebGL, or offline, the wheel still works and shows a flat drawing of the motor and platter instead.
- If the visitor's OS has "reduce motion" on, auto-rotation, the loader and other animations are switched off.
