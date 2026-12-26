# Test guide

From a clean checkout with Node 22.12+ run the following.

```sh
npm ci
npx playwright install --with-deps chromium webkit
node --test solar.test.js wind.test.js
npm run check
npm run build
```

Use the repository's Playwright configuration for browser tests. Browser emulation cannot certify hardware, camera focus, magnetic accuracy, Safari permission prompts or thermal behavior. Run `node smoke.js` after production publication. With GITHUB_SHA set to the expected deployed commit, the smoke check also waits for revision.txt. Record failures separately from local build results.

## Regression coverage and release checks

- Solar fixtures compare azimuth and elevation against the NREL SPA reference case, exercise both New York DST transitions, compare Sydney and New York seasons, and check Tromsø polar conditions. A single reference case does not establish a global error bound.
- Geometry fixtures check a sector crossing north, height, shading, back-facing sun and penetration. Camera fixtures exercise portrait and landscape axis transforms, missing readings and bearing reversal.
- Wind fixtures cover north wrap, calm and missing observations, seasonal filtering and opposite facades.
- Before release, test denied permissions, inaccurate coordinates, missing map tiles, malformed service responses, HTTP 429, timeouts and an offline tab. Confirm the loaded calculator remains usable. A fresh offline page load is not guaranteed.
- Exercise English and Arabic on narrow and wide screens, with keyboard navigation, text enlargement, light and dark modes, and a screen reader. Verify numerals remain legible and physical directions stay fixed. Save, reload, compare, export and delete two reports.

## Physical acceptance checklist

Run on an actual iPhone in Safari and Android phone in Chrome over HTTPS. Record model, OS, browser version, date, observations and outstanding issues. Physical validation remains pending until results are recorded.

1. Deny location, camera and orientation separately. Confirm manual controls remain usable. Reset permissions and test grant flows from a tap.
2. Stand clear of traffic and metal. Pick a mapped facade of known orientation. Check the GPS accuracy indication, correct the target and compare the suggested outward normal with the map.
3. Rotate between portrait and landscape, check the overlay against landmarks, then try manual heading and tilt. Never look directly at the sun.
4. Background the browser, leave camera mode and close the page. Verify camera indicators turn off and no duplicate listeners appear after reopening.
5. Compare modeled entry and exit times with clear-day observations at a known window. Record obstruction assumptions and discrepancies. Check playback responsiveness and battery use.
