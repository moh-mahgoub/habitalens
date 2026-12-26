# GitHub Pages release

The intended home is https://moh-mahgoub.github.io/habitalens/. Keep Vite's base set to `/habitalens/`. Use relative URLs for site assets. No API keys or environment secrets are needed.

1. In the public moh-mahgoub/habitalens repository, allow GitHub Actions and select Settings → Pages → GitHub Actions. Grant the publisher write access to repository contents and workflow files. Keep deployment permission limited to the workflow's publish job.
2. Push to main. After the check first appears, protect main with the required check **verify**. Restrict the github-pages environment to main. These controls require repository admin privileges.
3. Review the **Verify and publish** workflow. Pull requests run checks and build only. The Node 24 verify job installs lockfile dependencies and Playwright Chromium and WebKit, then runs formatting, lint, unit and browser tests and the production build. Only a passing main run can supply an artifact to publish. The separate smoke job waits for the deployed commit marker and opens the public subpath in Chromium. A failed smoke test marks the release failed but cannot retract an already published artifact.
4. Independently inspect the public site, including sensor permissions on hardware. For a manual smoke check run `node smoke.js` after installing dependencies and Chromium. Set GITHUB_SHA to require a particular revision.
5. If a regression reaches production, revert the offending changes with a reviewed commit and rerun the same gated workflow. Check revision.txt and the Actions run before reporting success.

To rehearse locally, run `npm ci`, `npx playwright install --with-deps chromium webkit`, `npm run check`, `npm run build`, then `npx vite preview --base=/habitalens/`. Open the printed URL under /habitalens/. Use HTTPS or localhost for camera testing.
