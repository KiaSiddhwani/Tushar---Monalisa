export const GOOGLE_APPS_SCRIPT_CODE = `// ============================================================
// GOOGLE APPS SCRIPT FOR WEDDING RSVP -> GOOGLE SHEETS
// ============================================================
// How to set up:
// 1. Create a new Google Sheet (e.g. "Wedding RSVPs")
// 2. Click Extensions -> Apps Script
// 3. Delete any existing code and paste this entire script
// 4. Click Deploy -> New deployment
// 5. Choose Type: "Web app"
// 6. Execute as: "Me"
// 7. Who has access: "Anyone"
// 8. Click Deploy, authorize permissions, and copy the Web App URL
// 9. Paste that URL into the RSVP tab of the Edit Panel!
// ============================================================

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Create header row automatically on first submission
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp',
        'Guest Name',
        'Phone',
        'Attending',
        'Number of Guests',
        'Events Attending',
        'Message'
      ]);
      sheet.getRange(1, 1, 1, 7).setFontWeight('bold');
    }

    var data = JSON.parse(e.postData.contents);

    sheet.appendRow([
      new Date(),
      data.name || '',
      data.phone || '',
      data.attending || '',
      data.guests || 1,
      Array.isArray(data.events) ? data.events.join(', ') : (data.events || ''),
      data.message || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', message: 'RSVP recorded' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'Wedding RSVP endpoint is active' }))
    .setMimeType(ContentService.MimeType.JSON);
}
`;
