# Odev training slides

Interactive web version of the deck **"Odev: A Practical Developer Toolkit for Odoo"** (60 slides).
Static site: plain HTML, CSS and JavaScript, no build step. Ready for GitHub Pages.

## Preview locally

```bash
cd odev-training
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` straight from disk also works, but a local server is closer to how GitHub Pages serves it
(and the Copy buttons use the clipboard API, which browsers only allow on `localhost` or HTTPS).

## Publish on GitHub Pages

```bash
git init -b main
git add .
git commit -m "Odev training slides"
gh repo create odev-training --public --source . --push
echo '{"build_type":"legacy","source":{"branch":"main","path":"/"}}' | \
  gh api -X POST repos/{owner}/odev-training/pages --input -
```

The site is then served at `https://<user>.github.io/odev-training/`. Every push to `main` republishes it.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| Right, Space, PageDown, `n` | Next slide |
| Left, PageUp, `p` | Previous slide |
| Home / End | First / last slide |
| `f` | Toggle full screen (hides the sidebar while in full screen) |
| `s` | Toggle the sidebar (remembered between visits) |
| Escape | Close the sidebar on small screens |

Keys are ignored while a modifier (Ctrl, Alt, Shift, Cmd) is held or while typing in a field.
On touch screens, swipe left or right to change slide (swipes that start inside code or tables are ignored).
Each slide has its own URL (`#1` to `#60`), so links and the browser's back and forward buttons work.

## Project layout

```
index.html      layout shell; loads highlight.js 11.9.0 and Mermaid 11 from jsDelivr
css/style.css   all styles
js/slides.js    all slide content, as data (window.SLIDES)
js/app.js       renderer, navigation, keyboard, swipe, copy buttons
```

## Editing slides

All content lives in `js/slides.js`. Each `S.push(...)` adds one slide, in order; the slide number is its position.

Inline text supports `` `code` ``, `**bold**` and bare URLs (turned into links). All text is HTML-escaped.

Block helpers, used inside a slide's `cols` (columns) or `below`:

| Helper | Renders |
| --- | --- |
| `list(title, items)` | bulleted card |
| `steps(title, items)` | numbered steps; an item can be `[text, command]` to add a copyable command |
| `kv(title, rows)` | key / value rows, keys shown as code |
| `code(title, lang, src, text)` | dark code block with a Copy button (strips a leading `$ ` on copy) |
| `note('info' or 'warn', text)` | highlighted note |
| `mermaid(title, src)` | Mermaid diagram |
| `chips(title, items, text)` | pill list |
| `checks(items, title)` | checks list; items starting with `Expected:`, `If it fails:`, `Tip:`, `AI:` or `Rule:` get a coloured label |

Slide helpers:

- `cmd({ step, phase, name, alias, plugin, lead, what, flagsTitle, flags, demo, checks, left, right })`
  builds a command slide ("Step N/40", title `odev <name>`, "What it does", flags, live demo, checks).
  Its `name` is the command id that the reference grid and the demo phase cards link to.
- `options({ step, phase, name, plugin, rows, foot })` builds an "every option" table; `rows` are `[option, what it does, example]`.
- `page({...})` is a free-form slide with `cols` and `below`.
- `section(...)` and `center(...)` build the centred section, Q&A, Quiz and Thank you slides.

The sidebar groups slides by their `section` field, so keep slides of one section next to each other.
