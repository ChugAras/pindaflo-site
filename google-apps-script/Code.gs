const SHEET_NAME = 'Form_Responses';
const HEADERS = ['Tijdstempel', 'naam huisdier', 'foto huisdier', 'Categorie', 'Status', 'Beslist op'];

function doGet(e) {
  if (e && e.parameter && e.parameter.feed === '1') return publicFeed_(e);
  return HtmlService.createHtmlOutputFromFile('Admin')
    .setTitle('Pindaflo - Foto beheer')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Tabblad Form_Responses niet gevonden.');
  const current = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 3)).getValues()[0];
  if (String(current[0]).toLowerCase() !== 'tijdstempel' ||
      String(current[1]).toLowerCase() !== 'naam huisdier' ||
      String(current[2]).toLowerCase() !== 'foto huisdier') {
    throw new Error('De eerste drie kolommen komen niet overeen met het Google Form.');
  }
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.setFrozenRows(1);
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', ss.getId());
  return 'Klaar. Spreadsheet gekoppeld; stel nu ADMIN_PASSWORD in bij Projectinstellingen > Script Properties.';
}

function setAdminPassword(password) {
  if (!password || String(password).length < 16) throw new Error('Gebruik een wachtwoord van minimaal 16 tekens.');
  PropertiesService.getScriptProperties().setProperty('ADMIN_PASSWORD', String(password));
  return 'Beheerderswachtwoord opgeslagen.';
}

function getAdminData(password) {
  checkPassword_(password);
  const sheet = getSheet_();
  ensureHeaders_(sheet);
  const values = sheet.getDataRange().getValues();
  const items = [];
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    const status = String(row[4] || 'Wacht op beoordeling');
    if (status === 'Wacht op beoordeling') {
      items.push({
        row: r + 1,
        timestamp: row[0] instanceof Date ? row[0].toLocaleString() : String(row[0] || ''),
        name: String(row[1] || ''),
        photoUrl: String(row[2] || ''),
        category: String(row[3] || '')
      });
    }
  }
  return { items: items, pending: items.length };
}

function decideSubmission(password, rowNumber, decision, category) {
  checkPassword_(password);
  const allowed = ['hond', 'kat', 'kip', 'schild', 'vis', 'vogel'];
  if (decision !== 'Afgewezen' && decision !== 'Goedgekeurd') throw new Error('Ongeldige beslissing.');
  if (decision === 'Goedgekeurd' && allowed.indexOf(category) === -1) throw new Error('Kies een geldige categorie.');
  const sheet = getSheet_();
  ensureHeaders_(sheet);
  const row = Number(rowNumber);
  if (!Number.isInteger(row) || row < 2 || row > sheet.getLastRow()) throw new Error('Deze inzending bestaat niet meer.');
  const current = String(sheet.getRange(row, 5).getValue() || 'Wacht op beoordeling');
  if (current !== 'Wacht op beoordeling') throw new Error('Deze inzending is al behandeld.');
  const photoUrl = String(sheet.getRange(row, 3).getValue() || '');
  if (decision === 'Goedgekeurd') {
    const fileId = extractDriveId_(photoUrl);
    if (!fileId) throw new Error('De foto-link bevat geen herkenbare Google Drive-bestands-ID.');
    DriveApp.getFileById(fileId).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    sheet.getRange(row, 4).setValue(category);
  } else {
    sheet.getRange(row, 4).clearContent();
  }
  sheet.getRange(row, 5).setValue(decision);
  sheet.getRange(row, 6).setValue(new Date());
  return { success: true, decision: decision };
}

function publicFeed_(e) {
  const callback = String((e && e.parameter && e.parameter.callback) || '');
  if (!/^[a-zA-Z_$][0-9a-zA-Z_$]*$/.test(callback)) {
    return ContentService.createTextOutput('Invalid callback').setMimeType(ContentService.MimeType.TEXT);
  }
  const sheet = getSheet_();
  ensureHeaders_(sheet);
  const values = sheet.getDataRange().getValues();
  const items = [];
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    if (String(row[4]) !== 'Goedgekeurd') continue;
    const id = extractDriveId_(String(row[2] || ''));
    if (!id) continue;
    items.push({
      name: String(row[1] || 'Huisdier'),
      category: String(row[3] || ''),
      image: 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w1200'
    });
  }
  const output = callback + '(' + JSON.stringify({ items: items }) + ');';
  return ContentService.createTextOutput(output).setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function getSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Voer eerst setup() uit in Apps Script.');
  const sheet = SpreadsheetApp.openById(id).getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Tabblad Form_Responses niet gevonden.');
  return sheet;
}
function ensureHeaders_(sheet) {
  const first = sheet.getRange(1, 1, 1, 3).getValues()[0];
  if (String(first[0]).toLowerCase() !== 'tijdstempel' ||
      String(first[1]).toLowerCase() !== 'naam huisdier' ||
      String(first[2]).toLowerCase() !== 'foto huisdier') throw new Error('Kolomkoppen zijn gewijzigd.');
  if (sheet.getMaxColumns() < 6) sheet.insertColumnsAfter(sheet.getMaxColumns(), 6 - sheet.getMaxColumns());
  sheet.getRange(1, 1, 1, 6).setValues([HEADERS]);
}
function extractDriveId_(url) {
  const match = String(url).match(/[-\\w]{25,}/);
  return match ? match[0] : '';
}
function checkPassword_(password) {
  const saved = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  if (!saved) throw new Error('Beheerderswachtwoord nog niet ingesteld.');
  if (String(password || '') !== saved) throw new Error('Onjuist wachtwoord.');
}
