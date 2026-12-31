// The contact backend, run against a small stand-in for Google's services. Run with: npm test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

function backend({ readsFormulas = false, mailFails = false, secret = 'secret' as string | null } = {}) {
  type Cell = { v: unknown; formula?: boolean };
  let rows: Cell[][] | undefined;
  const mails: { to: string; replyTo: string; subject: string; body: string }[] = [], logs: string[] = [];
  const range = (r: number, c: number, w = 1) => {
    const cells = () => rows![r - 1].slice(c - 1, c - 1 + w);
    // As Google does it: a leading apostrophe is dropped and marks plain text, and any other text starting with "=" is a formula.
    const put = (cell: Cell, x: unknown) => {
      const marked = typeof x === 'string' && x.startsWith("'");
      cell.v = marked ? x.slice(1) : x;
      cell.formula = String(cell.v).startsWith('=') && (!marked || readsFormulas);
    };
    const self: Record<string, unknown> = {
      setValues: (v: unknown[][]) => { v[0].forEach((x, i) => put(rows![r - 1][c - 1 + i], x)); return self; },
      setValue: (v: unknown) => { put(rows![r - 1][c - 1], v); return self; },
      getFormulas: () => [cells().map((x) => (x.formula ? x.v : ''))],
    };
    for (const k of ['clearFormat', 'setVerticalAlignment', 'setWrap', 'setDataValidation', 'setNumberFormat', 'setFontWeight', 'setBackground']) self[k] = () => self;
    return self;
  };
  const blank = () => Array.from({ length: 6 }, () => ({ v: '' as unknown }));
  const sheet = {
    getRange: (r: number, c: number, _h = 1, w = 1) => range(r, c, w),
    getDataRange: () => ({ getValues: () => rows!.map((r) => r.map((x) => x.v)) }),
    insertRowAfter: (n: number) => rows!.splice(n, 0, blank()),
    deleteRow: (n: number) => rows!.splice(n - 1, 1),
    setFrozenRows() {}, setColumnWidth() {},
  };
  const rule = { requireValueInList: () => rule, build: () => ({}) };
  const context = vm.createContext({
    Date, console: { error: (m: string) => logs.push(m), warn: (m: string) => logs.push(m) },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({ getSheetByName: () => (rows ? sheet : null), insertSheet: () => { rows = [blank()]; return sheet; } }),
      newDataValidation: () => rule, flush() {},
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => secret }) },
    UrlFetchApp: { fetch: (_: string, o: { payload: { secret: string; response: string } }) => ({ getContentText: () => JSON.stringify({ success: o.payload.secret === secret && o.payload.response === 'pass' }) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t: string) => ({ setMimeType: () => t }) },
    MailApp: { sendEmail: (m: (typeof mails)[0]) => { if (mailFails) throw new Error('quota'); mails.push(m); } },
  });
  vm.runInContext(fs.readFileSync(new URL('../contact-backend/Code.gs', import.meta.url), 'utf8'), context);
  const post = (body: unknown) => JSON.parse((context.doPost as (e: unknown) => string)({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }));
  const age = (hours: number) => rows!.slice(1).forEach((r) => { r[0].v = new Date(Number(r[0].v) - hours * 3600e3); });
  return { post, age, mails, logs, list: () => (rows ?? []).slice(1).map((r) => r.map((x) => x.v)) };
}
const good = { name: 'Ada', email: 'ada@example.com', subject: 'Hello', message: 'Line one\nLine two', elapsed: 9000, token: 'pass' };

test('a message is recorded, newest first, and announced', () => {
  const b = backend();
  assert.deepEqual(b.post(good), { ok: true });
  assert.deepEqual(b.post({ ...good, email: 'bob@example.com', subject: '' }), { ok: true });
  assert.deepEqual(b.list().map((r) => r.slice(1)), [['Ada', 'bob@example.com', '', 'Line one\nLine two', 'New'], ['Ada', 'ada@example.com', 'Hello', 'Line one\nLine two', 'New']]);
  assert.equal(b.mails.length, 2);
  assert.equal(b.mails[0].replyTo, 'ada@example.com');
});

test('extra fields a browser fills in do not block a real message', () => {
  assert.deepEqual(backend().post({ ...good, website: 'https://example.com' }), { ok: true });
});

test('bad input is refused and leaves no trace', () => {
  const b = backend();
  const bad = [{ name: ' ' }, { message: '' }, { email: 'nope' }, { email: 'a@b.com,c@d.com' }, { email: 'a@b.com\nBcc: c@d.com' }, { name: 'x'.repeat(101) }, { message: 'x'.repeat(5001) },
    { name: { a: 1 } }, { elapsed: 200 }, { elapsed: undefined }];
  for (const change of bad) assert.deepEqual(b.post({ ...good, ...change }), { ok: false, error: 'invalid' }, JSON.stringify(change).slice(0, 60));
  for (const raw of ['', 'null', '{', '[]', 'x'.repeat(20001)]) assert.equal(b.post(raw).ok, false);
  assert.equal(b.list().length + b.mails.length, 0);
});

test('a formula or markup stays plain text; if a formula ever got through, the row is removed', () => {
  const attack = { ...good, name: '=IMPORTXML("http://x.example","//a")', message: '<script>alert(1)</script>' };
  const b = backend();
  assert.equal(b.post(attack).ok, true);
  assert.equal(b.list()[0][1], attack.name);
  assert.equal(b.list()[0][4], attack.message);
  assert.equal(b.post({ ...good, name: "'quoted" }).ok, true);
  assert.equal(b.list()[0][1], "'quoted");
  const worst = backend({ readsFormulas: true });
  assert.deepEqual(worst.post(attack), { ok: false, error: 'failed' });
  assert.equal(worst.list().length + worst.mails.length, 0);
});

test('without a passed spam check nothing is recorded', () => {
  const b = backend();
  for (const token of ['forged', '', undefined, 7, 'x'.repeat(2049)]) assert.deepEqual(b.post({ ...good, token }), { ok: false, error: 'robot' });
  assert.equal(b.list().length + b.mails.length, 0);
  const unset = backend({ secret: null });
  assert.deepEqual(unset.post(good), { ok: false, error: 'failed' });
  assert.equal(unset.list().length, 0);
});

test('the same message twice is one row', () => {
  const b = backend();
  assert.equal(b.post(good).ok && b.post(good).ok, true);
  assert.equal(b.list().length, 1);
  assert.equal(b.mails.length, 1);
});

test('limits: three an hour from one sender, twenty an hour and sixty a day in all', () => {
  const b = backend();
  const send = (i: number, email = `p${i}@example.com`) => b.post({ ...good, email, message: `n${i}` });
  for (let i = 0; i < 3; i++) assert.equal(send(i, 'Ada@example.com').ok, true);
  assert.deepEqual(send(3, 'ada@example.com'), { ok: false, error: 'limit' });
  for (let i = 4; i < 21; i++) assert.equal(send(i).ok, true);
  assert.equal(send(21).error, 'limit');
  for (const start of [100, 200]) { b.age(1.1); for (let i = 0; i < 20; i++) assert.equal(send(start + i).ok, true); }
  b.age(1.1);
  assert.equal(send(300).error, 'limit');
  b.age(24);
  assert.equal(send(301).ok, true);
});

test('a failed notice does not fail the message, and logs hold no message text', () => {
  const b = backend({ mailFails: true });
  assert.equal(b.post(good).ok, true);
  assert.equal(b.list().length, 1);
  assert.doesNotMatch(b.logs.join(), /Ada|ada@|Line/);
});
