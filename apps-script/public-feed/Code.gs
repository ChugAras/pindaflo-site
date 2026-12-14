const SPREADSHEET_ID = "1qqlggGOVAm9X7pgXyJVLaAAzhTZCq1FBjSQhbdwpSXo";
const RESPONSE_SHEET = "Form_Responses";

function doGet(e) {
  const callback = String((e && e.parameter && e.parameter.callback) || "");
  if (!/^[A-Za-z_$][0-9A-Za-z_$\.]*$/.test(callback)) {
    return ContentService.createTextOutput(JSON.stringify({ error: "Gebruik een geldige JSONP callback." }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(RESPONSE_SHEET);
  if (!sheet || sheet.getLastRow() < 2) return jsonp_(callback, []);
  const rows = sheet.getDataRange().getDisplayValues();
  const output = [];
  for (let i = 1; i < rows.length; i++) {
    const name = rows[i][1];
    const fileId = getDriveFileId_(rows[i][2]);
    const category = rows[i][3];
    const status = String(rows[i][4] || "").trim().toUpperCase();
    if (status !== "GOEDGEKEURD" || !name || !fileId || !category) continue;
    output.push({
      name: name,
      category: category,
      imageUrl: "https://drive.google.com/thumbnail?id=" + encodeURIComponent(fileId) + "&sz=w1200"
    });
  }
  return jsonp_(callback, output);
}

function jsonp_(callback, data) {
  return ContentService.createTextOutput(callback + "(" + JSON.stringify(data).replace(/</g, "\\u003c") + ");")
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function getDriveFileId_(value) {
  const match = String(value || "").match(/[-\\w]{25,}/);
  return match ? match[0] : "";
}