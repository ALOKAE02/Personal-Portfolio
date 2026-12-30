# Alok's portfolio

Plain HTML, CSS and JavaScript. There's nothing to install and no build step.

## Run it

Double-click `index.html`. That's enough for reading and editing.

To see it the way visitors will, start a small server in this folder and open http://localhost:5180

```
python -m http.server 5180
```

## Finish it

One spot in `index.html` is still waiting. Search for `SET UP`, near the top: once the site has an address, put it in front of `img/og.png`. Link previews can't find the picture without it.

## Change it

The home page is `index.html`. Each project also has its own page in `work/`. All the words are in those five files, in the order you see them.

### Project scenes

Each project on the home page is one `<article class="world">`. Everything in it is placed by numbers in its `style`:

- `--x`, `--y` and `--w` are left, top and width on a desktop, measured on a page 1440 wide.
- `--px`, `--py` and `--pw` are the same for a phone, measured on a page 390 wide.
- `--r` is the tilt in degrees.

The scenes scale with the screen, so those two sets of numbers are all you need.

### About

The results under "Along the way" are a plain list: one `<li>` each, with the result in `<b>` and the details in `<span>`. The shuttlecock's shape is `SHUTTLE` in `js/site.js`.

### The orange line

It's drawn in `js/site.js`, in the function called `plot`. The lists of numbers under `scenes` are points the line passes through, as pairs of left and top, on the same 1440 and 390 grids. If you move something in a scene, move the nearby points too. You don't have to place them perfectly: `relax` eases out the corners, and `pace` works out how fast the line is drawn.

The line through the headline is separate: its points are in `HERO`, in the same file, and they're measured from the letters. If you change the headline, that part needs redrawing.

In the capabilities ring, each item's `--y` in `css/style.css` sets where its dot sits and when its words fade in.

### A fifth project

Copy the `<article class="world">` that's closest and change its number, title, id and link. Take turns between `dark` and `light`. Add a list of points with the same id under `scenes` (one for desktop, one for phone). Then copy a page in `work/`, change the words, and point the "Next project" link of the page before it at the new one.

### Colours and type

They're named at the top of `css/style.css`: black, ivory, orange and two greys.

`img/og.png` is the picture people see when someone shares the link (1200 x 630). Make a new one if the headline or the colours change.

### The contact form

There's no form service behind it. It opens a message to you in Gmail or in the visitor's own mail app, already filled in, and they press send there. If you sign up for a service later, the place to connect it is the `submit` listener in `js/site.js`.

## Put it online

GitHub Pages is free, and Soultied already runs there.

1. In this repository, open Settings, then Pages. Choose "Deploy from a branch", `main`, and the root folder.
2. After a minute or two the site is at `https://alokae02.github.io/Personal-Portfolio/`. Do the `SET UP` step above with that address and push again.

If you rename the repository to `alokae02.github.io`, the address is just `https://alokae02.github.io/`.

Your email address is on the page, so it's public as soon as the site is.

## Where the numbers come from

Check these again when a project changes.

| On the site | Where it's from |
| --- | --- |
| Soultied, 18 workflows | The files in `n8n/export/` |
| Soultied, 46 checks | `node n8n/code/test_harness.mjs`, in the version on GitHub |
| Swarm AI, 2 and 9.4 bugs out of 12, false alarms from about 6 to none | The benchmark table in `engine/README.md`: no model, 4 agents, 25 actions each |
| Life Inbox, 468 tests passed and 7 skipped | The message on merge commit `b227a45` |
| Life Inbox, five contributors | The authors in the commit history |
| Melo, about 400,000 songs and 71,000 artists | `n8n/melo-system-prompt.md` (the setup guide says 550,000 songs) |

The cards and drawings in the scenes are illustrations of how the projects work. They aren't screenshots. The pixel room in the Soultied photo is the real one.

## Files

```
index.html         the home page
work/              one page for each project
css/style.css      all the styling
js/site.js         the orange line, the racket, the menu and the contact window
img/               the Soultied room and the share picture
fonts/             Archivo, IBM Plex Mono and their licenses
favicon.svg        the icon in the browser tab
```

## Credits

The look, layout and motion are modelled on [dakshgajjar.com](https://dakshgajjar.com/), and some of the headings and the skills list follow its wording. The code, project pages, diagrams, shuttlecock and racket were made for this site.

The typefaces are Archivo and IBM Plex Mono. Both are under the SIL Open Font License, and the license texts are in `fonts/`.
