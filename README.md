![wkt-geojson-mini](https://raw.githubusercontent.com/nidabatoolsheikh/wkt-geojson-mini/main/banner.svg)

Convert WKT to GeoJSON geometry and back. One file, no dependencies.

```sh
npm install github:nidabatoolsheikh/wkt-geojson-mini
```

```js
const { parse, stringify } = require('wkt-geojson-mini');

parse('POINT (74.3587 31.5204)');
// { type: 'Point', coordinates: [74.3587, 31.5204] }

stringify({ type: 'LineString', coordinates: [[0, 0], [1, 1]] });
// LINESTRING (0 0, 1 1)
```

Supports Point, LineString, Polygon, their Multi versions, and Z. An EWKT `SRID=...;` prefix is ignored. No GeometryCollection or M values.

MIT
