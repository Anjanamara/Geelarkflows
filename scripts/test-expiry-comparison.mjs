import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const worker = fs.readFileSync(path.join(projectRoot, 'src', 'worker.js'), 'utf8');

console.log('====================================================');
console.log('  EXPIRY TIMESTAMP COMPARISON TEST SUITE');
console.log('====================================================\n');

let passed = 0;
let total = 0;
function test(name, fn) {
  total++;
  try {
    fn();
    console.log(`[PASS] Scenario ${total}: ${name}`);
    passed++;
  } catch (error) {
    console.error(`[FAIL] Scenario ${total}: ${name}`);
    console.error(`       Error: ${error.message}`);
  }
}

// The worker stores expiries with Date.toISOString() ("2026-12-01T10:00:00.000Z") while SQLite's
// CURRENT_TIMESTAMP is "2026-12-01 10:00:00". Comparing the raw strings treats "T" as later than " ",
// so on the expiry day a token stays valid until midnight. datetime() normalises both sides.
const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE t (id TEXT, expires_at TEXT)');
const hoursFromNow = (hours) => new Date(Date.now() + hours * 3600 * 1000).toISOString();
db.prepare('INSERT INTO t VALUES (?, ?)').run('expired-an-hour-ago', hoursFromNow(-1));
db.prepare('INSERT INTO t VALUES (?, ?)').run('expires-in-an-hour', hoursFromNow(1));

test('datetime() comparison treats a token that expired an hour ago as expired', () => {
  const live = db.prepare('SELECT id FROM t WHERE datetime(expires_at) > CURRENT_TIMESTAMP').all().map((row) => row.id);
  assert.deepEqual(live, ['expires-in-an-hour']);
});

test('raw string comparison would wrongly keep it valid (documents the bug being avoided)', () => {
  // Only meaningful when the expiry and now fall on the same UTC date, which is the failing window.
  const sameDay = new Date(Date.now() - 3600 * 1000).toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10);
  if (!sameDay) return;
  const live = db.prepare('SELECT id FROM t WHERE expires_at > CURRENT_TIMESTAMP').all().map((row) => row.id);
  assert.ok(live.includes('expired-an-hour-ago'));
});

test('worker queries compare session and download-token expiry through datetime()', () => {
  for (const fragment of [
    'datetime(s.expires_at) > CURRENT_TIMESTAMP',
    'datetime(t.expires_at) > CURRENT_TIMESTAMP',
    'datetime(expires_at) <= CURRENT_TIMESTAMP',
    'datetime(expires_at) > CURRENT_TIMESTAMP',
  ]) {
    assert.ok(worker.includes(fragment), `Missing normalised comparison: ${fragment}`);
  }
  assert.ok(!/\bexpires_at\s*[<>]=?\s*CURRENT_TIMESTAMP/.test(worker.replace(/datetime\([a-z.]*expires_at\)/g, '')), 'Raw expires_at compared to CURRENT_TIMESTAMP');
});

console.log('\n====================================================');
console.log(`  RESULT: ${passed}/${total} Scenarios Passed`);
console.log('====================================================\n');
if (passed !== total) process.exit(1);
