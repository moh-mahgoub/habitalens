# Dependencies and data rights

## Availability check

On 2026-12-26 (cloud clock), read-only HTTPS probes with Origin https://moh-mahgoub.github.io returned HTTP 200 and Access-Control-Allow-Origin wildcard for each sample below. These checks used public demonstration locations. They do not establish availability worldwide, future CORS behavior, accuracy or permission to exceed usage limits.

- [OSM single world tile](https://tile.openstreetmap.org/0/0/0.png)
- [Nominatim single city search](https://nominatim.openstreetmap.org/search?q=Reykjavik&format=jsonv2&limit=1)
- [Open-Meteo current model](https://api.open-meteo.com/v1/forecast?latitude=52&longitude=13&current=wind_speed_10m)
- [Open-Meteo archive, one day](https://archive-api.open-meteo.com/v1/archive?latitude=52&longitude=13&start_date=2025-01-01&end_date=2025-01-01&hourly=wind_speed_10m)

## Operating constraints

**Mapping.** Keep visible [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) attribution and license access. ODbL permits commercial data use with attribution and applicable derivative database obligations. Hosted services have separate restrictions. Follow the [raster policy](https://operations.osmfoundation.org/policies/tiles/) using standard HTTPS URLs, identifying browser referrer, ordinary HTTP caching and only interactive viewport requests. No bulk downloading, cache bypass or offline tile packs. Map pixels can help identify a facade but do not supply machine-readable heights.

**Search.** The [Nominatim policy](https://operations.osmfoundation.org/policies/nominatim/) allows moderate user-initiated searches with identification, attribution and **at most one request per second across the whole application**. No autocomplete, bulk geocoding or confidential information. Cache repeat queries, keep provider URLs replaceable and preserve an identifying referrer. Browser throttling alone cannot coordinate visitors. Restrict this deployment to light use and switch providers or disable search before promotion.

**Weather.** [Open-Meteo terms](https://open-meteo.com/en/terms) and [pricing](https://open-meteo.com/en/pricing) restrict free access to non-commercial use below 600 calls/minute, 5,000/hour, 10,000/day and 300,000/month. A range beyond two weeks can consume multiple units per request. Retain attribution to Open-Meteo and source model, link [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and identify transformations when redistributing. The [forecast endpoint](https://open-meteo.com/en/docs) supplies modeled current conditions. The [archive](https://open-meteo.com/en/docs/historical-weather-api) supplies hourly ERA5 reanalysis (~25 km grid). Direction bins and exposure summaries are HabitaLens calculations. One year cannot establish a climate normal. No uptime commitment applies. Stop retries on quota errors.

## Browser dependencies

Installed versions and licenses were checked in package metadata and shipped files. See public/THIRD-PARTY.txt. All four runtime libraries execute locally and require no cross-origin request themselves.

| Package | Terms | Maintenance and compatibility considerations |
|---|---|---|
| [SunCalc 1.9.0](https://github.com/mourner/suncalc) | BSD-2-Clause | Mature lightweight JS, legacy angle conventions. Retest conversions and polar dates before any upgrade. |
| [tz-lookup 6.1.25](https://github.com/darkskyapp/tz-lookup) | CC0-1.0 package | Bundled README dates its compressed boundary database to January 2019. Treat as stale, especially near borders and jurisdictions that changed zone. |
| [Luxon 3.7.2](https://github.com/moment/luxon) | MIT | Depends on browser Intl and device timezone updates. Recheck DST transitions after changes. |
| [Leaflet 1.9.4](https://leafletjs.com/) | BSD-2-Clause | Established touch and desktop DOM map. Lower complexity than WebGL vector rendering for pin selection. Test pinch gestures and keyboard access before major upgrades. |

[Vite](https://vite.dev/) is MIT licensed build tooling. Use lockfile installs and periodically review upstream releases and security advisories. Package availability does not guarantee future maintenance. Check [orientation](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent) and [media capture](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) by feature detection over HTTPS. Sensor permission, absolute north and rear camera selection vary by device. WebXR is unnecessary for a video overlay.

## Geometry options for later validation

[OSM building tags](https://wiki.openstreetmap.org/wiki/Key:building) vary by locality. A footprint alone provides no elevation, and levels do not establish floor spacing. Public Overpass instances lack guaranteed capacity. [Overture buildings](https://docs.overturemaps.org/guides/buildings/) offer bulk geometry, with release-specific provenance and licensing to review before redistribution. Regional indexing and height completeness remain obstacles on static hosting. [SRTM](https://www.earthdata.nasa.gov/data/instruments/srtm) is useful for distant relief within its latitude coverage, but roughly 30 m sampling cannot resolve balcony details. Do not treat a surface model as bare ground or double-count buildings. No automatic terrain or building accuracy is implied by displaying a map.
