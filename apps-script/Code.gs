/**
 * Invitation site — backend (guest photo wall + gallery).
 *
 * Storage split (Google Sheets cannot hold image files, so the photo bytes
 * live in a Drive folder and the Sheet logs metadata + URLs):
 *   - Google Drive folder  → guest photo files
 *   - "Photos" tab         → guest uploads { timestamp, name, fileId, url }
 *   - "Gallery" tab        → YOUR gallery photos: one image URL per row
 *
 * SETUP: see SETUP.md in this same folder. After editing this file you must
 * deploy a NEW version (Deploy → Manage deployments → edit → New version).
 */

const FOLDER_NAME = "Invitation Guest Photos";
const PHOTOS_TAB = "Photos";
const GALLERY_TAB = "Gallery";

// ---------- helpers ----------

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getFolder_() {
  const folders = DriveApp.getFoldersByName(FOLDER_NAME);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(FOLDER_NAME);
}

function getOrCreateTab_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(header);
  }
  return sheet;
}

function getPhotosSheet_() {
  return getOrCreateTab_(PHOTOS_TAB, ["Timestamp", "Name", "FileId", "Url"]);
}

function getGallerySheet_() {
  return getOrCreateTab_(GALLERY_TAB, ["Image URL"]);
}

// Turns a Google Drive share link into a direct image link. Any other URL
// is returned as-is (so normal image links work too).
function toImageUrl_(raw) {
  const url = String(raw || "").trim();
  const m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=view&)?id=)([\w-]+)/);
  if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1000`;
  return url;
}

function getGalleryUrls_() {
  const rows = getGallerySheet_().getDataRange().getValues().slice(1);
  return rows
    .map((r) => toImageUrl_(r[0]))
    .filter((u) => /^https?:\/\//.test(u));
}

// ---------- guest uploads (POST) ----------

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

    getPhotosSheet_().appendRow([new Date(), name || "A guest", file.getId(), url]);

    return jsonOut_({ ok: true, url });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

// ---------- site reads (GET) ----------
// ?action=site → gallery photos (used by the website)
// ?action=list (default) → guest photo wall

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "list";

  if (action === "site") {
    return jsonOut_({ ok: true, gallery: getGalleryUrls_() });
  }

  const rows = getPhotosSheet_().getDataRange().getValues();
  const [, ...data] = rows; // drop header row

  const photos = data
    .filter((r) => r[3])
    .reverse() // newest first
    .map((r) => ({ timestamp: r[0], name: r[1], url: r[3] }));

  return jsonOut_({ ok: true, photos });
}
