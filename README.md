# Interactive CV: Daniel Held-Hansen

A small interactive CV site: a timeline, tabs for **Work**, **Master**, **Bachelor** and **Personal**, and a few hands-on demos (neural network, GAN, next-word model, thread-safety lab, and more).

**Live site:** https://dvh-h.github.io/cv-site/

## What you are looking at

- Click a bar in the timeline, or open a semester, to see what I worked on.
- Click any tag to collect every card about it in a new tab. Nothing is hidden in the other tabs.
- The labs under the Bachelor tab are playable first; the explanations are tucked away under "How does this work?".
- The Master thesis and research project reports are linked from their cards (also in `reports/`).

## Run it locally

No build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```powershell
python -m http.server 8000
```

## Structure

- `index.html`, `style.css`: page and styling
- `script.js`: all CV content (a data object) and the tab, tag and card logic
- `timeline.js`, `diagrams.js`, `erd.js`, `timeseries.js`, `threadlab.js`, `apidemo.js`: timeline and work/thesis visuals
- `neuralnet.js`, `ganlab_core.js`, `imagelab.js`, `textlab_core.js`, `textlab.js`: the AI labs, written in plain JavaScript
- `reports/`: thesis and research project PDFs

## Notes

- Work experience is described in general terms; no employer-internal details are published here.
- Built with plain HTML, CSS and JavaScript, with help from Claude (Anthropic) for writing and code. I read, test and own the result.
