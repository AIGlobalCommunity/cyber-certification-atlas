# Stage 02 · English portal preview

The React and TypeScript application builds with Vite and Tailwind CSS. All catalog input comes from the [Stage 01 draft inventory](../../data/drafts/cyberlab-inventory.json). The preview uses local assets and performs no runtime data fetch. Following an issuer or framework link opens an external site. Bookmarks persist as a list of slugs in local browser storage after a user saves a credential. If storage is unavailable, the current page keeps bookmarks in memory.

## Run locally

Use Node.js 24 and npm with the committed lockfile. The commands below run from the project root.

```sh
npm ci
npm run check
npm run dev
```

Open the URL Vite prints with the project base path, normally [the local roadmap](http://localhost:5173/cyber-certification-atlas/). To inspect the compiled output after the checks, run `npm run preview`. Open the URL printed by the server, normally [the local build](http://localhost:4173/cyber-certification-atlas/).

Run the browser checks after building. Install Chromium once with the pinned Playwright CLI or set `CHROMIUM_PATH` to an existing executable.

```sh
npx playwright install chromium
npm run test:browser
```

## What to try

1. Open Roadmap and use the slash key to search. Filter by AI Security and Specialist, switch to List and reload. The same two credentials should remain.
2. Select a credential with the keyboard. Escape closes the drawer and returns focus. Full profile opens a permanent hash link.
3. Choose Compare and select another credential. Swap the target and alternative. The URL and comparison question follow the direction.
4. Save an item, refresh, open Saved and remove it. Only this browser's bookmarks change.
5. On a phone, use Menu to reach Career Paths and follow a topic to its filtered list. Frameworks and Methodology describe the scope of the preview.

## Data decisions

- The 24 credentials span 15 proposed domains. The small preview groups these domains into eight broad rows. Filters and profiles retain each original domain. The full taxonomy has 20 domains.
- The three columns follow CyberLAB issuer tiers, with counts of 8, 10 and 6. All 24 Atlas difficulty values are unresolved. The five-level Atlas rubric remains a separate future classification. No ordering between individual credentials is implied.
- The side-by-side view compares recorded profile facts. The catalog cannot yet support numeric skill overlap or a verified alternative recommendation. Additional issuers, role coverage, priced pathways and the full comparison engine belong to later stages.
- Source dates are snapshot review dates. Issuer links have not been independently checked against the live Academy in this stage. No Academy account, production repository, API, database or schema is needed.
- The preview includes a noindex directive. Review this, the data release status and hosting configuration before any public release.

## GitHub Pages preparation

The [workflow](../../.github/workflows/deploy.yml) listens only to manual dispatch and both jobs require the main branch. Pushes and pull requests do not start a build or deployment. The build job has read-only contents access. It installs the lockfile, runs unit and configuration tests, type-checks, builds and validates the static output. Only the dist directory becomes a one-day Pages artifact. The deployment job depends on the build and receives the Pages and OIDC write permissions. Browser checks run locally to limit Actions consumption.

Vite uses `/cyber-certification-atlas/`. The frontend stores routes and filters after the hash, so reloading a profile requests the same static HTML entry point. No fallback service or rewrite is needed. A future custom domain will require revisiting the base and the distribution tests.

For a future approved release, first verify the reviewed workflow is on the default branch and the repository's Pages source is set to GitHub Actions. Check the github-pages environment and branch rules before manually dispatching from main. The workflow can publish the site, so do not dispatch it for local testing. Stage 02 leaves the repository settings and deployment environment unchanged. No deployment has been tested on GitHub.

- [Vite project Pages base](https://vite.dev/guide/static-deploy.html#github-pages)
- [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [Manual workflow runs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)
