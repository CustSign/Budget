/**
 * Pay Period Spending — Google Sheets backend
 * --------------------------------------------
 * Paste this whole file into Extensions > Apps Script of your Google Sheet,
 * change the two PINs below, then Deploy > New deployment > Web app.
 * (Full steps are in README.md.)
 */

// ======== CHANGE THESE TWO ========
const FAMILY_PIN = "1234"; // both of you type this once on each phone
const PAYDAY_PIN = "9999"; // only you: needed to start a new pay period
// ==================================

function doPost(e) {
  let body = {};
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {}
  return handle_(body);
}

// Opening the script URL in a browser just shows that it is running.
function doGet() {
  return out_({ ok: true, message: "Pay Period Spending backend is running." });
}

function handle_(p) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (String(p.pin) !== FAMILY_PIN) return out_({ ok: false, error: "pin" });

    const ss = SpreadsheetApp.getActive();
    const periods = sheet_(ss, "Periods", ["Period ID", "Started", "Starting amount"]);
    const buys = sheet_(ss, "Purchases", ["ID", "Period ID", "Date", "Amount", "Who"]);
    const action = p.action || "state";

    if (action === "add") {
      const amt = round_(p.amount);
      if (!isFinite(amt) || amt === 0) return out_({ ok: false, error: "amount" });
      const cur = current_(periods);
      if (!cur) return out_({ ok: false, error: "noperiod" });
      buys.appendRow([Utilities.getUuid(), cur.id, new Date(), amt, String(p.who || "").slice(0, 30)]);
    } else if (action === "undo") {
      const rows = buys.getDataRange().getValues();
      for (let i = rows.length - 1; i >= 1; i--) {
        if (String(rows[i][0]) === String(p.id)) {
          buys.deleteRow(i + 1);
          break;
        }
      }
    } else if (action === "payday") {
      if (String(p.paydayPin) !== PAYDAY_PIN) return out_({ ok: false, error: "paydaypin" });
      const amt = round_(p.amount);
      if (!isFinite(amt) || amt < 0) return out_({ ok: false, error: "amount" });
      periods.appendRow([Utilities.getUuid(), new Date(), amt]);
    }

    return out_(state_(periods, buys));
  } finally {
    lock.releaseLock();
  }
}

function state_(periods, buys) {
  const cur = current_(periods);
  if (!cur) return { ok: true, period: null, purchases: [], spent: 0, left: 0 };
  const rows = buys.getDataRange().getValues().slice(1);
  const list = rows
    .filter(r => String(r[1]) === cur.id)
    .map(r => ({ id: String(r[0]), at: iso_(r[2]), amount: Number(r[3]) || 0, who: String(r[4] || "") }));
  const spent = round_(list.reduce((a, x) => a + x.amount, 0));
  return { ok: true, period: cur, purchases: list, spent: spent, left: round_(cur.amount - spent) };
}

function current_(periods) {
  const last = periods.getLastRow();
  if (last < 2) return null;
  const r = periods.getRange(last, 1, 1, 3).getValues()[0];
  return { id: String(r[0]), startedAt: iso_(r[1]), amount: Number(r[2]) || 0 };
}

function sheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

function round_(n) {
  return Math.round(Number(n) * 100) / 100;
}

function iso_(d) {
  return d instanceof Date ? d.toISOString() : String(d || "");
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
