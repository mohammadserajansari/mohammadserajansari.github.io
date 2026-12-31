/**
 * Receives messages from the portfolio's contact form and files them in the spreadsheet this script belongs to.
 * It lives inside that private spreadsheet (Extensions > Apps Script), so no spreadsheet id or key appears anywhere.
 * It can only add messages. Nothing here reads them back to a visitor.
 * @OnlyCurrentDoc
 */
const NOTIFY = 'mail.serajansari@gmail.com'; // '' turns the email notice off
const TAB = 'Messages';
const HEAD = ['Timestamp', 'Name', 'Email', 'Subject', 'Message', 'Status'];
const WIDTHS = [160, 170, 230, 230, 560, 90];
const LONGEST = { name: 100, email: 254, subject: 150, message: 5000 };
const HOUR = 60 * 60 * 1000;
const PER_HOUR = 20, PER_DAY = 60, PER_SENDER = 3; // per sender: in one hour

/** Run this once in the editor: it asks for permission and prepares the tab. */
function setUp() {
  tab_();
  human_('setup'); // the log should say invalid-input-response: Cloudflare knows the key and refuses this made-up pass
}

function doPost(e) {
  let result = 'failed';
  try {
    result = receive_(e);
  } catch (error) {
    console.error(error.message); // never the visitor's text
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: result === 'ok', error: result === 'ok' ? undefined : result }))
    .setMimeType(ContentService.MimeType.JSON);
}

function receive_(e) {
  const body = (e && e.postData && e.postData.contents) || '';
  if (body.length > 20000) return 'invalid';
  let data;
  try { data = JSON.parse(body); } catch (_) { return 'invalid'; }
  const message = data && clean_(data);
  if (!message) return 'invalid';
  if (!human_(data.token)) return 'robot';

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return 'busy';
  try {
    const sheet = tab_(), now = new Date();
    const verdict = check_(sheet, message, now);
    if (verdict === 'repeat') return 'ok'; // already recorded, for example when an answer got lost and the visitor tried again
    if (verdict !== 'ok') return verdict;
    file_(sheet, message, now);
  } finally {
    lock.releaseLock();
  }
  notify_(message);
  return 'ok';
}

/** The message with tidy fields, or null when anything about it is wrong. */
function clean_(data) {
  // A person never sees "website", and needs more than three seconds.
  if (data.website || !(data.elapsed >= 3000)) return null;
  const out = {};
  for (const key in LONGEST) {
    const value = data[key] === undefined ? '' : data[key];
    if (typeof value !== 'string') return null;
    // Without control characters. Only the message keeps its line breaks.
    out[key] = value.replace(/\r\n?/g, '\n').replace(key === 'message' ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]+/g, ' ').trim();
    if (out[key].length > LONGEST[key]) return null;
  }
  if (!out.name || !out.message || !/^[^\s@,;:<>"()]+@[^\s@,;:<>"()]+\.[^\s@,;:<>"().]{2,}$/.test(out.email)) return null;
  return out;
}

/** Asks Cloudflare whether the visitor passed the spam check. The secret key is in Project Settings > Script properties. */
function human_(token) {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const secret = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!secret) throw new Error('TURNSTILE_SECRET is not set.');
  const answer = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'post', payload: { secret, response: token } });
  const verdict = JSON.parse(answer.getContentText());
  if (verdict.success !== true) console.warn('Spam check: ' + verdict['error-codes']);
  return verdict.success === true;
}

/** Google does not tell a script who is calling, so the limits count what has already arrived. */
function check_(sheet, message, now) {
  const recent = sheet.getDataRange().getValues().slice(1).filter((row) => row[0] instanceof Date && now - row[0] < 24 * HOUR);
  if (recent.some((row) => ['name', 'email', 'subject', 'message'].every((key, i) => String(row[i + 1]) === message[key]))) return 'repeat';
  const hour = recent.filter((row) => now - row[0] < HOUR);
  const same = hour.filter((row) => String(row[2]).toLowerCase() === message.email.toLowerCase());
  return recent.length >= PER_DAY || hour.length >= PER_HOUR || same.length >= PER_SENDER ? 'limit' : 'ok';
}

/** Newest first, directly under the heading. */
function file_(sheet, message, now) {
  sheet.insertRowAfter(1);
  const text = [message.name, message.email, message.subject, message.message], cells = sheet.getRange(2, 2, 1, 4);
  sheet.getRange(2, 1, 1, HEAD.length).clearFormat().setVerticalAlignment('top');
  // The leading apostrophe is how Sheets marks plain text; it is not stored. Without it, "=" at the start would run as a formula.
  cells.setValues([text.map((value) => value && "'" + value)]).setWrap(true);
  if (cells.getFormulas()[0].some(String)) {
    sheet.deleteRow(2);
    throw new Error('A field was read as a formula. The row was removed.');
  }
  sheet.getRange(2, 6).setValue('New')
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['New', 'Read', 'Replied'], true).build());
  sheet.getRange(2, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss').setValue(now);
  SpreadsheetApp.flush();
}

/** A failed notice is not a failed message: it is already in the sheet. */
function notify_(message) {
  if (!NOTIFY) return;
  try {
    MailApp.sendEmail({
      to: NOTIFY,
      replyTo: message.email,
      subject: 'Portfolio message: ' + (message.subject || message.name),
      body: 'From: ' + message.name + ' <' + message.email + '>\nSubject: ' + (message.subject || '(none)') + '\n\n' + message.message,
    });
  } catch (error) {
    console.error('Notice not sent: ' + error.message);
  }
}

function tab_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(TAB);
  if (sheet) return sheet;
  sheet = book.insertSheet(TAB, 0);
  sheet.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#e8eef9');
  sheet.setFrozenRows(1);
  WIDTHS.forEach((width, i) => sheet.setColumnWidth(i + 1, width));
  return sheet;
}
