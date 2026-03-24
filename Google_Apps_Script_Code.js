/**
 * PASTE THIS ENTIRE CODE INTO YOUR GOOGLE APPS SCRIPT EDITOR AND CLICK DEPLOY -> NEW DEPLOYMENT (Web App, Anyone)
 * Ensure your sheet names are exactly "USERS" and "Portfolio Data"
 */

function doGet(e) {
    try {
        var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Portfolio Data");
        if (!sheet) {
            return ContentService.createTextOutput(JSON.stringify([{ Type: "Error", Title: "Sheet 'Portfolio Data' not found" }])).setMimeType(ContentService.MimeType.JSON);
        }

        var data = sheet.getDataRange().getValues();
        if (data.length <= 1) return ContentService.createTextOutput("[]").setMimeType(ContentService.MimeType.JSON);

        var headers = data[0];
        var result = [];

        for (var i = 1; i < data.length; i++) {
            var row = data[i];
            var obj = {};
            for (var j = 0; j < headers.length; j++) {
                obj[headers[j]] = row[j];
            }
            // Only push if the row isn't completely empty
            if (obj[headers[0]] && obj[headers[0]] !== "") {
                result.push(obj);
            }
        }

        return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
    } catch (error) {
        return ContentService.createTextOutput(JSON.stringify([{ Type: "Error", Title: error.toString() }])).setMimeType(ContentService.MimeType.JSON);
    }
}

function doPost(e) {
    try {
        var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("USERS");
        var params = e.parameter;

        // Append the contact form data: Name, Email, Message, and the Current Date
        sheet.appendRow([params.name || "", params.email || "", params.message || "", new Date()]);

        return ContentService.createTextOutput(JSON.stringify({ "success": true, "message": "Saved to USERS" })).setMimeType(ContentService.MimeType.JSON);
    } catch (error) {
        // If "USERS" sheet doesn't exist or other error
        return ContentService.createTextOutput(JSON.stringify({ "success": false, "error": error.toString() })).setMimeType(ContentService.MimeType.JSON);
    }
}
