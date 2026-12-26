# Scientific models

## Solar day

SunCalc returns radians measured from south toward west. Add 180 degrees and wrap into [0,360) to obtain clockwise azimuth from true north. Convert geometric altitude to degrees. [SunCalc](https://github.com/mourner/suncalc) implements a compact astronomical approximation. The independent [NREL SPA example](https://doi.org/10.2172/15003974) supplies a regression point. The implementation does not claim SPA precision.

Luxon constructs the target local midnight and the following calendar midnight. Iterate absolute instants in five-minute increments and evaluate each midpoint. Labels show interval starts. This counts repeated hours and skips nonexistent hours, although repeated local labels can remain ambiguous.

- Daylight uses center altitude at least −0.833°, a conventional allowance for refraction and solar radius at a level horizon. Sunrise and sunset are transitions within the sampled day. A missing event can occur during continuous daylight or darkness.
- Solar noon approximates the highest sampled altitude. Morning exposure is before 12:00 civil time, which may differ from solar noon.
- For sun azimuth A, outward bearing F and altitude e, let c = cos(A − F). The unobstructed vertical facade can receive direct sun when c is positive and e exceeds zero.
- A user-entered obstruction covers its specified angular sector. It blocks rays at or below atan2(obstacle top height − observer height, horizontal distance). Use a common ground datum. Overlapping sectors block if any one intersects the ray.
- For a visible front-facing ray, the modeled horizontal reach normal to the window is max(0, clear vertical gap × c / tan(e) − horizontal shade depth). Positive reach counts toward estimated exposure. This assumes an infinitely wide horizontal overhang and ignores side reveals, room boundaries, glazing and furniture.

Each accepted interval contributes five minutes. Comparing dates samples seasonal geometry, without integrating cloud cover or energy. Near tangencies, small errors can change several intervals.

## Camera

Rotate the rear optical axis using [device orientation conventions](https://www.w3.org/TR/orientation-event/). Near-vertical axes have indeterminate heading. An east-positive correction can adjust a magnetic bearing if the local offset is known. Looking squarely at a wall from outside, add 180° modulo 360° for its outward normal. A linear angular canvas scale with nominal 76° across the longer dimension provides approximate visual guidance. It cannot recover lens calibration or accurate occlusion.

## Wind

Wind bearings denote origin. A north wind approaches a north-facing facade. The model counts valid hourly 10 m ERA5 samples from the previous UTC calendar year. UTC month boundaries may differ from local dates. Speed classes in m/s are below 0.5, 0.5 to below 3, 3 to below 6, then 6 and above. Calm samples count in the denominator but have no direction. Reject missing or implausible speeds and invalid non-calm bearings.

Eight 45° bins centered on compass points determine the most frequent direction, retaining ties. The share approaching the facade counts non-calm hours with positive cosine of the difference between wind origin and outward bearing, divided by valid hours. Current modeled wind is a separate snapshot. These statistics cannot resolve pressure differences or air exchange inside a dwelling.
