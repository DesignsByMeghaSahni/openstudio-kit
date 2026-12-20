# OpenStudio Kit

A static portfolio template for independent studios. Preview five creative industry presets, three palettes and dark mode, then download your version as a self-contained website.


![Desktop portfolio](1440.jpg)
<img src="390.jpg" width="250" alt="Mobile portfolio">

## Launch locally

1. Choose **Use this template** on GitHub or download the source and extract it.
2. From the project folder run `python3 -m http.server 8000 --bind 127.0.0.1`.
3. Open http://127.0.0.1:8000 in a browser. JSON loading requires HTTP.

## Make it yours

Open **Customize** and select an industry first. Presets reset the editor to the initial configuration. Edit the studio name, headline, palette or full JSON for an immediate preview. Changes stay in the tab until you export.

- Replace config.json with your exported JSON or import it to resume editing.
- Each projects entry takes a name, type and image. The first image also anchors the homepage. Set before and after for the comparison. Put trusted images beside index.html using simple filenames with letters, digits, hyphens or underscores and SVG, WebP, JPEG or PNG extensions. The editor reads images already on the host.
- Set unit, rate and three-letter currency. The planner multiplies quantity by rate and applies a 1.5 multiplier for extended scope.
- Set email and whatsapp (international digits without +) to enable drafts. The demo leaves both blank. Visitors complete sending in their app. No form database or analytics.
- Download ZIP includes the active content, assets and licenses with Customize hidden. Extract before hosting. Review contact details, image rights and metadata before going live.

## Publish and test

GitHub Pages → Deploy from a branch → main → / (root). Subsequent pushes republish automatically. Other static hosts can serve the extracted ZIP directly. For manual edits also update the HTML title and description for crawlers without JavaScript.

Run `node test.cjs` with Node 22+. See CONTRIBUTING.md for browser checks.

## Licensing

Original code and four SVG studies use MIT. The comparison component and budget stylesheet retain Apache 2.0. The planner adapts the original step controls, focus management and validation. The component stylesheet adapts navigation, skip links and portfolio cards. Keep both license files.

Only documented configuration fields are accepted. Remove private notes and unused project fields before import.
