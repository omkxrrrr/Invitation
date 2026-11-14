/**
 * Guest Photo Wall — backend for the invitation site.
 *
 * Storage split (this is required — Google Sheets cannot hold image
 * files itself, only text/numbers, so the actual photo bytes live in
 * a Drive folder and the Sheet just logs metadata + the photo's URL):
 *   - Google Drive folder → stores the actual image files
 *   - Google Sheet        → logs { timestamp, name, fileId, url }
 *
 * SETUP: see SETUP.md in this same folder for click-by-click steps.
 */

const FOLDER_NAME = "Invitation Guest Photos";
const SHEET_NAME = "Photos";

function getFolder_() {
  const folders = DriveApp.getFoldersByName(FOLDER_NAME);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(FOLDER_NAME);
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(["Timestamp", "Name", "FileId", "Url"]);
  }
  return sheet;
}

// Guests uploading a photo — called from the site as a POST
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const { name, filename, mimeType, data } = body;

    const bytes = Utilities.base64Decode(data);
    const blob = Utilities.newBlob(bytes, mimeType, filename);

    const folder = getFolder_();
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    const url = `https://drive.google.com/uc?export=view&id=${file.getId()}`;

    getSheet_().appendRow([new Date(), name || "A guest", file.getId(), url]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, url })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

// The site loading the guest wall — called as GET ?action=list
function doGet(e) {
  const sheet = getSheet_();
  const rows = sheet.getDataRange().getValues();
  const [, ...data] = rows; // drop header row

  const photos = data
    .filter((r) => r[3])
    .reverse() // newest first
    .map((r) => ({ timestamp: r[0], name: r[1], url: r[3] }));

  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, photos })
  ).setMimeType(ContentService.MimeType.JSON);
}
