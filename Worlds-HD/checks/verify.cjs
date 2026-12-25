// Each suite is run from this directory. A failed check always propagates
// to the parent process. Keep '--negative' an explicit argv token on Windows.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs'),
  path = require('node:path');
const ids = require('./inventory.cjs').ids;
const args = (suffix = '') => ids.map((i) => i + suffix).join(' ');
const jobs = {
  motion: [
    'fit',
    'driving',
    'sprint --negative',
    'hinges --negative',
    'impact --negative',
    'graze',
    'pasture-stance --negative',
    'paddock --negative',
    'traffic',
    'crossing --negative',
    'avenues --negative',
    'directive --negative',
    'finite --negative ' + args(':30'),
  ],
  files: ['models', 'actors --negative --disk', 'placement --negative', 'import', 'bench'],
  animation: ['actions --negative', 'import --motion', 'player'],
  controls: [
    'studio',
    'decks',
    'chapters',
    'session',
    'observe ' + args() + ' ' + args('t') + ' ' + args('b'),
    'smoke ' + args() + ' ' + args('t'),
  ],
  view: [
    'compat',
    'projection --negative',
    'optics ' + args(),
    'stability --negative ' + args(),
    'bookmarks ' + args(),
    'stills',
  ],
  camera: [
    'framing --negative',
    'hull --negative',
    'visibility --negative 1:0.291 2:2.6 3:0.483 4:0.084:1 4:2.7 5:2.7 6:2.7 7:0.39 8:0.39',
    'survey ' + args(':-1:10') + ' ' + args(':-1:6:1'),
    'sight ' + args(':2.036') + ' ' + args(':3.334:1') + ' 8:1.339:1:0:3:4',
  ],
  speed: ['speed ' + args()],
};
const requested = process.argv.slice(2);
const selected = requested.includes('all') || !requested.length ? Object.keys(jobs) : requested;
for (const suite of selected) if (!Object.hasOwn(jobs, suite)) throw Error('Unknown suite ' + suite);
fs.mkdirSync(path.resolve(__dirname, '../qa'), { recursive: true });
let tests = 0;
for (const name of selected)
  for (const cmd of jobs[name]) {
    const [file, ...argv] = cmd.split(' ');
    console.log('\nRunning ' + file + ' ' + argv.join(' '));
    const p = spawnSync(process.execPath, [path.join(__dirname, file + '.cjs'), ...argv], {
      stdio: 'inherit',
      cwd: __dirname,
      windowsHide: true,
    });
    if (p.error) throw p.error;
    if (p.status !== 0) throw Error('Failed ' + cmd + ' ' + (p.signal || p.status));
    tests++;
  }
console.log('\n' + tests + ' checks passed');
