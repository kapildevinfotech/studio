const SHEET_NAME = "Students";
const HEADERS = ["id", "name", "age", "address", "phone", "feesAmount", "enrollmentDate", "dueDate", "feesStatus"];

function doGet(e) {
  try {
    const action = e.parameter.action;
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);

    if (action === "getStudents") {
      const data = sheet.getDataRange().getValues();
      const headers = data.shift();
      const students = data.map((row) => {
        let student = {};
        row.forEach((value, index) => {
          student[headers[index]] = value;
        });
        return student;
      });
      return ContentService.createTextOutput(JSON.stringify({ status: "success", data: students }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Invalid action" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    const requestData = JSON.parse(e.postData.contents);
    const action = requestData.action;
    const payload = requestData.payload;
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);

    switch (action) {
      case "addStudent":
        return addStudent(sheet, payload);
      case "updateStudent":
        return updateStudent(sheet, payload);
      case "deleteStudent":
        return deleteStudent(sheet, payload);
      default:
        return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Invalid action" }))
          .setMimeType(ContentService.MimeType.JSON);
    }
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getNextId(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return 1;
  }
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues().flat();
  return Math.max(...ids) + 1;
}

function addStudent(sheet, studentData) {
  const newId = getNextId(sheet);
  const enrollmentDate = studentData.enrollmentDate ? new Date(studentData.enrollmentDate) : null;
  const dueDate = studentData.dueDate ? new Date(studentData.dueDate) : null;
  
  const newRow = [
    newId,
    studentData.name,
    studentData.age,
    studentData.address,
    studentData.phone,
    studentData.feesAmount,
    enrollmentDate,
    dueDate,
    studentData.feesStatus,
  ];
  sheet.appendRow(newRow);
  return ContentService.createTextOutput(JSON.stringify({ status: "success", data: { id: newId } }))
    .setMimeType(ContentService.MimeType.JSON);
}

function findRowById(sheet, id) {
  const data = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < data.length; i++) {
    if (data[i][0] == id) {
      return i + 2; // Return the actual row number
    }
  }
  return -1;
}

function updateStudent(sheet, studentData) {
  const rowNumber = findRowById(sheet, studentData.id);
  if (rowNumber === -1) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Student not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const enrollmentDate = studentData.enrollmentDate ? new Date(studentData.enrollmentDate) : null;
  const dueDate = studentData.dueDate ? new Date(studentData.dueDate) : null;

  const updatedRowData = {
    ...studentData,
    enrollmentDate,
    dueDate
  };
  
  const newRow = headers.map(header => updatedRowData[header]);
  sheet.getRange(rowNumber, 1, 1, newRow.length).setValues([newRow]);

  return ContentService.createTextOutput(JSON.stringify({ status: "success", data: studentData }))
    .setMimeType(ContentService.MimeType.JSON);
}

function deleteStudent(sheet, payload) {
  const rowNumber = findRowById(sheet, payload.id);
  if (rowNumber === -1) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Student not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  sheet.deleteRow(rowNumber);
  return ContentService.createTextOutput(JSON.stringify({ status: "success", data: { id: payload.id } }))
    .setMimeType(ContentService.MimeType.JSON);
}
