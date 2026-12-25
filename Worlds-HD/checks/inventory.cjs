// Derive the coverage and distribution totals from the same ordered
// catalog as the builder. A new scene may not silently miss a check.
const worlds = Object.values(require('../src/catalog.json'));
const ids = worlds.map((_, i) => i + 1);
const roles = worlds.reduce((n, w) => n + w.roles, 0);
const variants = worlds.reduce((n, w) => n + (w.alternates || 0), 0);
const clips = roles + variants;
const views = worlds.reduce((n, w) => n + (w.views?.length || 0), 0);
module.exports = { worlds, ids, roles, variants, clips, views, stills: clips + ids.length + views };
