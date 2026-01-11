import type { Student } from './definitions';

// Important: Add your Google Apps Script web app URL to your .env.local file
// Example: GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/your-deployment-id/exec
const SCRIPT_URL = process.env.GOOGLE_APPS_SCRIPT_URL;

const handleApiResponse = async (response: Response) => {
    if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`Network response was not ok. Status: ${response.status}`);
    }
    const text = await response.text();
    try {
        const result = JSON.parse(text);
        if (result.status === 'error') {
            console.error('API Error Result:', result.message);
            throw new Error(result.message);
        }
        return result.data;
    } catch (e) {
        console.error("Failed to parse JSON. This might be an issue with your Google Apps Script deployment. Make sure it's deployed to be accessible by 'anyone' and is returning a proper JSON response.", text);
        // The response is likely an HTML error page from Google.
        if (text.includes('<!doctype html>')) {
            throw new Error(
                'Invalid response from Google Apps Script. Please ensure your SCRIPT_URL is correct and the script is deployed for "anyone" to access.'
            );
        }
        throw new Error('Invalid JSON response from server.');
    }
};

export async function getStudents(): Promise<Student[]> {
  if (!SCRIPT_URL || SCRIPT_URL === 'your-google-apps-script-url-here') {
    console.error("Google Apps Script URL is not defined. Please check your .env.local file.");
    return [];
  }

  try {
    const response = await fetch(`${SCRIPT_URL}?action=getStudents`);
    const data = await handleApiResponse(response);
    // The data from Apps Script will be an array of objects. We need to convert dates.
    return data.map((student: any) => ({
      ...student,
      age: parseInt(student.age, 10),
      phone: String(student.phone),
      feesAmount: parseFloat(student.feesAmount),
      enrollmentDate: student.enrollmentDate ? new Date(student.enrollmentDate) : null,
      dueDate: student.dueDate ? new Date(student.dueDate) : null,
    })).sort((a: Student, b: Student) => a.name.localeCompare(b.name));
  } catch (err) {
    console.error('Error fetching students from Google Apps Script:', err);
    return [];
  }
}

async function postToAction(action: 'addStudent' | 'updateStudent' | 'deleteStudent', payload: any) {
    if (!SCRIPT_URL) {
        throw new Error("Google Apps Script URL is not defined.");
    }
    const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action, payload }),
    });
    return handleApiResponse(response);
}

export async function addStudent(studentData: Omit<Student, 'id'>): Promise<any> {
    return postToAction('addStudent', studentData);
}

export async function updateStudent(id: string, data: Partial<Omit<Student, 'id'>>): Promise<any> {
    return postToAction('updateStudent', { id, ...data });
}

export async function deleteStudent(id: string): Promise<any> {
    return postToAction('deleteStudent', { id });
}
