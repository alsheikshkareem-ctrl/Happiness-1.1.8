# Happiness 1.1.8
A phone-friendly habit/task tracker with a personal 3D building world.

## Files
- `index.html` — app structure
- `style.css` — responsive interface
- `app.js` — local data, habits/tasks, XP, shop and Three.js world

## Run
Open `index.html` using a local web server or publish the files to GitHub Pages. The 3D scene loads Three.js from jsDelivr, so internet access is needed for the 3D engine and Google font.

## GitHub Pages
1. Create a new public repository named `Happiness-1.1.8`.
2. Upload all three files to the repository root.
3. Open Settings → Pages.
4. Choose Deploy from a branch → `main` → `/ (root)` → Save.
5. Wait for the Pages deployment, then open the URL GitHub displays.

## Important implementation notes
- User data is stored in browser localStorage. It is not cloud-synced between devices.
- Notifications depend on browser permission and browser support; periodic checks run only while the page is open.
- The coach is a local rule-based helper, not a connected AI service.
- The 3D models are procedural low-poly shapes built from Three.js primitives, not downloaded asset packs.
- World construction is manual: buy an item, then click the ground to place it. Repeated purchases are allowed.
