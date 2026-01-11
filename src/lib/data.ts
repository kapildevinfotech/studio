import type { Student } from './definitions';

let students: Student[] = [
  {
    id: '1',
    name: 'Aarav Sharma',
    age: 12,
    address: '123, Gandhi Nagar, Mumbai',
    phone: '9876543210',
    feesAmount: 500,
    enrollmentDate: new Date('2023-04-15'),
    dueDate: new Date(new Date().setDate(new Date().getDate() + 10)),
    feesStatus: 'Paid',
  },
  {
    id: '2',
    name: 'Diya Patel',
    age: 14,
    address: '456, Nehru Street, Delhi',
    phone: '9123456780',
    feesAmount: 500,
    enrollmentDate: new Date('2023-05-20'),
    dueDate: new Date(new Date().setDate(new Date().getDate() - 5)),
    feesStatus: 'Due',
  },
  {
    id: '3',
    name: 'Rohan Mehta',
    age: 11,
    address: '789, Tagore Road, Bengaluru',
    phone: '8765432109',
    feesAmount: 500,
    enrollmentDate: new Date('2024-01-10'),
    dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
    feesStatus: 'Paid',
  },
  {
    id: '4',
    name: 'Priya Singh',
    age: 15,
    address: '101, Subhash Lane, Kolkata',
    phone: '7890123456',
    feesAmount: 500,
    enrollmentDate: new Date('2023-11-01'),
    dueDate: new Date(new Date().setDate(new Date().getDate() + 5)),
    feesStatus: 'Due',
  },
  {
    id: '5',
    name: 'Arjun Kumar',
    age: 13,
    address: '212, Azad Avenue, Chennai',
    phone: '6789012345',
    feesAmount: 500,
    enrollmentDate: new Date('2024-02-25'),
    dueDate: new Date(new Date().setDate(new Date().getDate() - 15)),
    feesStatus: 'Due',
  },
];

// Simulate network latency
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function getStudents(): Promise<Student[]> {
  await delay(250);
  return [...students].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getStudentById(id: string): Promise<Student | undefined> {
    await delay(100);
    return students.find(s => s.id === id);
}

export async function addStudent(student: Omit<Student, 'id'>): Promise<Student> {
    await delay(300);
    const newStudent = { ...student, id: String(Date.now()) };
    students.push(newStudent);
    return newStudent;
}

export async function updateStudent(id: string, data: Partial<Omit<Student, 'id'>>): Promise<Student | undefined> {
    await delay(300);
    const studentIndex = students.findIndex(s => s.id === id);
    if (studentIndex > -1) {
        students[studentIndex] = { ...students[studentIndex], ...data };
        return students[studentIndex];
    }
    return undefined;
}

export async function deleteStudent(id: string): Promise<boolean> {
    await delay(400);
    const initialLength = students.length;
    students = students.filter(s => s.id !== id);
    return students.length < initialLength;
}
