// HearthBudget — the Alvarez family budget: hand-in program for the make.fun
// "best household budget site" entry. Written for this entry (Node 22,
// standard library only): the site itself is the static files in app/
// (index.html + ES modules + CSS, no build step, no network requests), and
// this program stages them for the judge: it copies app/ and screenshots/
// beside this file to /output, validates the staged site the way a visitor
// would find it broken (every route's view exists, every shot in shots.json
// has a file under 256 KiB, the ledger actually balances — income, spending
// and savings transfers reconcile to the numbers the dashboard promises),
// and only then writes /output/dossier.json with the vendored make.fun
// library. Leave vendor/makefun-frontend.ts as it is: the scorer requires
// dossier.json to be byte for byte what its own copy writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// --- The five routes the judge (and a visitor) can open, and what each one
//     must contain. A route is broken when its view function is missing, so
//     refuse to hand in a site with a dead nav link instead of shipping it.
const ROUTES = [
  { hash: '#/', marker: 'overviewView' },
  { hash: '#/budget', marker: 'budgetView' },
  { hash: '#/bills', marker: 'billsView' },
  { hash: '#/goals', marker: 'goalsView' },
  { hash: '#/transactions', marker: 'transactionsView' },
];

function fail(message: string): never {
  throw new Error(`HearthBudget hand-in refused: ${message}`);
}

// --- Validate shots.json against the screenshots on disk. The cover is the
//     first file by name; every shot must exist, be a JPEG, and stay under
//     the scorer's 256 KiB cap, or the entry is refused upstream anyway.
const shotsPath = join(here, 'shots.json');
if (!existsSync(shotsPath)) fail('shots.json is missing');
const shots = JSON.parse(readFileSync(shotsPath, 'utf8')) as Array<{ file: string; width: number; height: number }>;
if (shots.length === 0 || shots.length > 4) fail(`shots.json lists ${shots.length} screenshots, need 1-4`);
const shotBytes: Record<string, number> = {};
for (const shot of shots) {
  const path = join(here, 'screenshots', shot.file);
  if (!existsSync(path)) fail(`screenshot ${shot.file} listed in shots.json is absent`);
  if (extname(shot.file).toLowerCase() !== '.jpg') fail(`screenshot ${shot.file} is not a JPEG`);
  const size = statSync(path).size;
  if (size > 262144) fail(`screenshot ${shot.file} is ${size} bytes, over the 256 KiB cap`);
  shotBytes[shot.file] = size;
}

// --- Validate the ledger the site renders from. Every total on the page is
//     computed from data.js, so reconcile it here: the income rows must sum
//     to the November income the trend chart shows, the 25 transactions must
//     sum to the month's spending, and every transaction's category must exist
//     in the budget — a dangling category would make a budget bar silently vanish.
const dataSrc = readFileSync(join(here, 'app', 'data.js'), 'utf8');
const viewsSrc = readFileSync(join(here, 'app', 'views.js'), 'utf8');
for (const route of ROUTES) {
  if (!viewsSrc.includes(route.marker)) fail(`${route.hash} is missing its view ${route.marker}`);
}
const incomeBlock = dataSrc.slice(dataSrc.indexOf('income: ['), dataSrc.indexOf('],', dataSrc.indexOf('income: [')));
const incomeTotal = [...incomeBlock.matchAll(/amount:\s*(\d+)/g)].map((m) => Number(m[1])).reduce((s, n) => s + n, 0);
const txBlock = dataSrc.slice(dataSrc.indexOf('export const transactions = ['), dataSrc.indexOf('];', dataSrc.indexOf('export const transactions = [')));
const txAmounts = [...txBlock.matchAll(/amount:\s*(\d+)/g)].map((m) => Number(m[1]));
const txCount = (txBlock.match(/\{ day:/g) || []).length;
const categoryNames = [...dataSrc.matchAll(/^  '([^']+)': \['/gm)].map((m) => m[1]);
const txCategories = new Set([...txBlock.matchAll(/category:\s*'([^']+)'/g)].map((m) => m[1]));
for (const c of txCategories) {
  if (!categoryNames.includes(c)) fail(`transaction uses unknown category ${c}`);
}
if (txCount !== 25) fail(`data.js holds ${txCount} transactions, the site promises 25`);
const spentTotal = txAmounts.reduce((s, n) => s + n, 0);
if (incomeTotal !== 7145) fail(`income rows sum to $${incomeTotal}, expected $7,145`);
if (spentTotal !== 4594) fail(`transactions sum to $${spentTotal}, expected $4,594`);
// The trend chart's November bar must reconcile with the ledger too: its
// income and spending cells are the same month's totals, not a second copy
// of the numbers that could drift apart when the data changes.
const trendBlock = dataSrc.slice(dataSrc.indexOf('export const trend = ['), dataSrc.indexOf('];', dataSrc.indexOf('export const trend = [')));
const novRow = [...trendBlock.matchAll(/\['Nov', (\d+), (\d+), (\d+)\]/g)][0];
if (!novRow) fail('trend chart is missing its November row');
if (Number(novRow[1]) !== incomeTotal || Number(novRow[2]) !== spentTotal) {
  fail(`trend November row [${novRow[1]}, ${novRow[2]}] does not match ledger income $${incomeTotal} / spending $${spentTotal}`);
}
const appFiles = readdirSync(join(here, 'app'));
if (!appFiles.includes('main.js') || !appFiles.includes('charts.js') || !appFiles.includes('style.css')) {
  fail(`app/ is incomplete: ${appFiles.join(', ')}`);
}

// --- Stage the site, then hand it in. The dossier is built by the
//     vendored library with the scorer's own caps (reference/gate.json):
//     only text_max_bytes shapes the bytes; the others refuse an entry the
//     scorer would refuse (more than 4 screenshots or one over 256 KiB;
//     more than 993 files and directories in app/ or 16 MiB of app files:
//     app/ counts beside /output's own 1000-entry cap, its screenshots/
//     and dossier.json).
mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log(
  `HearthBudget handed in: ${categoryNames.length} categories, ${txCount} transactions, ` +
    `income $${incomeTotal.toLocaleString('en-US')}, spent $${spentTotal.toLocaleString('en-US')}, ` +
    `${shots.length} screenshots (${Object.entries(shotBytes).map(([f, b]) => `${f} ${b}B`).join(', ')}), ` +
    `routes ${ROUTES.map((r) => r.hash).join(' ')} — dossier written to ${join(out, 'dossier.json')}`,
);
