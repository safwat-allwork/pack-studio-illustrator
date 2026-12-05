# Pack Studio for Adobe Illustrator

A CEP panel for Adobe Illustrator that generates packaging dielines (cut and crease layouts for cartons, boxes, bags, envelopes and similar) from a few dimensions, then helps prepare the file for the press and the die cutter. All shapes are drawn from the program's own geometry code. It is not affiliated with or derived from Esko software.

**Status: early, experimental (v1.10.0).** The geometry was checked by scripts outside Illustrator. The Illustrator-side script has had limited real testing, and a large part of the newer styles has never been drawn in Illustrator. Many shapes are estimates, not confirmed standard drawings. Always make a paper proof before cutting a die. Bug reports are welcome.

## The problem it solves

A packaging printer needs a correct dieline for a given box size, in the right layers (cut, crease, bleed), plus a print-ready file. Normally that means a dieline library or a specialist package. This panel generates the dieline at the size you type and gives you the prepress steps in the same place.

## What it does

- Dieline generator with several hundred built-in styles in groups. The older core set is FEFCO 0201 (RSC), 0203 (FOL), 0200 (HSC), tuck-end straight and reverse, and open sleeve, with board thickness compensation. Later batches add closure combinations, trays, lid boxes, rigid box layouts, bags, envelopes, folders, inserts, polygon and prism boxes, pyramids, polyhedron nets, a long list of FEFCO code variants, and more. See `CHANGELOG.txt` for the batch-by-batch list and which parts are estimates.
- Separate top and bottom closure choice on the carton body, a window option on every box style (11 shapes), hand holes on RSC, HSC and FOL, mailer thumb notch, tab lock, handle and tear strip, and a two-piece RSC
- Dieline info under the preview: cut length, crease length, sheet size
- Print marks and bleed, sheet imposition, align and distribute, grid copy, preflight
- Tools tab: tag cut and crease lines, DXF import, EAN-13 barcode, CSV variants, basic trap, black overprint, ink list
- File prep tab: release all, dieline cleaner, fit artboard to dieline, automatic bleed, a 3 mm safe-area check, K100 overprint, and a client / montage / die-cut layer template, step and repeat montage
- Folding 3D preview with artwork wrap (flat for many of the newer styles)
- SVG and DXF export
- Optional command-line tool in `python/fvp_tools.py` (Python 3, standard library only) for dielines, imposition and a cost estimate
- Interface in Arabic and English, switched with a button at the top of the panel

## Requirements

- Adobe Illustrator CC 2015.2 or newer (manifest host range 16.0 and up)
- Windows or macOS installer scripts are included

## Install

- Windows: double-click `install/Install-Windows.bat`
- macOS: right-click `install/Install-Mac.command` and choose Open

Then restart Illustrator and open Window > Extensions > FV Pack Studio. The installers copy the panel into the CEP extensions folder and turn on `PlayerDebugMode`, which Illustrator needs for unsigned panels. Uninstall scripts are in `install/`.

## Use

1. Pick a style, type length, width, height and board thickness.
2. Check the preview and the cut and crease length.
3. Draw into Illustrator, or export SVG or DXF.
4. Use the File prep and Tools tabs on your artwork as needed.
5. Make a paper proof before cutting a die.

Command-line example:

```
python python/fvp_tools.py dieline --type rsc --L 200 --W 120 --H 150 --thick 3 --out box
```

Types: `rsc fol hsc tuck rte sleeve`.

## Tested

- Illustrator CC 2015.2: an early version (1.2c) loaded.
- Illustrator 2026: versions up to 1.6.3 were installed and opened. The newer styles from later batches, including everything in 1.8 to 1.10, were not tested inside Illustrator.
- Geometry audits (closed contours, finite numbers, several sizes per style) were run outside Illustrator only.

## Not built

Realistic rendering, foil and UV preview, 3D PDF or GLB export, ARD files, automatic trapping, cylinders and flexible packs, Inner/Outer size modes, automatic flap calculation, magnetic and drawer rigid boxes.

## Layout

```
extension/        the CEP panel (manifest, UI, js, host.jsx)
python/           optional command-line tools
install/          Windows and macOS install and uninstall scripts
CHANGELOG.txt     version notes and known limits
```

## License

MIT. See `LICENSE`.
