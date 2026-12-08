# Free Room Planning Board

Roomboard is a free, browser-based editor for sketching floor plans and arranging furniture. [Open Roomboard](https://freeroomplanningboard.nothing-casual.party/).

## Using the board

- Start with the sample apartment or choose **Layers → Board data → New blank board**.
- Use **Add room** and **Add object** under Floor plan. The object picker starts with a plain Square and includes furniture such as a Computer chair, Sofa, and Toilet. Drag items to position them, or drag the selected item's lower-right handle to resize it.
- Drop an object with its center inside a room to attach it. Moving the room carries its furniture. Move the object outside to detach it, or into a different room to move it there. Deleting a room leaves its furniture on the board.
- Search the Layers panel and select an item to edit its name, position, dimensions, rotation, and object color. On smaller screens, open Layers and Properties from the buttons above the canvas.
- Drag the background to pan. Use the hand tool, middle mouse button, or hold Space to pan over items. Use the zoom buttons or mouse wheel to zoom and **Fit plan** to bring everything into view.
- Snap aligns dragged items to the grid or nearby edges. Toggle Snap or hold Alt while dragging for free placement. Values entered in Properties stay exact.
- Use undo and redo to recover edits, including an import or a board reset. Open **Shortcuts** for keyboard controls.

The board autosaves in the current browser. Export a JSON file to keep a backup or move a plan to another browser. Import accepts existing Free Room Planning Board exports. **Board data** shows the same JSON format used for downloads.

Objects can overlap and sit inside or outside rooms. Coordinates and dimensions are board units.

## Run locally

Open `src/index.html` directly or serve it from the repository root:

```sh
python3 -m http.server 8000 --directory src
```

Open [http://localhost:8000](http://localhost:8000). No build step or runtime dependencies are required.

## Deploy

Cloudflare Workers serves the files in `src/`. From the revision you want to publish, run `npx wrangler deploy` with an authenticated Wrangler session.

The [original project notes](docs/PROJECT_SUMMARY.md) describe the first version of the editor.
