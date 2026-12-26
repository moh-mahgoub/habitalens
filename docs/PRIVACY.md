# Privacy notice

HabitaLens has no mandatory account, advertising or analytics. GitHub Pages handles ordinary web requests including network identifiers under [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

- Camera video is displayed locally. The app does not record or upload video. Orientation readings inform the local overlay. Stop the camera when finished and revoke permissions through browser site settings if desired.
- GPS is optional and requests a single position through the device's location service. Location providers may process device information under their own policies. The position helps center the map.
- Opening or moving the map sends tile indices to OpenStreetMap. At high zoom these reveal a small area, including the vicinity of a GPS fix or manually entered point. Submitting a search sends its text to Nominatim. Avoid confidential addresses. See the [OSMF privacy policy](https://osmfoundation.org/wiki/Privacy_Policy).
- Requesting wind sends latitude and longitude rounded to two decimal places to [Open-Meteo](https://open-meteo.com/en/terms). This still reveals a neighborhood. Results are cached in page memory.
- External providers receive network information such as IP address, browser headers and potentially the referring origin. Closing the page cannot erase provider logs. Avoid optional network tools if the location is sensitive.

**Saving and deletion.** Save assessment writes a label and report values to browser localStorage under habitalens.reports.v1. Coordinates and camera images are omitted. Choose a neutral label. Local storage is readable by other scripts on the same origin, including other Pages projects hosted at the same hostname. Avoid saving on shared devices. Delete individual columns in the comparison or clear site data, which can affect other projects on that origin. Private browsing or storage restrictions may prevent persistence.

Export creates a plain-text file containing the current assessment and **all saved assessments**. Review it before sharing. Delete downloaded copies separately. Browser history, permissions, cache and autofill are managed by the browser.
