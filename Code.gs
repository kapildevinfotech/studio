
const SHEET_NAME = 'Students';
const lock = LockService.getScriptLock();

// Main entry point for GET requests
function doGet(e) {
  try {
    lock.waitLock(30000); // Wait 30 seconds for lock
    const action = e.parameter.action;
    let data;

    if (action === 'getStudents') {
      data = getStudents();
    } else {
      return createJsonResponse({ status: 'error', message: 'Invalid action' });
    }
    
    return createJsonResponse({ status: 'success', data: data });
  } catch (error) {
    return createJsonResponse({ status: 'error', message: error.message });
  } finally {
    lock.releaseLock();
  }
}

// Main entry point for POST requests
function doPost(e) {
  try {
    lock.waitLock(30000); // Wait 30 seconds for lock
    const requestData = JSON.parse(e.postData.contents);
    const action = requestData.action;
    const payload = requestData.payload;
    let resultData;

    switch (action) {
      case 'addStudent':
        resultData = addStudent(payload);
        break;
      case 'updateStudent':
        resultData = updateStudent(payload);
        break;
      case 'deleteStudent':
        resultData = deleteStudent(payload);
        break;
      default:
        return createJsonResponse({ status: 'error', message: 'Invalid action' });
    }

    return createJsonResponse({ status: 'success', data: resultData });
  } catch (error) {
    Logger.log('Error in doPost: ' + error.toString());
    return createJsonResponse({ status: 'error', message: 'Failed to process request: ' + error.message });
  } finally {
    lock.releaseLock();
  }
}

// Helper to create a JSON response
function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


// --- Data Reading Functions ---
function getSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error(`Sheet "${SHEET_NAME}" not found.`);
  }
  return sheet;
}

function getSheetData() {
    const sheet = getSheet();
    return sheet.getDataRange().getValues();
}

function getStudents() {
  const data = getSheetData();
  const headers = data[0];
  const students = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    // Stop if we hit an empty row
    if (row.every(cell => cell === '')) break;
    
    let student = {};
    headers.forEach((header, index) => {
      student[header] = row[index];
    });
    students.push(student);
  }
  return students;
}


// --- Data Writing Functions (CRUD) ---

function addStudent(data) {
  const sheet = getSheet();
  const newId = new Date().getTime().toString(); // Simple unique ID
  const enrollmentDate = new Date(data.enrollmentDate).toISOString();
  const dueDate = new Date(data.dueDate).toISOString();

  const newRow = [
    newId,
    data.name,
    data.age,
    data.address,
    data.phone,
    data.feesAmount,
    enrollmentDate,
    dueDate,
    data.feesStatus
  ];
  sheet.appendRow(newRow);
  return { id: newId };
}

function updateStudent(data) {
  const sheet = getSheet();
  const sheetData = getSheetData();
  const headers = sheetData[0];
  const idColumnIndex = headers.indexOf('id');
  
  if (idColumnIndex === -1) {
    throw new Error("Column 'id' not found.");
  }

  for (let i = 1; i < sheetData.length; i++) {
    if (sheetData[i][idColumnIndex] == data.id) {
      const enrollmentDate = data.enrollmentDate ? new Date(data.enrollmentDate).toISOString() : sheetData[i][headers.indexOf('enrollmentDate')];
      const dueDate = data.dueDate ? new Date(data.dueDate).toISOString() : sheetData[i][headers.indexOf('dueDate')];
      
      const updatedRow = [
        data.id,
        data.name || sheetData[i][headers.indexOf('name')],
        data.age || sheetData[i][headers.indexOf('age')],
        data.address || sheetData[i][headers.indexOf('address')],
        data.phone || sheetData[i][headers.indexOf('phone')],
        data.feesAmount || sheetData[i][headers.indexOf('feesAmount')],
        enrollmentDate,
        dueDate,
        data.feesStatus || sheetData[i][headers.indexOf('feesStatus')]
      ];
      
      // Re-order based on header
      const finalRow = headers.map(header => {
         const indexInUpdated = ['id', 'name', 'age', 'address', 'phone', 'feesAmount', 'enrollmentDate', 'dueDate', 'feesStatus'].indexOf(header);
         return updatedRow[indexInUpdated];
      });

      sheet.getRange(i + 1, 1, 1, headers.length).setValues([finalRow]);
      return { id: data.id, status: 'updated' };
    }
  }
  throw new Error(`Student with id ${data.id} not found.`);
}


function deleteStudent(data) {
  const sheet = getSheet();
  const sheetData = getSheetData();
  const idColumnIndex = sheetData[0].indexOf('id');

  if (idColumnIndex === -1) {
    throw new Error("Column 'id' not found.");
  }

  for (let i = sheetData.length - 1; i >= 1; i--) {
    if (sheetData[i][idColumnIndex] == data.id) {
      sheet.deleteRow(i + 1);
      return { id: data.id, status: 'deleted' };
    }
  }
  
  // If the loop completes and we haven't found the student
  throw new Error(`Student with id ${data.id} not found for deletion.`);
}
