# Working on HabitaLens

- Work only in this independent repository. Keep the release tracker and changelog current. Separate local results, CI results, live verification and physical-device evidence.
- Preserve GitHub Pages static hosting under /habitalens/. Use relative assets. Keep secrets, user reports, traces and location samples from real users out of version control.
- Run npm ci, the checks in docs/TESTING.md and npm run build before publication. Do not bypass mandatory gates. Include a regression fixture for changes to geometry, sensors or data interpretation.
- Keep physical calculations independent of display formatting. Document units, provenance and uncertainty. Distinguish missing data from zero.
- Pair English and Arabic strings, test RTL and preserve physical compass directions across languages. Provide keyboard and numerical alternatives to gestures.
- Keep sensor access optional and release streams on exit. Review data rights and privacy before adding any external request. No advertising, paid services or subscriptions without explicit approval.
