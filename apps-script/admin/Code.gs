const SPREADSHEET_ID = "1qqlggGOVAm9X7pgXyJVLaAAzhTZCq1FBjSQhbdwpSXo";
const RESPONSE_SHEET = "Form_Responses";
const HEADERS = ["Tijdstempel", "naam huisdier", "foto huisdier", "Categorie", "Status", "Beoordeeld op"];
const CATEGORIES = ["Honden", "Katten", "Kippen", "Schildpadden", "Vissen", "Vogels"];

function doGet() {
  return HtmlService.createHtmlOutputFromFile("Admin")
    .setTitle("Pindaflo – Foto's beheren")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

function listSubmissions() {
  const sheet = getResponseSheet_();
  ensureHeaders_(sheet);
  const values = sheet.getDataRange().getDisplayValues();
  const results = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const status = String(row[4] || "").trim().toUpperCase();
    if (status === "GOEDGEKEURD" || status === "AFGEWEZEN") continue;
    const fileId = getDriveFileId_(row[2]);
    results.push({
      row: i + 1,
      timestamp: row[0] || "",
      name: row[1] || "Naamloos huisdier",
      photoUrl: fileId ? "https://drive.google.com/thumbnail?id=" + encodeURIComponent(fileId) + "&sz=w1200" : "",
      hasPhoto: Boolean(fileId)
    });
  }
  return { submissions: results, categories: CATEGORIES };
}

function approveSubmission(rowNumber, category) {
  const row = Number(rowNumber);
  if (!Number.isInteger(row) || row < 2) throw new Error("Ongeldig inzendingsnummer.");
  if (CATEGORIES.indexOf(category) === -1) throw new Error("Kies een geldige categorie.");
  const sheet = getResponseSheet_();
  ensureHeaders_(sheet);
  const rowValues = sheet.getRange(row, 1, 1, 6).getDisplayValues()[0];
  if (!rowValues[1] || !rowValues[2]) throw new Error("Deze inzending mist een naam of foto.");
  if (String(rowValues[4] || "").trim()) throw new Error("Deze inzending is al verwerkt.");
  const fileId = getDriveFileId_(rowValues[2]);
  if (!fileId) throw new Error("Ik kan de Google Drive-foto niet herkennen.");
  DriveApp.getFileById(fileId).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  sheet.getRange(row, 4, 1, 3).setValues([[category, "GOEDGEKEURD", new Date()]]);
  return { ok: true, name: rowValues[1], category: category };
}

function rejectSubmission(rowNumber) {
  const row = Number(rowNumber);
  if (!Number.isInteger(row) || row < 2) throw new Error("Ongeldig inzendingsnummer.");
  const sheet = getResponseSheet_();
  ensureHeaders_(sheet);
  const statusCell = sheet.getRange(row, 5);
  if (String(statusCell.getDisplayValue() || "").trim()) throw new Error("Deze inzending is al verwerkt.");
  statusCell.setValue("AFGEWEZEN");
  sheet.getRange(row, 6).setValue(new Date());
  return { ok: true };
}

function getResponseSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(RESPONSE_SHEET);
  if (!sheet) throw new Error('Tabblad "' + RESPONSE_SHEET + '" niet gevonden.');
  return sheet;
}

function ensureHeaders_(sheet) {
  const current = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 3)).getDisplayValues()[0];
  if (current[0] !== "Tijdstempel" || current[1] !== "naam huisdier" || current[2] !== "foto huisdier") {
    throw new Error("De kolomnamen komen niet overeen met het formulier. Verwacht: Tijdstempel, naam huisdier, foto huisdier.");
  }
  if (sheet.getLastColumn() < 4) sheet.getRange(1, 4).setValue("Categorie");
  if (sheet.getLastColumn() < 5) sheet.getRange(1, 5).setValue("Status");
  if (sheet.getLastColumn() < 6) sheet.getRange(1, 6).setValue("Beoordeeld op");
}

function getDriveFileId_(value) {
  const text = String(value || "");
  const match = text.match(/[-\\w]{25,}/);
  return match ? match[0] : "";
}