# Architecture

Vite bundles browser ES modules into static assets for /habitalens/. No server, credential broker, account database or client router is required. Plain JavaScript keeps the calculator testable in Node and avoids a second UI state system. A backend would be necessary for reliable shared quota enforcement or private API keys.

| Boundary | Responsibility |
|---|---|
| index.html and app.js | Mount the interface, coordinate selected property and date, format bilingual results and manage local assessments. |
| map.js | Leaflet map, explicit search, one-shot geolocation and numeric edits. Confirm property coordinates, outward bearing and IANA zone together. |
| camera.js | Own media and orientation access, project paths on canvas and propose an outward bearing. Camera alignment cannot infer target coordinates. |
| solar.js | Convert instants into solar positions, test facade and obstacle geometry, and accumulate civil-day intervals without network calls. |
| wind.js | Request and validate model samples, reuse regional results in memory, group winds by speed and direction, and evaluate the selected bearing independently. |
| report.js | Format current and saved comparisons, persist snapshots in localStorage and export plain text. |

Coordinates use decimal degrees. Bearings run clockwise from true north. All dimensions within a geometry calculation must use the same length unit and ground reference. State changes to the bearing invalidate exposure summaries, while wind samples remain reusable for the same regional coordinates.

Leaflet supports ordinary raster tiles and point selection without a WebGL scene. A canvas over a video element avoids requiring WebXR. Both approaches trade detailed scene reconstruction for portability. Coordinate entry and manual alignment remain important when those integrations fail.

English and Arabic strings are paired at their call sites. For another language, extract message IDs into catalogs, preserve bidirectional isolation for numeric inputs, and test physical directions separately from text flow. Keep API errors local to the affected tool. See [data sources](DATA_SOURCES.md) before changing provider endpoints or caching behavior.
