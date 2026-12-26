// Geometry type -> how deeply its coordinates are nested
const DEPTH = { Point: 1, LineString: 2, MultiPoint: 2, Polygon: 3, MultiLineString: 3, MultiPolygon: 4 };
const depth = (c) => (Array.isArray(c) ? 1 + depth(c[0]) : 0);

/** WKT (or EWKT) string to a GeoJSON geometry. */
function parse(wkt) {
  const fail = () => { throw new Error(`Invalid or unsupported WKT: ${wkt}`); };
  const m = /^\s*(?:SRID=\d+;)?\s*([a-z]+?)(?:\s+Z|Z)?\s*(EMPTY|\(.*\))\s*$/is.exec(wkt) || fail();
  const type = Object.keys(DEPTH).find((t) => t.toUpperCase() === m[1].toUpperCase()) || fail();
  if (m[2].toUpperCase() === 'EMPTY') return { type, coordinates: [] };

  // Rewrite "(1 2, 3 4)" as "[[1,2],[3,4]]" and let JSON do the rest
  const json = m[2]
    .replace(/[^(),]+/g, (s) => {
      if (!s.trim()) return '';
      const nums = s.trim().split(/\s+/).map(Number);
      return nums.length > 1 && nums.every(Number.isFinite) ? JSON.stringify(nums) : fail();
    })
    .replace(/\(/g, '[')
    .replace(/\)/g, ']');
  let coordinates;
  try { coordinates = JSON.parse(json); } catch { fail(); }

  if (type === 'Point') coordinates = coordinates.length === 1 ? coordinates[0] : fail();
  // MULTIPOINT may be written as (1 2, 3 4) or ((1 2), (3 4))
  if (type === 'MultiPoint' && depth(coordinates) === 3) coordinates = coordinates.flat();
  if (depth(coordinates) !== DEPTH[type]) fail();
  return { type, coordinates };
}

/** GeoJSON geometry to a WKT string. */
function stringify({ type, coordinates }) {
  if (!DEPTH[type]) throw new Error(`Unsupported geometry: ${type}`);
  if (!coordinates.length) return `${type.toUpperCase()} EMPTY`;
  const write = (c) =>
    typeof c[0] === 'number' ? c.join(' ') : c.map((x) => (typeof x[0] === 'number' ? write(x) : `(${write(x)})`)).join(', ');
  let first = coordinates;
  while (Array.isArray(first[0])) first = first[0];
  const is3D = first.length > 2;
  return `${type.toUpperCase()}${is3D ? ' Z' : ''} (${write(coordinates)})`;
}

module.exports = { parse, stringify };
