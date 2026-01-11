const SHEET_NAME = "Students";

function doGet(e) {
  try {
    const action = e.parameter.action;
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    
    if (action === 'getStudents') {
      const data = sheet.getDataRange().getValues();
      const headers = data.shift();
      
      const students = data.map((row, index) => {
        let student = {};
        headers.forEach((header, i) => {
          let value = row[i];
          if (['enrollmentDate', 'dueDate'].includes(header) && value) {
            // Ensure dates are returned in YYYY-MM-DD format if they are Date objects
             if (value instanceof Date) {
               value = Utilities.formatDate(value, Session.getScriptTimeZone(), "yyyy-MM-dd");
             }
          }
          student[header] = value;
        });
        return student;
      });
      
      return ContentService
        .createTextOutput(JSON.stringify({ status: 'success', data: students }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: 'Invalid action' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    const requestData = JSON.parse(e.postData.contents);
    const action = requestData.action;
    const payload = requestData.payload;

    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const idColumnIndex = headers.indexOf('id') + 1;

    switch (action) {
      case 'addStudent':
        const newId = new Date().getTime().toString();
        const newRowData = headers.map(header => {
          if (header === 'id') return newId;
          return payload[header] || "";
        });
        sheet.appendRow(newRowData);
        
        // After appending, format the date cells as text
        const newRowIndex = sheet.getLastRow();
        const enrollmentDateCol = headers.indexOf('enrollmentDate') + 1;
        const dueDateCol = headers.indexOf('dueDate') + 1;
        
        if (enrollmentDateCol > 0) {
          sheet.getRange(newRowIndex, enrollmentDateCol).setNumberFormat('@');
        }
        if (dueDateCol > 0) {
          sheet.getRange(newRowIndex, dueDateCol).setNumberFormat('@');
        }

        return ContentService
          .createTextOutput(JSON.stringify({ status: 'success', data: { ...payload, id: newId } }))
          .setMimeType(ContentService.MimeType.JSON);

      case 'updateStudent':
        const studentIdToUpdate = payload.id;
        const data = sheet.getDataRange().getValues();
        let rowIndexToUpdate = -1;

        for (let i = 1; i < data.length; i++) {
          if (data[i][idColumnIndex - 1].toString() === studentIdToUpdate.toString()) {
            rowIndexToUpdate = i + 1;
            break;
          }
        }

        if (rowIndexToUpdate === -1) {
          throw new Error("Student not found");
        }
        
        const enrollmentUpdateCol = headers.indexOf('enrollmentDate') + 1;
        const dueUpdateDateCol = headers.indexOf('dueDate') + 1;

        if (enrollmentUpdateCol > 0) {
          sheet.getRange(rowIndexToUpdate, enrollmentUpdateCol).setNumberFormat('@');
        }
        if (dueUpdateDateCol > 0) {
           sheet.getRange(rowIndexToUpdate, dueUpdateDateCol).setNumberFormat('@');
        }

        headers.forEach((header, index) => {
          if (header !== 'id' && payload.hasOwnProperty(header)) {
            sheet.getRange(rowIndexToUpdate, index + 1).setValue(payload[header]);
          }
        });
        
        return ContentService
          .createTextOutput(JSON.stringify({ status: 'success', data: payload }))
          .setMimeType(ContentService.MimeType.JSON);
          
      case 'deleteStudent':
        const studentIdToDelete = payload.id;
        const deleteData = sheet.getDataRange().getValues();
        let rowToDelete = -1;

        for (let i = 1; i < deleteData.length; i++) {
            if (deleteData[i][idColumnIndex - 1].toString() === studentIdToDelete.toString()) {
                rowToDelete = i + 1;
                break;
            }
        }
        
        if (rowToDelete > -1) {
            sheet.deleteRow(rowToDelete);
            return ContentService
              .createTextOutput(JSON.stringify({ status: 'success', message: 'Student deleted' }))
              .setMimeType(ContentService.MimeType.JSON);
        } else {
            throw new Error("Student not found for deletion");
        }

      default:
        throw new Error("Invalid action specified");
    }
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: `POST Error: ${error.message}` }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
