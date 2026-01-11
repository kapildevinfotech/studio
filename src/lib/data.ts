import type { Student } from './definitions';
import { google } from 'googleapis';
import { getGoogleSheetsClient } from './sheets';

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SHEET_ID;
const SHEET_NAME = 'Students'; // Assuming the sheet is named 'Students'

const sheets = google.sheets('v4');

function rowToStudent(row: any[]): Student {
  return {
    id: row[0],
    name: row[1],
    age: parseInt(row[2], 10),
    address: row[3],
    phone: row[4],
    feesAmount: parseFloat(row[5]),
    enrollmentDate: new Date(row[6]),
    dueDate: new Date(row[7]),
    feesStatus: row[8] as 'Paid' | 'Due',
  };
}

function studentToRow(student: Student): any[] {
  return [
    student.id,
    student.name,
    student.age,
    student.address,
    student.phone,
    student.feesAmount,
    student.enrollmentDate.toISOString(),
    student.dueDate.toISOString(),
    student.feesStatus,
  ];
}


export async function getStudents(): Promise<Student[]> {
  const auth = await getGoogleSheetsClient();
  try {
    const response = await sheets.spreadsheets.values.get({
      auth,
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A2:I`, // Assuming headers are in row 1
    });

    const rows = response.data.values;
    if (rows && rows.length) {
      return rows.map(rowToStudent).sort((a, b) => a.name.localeCompare(b.name));
    }
  } catch (err) {
    console.error('Error fetching students from Google Sheets:', err);
  }
  return [];
}

export async function getStudentById(id: string): Promise<Student | undefined> {
    const allStudents = await getStudents();
    return allStudents.find(s => s.id === id);
}

export async function addStudent(studentData: Omit<Student, 'id'>): Promise<Student> {
    const auth = await getGoogleSheetsClient();
    const newId = String(Date.now());
    const newStudent: Student = { ...studentData, id: newId };
    
    const values = [studentToRow(newStudent)];

    await sheets.spreadsheets.values.append({
        auth,
        spreadsheetId: SPREADSHEET_ID,
        range: `${SHEET_NAME}!A:I`,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
            values,
        },
    });

    return newStudent;
}

export async function updateStudent(id: string, data: Partial<Omit<Student, 'id'>>): Promise<Student | undefined> {
    const auth = await getGoogleSheetsClient();
    const allStudents = await getStudents();
    const studentIndex = allStudents.findIndex(s => s.id === id);

    if (studentIndex > -1) {
        const studentToUpdate = allStudents[studentIndex];
        const updatedStudent = { ...studentToUpdate, ...data };
        const values = [studentToRow(updatedStudent)];
        
        // Google Sheets API needs the row number to update.
        // A2 is row 2, so we add 2 to the 0-based index.
        const range = `${SHEET_NAME}!A${studentIndex + 2}:I${studentIndex + 2}`; 

        await sheets.spreadsheets.values.update({
            auth,
            spreadsheetId: SPREADSHEET_ID,
            range,
            valueInputOption: 'USER_ENTERED',
            requestBody: {
                values,
            },
        });
        return updatedStudent;
    }
    
    return undefined;
}

export async function deleteStudent(id: string): Promise<boolean> {
    const auth = await getGoogleSheetsClient();
    const allStudents = await getStudents();
    const studentIndex = allStudents.findIndex(s => s.id === id);

    if (studentIndex > -1) {
        // To delete a row, we need to send a batchUpdate request.
        // This clears the values in the row. A more robust implementation
        // would be to delete the row itself, but this is simpler.
        const requests = [{
            deleteDimension: {
                range: {
                    sheetId: 0, // Assuming it's the first sheet
                    dimension: 'ROWS',
                    startIndex: studentIndex + 1, // +1 because header is row 1
                    endIndex: studentIndex + 2,
                }
            }
        }];

        await sheets.spreadsheets.batchUpdate({
            auth,
            spreadsheetId: SPREADSHEET_ID,
            requestBody: {
                requests,
            },
        });

        return true;
    }

    return false;
}
