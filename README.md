<p align="center">
  <img src="assets/banner.png" alt="wayPrint: design and print guerrilla wayfinding signs and labels" width="100%">
</p>

<p align="center">
  <a href="https://github.com/JesseOSteele/wayPrint/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/JesseOSteele/wayPrint?include_prereleases&color=0a6cff&label=release"></a>
  <a href="LICENSE"><img alt="Licence: GPL-3.0-or-later" src="https://img.shields.io/badge/licence-GPL--3.0--or--later-0a6cff"></a>
</p>

<p align="center">
  <a href="#features"><b>Features</b></a> &nbsp;·&nbsp;
  <a href="#download"><b>Download</b></a> &nbsp;·&nbsp;
  <a href="#printing"><b>Printing</b></a> &nbsp;·&nbsp;
  <a href="#templates"><b>Templates</b></a> &nbsp;·&nbsp;
  <a href="https://jesseosteele.github.io/openBench/"><b>openBench</b></a>
</p>

wayPrint is a small app for making your own wayfinding signs and labels: cycle routes, stations, paths and cycle parking.
Start from a template or a blank sign, then print it or save a PDF.
It is free software. Your designs stay on your own computer.

<p align="center">
  <img src="docs/cycle.png" alt="A cycle route sign" width="49%">
  <img src="docs/designer.png" alt="Editing a sign in the Designer" width="49%">
</p>
<p align="center">
  <img src="docs/sheet.png" alt="Six signs on one A4 sheet" width="49%">
  <img src="docs/templates.png" alt="Designer templates" width="49%">
  <img src="docs/cycle-dark.png" alt="Changing the words, in dark mode" width="49%">
</p>

<a id="features"></a>

<h2><img src="assets/h-features.png" alt="Features" width="100%"></h2>

| | |
| --- | --- |
| **Cycle signs** | Cycleway, NCN, LCN and path badges, crossings, side roads, split paths and Sheffield stands. |
| **Designer** | Boxes, circles, arrows, words and pictograms. Drag them into place. |
| **Your own artwork** | Import SVG, PNG or JPEG files, and TTF, OTF or WOFF fonts. |
| **Templates** | Tube and Scottish rail style sets (with Gaelic), Tyne and Wear style, bus stops, fingerposts and stickers. |
| **Sharing** | Save a sign as a template file and send it to someone else. |
| **Export** | PDF, SVG and PNG. |
| **Printing** | Fill an A4 sheet with copies at the size you choose, with cut lines. |

<a id="download"></a>

<h2><img src="assets/h-download.png" alt="Download" width="100%"></h2>

Download the newest version from the [Releases page](https://github.com/JesseOSteele/wayPrint/releases).

| You have | Download |
| --- | --- |
| Windows 10 or 11 | `wayPrint-…-win-x64.exe` |
| Intel Mac | `wayPrint-…-mac-x64.dmg` |
| Linux (64-bit Intel or AMD) | `wayPrint-…-linux-x86_64.AppImage` |

**Opening the app the first time.** The apps aren't signed, so Windows and macOS are cautious about them.

- **Windows:** if you see "Windows protected your PC", click **More info**, then **Run anyway**.
- **Mac:** try to open it once, then go to **System Settings → Privacy & Security** and click **Open Anyway**.
- **Linux:** run `chmod +x wayPrint-*.AppImage`, then open it.

<a id="printing"></a>

<h2><img src="assets/h-printing.png" alt="Printing" width="100%"></h2>

| For | Use |
| --- | --- |
| Trying it out | Plain A4 |
| Stickers | Printable vinyl or A4 label paper |
| Signs that stay outdoors | Card in a laminating pouch |

Set the width and number of copies under **Print**, then print at **100% / Actual size** on A4.

Put signs only where you're allowed to, and don't cover or imitate safety signs.

<a id="templates"></a>

<h2><img src="assets/h-templates.png" alt="Templates" width="100%"></h2>

The network-style templates are original drawings. wayPrint includes no operator logos and isn't connected to or
endorsed by any transport operator.

1. Design your sign, leaving out personal details.
2. Open **Saved**, name it and click **Save template file**.
3. Click **Submit it on GitHub** and attach the file.

Accepted templates appear in a later release. See [templates](templates/README.md).

## Contributing

Issues and pull requests are welcome. To run it from source you need Node.js:

```bash
npm ci
npm start       # run the app
npm run dist    # build for the computer you're on
```

To make a release, change `version` in `package.json`, then either push a matching tag or run **Build apps** on the
Actions page. GitHub builds the three apps and publishes them as a pre-release.

## Licence

Copyright (C) 2026 Jesse Steele. wayPrint is free software: you can redistribute it and/or modify it under the terms of the
GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or
(at your option) any later version. See [LICENSE](LICENSE). The bundled fonts and jsPDF keep their own licences.

<p align="center">
  <a href="https://jesseosteele.github.io/openBench/"><img src="assets/openbench.png" alt="wayPrint is part of openBench. See all the apps." width="100%"></a>
  <a href="https://github.com/JesseOSteele/discPrint"><img src="assets/also-discprint.png" alt="Also in openBench: discPrint, CD labels and case inserts" width="100%"></a>
  <a href="https://github.com/JesseOSteele/jobBench"><img src="assets/also-jobbench.png" alt="Also in openBench: jobBench, repair job tracker" width="100%"></a>
</p>
