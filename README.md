# HabitaLens

**Explore before you live.**

Estimate when sunlight could reach a facade and check how often regional winds approach it. The English and Arabic interface runs in a browser without an account. The intended [GitHub Pages address](https://moh-mahgoub.github.io/habitalens/) requires successful publication.

1. Choose a property on the map or enter coordinates. Check the local time zone. GPS locates the phone, so move the pin if necessary.
2. Set the direction you would look **out** of the window. If standing outside, aim straight at the wall in camera mode and check the proposed opposite direction.
3. Explore a day and compare seasons. Enter nearby obstacles only when their dimensions are known. Request regional wind data separately.
4. Save an assessment on your own device if desired. Verify conclusions in person before making a property decision.

## Development

Use Node 22.12+ and npm. From the repository root run the following.

```sh
npm ci
npx vite --base=/habitalens/
```

Open the printed local address with the /habitalens/ path. Use HTTPS for sensor testing on a phone. For deployment use the [release instructions](docs/DEPLOYMENT.md) and [test guide](docs/TESTING.md).

## Reading guide

- [Roadmap](ROADMAP.md), [changes](CHANGELOG.md) and [contributor guidance](AGENTS.md)
- [Benchmark](docs/MARKET_RESEARCH.md), [architecture](docs/ARCHITECTURE.md) and [models](docs/SCIENTIFIC_MODELS.md)
- [Limitations](docs/ACCURACY_AND_LIMITATIONS.md), [privacy](docs/PRIVACY.md), [data rights](docs/DATA_SOURCES.md), [third-party notices](public/THIRD-PARTY.txt) and [costs](docs/COSTS.md)

HabitaLens is the working brand. Preliminary name research does not constitute formal trademark clearance, which remains outstanding.
