/**
 * PLANET MASTER — ตารางอันดับออนไลน์ด้วย Google Sheets (Google Apps Script)
 * วิธีติดตั้ง: ดู README.md ในโฟลเดอร์ planet-master หัวข้อ "เปิดตารางอันดับออนไลน์"
 *
 * - GET  : ส่งรายชื่อและคะแนนทั้งหมดกลับเป็น JSON
 * - POST : รับคะแนนใหม่ (JSON) เก็บคะแนนที่ดีที่สุดของแต่ละคน แล้วส่งตารางล่าสุดกลับ
 * ครูลบหรือแก้ไขแถวที่ไม่ถูกต้องได้โดยตรงในชีต "Leaderboard"
 */
const SHEET_NAME = 'Leaderboard';
const HEADERS = ['key', 'first', 'last', 'room', 'score', 'time_ms', 'plays', 'last_score', 'updated'];

// ใช้ชีตที่สคริปต์ผูกอยู่ ถ้าสร้างสคริปต์แยก (ไม่ได้สร้างจากเมนูในชีต) จะสร้างชีตใหม่ชื่อ "PLANET MASTER Scores" ใน Google Drive ให้เอง
function getSpreadsheet_() {
  let ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (err) { ss = null; }
  if (ss) return ss;
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  ss = SpreadsheetApp.create('PLANET MASTER Scores');
  props.setProperty('SHEET_ID', ss.getId());
  return ss;
}

function getSheet_() {
  const ss = getSpreadsheet_();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange('A:D').setNumberFormat('@'); // เก็บชื่อและห้องเป็นข้อความเสมอ
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
  }
  return sh;
}

function clean_(v, max) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[=+\-@]+/, '') // กันการแทรกสูตรในชีต
    .slice(0, max);
}

function key_(first, last, room) {
  return [first, last, room].map(function (x) { return String(x).toLowerCase(); }).join('|');
}

function readRows_(sh) {
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, HEADERS.length).getValues()
    .filter(function (r) { return r[1] !== '' && r[1] != null; })
    .map(function (r) {
      return {
        first: String(r[1]), last: String(r[2]), room: String(r[3]),
        score: Number(r[4]), time: Number(r[5]), plays: Number(r[6]) || 1,
        date: r[8] instanceof Date ? r[8].toISOString() : String(r[8] || '')
      };
    });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  try {
    const sh = getSheet_();
    return json_({ ok: true, sheet: sh.getParent().getName(), rows: readRows_(sh) });
  } catch (err) {
    return json_({ ok: false, error: 'server: ' + err });
  }
}

function doPost(e) {
  try { return handlePost_(e); } catch (err) { return json_({ ok: false, error: 'server: ' + err }); }
}

function handlePost_(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad_json' }); }
  const first = clean_(d.first, 40), last = clean_(d.last, 40), room = clean_(d.room, 12);
  const score = Number(d.score), time = Number(d.time);
  if (!first || !last || !room || !(score >= 0 && score <= 100) || !(time >= 0 && time < 86400000)) {
    return json_({ ok: false, error: 'invalid' });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = getSheet_();
    const key = key_(first, last, room);
    const n = sh.getLastRow();
    let rowIdx = -1;
    if (n >= 2) {
      const keys = sh.getRange(2, 1, n - 1, 1).getValues();
      for (let i = 0; i < keys.length; i++) if (String(keys[i][0]) === key) { rowIdx = i + 2; break; }
    }
    const now = new Date();
    let improved = true;
    if (rowIdx < 0) {
      sh.appendRow([key, first, last, room, score, time, 1, score, now]);
    } else {
      const cur = sh.getRange(rowIdx, 1, 1, HEADERS.length).getValues()[0];
      const plays = (Number(cur[6]) || 1) + 1;
      improved = score > Number(cur[4]) || (score === Number(cur[4]) && time < Number(cur[5]));
      if (improved) sh.getRange(rowIdx, 1, 1, HEADERS.length).setValues([[key, first, last, room, score, time, plays, score, now]]);
      else sh.getRange(rowIdx, 7, 1, 3).setValues([[plays, score, now]]);
    }
    return json_({ ok: true, improved: improved, rows: readRows_(sh) });
  } finally {
    lock.releaseLock();
  }
}
