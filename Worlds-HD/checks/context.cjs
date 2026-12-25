// Build a deterministic CPU-only scene harness with the same source order
// as the page. Individual tests can stop before the public scene interface.
const fs = require('node:fs'),
  path = require('node:path');
const src = (f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const engine = () =>
  src('form.js') + src('motion.js').replace('__PROFILES__', src('motion.json')) + src('rays.js') + src('volume.js');
const variables = "let tour=true, shot=0, chapter='', low=false, age=0, free=null, eventAt=-1000;";
module.exports = { engine, src, variables };
