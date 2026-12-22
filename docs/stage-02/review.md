# Stage 02 local acceptance report

**22 December 2026** · Preview build · No deployment

The Stage 01 baseline was checked against all 11 files at commit `26ebc58af0958bbb8904eede564916e3c808b7cb`. All work for this stage is in the Atlas repository.

| Check | Result | Scope |
| --- | --- | --- |
| Clean install | Pass | Node 24.24.0, npm 11.21.3, `npm ci` with the committed lockfile |
| Unit, specification and workflow checks | 16 passed | 10 retained Stage 01 checks, 3 catalog and routing checks, 3 workflow checks |
| TypeScript and Vite | Pass | Strict TypeScript, production build with the project base path, no source maps |
| Output | 4 passed | HTML and module paths, local fonts and CSS assets, deployment file and credential pattern checks, third-party notices |
| Browser | 10 passed | Local Chromium, Playwright, navigation, keyboard access, storage denial, refresh, swap, filters, empty results and offline interaction after loading |
| Automated accessibility | Pass within the tested views | axe-core A and AA checks on portal routes, mobile map and drawer. Manual assistive-technology review remains open. |
| npm audit | No reported vulnerabilities | Dependency advisory snapshot at the time of this run |

## Findings addressed during validation

- Closing the native dialog could lose the keyboard position. The component now restores focus during layout cleanup and has a regression test.
- The initial accessible names differed from visible certification labels. Buttons now use their visible text and the two affected views passed the repeat scan.
- The compact menu now moves keyboard focus to its first navigation link. Escape restores the menu button.
- The build exclusion is anchored to the repository root so tests under tests/dist remain versioned.

## Coverage and limitations

Ran `npm run check` and `npm run test:browser` on a local Vite preview under `/cyber-certification-atlas/`. The suite covers all 24 profile routes. It checks page width at 320, 360, 390, 768, 1024, 1280 and 1920 CSS pixels. Playwright used an available Chromium 131.0.6778.0 binary. These checks cover one browser engine. Safari, Firefox, real devices, a manual screen reader review and a full accessibility audit remain outstanding.

The preview shows existing issuer metadata. No verified alternative scores, external certification records, five-level difficulty assignments, priced paths or database synchronization were added. There is no live Academy traffic in the application tests. Repository-level Pages settings and the live deployment path have not been exercised. No automated publishing event is configured.

See [local setup and scope](README.md) to reproduce the checks.
