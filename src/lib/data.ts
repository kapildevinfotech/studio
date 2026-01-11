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
    const result = await response.json();
    if (result.status === 'error') {
        console.error('API Error Result:', result.message);
        throw new Error(result.message);
    }
    return result.data;
};

export async function getStudents(): Promise<Student[]> {
  if (!SCRIPT_URL) {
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
      feesAmount: parseFloat(student.feesAmount),
      enrollmentDate: new Date(student.enrollmentDate),
      dueDate: new Date(student.dueDate),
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
