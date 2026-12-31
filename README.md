# Mohammad Seraj, portfolio

The source of [mohammadserajansari.github.io](https://mohammadserajansari.github.io/). A static site built with React, TypeScript, Vite and three.js. It needs no server of its own and no API keys. The contact form posts to a small Google Apps Script, see below.

## Run it

Needs Node 24.

```sh
npm ci
npm run dev        # development server
npm run build      # production build, into dist/
npm run preview    # serve the production build
npm test           # checks the Kernel's graph, its commands and the skills map
npm run lint
```

## Where things are

| Path | What it holds |
|---|---|
| `src/data/portfolio.ts` | All the words on the site. Edit this file to change content. |
| `src/kernel/relations.ts` | Which project or role shows which skill, and why |
| `src/kernel/graph.ts` | The Kernel's map of records, and the check that keeps it sound |
| `src/kernel/commands.ts` | The commands the Kernel's terminal understands |
| `src/scene/Intelligence.ts` | The one 3D renderer: the scene behind the page, and the pictures inside it |
| `src/scene/dna.ts`, `head.ts`, `brain.ts`, `journey.ts` | The DNA, the glass head, the modelled brain, and the shapes in the biography |
| `src/scene/air.ts` | The background every section shares: light, particles, network and contour lines |
| `src/scene/beads.ts` | The light and material that everything made of atoms shares |
| `src/components/ScientificBackground.tsx` | What the scene shows in each section, where, and how brightly |
| `src/components/` | One file for each section |
| `src/index.css` | Colours, type and layout |

Anything added to `src/data/portfolio.ts` becomes public in the page, the graph and the terminal. After adding a skill, list the names it goes by in `relations.ts`, then run `npm test`.

## Deploy

A push to `main` builds the site and publishes it to GitHub Pages, using `.github/workflows/deploy-pages.yml`.

## Third-party material

The head's shape and the molecules come from open sources. The brain is original work. Their licences are in `public/credits.txt`, which has to stay on the site.

## Contact form

Messages go to `contact-backend/Code.gs`, a script that lives inside a private Google Sheet and adds each message as a new row. The site never holds the sheet's address, and the script never returns stored messages.

Setup, once:

1. Open the sheet, then **Extensions > Apps Script**. Replace the code there with `contact-backend/Code.gs` and save.
2. In Cloudflare, add a Turnstile widget for the site's domain. Put its site key into `CONTACT.turnstileKey` in `src/data/portfolio.ts`.
3. In Apps Script, open **Project Settings > Script properties** and add `TURNSTILE_SECRET` with the widget's secret key. Never put the secret key in this repository.
4. Choose `setUp` next to **Run**, run it, and allow access. A `Messages` tab appears, and the log says `invalid-input-response`. If it says `invalid-input-secret`, the secret key is wrong.
5. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. This opens the form's address, not the sheet.
6. Copy the address that ends in `/exec` into `CONTACT.endpoint` in `src/data/portfolio.ts`.

After changing the script: **Deploy > Manage deployments > Edit > New version**. The address stays the same.

Limits: 3 messages an hour from one sender, 20 an hour and 60 a day in total. Google does not give a script the visitor's IP address, so the totals are shared by everyone. Cloudflare Turnstile keeps automated messages from using them up.
